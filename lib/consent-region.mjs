// Who is asked for cookie consent: visitors from the EU/EEA, the UK and Switzerland (Google's EU user consent policy).
// The middleware tells the page with a session cookie that carries only "ask" or "open", never the country.
// lib/tracking-head.mjs reads it before any tag loads. Unknown country or no cookie: the visitor is asked.
export const REGION_COOKIE = 'dx_region';
export const CONSENT_COUNTRIES = new Set((
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE ' + // EU
  'AX GF GP MF MQ RE YT ' + // EU territories with their own country code
  'IS LI NO GB CH' // EEA, United Kingdom, Switzerland
).split(' '));

export function consentRegion(country) {
  const code = String(country || '').trim().toUpperCase();
  return !/^[A-Z]{2}$/.test(code) || code === 'XX' || CONSENT_COUNTRIES.has(code) ? 'ask' : 'open';
}

const isPage = pathname => pathname.endsWith('/') || pathname.endsWith('.html') || !/\.[a-z0-9]+$/i.test(pathname);

/** Adds the region cookie to a page response. Redirects and files are left alone. */
export function withConsentRegion(response, request) {
  const { pathname } = new URL(request.url);
  if (!isPage(pathname) || (response.status >= 300 && response.status < 400)) return response;
  const headers = new Headers(response.headers);
  headers.append('set-cookie', `${REGION_COOKIE}=${consentRegion(request.headers.get('x-vercel-ip-country'))}; Path=/; Secure; SameSite=Lax`);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
