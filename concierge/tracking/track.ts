import { ATTRIBUTION_PARAMS, CLICK_IDS, loadAttribution, fbcValue, fbpValue, readCookie } from './attribution';
import { buildDataLayerEvent, currencyForPath, makeEventId } from './datalayer';
import { callingCode, hashValue, normalizeCity, normalizeCountry, normalizeEmail, normalizeEmailForGoogle, normalizeName, normalizeNameForGoogle, normalizePhone, normalizePhoneForGoogle, normalizePostalCode, normalizeStreet } from './hash';
import { META_EVENT, type Attribution, type CapiRequestBody, type GoogleUserData, type HashedUserData, type LeadTracking, type RawUserData, type TrackEventName, type TrackOptions } from './types';

export interface TrackingConfig { gtmId: string; pixelId: string; strict: boolean; capiPath: string }
declare global {
  interface Window {
    dataLayer?: (Record<string, unknown> | IArguments)[];
    __dxTrackingConfig?: Partial<TrackingConfig>; __dxStrictConsent?: boolean; __dxEnrichedTracking?: boolean; __dxLoadGtm?: () => void;
    DXTracking?: ReturnType<typeof createTracker>;
  }
}

export async function hashUser(user: RawUserData | undefined): Promise<HashedUserData> {
  if (!user) return {};
  const [em, ph, fn, ln, ct, zp, country, external_id] = await Promise.all([
    hashValue(user.email, normalizeEmail), hashValue(user.phone, v => normalizePhone(v, callingCode(user.country))), hashValue(user.firstName, normalizeName),
    hashValue(user.lastName, normalizeName), hashValue(user.city, normalizeCity), hashValue(user.postalCode, normalizePostalCode), hashValue(user.country, normalizeCountry),
    hashValue(user.externalId, v => v.trim().toLowerCase()),
  ]);
  return Object.fromEntries(Object.entries({ em, ph, fn, ln, ct, zp, country, external_id }).filter(([, v]) => v)) as HashedUserData;
}

export async function hashUserForGoogle(user: RawUserData | undefined): Promise<GoogleUserData> {
  if (!user) return {};
  const [email, phone, first, last, street] = await Promise.all([
    hashValue(user.email, normalizeEmailForGoogle), hashValue(user.phone, v => normalizePhoneForGoogle(v, callingCode(user.country))),
    hashValue(user.firstName, normalizeNameForGoogle), hashValue(user.lastName, normalizeNameForGoogle), hashValue(user.street, normalizeStreet),
  ]);
  const postal = user.postalCode?.trim(), country = user.country?.trim().toUpperCase().slice(0, 2), city = user.city?.trim().toLowerCase();
  const out: GoogleUserData = {};
  if (email) out.sha256_email_address = email;
  // Google only matches a name together with postal code and country, and a phone only next to an email or that address.
  if (first && last && postal && country) out.address = { sha256_first_name: first, sha256_last_name: last, ...(street ? { sha256_street: street } : {}), ...(city ? { city } : {}), postal_code: postal, country };
  if (phone && (out.sha256_email_address || out.address)) out.sha256_phone_number = phone;
  return out;
}

/** Stable first-party visitor ID, sent hashed as Meta external_id (better match quality, same on Pixel and CAPI). */
export function visitorId(storage: Pick<Storage, 'getItem' | 'setItem'> | null, make: () => string = () => crypto.randomUUID()) {
  try { let id = storage?.getItem('dx_vid'); if (!id) { id = make(); storage?.setItem('dx_vid', id); } return id; } catch { return undefined; }
}

/** Splits "Ime Prezime" from a single name field. */
export function splitName(full = '') { const [firstName, ...rest] = full.trim().split(/\s+/); return { firstName: firstName || undefined, lastName: rest.join(' ') || undefined }; }

/** True when the visitor may be measured by Meta. A restriction takes precedence over build defaults. */
export function metaAllowed(strict: boolean, choice: string | null) { return choice === 'all' || (choice === null && !strict); }

/** True when campaign data may be kept on the device: analytics or full permission, or the legacy no-choice configuration. */
export function storageAllowed(strict: boolean, choice: string | null) { return metaAllowed(strict, choice) || choice === 'analytics'; }

