import { loadAttribution, fbcValue, fbpValue, readCookie } from './attribution';
import { buildDataLayerEvent, currencyForPath, makeEventId } from './datalayer';
import { hashValue, normalizeCity, normalizeCountry, normalizeEmail, normalizeEmailForGoogle, normalizeName, normalizePhone, normalizePhoneForGoogle } from './hash';
import { META_EVENT, type Attribution, type CapiRequestBody, type GoogleUserData, type HashedUserData, type RawUserData, type TrackEventName, type TrackOptions } from './types';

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
  const [em, ph, fn, ln, ct, country, external_id] = await Promise.all([
    hashValue(user.email, normalizeEmail), hashValue(user.phone, v => normalizePhone(v)), hashValue(user.firstName, normalizeName),
    hashValue(user.lastName, normalizeName), hashValue(user.city, normalizeCity), hashValue(user.country, normalizeCountry),
    hashValue(user.externalId, v => v.trim().toLowerCase()),
  ]);
  return Object.fromEntries(Object.entries({ em, ph, fn, ln, ct, country, external_id }).filter(([, v]) => v)) as HashedUserData;
}

export async function hashUserForGoogle(user: RawUserData | undefined): Promise<GoogleUserData> {
  if (!user) return {};
  const [email, phone, first, last] = await Promise.all([
    hashValue(user.email, normalizeEmailForGoogle), hashValue(user.phone, v => normalizePhoneForGoogle(v)),
    hashValue(user.firstName, normalizeName), hashValue(user.lastName, normalizeName),
  ]);
  const out: GoogleUserData = {};
  if (email) out.sha256_email_address = email;
  if (phone) out.sha256_phone_number = phone;
  if (first || last) out.address = { ...(first ? { sha256_first_name: first } : {}), ...(last ? { sha256_last_name: last } : {}) };
  return out;
}

/** Stable first-party visitor ID, sent hashed as Meta external_id (better match quality, same on Pixel and CAPI). */
export function visitorId(storage: Pick<Storage, 'getItem' | 'setItem'> | null, make: () => string = () => crypto.randomUUID()) {
  try { let id = storage?.getItem('dx_vid'); if (!id) { id = make(); storage?.setItem('dx_vid', id); } return id; } catch { return undefined; }
}

/** Splits "Ime Prezime" from a single name field. */
export function splitName(full = '') { const [firstName, ...rest] = full.trim().split(/\s+/); return { firstName: firstName || undefined, lastName: rest.join(' ') || undefined }; }

/** True when the visitor may be measured by Meta. Without strict consent everyone is measured. */
export function metaAllowed(strict: boolean, choice: string | null) { return !strict || choice === 'all' || choice === 'granted'; }

const COOKIE_MAX_AGE = 90 * 24 * 3600;
function setCookie(name: string, value: string) {
  const host = location.hostname, domain = host.endsWith('digital-x-marketing.com') ? '; domain=.digital-x-marketing.com' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${COOKIE_MAX_AGE}; path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}${domain}`;
}

export function createTracker(config: TrackingConfig) {
  const consent = () => { try { return localStorage.getItem('dx-consent'); } catch { return null; } };
  const attribution: Attribution = loadAttribution((() => { try { return localStorage; } catch { return null; } })(), new URL(location.href), document.referrer);
  const vid = visitorId((() => { try { return localStorage; } catch { return null; } })());
  const metaOn = () => Boolean(config.pixelId) && metaAllowed(config.strict, consent());

  function ensureMetaIds() {
    if (!metaOn()) return { fbp: undefined, fbc: undefined };
    let fbp = readCookie(document.cookie, '_fbp');
    if (!fbp) { fbp = fbpValue(); setCookie('_fbp', fbp); }
    let fbc = readCookie(document.cookie, '_fbc');
    const clickId = new URL(location.href).searchParams.get('fbclid');
    if (clickId && (!fbc || !fbc.endsWith('.' + clickId))) { fbc = fbcValue(clickId); setCookie('_fbc', fbc); }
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
    const currency = opts.value !== undefined ? (opts.currency || currencyForPath(location.pathname, document.documentElement.lang)) : undefined;
    const raw: RawUserData = { externalId: vid, ...opts.user };
    const [user, googleUser] = await Promise.all([hashUser(raw).catch(() => ({})), hashUserForGoogle(opts.user).catch(() => ({}))]);
    const params = Object.fromEntries(Object.entries(opts.params || {}).filter(([, v]) => v !== undefined && v !== '')) as Record<string, string | number | boolean>;
    window.dataLayer = window.dataLayer || [];
    const done = new Promise<void>(resolve => {
      const entry = buildDataLayerEvent({ event, eventId, attribution, location, title: document.title, value: opts.value, currency, params, user, googleUser });
      entry.meta_event_name = META_EVENT[event];
      const timer = setTimeout(resolve, 1200);
      entry.eventCallback = () => { clearTimeout(timer); resolve(); };
      entry.eventTimeout = 1200;
      window.dataLayer!.push(entry);
    });
    if (event !== 'page_view') window.__dxLoadGtm?.();
    // The Meta Pixel runs in GTM (gtm/digital-x-container.json) and uses this event_id; the server copy deduplicates against it.
    if (metaOn()) {
      const { fbp, fbc } = ensureMetaIds();
      sendCapi({ event_name: event, event_id: eventId, event_time: Math.floor(Date.now() / 1000), event_source_url: location.href.split('#')[0],
        ...(opts.value !== undefined ? { value: opts.value, currency } : {}), custom_data: params, user_data: user, fbp, fbc });
    }
    await done;
    return eventId;
  }

  const api = {
    track,
    attribution,
    pageView: () => track('page_view'),
    viewService: (name: string, extra: Record<string, string> = {}) => track('view_service', { params: { service_name: name, ...extra } }),
    /** Call ONLY after the lead endpoint confirmed success (HTTP 2xx). */
    trackLead: (o: { formSource: string; leadSource?: string; value?: number; email?: string; phone?: string; name?: string; service?: string }) =>
      track('generate_lead', { value: o.value ?? 1, params: { form_source: o.formSource, lead_source: o.leadSource || 'website', service: o.service },
        user: { email: o.email, phone: o.phone, ...splitName(o.name) } }),
    trackContactClick: (method: 'email' | 'phone' | 'whatsapp', extra: Record<string, string> = {}) => track('contact_click', { params: { contact_method: method, click_type: method, ...extra } }),
    trackScheduleMeeting: (extra: Record<string, string> = {}) => track('schedule_meeting', { params: extra }),
  };
  return { ...api, generateLead: api.trackLead };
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
