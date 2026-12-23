// Normalisation follows Meta's customer-information parameter rules, so browser and server hashes match.
export function normalizeEmail(v: string) { return v.trim().toLowerCase(); }
/** Digits only, with the country code. Local BiH numbers (0xx...) get the 387 prefix. */
export function normalizePhone(v: string, defaultCountryCode = '387') {
  let d = v.replace(/[^\d+]/g, '');
  if (d.startsWith('+')) return d.slice(1).replace(/\D/g, '');
  d = d.replace(/\D/g, '');
  if (d.startsWith('00')) return d.slice(2);
  if (d.startsWith('0')) return defaultCountryCode ? defaultCountryCode + d.slice(1) : ''; // no known country: a guess would never match
  return d;
}
/** Calling codes of checkout countries whose local numbers start with a 0 that is dropped abroad. */
const CALLING_CODES: Record<string, string> = { ba: '387', de: '49', at: '43', ch: '41', hr: '385', si: '386', rs: '381', me: '382', ie: '353', nl: '31', be: '32', fr: '33', fi: '358', sk: '421', se: '46', gb: '44', au: '61' };
export function callingCode(country?: string) { return country ? CALLING_CODES[normalizeCountry(country)] || '' : '387'; }
/** Google enhanced conversions: lower-case, no spaces; for gmail.com/googlemail.com also no dots and no +suffix before @. */
export function normalizeEmailForGoogle(v: string) {
  const e = v.trim().toLowerCase().replace(/\s/g, '');
  const [local, domain] = e.split('@');
  return domain && /^(gmail|googlemail)\.com$/.test(domain) ? `${local.replace(/\+.*$/, '').replace(/\./g, '')}@${domain}` : e;
}
/** Google enhanced conversions: E.164 with a leading +. */
export function normalizePhoneForGoogle(v: string, defaultCountryCode = '387') { const d = normalizePhone(v, defaultCountryCode); return d ? '+' + d : ''; }
export function normalizeName(v: string) { return v.trim().toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}]/gu, ''); }
/** Google: lower-case without digits and symbols. Unlike Meta, letters keep their accents. */
export function normalizeNameForGoogle(v: string) { return v.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\s]/gu, '').replace(/\s+/g, ' ').trim(); }
export function normalizePostalCode(v: string) { return v.trim().toLowerCase().replace(/[\s-]/g, ''); }
export function normalizeStreet(v: string) { return v.trim().toLowerCase().replace(/\s+/g, ' '); }
export function normalizeCity(v: string) { return normalizeName(v); }
export function normalizeCountry(v: string) { return v.trim().toLowerCase().slice(0, 2); }
export const isSha256 = (v: string) => /^[a-f0-9]{64}$/.test(v);
export async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}
/** Hashes one value after normalising it. Empty input gives undefined; an existing digest passes through. */
export async function hashValue(value: string | undefined, normalize: (v: string) => string) {
  if (!value) return undefined;
  const n = normalize(value);
  if (!n) return undefined;
  return isSha256(n) ? n : sha256Hex(n);
}