const COOKIE_MAX_AGE = 90 * 24 * 3600;
function setCookie(name: string, value: string) {
  const host = location.hostname, domain = host.endsWith('digital-x-marketing.com') ? '; domain=.digital-x-marketing.com' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${COOKIE_MAX_AGE}; path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}${domain}`;
}

export function createTracker(config: TrackingConfig) {
  let chosen: string | null = null, vid: string | undefined;
  const store = () => { try { return localStorage; } catch { return null; } };
  const consent = () => { if (chosen) return chosen; try { return localStorage.getItem('dx-consent'); } catch { return config.strict ? null : 'unavailable'; } }; // a refusal could not be read: not measured
  const landing = { url: new URL(location.href), referrer: document.referrer };
  const readCampaign = (): Attribution => {
    const choice = consent();
    if (!storageAllowed(config.strict, choice)) return {};
    return loadAttribution(store(), landing.url, landing.referrer, metaAllowed(config.strict, choice));
  };
  let attribution: Attribution = readCampaign();
  const visitor = () => metaAllowed(config.strict, consent()) ? (vid ||= visitorId(store())) : undefined;
  const metaOn = () => Boolean(config.pixelId) && metaAllowed(config.strict, consent());
  // Strict consent: page and service views wait for the visitor's choice, so each is measured once, with the right consent.
  const held: (() => void)[] = [];

  function ensureMetaIds() {
    if (!metaOn()) return { fbp: undefined, fbc: undefined };
    let fbp = readCookie(document.cookie, '_fbp');
    if (!fbp) { fbp = fbpValue(); setCookie('_fbp', fbp); }
    let fbc = readCookie(document.cookie, '_fbc');
    const clickId = new URL(location.href).searchParams.get('fbclid');
    if (clickId && (!fbc || !fbc.endsWith('.' + clickId))) { fbc = fbcValue(clickId); setCookie('_fbc', fbc); }
    // The click ID arrived on an earlier page (or before consent): rebuild the cookie from the stored one.
    else if (!fbc && attribution.fbclid) { fbc = fbcValue(attribution.fbclid, Date.parse(attribution.fbclid_seen || attribution.first_seen || '') || Date.now()); setCookie('_fbc', fbc); }
    return { fbp, fbc };
  }

  function sendCapi(body: CapiRequestBody) {
    const json = JSON.stringify(body);
    try {
      void fetch(config.capiPath, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: json, keepalive: true, credentials: 'same-origin' }).catch(() => undefined);
    } catch { /* Measurement never breaks the page. */ }
  }

  /** Pushes one event to the dataLayer, the Meta Pixel and /api/capi with one shared event_id. Resolves when GTM has taken it (or after 1.2 s). */
  async function track(event: TrackEventName, opts: TrackOptions = {}): Promise<string> {
    const eventId = opts.eventId || makeEventId(event);
    const page = { href: location.href, pathname: location.pathname, title: document.title };
    if (config.strict && !consent() && (event === 'page_view' || event === 'view_service')) { held.push(() => void send(event, eventId, opts, page)); return eventId; }
    return send(event, eventId, opts, page);
  }

  async function send(event: TrackEventName, eventId: string, opts: TrackOptions, page: { href: string; pathname: string; title: string }): Promise<string> {
    const currency = opts.value !== undefined ? (opts.currency || currencyForPath(page.pathname, document.documentElement.lang)) : undefined;
    const mayMatch = metaAllowed(config.strict, consent());
    const raw: RawUserData | undefined = mayMatch ? { externalId: visitor(), ...opts.user } : undefined;
    const [user, googleUser] = await Promise.all([hashUser(raw).catch(() => ({})), hashUserForGoogle(mayMatch ? opts.user : undefined).catch(() => ({}))]);
    const params = Object.fromEntries(Object.entries(opts.params || {}).filter(([, v]) => v !== undefined && v !== '')) as Record<string, string | number | boolean>;
    window.dataLayer = window.dataLayer || [];
    const done = new Promise<void>(resolve => {
      // Recheck after asynchronous hashing. Never forward stale identifiers on withdrawal.
      const choice = consent();
      const ads = mayMatch && metaAllowed(config.strict, choice);
      const location = ads ? page : { ...page, href: page.href.split(/[?#]/)[0] };
      const campaign = storageAllowed(config.strict, choice) ? { ...attribution } : {};
      if (!ads) {
        for (const key of CLICK_IDS) delete campaign[key];
        delete campaign.fbclid_seen;
      }
      const entry = buildDataLayerEvent({ event, eventId, attribution: campaign, location, title: page.title, value: opts.value, currency, params,
        user: ads ? user : undefined, googleUser: ads ? googleUser : undefined });
      if (!ads) {
        for (const key of CLICK_IDS) entry[key] = undefined;
        if (!storageAllowed(config.strict, choice)) {
          for (const key of ATTRIBUTION_PARAMS) entry[key] = undefined;
          entry.landing_page = entry.referrer = entry.first_seen = undefined;
        }
        entry.fbclid_seen = entry.user_data = entry.meta_user_data = undefined;
      }
      entry.meta_event_name = META_EVENT[event];
      const timer = setTimeout(resolve, 1200);
      entry.eventCallback = () => { clearTimeout(timer); resolve(); };
      entry.eventTimeout = 1200;
      window.dataLayer!.push(entry);
    });
    if (event !== 'page_view') window.__dxLoadGtm?.();
    // The Meta Pixel runs in GTM (gtm/digital-x-container.json) and uses this event_id; the server copy deduplicates against it.
    if (mayMatch && metaOn()) {
      const { fbp, fbc } = ensureMetaIds();
      sendCapi({ event_name: event, event_id: eventId, event_time: Math.floor(Date.now() / 1000), event_source_url: page.href.split('#')[0],
        ...(opts.value !== undefined ? { value: opts.value, currency } : {}), custom_data: params, user_data: user, fbp, fbc });
    }
    await done;
    return eventId;
  }

  // Both cookie bars announce the choice (js/consent.js, concierge/client/dom.ts) after updating Consent Mode.
  window.addEventListener('dx:consent', event => {
    chosen = String((event as CustomEvent<string>).detail || '') || null;
    attribution = readCampaign();
    for (const release of held.splice(0)) release();
  });

  /** Campaign, click IDs and the event ID to store with a lead. Pass the same event_id to trackLead as eventId. */
  function leadTracking(eventId: string = makeEventId('generate_lead')): LeadTracking {
    const choice = consent(), { fbp, fbc } = ensureMetaIds();
    const campaign: Attribution = storageAllowed(config.strict, choice) ? { ...attribution } : {};
    if (!metaAllowed(config.strict, choice)) { for (const key of CLICK_IDS) delete campaign[key]; delete campaign.fbclid_seen; }
    const ga = storageAllowed(config.strict, choice) ? readCookie(document.cookie, '_ga')?.match(/\d+\.\d+$/)?.[0] : undefined;
    return { event_id: eventId, consent: choice || (config.strict ? 'not_chosen' : 'not_asked'), page: location.origin + location.pathname,
      ...(fbp ? { fbp } : {}), ...(fbc ? { fbc } : {}), ...(ga ? { ga_client_id: ga } : {}), ...(Object.keys(campaign).length ? { attribution: campaign } : {}) };
  }

  const api = {
    track,
    get attribution() { return attribution; },
    leadTracking,
    pageView: () => track('page_view'),
    viewService: (name: string, extra: Record<string, string> = {}) => track('view_service', { params: { service_name: name, ...extra } }),
    /** Call ONLY after the lead endpoint confirmed success (HTTP 2xx). */
    trackLead: (o: { formSource: string; leadSource?: string; value?: number; email?: string; phone?: string; name?: string; service?: string; eventId?: string; street?: string; city?: string; postalCode?: string; country?: string }) =>
      track('generate_lead', { eventId: o.eventId, value: o.value ?? 1, params: { form_source: o.formSource, lead_source: o.leadSource || 'website', service: o.service },
        user: { email: o.email, phone: o.phone, street: o.street, city: o.city, postalCode: o.postalCode, country: o.country, ...splitName(o.name) } }),
    trackContactClick: (method: 'email' | 'phone' | 'whatsapp', extra: Record<string, string> = {}) => track('contact_click', { params: { contact_method: method, click_type: method, ...extra } }),
    trackScheduleMeeting: (extra: Record<string, string> = {}) => track('schedule_meeting', { params: extra }),
  };
  return Object.assign(api, { generateLead: api.trackLead });
}

/** Classifies a clicked link. */
export function linkIntent(href: string): { kind: 'contact'; method: 'email' | 'phone' | 'whatsapp' } | { kind: 'schedule' } | null {
  const raw = href.trim();
  if (/^mailto:/i.test(raw)) return { kind: 'contact', method: 'email' };
  if (/^tel:/i.test(raw)) return { kind: 'contact', method: 'phone' };
  if (/^https?:\/\/(?:wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)(?:\/|$)/i.test(raw)) return { kind: 'contact', method: 'whatsapp' };
  if (/^https?:\/\/(?:[\w-]+\.)?(?:calendly\.com|cal\.com|zcal\.co|tidycal\.com)\//i.test(raw) || /^https?:\/\/calendar\.(?:app\.)?google\.com\/.*(?:appointments|schedules)/i.test(raw)) return { kind: 'schedule' };
  return null;
}

/** A service or product detail page gets a view_service event. */
export function serviceFromPath(pathname: string) {
  const m = pathname.match(/^\/(?:en\/|de\/)?(?:usluge|shop\/product)\/([^/]+)\/?/);
  return m ? m[1] : null;
}
