// Google tag gateway for advertisers on Vercel: /metrics/* on our own domain is proxied to
// https://<gtm-id>.fps.goog/metrics/*, with the visitor's location in X-Forwarded-* headers.
// Setup reference: developers.google.com/tag-platform/tag-manager/gateway/setup-guide?setup=manual

export function isTagGatewayPath(pathname, gatewayPath = '/metrics') {
  return pathname === gatewayPath || pathname.startsWith(gatewayPath + '/');
}

export function tagGatewayUrl(requestUrl, tagId, gatewayPath = '/metrics') {
  const url = new URL(requestUrl);
  const path = url.pathname === gatewayPath ? gatewayPath + '/' : url.pathname;
  return `https://${tagId.toLowerCase()}.fps.goog${path}${url.search}`;
}

const STRIP = ['host', 'x-forwarded-country', 'x-forwarded-region', 'x-forwarded-countryregion', 'x-forwarded-geolocation', 'x-gtg-tag-id', 'x-gtg-implementation', 'connection', 'content-length'];

/** Request headers for the gateway. Caller-supplied geo headers are dropped and rebuilt from Vercel's own. */
export function tagGatewayHeaders(incoming, tagId) {
  const headers = new Headers(incoming);
  for (const h of STRIP) headers.delete(h);
  const country = (incoming.get('x-vercel-ip-country') || '').toUpperCase();
  const region = (incoming.get('x-vercel-ip-country-region') || '').toUpperCase();
  if (/^[A-Z]{2}$/.test(country)) {
    headers.set('X-Forwarded-Country', country);
    if (/^[A-Z0-9]{1,3}$/.test(region)) {
      headers.set('X-Forwarded-Region', region);
      headers.set('X-Forwarded-CountryRegion', `${country}-${region}`);
    }
  }
  const lat = incoming.get('x-vercel-ip-latitude'), lon = incoming.get('x-vercel-ip-longitude');
  const city = incoming.get('x-vercel-ip-city');
  if (lat && lon) headers.set('X-Forwarded-Geolocation', `latlong=${lat},${lon}${city ? `;city=${city}` : ''}`);
  const ip = incoming.get('x-real-ip') || (incoming.get('x-forwarded-for') || '').split(',')[0].trim();
  if (ip) headers.set('X-Forwarded-For', ip);
  // The tag-specific *.fps.goog origin already names the tag; also sending X-Gtg-Tag-Id makes the gateway reject health checks.
  return headers;
}

/** Proxies one request. Streams the body both ways; never caches personalised responses. */
export async function proxyTagGateway(request, tagId, { gatewayPath = '/metrics', fetchImpl = fetch } = {}) {
  const method = request.method.toUpperCase();
  const init = { method, headers: tagGatewayHeaders(request.headers, tagId), redirect: 'manual' };
  if (method !== 'GET' && method !== 'HEAD') { init.body = request.body; init.duplex = 'half'; }
  try {
    const upstream = await fetchImpl(tagGatewayUrl(request.url, tagId, gatewayPath), init);
    const headers = new Headers(upstream.headers);
    headers.delete('content-encoding'); headers.delete('content-length'); headers.delete('transfer-encoding');
    headers.set('x-robots-tag', 'noindex, nofollow');
    return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers });
  } catch {
    return new Response('tag gateway unavailable', { status: 502, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' } });
  }
}
