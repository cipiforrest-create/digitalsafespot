import type { Attribution } from './types';
export const ATTRIBUTION_KEY = 'dx_attribution';
export const ATTRIBUTION_PARAMS = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','gbraid','wbraid','fbclid','msclkid','ttclid'] as const;
/** Ad click IDs: only stored and passed on while advertising measurement is allowed. */
export const CLICK_IDS = ['gclid','gbraid','wbraid','fbclid','msclkid','ttclid'] as const;
const MAX_AGE_DAYS = 90;
/** Reads campaign parameters and click IDs from a URL. */
export function readAttribution(url: URL, referrer = ''): Attribution {
  const out: Attribution = {};
  for (const key of ATTRIBUTION_PARAMS) { const v = url.searchParams.get(key); if (v) out[key] = v.slice(0, 500); } // a cut-off click ID never matches
  if (Object.keys(out).length) { out.landing_page = url.origin + url.pathname; if (referrer) out.referrer = referrer.slice(0, 300); }
  return out;
}
/** Last non-empty campaign wins; values from an earlier visit are kept for up to 90 days. */
export function mergeAttribution(stored: Attribution | null, fresh: Attribution, now = new Date()): Attribution {
  const expired = stored?.first_seen && now.getTime() - Date.parse(stored.first_seen) > MAX_AGE_DAYS * 864e5;
  const base = stored && !expired ? stored : {};
  if (!Object.keys(fresh).length) return base;
  return { ...base, ...fresh, first_seen: now.toISOString(), ...(fresh.fbclid ? { fbclid_seen: now.toISOString() } : {}) };
}
export function loadAttribution(storage: Pick<Storage,'getItem'|'setItem'> | null, url: URL, referrer: string, allowAds = true): Attribution {
  let stored: Attribution | null = null;
  try { stored = JSON.parse(storage?.getItem(ATTRIBUTION_KEY) || 'null'); } catch { stored = null; }
  const merged = mergeAttribution(stored, readAttribution(url, referrer));
  if (!allowAds) {
    for (const key of CLICK_IDS) delete merged[key];
    delete merged.fbclid_seen;
    if (merged.referrer) merged.referrer = merged.referrer.split(/[?#]/)[0];
  }
  try { if (Object.keys(merged).length || (stored && !allowAds)) storage?.setItem(ATTRIBUTION_KEY, JSON.stringify(merged)); } catch { /* storage is optional */ }
  return merged;
}
/** Meta browser ID (_fbp) and click ID (_fbc), per Meta's documented cookie formats. */
export function fbpValue(now = Date.now(), rand = Math.random) { return `fb.1.${now}.${Math.floor(rand() * 1e10)}`; }
export function fbcValue(fbclid: string, now = Date.now()) { return `fb.1.${now}.${fbclid}`; }
export function readCookie(cookie: string, name: string) {
  const m = cookie.match(new RegExp('(?:^|;\\s*)' + name.replace(/[.$?*|{}()[\]\\/+^]/g, '\\$&') + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : undefined;
}
