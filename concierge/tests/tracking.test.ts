import { readFileSync as readFileSyncForConsent } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { callingCode, hashValue, normalizeEmail, normalizeEmailForGoogle, normalizeNameForGoogle, normalizePhone, normalizePhoneForGoogle, normalizeName, sha256Hex } from '../tracking/hash';
import { readAttribution, mergeAttribution, fbcValue, readCookie } from '../tracking/attribution';
import { buildDataLayerEvent, currencyForPath, makeEventId } from '../tracking/datalayer';
import { createTracker, hashUser, hashUserForGoogle, linkIntent, metaAllowed, serviceFromPath, splitName } from '../tracking/track';
import { META_EVENT } from '../tracking/types';
// @ts-expect-error Plain ESM module shared with the build/edge middleware; no type declarations.
import { injectTracking, stripLegacyTracking, trackingConfigFromEnv, trackingHead } from '../../lib/tracking-head.mjs';
// @ts-expect-error -- plain JS module
import { consentRegion, withConsentRegion } from '../../lib/consent-region.mjs';
// @ts-expect-error Plain ESM module shared with the build/edge middleware; no type declarations.
import { isTagGatewayPath, proxyTagGateway, tagGatewayHeaders, tagGatewayUrl } from '../../lib/tag-gateway.mjs';
// @ts-expect-error Plain ESM module shared with the build/edge middleware; no type declarations.
import { buildContainer } from '../tracking/gtm-container.mjs';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const capi = require('../../api/capi.js');

const sha = (v: string) => createHash('sha256').update(v).digest('hex');

test('normalisation and SHA-256 match Meta and Google rules', async () => {
  assert.equal(normalizeEmail('  Ana.Test@Gmail.COM '), 'ana.test@gmail.com');
  assert.equal(normalizeEmailForGoogle(' Ana.Test@Gmail.com'), 'anatest@gmail.com');
  assert.equal(normalizeEmailForGoogle('Ana.Test+oglas@googlemail.com'), 'anatest@googlemail.com');
  assert.equal(normalizeEmailForGoogle('ana.test+oglas@firma.ba'), 'ana.test+oglas@firma.ba', 'only Gmail drops dots and suffixes');
  assert.equal(normalizeNameForGoogle(' Ćorić-Šehić 2'), 'ćorićšehić');
  assert.equal(normalizePhone('0170 1234567', callingCode('DE')), '491701234567');
  assert.equal(normalizePhone('06 1234', callingCode('IT')), '', 'unknown trunk rule: no guess');
  assert.equal(normalizePhone('061 123-456'), '38761123456');
  assert.equal(normalizePhone('+387 61 123 456'), '38761123456');
  assert.equal(normalizePhone('0049 170 1234567'), '491701234567');
  assert.equal(normalizePhoneForGoogle('061 123 456'), '+38761123456');
  assert.equal(normalizeName(' Šejla '), 'sejla');
  assert.equal(await sha256Hex('abc'), sha('abc'));
  assert.equal(await hashValue('', normalizeEmail), undefined);
  assert.equal(await hashValue(sha('x'), normalizeEmail), sha('x'), 'existing digests pass through');
  const meta = await hashUser({ email: 'A@b.com', phone: '061 123 456', firstName: 'Ana', lastName: 'Ćorić', externalId: 'VID-1' });
  assert.deepEqual(meta, { em: sha('a@b.com'), ph: sha('38761123456'), fn: sha('ana'), ln: sha('coric'), external_id: sha('vid-1') });
  const google = await hashUserForGoogle({ email: 'A.b@gmail.com', phone: '061 123 456', firstName: 'Ana' });
  assert.deepEqual(google, { sha256_email_address: sha('ab@gmail.com'), sha256_phone_number: sha('+38761123456') }, 'a name without postal code and country is not sent');
  assert.deepEqual(await hashUserForGoogle({ phone: '061 123 456' }), {}, 'a phone alone is not sent');
  const order = { email: 'a@b.com', phone: '0170 1234567', firstName: 'Ana', lastName: 'Ćorić', street: ' Ulica  1 ', city: 'Berlin', postalCode: '10-115 ', country: 'DE' };
  assert.deepEqual((await hashUserForGoogle(order)).address, { sha256_first_name: sha('ana'), sha256_last_name: sha('ćorić'), sha256_street: sha('ulica 1'), city: 'berlin', postal_code: '10-115', country: 'DE' });
  assert.deepEqual(await hashUser(order), { em: sha('a@b.com'), ph: sha('491701234567'), fn: sha('ana'), ln: sha('coric'), ct: sha('berlin'), zp: sha('10115'), country: sha('de') });
  for (const v of [...Object.values(meta), google.sha256_email_address!, google.sha256_phone_number!]) assert.match(v, /^[a-f0-9]{64}$/);
  assert.deepEqual(splitName('Ana Marija Kovač'), { firstName: 'Ana', lastName: 'Marija Kovač' });
});

test('attribution keeps UTM and click IDs, last campaign wins, expires after 90 days', () => {
  const first = readAttribution(new URL('https://digital-x-marketing.com/?utm_source=google&utm_medium=cpc&gclid=G1&x=1'), 'https://google.com/');
  assert.deepEqual({ ...first }, { utm_source: 'google', utm_medium: 'cpc', gclid: 'G1', landing_page: 'https://digital-x-marketing.com/', referrer: 'https://google.com/' });
  const merged = mergeAttribution(null, first, new Date('2026-12-01T00:00:00Z'));
  assert.equal(mergeAttribution(merged, {}, new Date('2026-12-20T00:00:00Z')).gclid, 'G1', 'kept on later pages without parameters');
  assert.deepEqual(mergeAttribution(merged, {}, new Date('2027-04-01T00:00:00Z')), {}, 'expired');
  const next = mergeAttribution(merged, readAttribution(new URL('https://x.test/?fbclid=F9&utm_source=facebook')), new Date('2026-12-05T00:00:00Z'));
  assert.equal(next.utm_source, 'facebook'); assert.equal(next.fbclid, 'F9'); assert.equal(next.gclid, 'G1');
  assert.equal(next.fbclid_seen, '2026-12-05T00:00:00.000Z');
  assert.equal(readAttribution(new URL('https://x.test/?fbclid=' + 'f'.repeat(300))).fbclid!.length, 300, 'long click IDs are not cut');
  assert.match(fbcValue('F9', 1700000000000), /^fb\.1\.1700000000000\.F9$/);
  assert.equal(readCookie('a=1; _fbp=fb.1.1.2; b=2', '_fbp'), 'fb.1.1.2');
});

test('dataLayer event carries one event_id, currency per locale and hashed user data only', () => {
  const id = makeEventId('generate_lead', 1700000000000, () => '11112222-3333-4444-5555-666677778888');
  assert.equal(id, 'generate_lead.' + (1700000000000).toString(36) + '.1111222233334444');
  assert.equal(currencyForPath('/kontakt/'), 'BAM');
  assert.equal(currencyForPath('/en/contact/'), 'EUR');
  assert.equal(currencyForPath('/de/'), 'EUR');
  const e = buildDataLayerEvent({ event: 'generate_lead', eventId: id, attribution: { gclid: 'G1' }, location: { href: 'https://digital-x-marketing.com/kontakt/#f', pathname: '/kontakt/' }, title: 'Kontakt',
    value: 1, currency: 'BAM', params: { form_source: 'kontakt' }, user: { em: sha('a@b.com') }, googleUser: { sha256_email_address: sha('a@b.com') } });
  assert.equal(e.event_id, id); assert.equal(e.currency, 'BAM'); assert.equal(e.gclid, 'G1'); assert.equal(e.page_location, 'https://digital-x-marketing.com/kontakt/');
  assert.deepEqual(e.user_data, { sha256_email_address: sha('a@b.com') });
  assert.doesNotMatch(JSON.stringify(e), /a@b\.com/);
  const click = buildDataLayerEvent({ event: 'contact_click', eventId: 'contact_click.x', attribution: {}, location: { href: 'https://x.test/', pathname: '/' }, title: '', params: { contact_method: 'phone' } });
  assert.equal(click.contact_method, 'phone');
  for (const key of ['value', 'currency', 'form_source', 'service']) { assert.ok(key in click, key + ' is cleared'); assert.equal(click[key], undefined); }
  assert.deepEqual(META_EVENT, { page_view: 'PageView', generate_lead: 'Lead', schedule_meeting: 'Schedule', contact_click: 'Contact', view_service: 'ViewContent' });
});

/** Minimal browser for createTracker: records dataLayer pushes and Conversions API calls. */
function fakeBrowser(t: { after: (fn: () => void) => void }, href: string, stored: Record<string, string> = {}) {
  const url = new URL(href), jar: Record<string, string> = {}, target = new EventTarget(), capiCalls: { event_name: string; fbc?: string; user_data?: Record<string, string> }[] = [];
  const localStorage = { getItem: (k: string) => stored[k] ?? null, setItem: (k: string, v: string) => { stored[k] = v; } };
  const document = { referrer: '', title: 'T', documentElement: { lang: 'bs' }, get cookie() { return Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; '); }, set cookie(v: string) { const [pair] = v.split(';'); const i = pair.indexOf('='); jar[pair.slice(0, i)] = pair.slice(i + 1); } };
  const dataLayer: Record<string, unknown>[] = [];
  const push = (e: Record<string, unknown>) => { Array.prototype.push.call(dataLayer, e); (e.eventCallback as (() => void) | undefined)?.(); return dataLayer.length; };
  dataLayer.push = push as typeof dataLayer.push;
  const window = Object.assign(target, { dataLayer });
  const globals: Record<string, unknown> = { window, document, localStorage, location: url, fetch: async (_u: string, init: RequestInit) => { capiCalls.push(JSON.parse(String(init.body))); return new Response('{}'); } };
  const before = Object.fromEntries(Object.keys(globals).map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  for (const [k, value] of Object.entries(globals)) Object.defineProperty(globalThis, k, { value, configurable: true, writable: true });
  t.after(() => { for (const [k, d] of Object.entries(before)) { if (d) Object.defineProperty(globalThis, k, d); else delete (globalThis as Record<string, unknown>)[k]; } });
  const choose = (detail: string) => { stored['dx-consent'] = detail; window.dispatchEvent(new CustomEvent('dx:consent', { detail })); };
  return { dataLayer, jar, stored, capiCalls, choose, settle: () => new Promise(r => setTimeout(r, 30)) };
}
const trackerConfig = (strict: boolean) => ({ gtmId: 'GTM-X', pixelId: '1167934509327239', strict, capiPath: '/api/capi' });

test('strict consent: nothing is stored or sent before the choice, then the landing page is measured once', async t => {
  const b = fakeBrowser(t, 'https://digital-x-marketing.com/?utm_source=fb&fbclid=F1');
  const tracker = createTracker(trackerConfig(true));
  void tracker.pageView(); await b.settle();
  assert.equal(b.dataLayer.length, 0); assert.equal(b.capiCalls.length, 0); assert.deepEqual(b.jar, {}); assert.deepEqual(b.stored, {});
  assert.deepEqual(tracker.leadTracking('generate_lead.12345678'), { event_id: 'generate_lead.12345678', consent: 'not_chosen', page: 'https://digital-x-marketing.com/' });
  b.choose('all'); await b.settle();
  assert.deepEqual(b.dataLayer.map(e => e.event), ['page_view']); assert.equal(b.dataLayer[0].page_location, 'https://digital-x-marketing.com/?utm_source=fb&fbclid=F1');
  assert.deepEqual(b.capiCalls.map(c => c.event_name), ['page_view']); assert.match(b.capiCalls[0].fbc!, /^fb\.1\.\d{13}\.F1$/); assert.match(b.jar._fbp, /^fb\.1\./);
  assert.match(b.stored.dx_attribution, /"fbclid":"F1"/);
  b.choose('all'); await b.settle();
  assert.equal(b.dataLayer.length, 1, 'a second choice does not repeat the page view');
});

test('strict consent: a refusal gives one consent-denied page view, no Meta, and no campaign data with the lead', async t => {
  const b = fakeBrowser(t, 'https://digital-x-marketing.com/?gclid=G1');
  const tracker = createTracker(trackerConfig(true));
  void tracker.pageView(); b.choose('denied'); await b.settle();
  assert.equal(b.dataLayer.length, 1); assert.equal(b.dataLayer[0].meta_user_data, undefined);
  assert.equal(b.capiCalls.length, 0); assert.deepEqual(b.jar, {}); assert.deepEqual(Object.keys(b.stored), ['dx-consent']);
  assert.deepEqual(Object.keys(tracker.leadTracking()).sort(), ['consent', 'event_id', 'page']);
});

test('strict consent: analytics only keeps the campaign but not the ad click IDs', async t => {
  const b = fakeBrowser(t, 'https://digital-x-marketing.com/?utm_source=google&gclid=G1&fbclid=F1', { 'dx-consent': 'analytics' });
  const lead = createTracker(trackerConfig(true)).leadTracking();
  assert.equal(lead.attribution!.utm_source, 'google');
  for (const key of ['gclid', 'fbclid', 'fbclid_seen']) assert.ok(!(key in lead.attribution!), key);
  assert.equal(lead.fbc, undefined); assert.deepEqual(b.jar, {});
});

test('default mode: click ID from an earlier page rebuilds _fbc, and lead, GTM and CAPI share one event_id', async t => {
  const seen = new Date(Date.now() - 86_400_000).toISOString();
  const b = fakeBrowser(t, 'https://digital-x-marketing.com/kontakt.html', { dx_attribution: JSON.stringify({ utm_source: 'fb', fbclid: 'F1', gclid: 'G1', fbclid_seen: seen, first_seen: seen }) });
  b.jar._ga = 'GA1.1.111.222';
  const tracker = createTracker(trackerConfig(false)), lead = tracker.leadTracking();
  assert.equal(lead.fbc, `fb.1.${Date.parse(seen)}.F1`); assert.equal(lead.ga_client_id, '111.222'); assert.equal(lead.attribution!.gclid, 'G1');
  await tracker.trackLead({ formSource: 'kontakt', email: 'a@b.com', eventId: lead.event_id }); await b.settle();
  assert.equal(b.dataLayer[0].event_id, lead.event_id); assert.equal(b.capiCalls[0].fbc, lead.fbc);
  assert.equal((b.capiCalls[0] as { event_id?: string }).event_id, lead.event_id);
  assert.doesNotMatch(JSON.stringify([b.dataLayer, b.capiCalls]), /a@b\.com/);
});

test('shop order: the full value is reported once, on purchase, after the customer data', async () => {
  const { readFileSync } = await import('node:fs');
  const html = readFileSync('concierge/checkout-pages.mjs', 'utf8');
  const lead = html.match(/await window\.DXTracking\.trackLead\(\{[\s\S]*?\}\)/)![0];
  assert.doesNotMatch(lead, /\bvalue:/); assert.match(lead, /postalCode: payload\.postal, country: payload\.country/);
  assert.ok(html.indexOf("event: 'purchase'") > html.indexOf(lead));
});

test('security policy lets Google and Meta measurement through on every rule', async () => {
  const { readFileSync } = await import('node:fs');
  const rules = (JSON.parse(readFileSync('vercel.json', 'utf8')).headers as { headers: { key: string; value: string }[] }[]).flatMap(r => r.headers).filter(h => h.key === 'Content-Security-Policy').map(h => h.value);
  assert.equal(rules.length, 6);
  for (const csp of rules) {
    const part = (name: string) => csp.split(';').map(s => s.trim()).find(s => s.startsWith(name + ' ')) || '';
    for (const origin of ['https://*.google.com', 'https://*.g.doubleclick.net', 'https://ad.doubleclick.net', 'https://www.facebook.com']) assert.ok(part('connect-src').split(' ').includes(origin), origin);
    assert.ok(part('form-action').includes('https://www.facebook.com')); assert.ok(part('frame-src').includes('https://www.facebook.com'));
    assert.doesNotMatch(part('script-src'), /unsafe-eval'(?<!wasm-unsafe-eval')/);
  }
});

test('link intents and service pages', () => {
  assert.deepEqual(linkIntent('tel:+38761123456'), { kind: 'contact', method: 'phone' });
  assert.deepEqual(linkIntent('mailto:x@y.z'), { kind: 'contact', method: 'email' });
  assert.deepEqual(linkIntent('https://wa.me/38761123456'), { kind: 'contact', method: 'whatsapp' });
  assert.deepEqual(linkIntent('https://calendly.com/digitalx/30min'), { kind: 'schedule' });
  assert.equal(linkIntent('/kontakt/'), null);
  assert.equal(serviceFromPath('/usluge/web-dizajn/'), 'web-dizajn');
  assert.equal(serviceFromPath('/en/shop/product/seo-aeo/'), 'seo-aeo');
  assert.equal(serviceFromPath('/blog/x/'), null);
  assert.equal(metaAllowed(false, null), true, 'no consent gating by default');
  assert.equal(metaAllowed(true, 'analytics'), false);
  assert.equal(metaAllowed(true, 'all'), true);
});

test('tracking head: consent defaults before GTM, first-party gateway, idempotent, legacy container removed', () => {
  const cfg = trackingConfigFromEnv({});
  assert.deepEqual(cfg, { gtmId: 'GTM-MRZ2SZT7', pixelId: '1167934509327239', gatewayPath: '/metrics', strict: false });
  assert.equal(trackingConfigFromEnv({ NEXT_PUBLIC_STRICT_CONSENT: '1' }).strict, true);
  assert.throws(() => trackingConfigFromEnv({ NEXT_PUBLIC_GTM_ID: 'bad' }));
  const head = trackingHead(cfg);
  assert.ok(head.indexOf("gtag('consent','default'") < head.indexOf("'/metrics/?id='"), 'consent default comes first');
  assert.match(head, /analytics_storage:d/); assert.doesNotMatch(head, /googletagmanager\.com\/gtm\.js/);
  assert.match(trackingHead({ ...cfg, strict: true }), /var d='denied'/);
  const legacy = `<!DOCTYPE html><html><head><meta charset="UTF-8">
<!-- Consent Mode v2 default (before GTM) --><script>window.dataLayer=window.dataLayer||[];gtag('consent','default',{});</script>
<script>(function(w,d,s,l,i){j.src='https://www.googletagmanager.com/gtm.js?id='+i;})(window,document,'script','dataLayer','GTM-5JT2X695');</script>
<title>x</title></head><body><noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5JT2X695" height="0" width="0"></iframe></noscript><p>ok</p></body></html>`;
  const out = injectTracking(legacy, cfg);
  assert.doesNotMatch(out, /GTM-5JT2X695|Consent Mode v2 default/);
  assert.equal(out.match(/dx-tracking-head/g)!.length, 1);
  assert.doesNotMatch(out, /googletagmanager\.com\/ns\.html/);
  assert.equal(injectTracking(out, cfg), out, 'idempotent');
  assert.equal(injectTracking('<p>fragment</p>', cfg), '<p>fragment</p>');
  assert.equal(stripLegacyTracking('<p>x</p>'), '<p>x</p>');
});

test('tag gateway proxies /metrics to the fps.goog origin with Vercel geo headers and drops spoofed ones', async () => {
  assert.ok(isTagGatewayPath('/metrics')); assert.ok(isTagGatewayPath('/metrics/g/collect')); assert.ok(!isTagGatewayPath('/metricsx'));
  assert.equal(tagGatewayUrl('https://digital-x-marketing.com/metrics', 'GTM-MRZ2SZT7'), 'https://gtm-mrz2szt7.fps.goog/metrics/');
  assert.equal(tagGatewayUrl('https://digital-x-marketing.com/metrics/?id=GTM-MRZ2SZT7', 'GTM-MRZ2SZT7'), 'https://gtm-mrz2szt7.fps.goog/metrics/?id=GTM-MRZ2SZT7');
  const h = tagGatewayHeaders(new Headers({ host: 'digital-x-marketing.com', 'x-forwarded-country': 'US', 'x-vercel-ip-country': 'ba', 'x-vercel-ip-country-region': 'bih', 'x-real-ip': '1.2.3.4', cookie: '_ga=1' }), 'GTM-MRZ2SZT7');
  assert.equal(h.get('x-forwarded-country'), 'BA'); assert.equal(h.get('x-forwarded-countryregion'), 'BA-BIH'); assert.equal(h.get('x-forwarded-for'), '1.2.3.4');
  assert.equal(h.get('host'), null); assert.equal(h.get('cookie'), '_ga=1'); assert.equal(h.get('x-gtg-tag-id'), null);
  let seen = '';
  const res = await proxyTagGateway(new Request('https://digital-x-marketing.com/metrics/healthy'), 'GTM-MRZ2SZT7', { fetchImpl: async (url: string) => { seen = url; return new Response('ok'); } });
  assert.equal(seen, 'https://gtm-mrz2szt7.fps.goog/metrics/healthy'); assert.equal(await res.text(), 'ok');
  assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
  const down = await proxyTagGateway(new Request('https://digital-x-marketing.com/metrics/'), 'GTM-MRZ2SZT7', { fetchImpl: async () => { throw new Error('x'); } });
  assert.equal(down.status, 502);
  assert.equal(down.headers.get('x-robots-tag'), 'noindex, nofollow');
});

function invokeCapi(body: unknown, headers: Record<string, string> = {}) {
  const req = Object.assign(new EventEmitter(), { method: 'POST', body, headers: { host: 'digital-x-marketing.com', origin: 'https://digital-x-marketing.com', 'user-agent': 'UA', 'x-forwarded-for': '9.9.9.9, 10.0.0.1', ...headers } });
  return new Promise<{ status: number; body: Record<string, unknown> }>(resolve => {
    let status = 200;
    const res = { setHeader() {}, status(s: number) { status = s; return res; }, json(b: Record<string, unknown>) { resolve({ status, body: b }); } };
    void capi(req, res);
  });
}
const leadBody = (extra: Record<string, unknown> = {}) => ({ event_name: 'generate_lead', event_id: 'generate_lead.abc.1234567890abcdef', event_time: Math.floor(Date.now() / 1000),
  event_source_url: 'https://digital-x-marketing.com/kontakt/', value: 1, currency: 'BAM', custom_data: { form_source: 'kontakt' }, user_data: { em: 'Ana@Example.com', ph: sha('38761123456') }, ...extra });

test('CAPI relay: same event_id, server-side hashing, never leaks the token', async (t) => {
  const TOKEN = 'EAA-unit-test-secret-token';
  process.env.META_CAPI_ACCESS_TOKEN = TOKEN; process.env.META_CAPI_TEST_EVENT_CODE = 'TEST123'; delete process.env.META_CAPI_API_VERSION;
  const sent: { url: string; body: { data: Record<string, unknown>[]; access_token: string; test_event_code?: string } }[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => { sent.push({ url, body: JSON.parse(String(init.body)) }); return new Response('{"events_received":1}', { status: 200 }); });
  const ok = await invokeCapi(leadBody(), { cookie: '_fbp=fb.1.1700000000000.12345; _fbc=fb.1.1700000000000.AbC' });
  assert.equal(ok.status, 200); assert.equal(ok.body.event_id, 'generate_lead.abc.1234567890abcdef');
  assert.equal(sent[0].url, 'https://graph.facebook.com/v25.0/1167934509327239/events');
  const ev = sent[0].body.data[0] as { event_name: string; event_id: string; action_source: string; user_data: Record<string, unknown>; custom_data: Record<string, unknown> };
  assert.equal(ev.event_name, 'Lead'); assert.equal(ev.event_id, 'generate_lead.abc.1234567890abcdef'); assert.equal(ev.action_source, 'website');
  assert.deepEqual(ev.user_data.em, [sha('ana@example.com')], 'raw email is hashed before it leaves');
  assert.deepEqual(ev.user_data.ph, [sha('38761123456')]);
  assert.equal(ev.user_data.client_ip_address, '9.9.9.9'); assert.equal(ev.user_data.client_user_agent, 'UA');
  assert.equal(ev.user_data.fbp, 'fb.1.1700000000000.12345'); assert.equal(ev.user_data.fbc, 'fb.1.1700000000000.AbC');
  assert.deepEqual(ev.custom_data, { form_source: 'kontakt', value: 1, currency: 'BAM' });
  assert.equal(sent[0].body.test_event_code, 'TEST123');
  assert.doesNotMatch(JSON.stringify(sent[0].body.data), /ana@example\.com/i);
  assert.doesNotMatch(JSON.stringify(ok.body), new RegExp(TOKEN));

  // Meta error: logged without the token.
  const logs: string[] = [];
  t.mock.method(console, 'error', (...a: unknown[]) => { logs.push(a.join(' ')); });
  t.mock.method(globalThis, 'fetch', async () => new Response(`{"error":{"message":"Invalid OAuth access token ${TOKEN}","fbtrace_id":"x"}} access_token=${TOKEN}`, { status: 400 }));
  const bad = await invokeCapi(leadBody());
  assert.equal(bad.status, 502); assert.ok(logs.length);
  for (const line of logs) assert.doesNotMatch(line, new RegExp(TOKEN));
  t.mock.method(globalThis, 'fetch', async () => { throw new Error(`connect failed ${TOKEN}`); });
  await invokeCapi(leadBody());
  for (const line of logs) assert.doesNotMatch(line, new RegExp(TOKEN));
  assert.equal(capi.scrub(`x ${TOKEN} access_token=abc`, TOKEN), 'x [redacted] access_token=[redacted]');
  delete process.env.META_CAPI_TEST_EVENT_CODE;
});

test('CAPI relay validates input and stays quiet when not configured', async () => {
  process.env.META_CAPI_ACCESS_TOKEN = 'x';
  assert.equal((await invokeCapi(leadBody({ event_name: 'purchase_now' }))).status, 400);
  assert.equal((await invokeCapi(leadBody({ event_id: 'x' }))).status, 400);
  assert.equal((await invokeCapi(leadBody({ event_source_url: 'https://evil.example/' }))).status, 400);
  assert.equal((await invokeCapi(leadBody(), { origin: 'https://evil.example' })).status, 403);
  delete process.env.META_CAPI_ACCESS_TOKEN;
  const off = await invokeCapi(leadBody());
  assert.equal(off.status, 202); assert.equal(off.body.configured, false);
  const ev = capi.buildServerEvent(leadBody({ event_time: 1 }), { host: 'digital-x-marketing.com' }, 1_800_000_000_000);
  assert.equal(ev.event_time, 1_800_000_000, 'stale times are replaced with now');
});

test('GTM container: tags read the same dataLayer keys, Ads uses hashed enhanced conversions, Meta dedups by event_id', () => {
  const c = buildContainer().containerVersion;
  assert.equal(c.container.publicId, 'GTM-MRZ2SZT7');
  const names = c.tag.map((t: { name: string }) => t.name);
  for (const n of ['Google Tag - GA4', 'Google Tag - Google Ads', 'Conversion Linker', 'GA4 - page_view', 'Google Ads - Conversion - Lead', 'Meta Pixel - Base (init + advanced matching)', 'Meta Pixel - Events (Lead, Contact, Schedule, ViewContent)']) assert.ok(names.includes(n), n);
  const json = JSON.stringify(c);
  assert.match(json, /G-TY8M7MTJLN/); assert.match(json, /"18400874265"/); assert.match(json, /1167934509327239/);
  assert.match(json, /eventID:\{\{DLV - event_id\}\}/);
  const lead = c.tag.find((t: { name: string }) => t.name === 'Google Ads - Conversion - Lead');
  const p = Object.fromEntries(lead.parameter.map((x: { key: string; value: string }) => [x.key, x.value]));
  assert.equal(p.orderId, '{{DLV - event_id}}'); assert.equal(p.enableEnhancedConversion, 'true'); assert.equal(p.cssProvidedEnhancedConversionValue, '{{UPD - Enhanced Conversions (hashed)}}');
  const varNames = new Set(c.variable.map((v: { name: string }) => v.name));
  for (const ref of json.match(/\{\{[^}]+\}\}/g)!) { const n = ref.slice(2, -2); if (!['_event', 'Event'].includes(n)) assert.ok(varNames.has(n), 'undefined variable ' + n); }
});

function headQueue(strict: boolean, value: string | null, blocked = false, cookie = 'dx_region=open') {
  const doc = trackingHead({ ...trackingConfigFromEnv({}), strict });
  const src = doc.match(/<script>([\s\S]+?)<\/script>/)![1];
  const log: string[] = [];
  const context: Record<string, unknown> = {
    dataLayer: [], localStorage: { getItem: () => { if (blocked) throw Error('blocked'); return value; } },
    addEventListener() {}, document: {
      cookie, readyState: 'loading', createElement: () => ({}),
      getElementsByTagName: () => [{ parentNode: { insertBefore: () => log.push('loader') } }],
    },
  };
  context.window = context;
  runInNewContext(src, context, { timeout: 300 });
  (context.__dxLoadGtm as () => void)();
  const rows = context.dataLayer as Array<Record<string, unknown>>;
  assert.equal(rows.at(-1)?.event, 'gtm.js');
  assert.deepEqual(log, ['loader']);
  const commands = rows.filter(row => row[0] === 'consent');
  assert.equal(commands[0][1], 'default');
  const signals = (row: Record<string, unknown>) => ['analytics_storage', 'ad_storage', 'ad_user_data', 'ad_personalization'].map(key => (row[2] as Record<string, string>)[key]);
  return { asked: context.__dxStrictConsent, strict: (context.__dxTrackingConfig as { strict: boolean }).strict, initial: signals(commands[0]), final: signals(commands.at(-1)!), count: commands.length };
}
const deniedSignals = Array(4).fill('denied');
test('EU, EEA, UK, Swiss and unknown visitors are asked first; everyone else is measured', () => {
  for (const code of ['DE', 'at', 'HR', 'SI', 'FR', 'NO', 'IS', 'LI', 'GB', 'CH', 'RE', '', null, undefined, 'XX', 'zzz']) assert.equal(consentRegion(code), 'ask', String(code));
  for (const code of ['BA', 'ba', 'RS', 'ME', 'MK', 'US', 'TR', 'CA', 'AU']) assert.equal(consentRegion(code), 'open', code);
  for (const cookie of ['', 'dx_region=ask', 'a=1; dx_region=ask', 'xdx_region=open', 'dx_region=opened']) {
    const q = headQueue(false, null, false, cookie);
    assert.equal(q.asked, true, cookie); assert.equal(q.strict, true); assert.deepEqual(q.final, deniedSignals); assert.equal(q.count, 1);
  }
  for (const cookie of ['dx_region=open', '_ga=1; dx_region=open; b=2']) {
    const q = headQueue(false, null, false, cookie);
    assert.equal(q.asked, false, cookie); assert.equal(q.strict, false); assert.deepEqual(q.final, Array(4).fill('granted'));
  }
  // A saved choice wins in both regions.
  assert.deepEqual(headQueue(false, 'all', false, 'dx_region=ask').final, Array(4).fill('granted'));
  assert.deepEqual(headQueue(false, 'denied', false, 'dx_region=open').final, deniedSignals);
});
test('the middleware marks pages only, keeps their headers and never sends the country', async () => {
  const mark = (path: string, country?: string, init: ResponseInit = {}) => withConsentRegion(new Response('x', init), new Request('https://digital-x-marketing.com' + path, { headers: country ? { 'x-vercel-ip-country': country } : {} }));
  const de = mark('/uslovi.html', 'DE', { headers: { 'x-middleware-next': '1' } });
  assert.equal(de.headers.get('x-middleware-next'), '1'); assert.equal(de.headers.get('set-cookie'), 'dx_region=ask; Path=/; Secure; SameSite=Lax');
  assert.match(mark('/', 'BA').headers.get('set-cookie')!, /^dx_region=open;/);
  assert.match(mark('/usluge/').headers.get('set-cookie')!, /^dx_region=ask;/);
  assert.equal(await mark('/', 'BA').text(), 'x');
  assert.equal(mark('/sitemap.xml', 'DE').headers.get('set-cookie'), null);
  assert.equal(withConsentRegion(new Response(null, { status: 301, headers: { location: '/' } }), new Request('https://digital-x-marketing.com/x')).headers.get('set-cookie'), null);
});
test('a visitor without a choice is measured from the start; an opt-in build keeps them denied', () => {
  assert.deepEqual(headQueue(false, null).final, Array(4).fill('granted'));
  assert.deepEqual(headQueue(true, null).final, deniedSignals);
  assert.equal(trackingConfigFromEnv({ DX_STRICT_CONSENT: '1' }).strict, true);
  assert.equal(trackingConfigFromEnv({ NEXT_PUBLIC_STRICT_CONSENT: '0' }).strict, false);
});
for (const strict of [false, true]) {
  for (const state of ['all', 'analytics', 'denied']) {
    test('saved ' + state + ' precedes the loader, strict=' + strict, () => {
      const q = headQueue(strict, state);
      assert.deepEqual(q.initial, deniedSignals);
      assert.equal(q.count, 2);
      assert.deepEqual(q.final, state === 'all' ? Array(4).fill('granted') : state === 'analytics' ? ['granted', 'denied', 'denied', 'denied'] : deniedSignals);
    });
  }
}
test('blocked, malformed and ambiguous legacy storage cannot become advertising permission', () => {
  for (const state of ['granted', 'unknown', '']) assert.deepEqual(headQueue(false, state).final, deniedSignals);
  assert.deepEqual(headQueue(false, null, true).final, deniedSignals);
});

for (const choice of ['denied','analytics']) {
  test('saved ' + choice + ' limits storage, event enrichment and CAPI in legacy mode', async t => {
    const b = fakeBrowser(t, 'https://digital-x-marketing.com/?utm_source=test&gclid=AD01&fbclid=AD02', { 'dx-consent': choice });
    const tracker = createTracker(trackerConfig(false));
    await tracker.pageView();
    await tracker.trackLead({ formSource: 'mock', email: 'qa@example.invalid' });
    assert.equal(b.capiCalls.length, 0);
    assert.deepEqual(b.jar, {});
    assert.ok(!b.stored.dx_vid);
    assert.doesNotMatch(JSON.stringify([b.stored, b.dataLayer, tracker.leadTracking()]), /AD01|AD02|user_data/);
    if (choice === 'analytics') assert.ok(b.stored.dx_attribution.includes('utm_source'));
    else assert.deepEqual(Object.keys(b.stored), ['dx-consent']);
  });
}
test('analytics only strips ad IDs from an old campaign before storage and event push', async t => {
  const b = fakeBrowser(t, 'https://digital-x-marketing.com/?gclid=NEW', {
    'dx-consent': 'analytics', dx_attribution: JSON.stringify({ utm_source: 'example', fbclid: 'OLD' })
  });
  const tracker = createTracker(trackerConfig(true));
  await tracker.pageView();
  assert.doesNotMatch(JSON.stringify([b.stored, b.dataLayer]), /OLD|NEW/);
  assert.equal(tracker.attribution.utm_source, 'example');
});
test('refusal in the same page takes precedence over previous permission', async t => {
  const b = fakeBrowser(t, 'https://digital-x-marketing.com/?fbclid=OLD', { 'dx-consent': 'all' });
  const tracker = createTracker(trackerConfig(false));
  await tracker.pageView();
  assert.equal(b.capiCalls.length, 1);
  b.choose('denied');
  await tracker.trackLead({ formSource: 'mock', email: 'qa@example.invalid' });
  assert.equal(b.capiCalls.length, 1);
  assert.doesNotMatch(JSON.stringify(b.dataLayer.at(-1)), /user_data|OLD/);
  assert.deepEqual(Object.keys(tracker.leadTracking()).sort(), ['consent', 'event_id', 'page']);
});

test('preference dialog persists analytics, all and refusal and announces each change', async t => {
  const b = fakeBrowser(t, 'https://digital-x-marketing.com/');
  const { applyConsent, getConsent } = await import('../client/dom');
  const tracker = createTracker(trackerConfig(true));
  Object.assign(window, { __dxTrackingConfig: trackerConfig(true), __dxStrictConsent: true });
  for (const choice of ['analytics', 'all', 'denied'] as const) {
    applyConsent(choice);
    const cmd = b.dataLayer.at(-1)!;
    assert.equal(cmd[1], 'update');
    const signals = cmd[2] as Record<string, string>;
    assert.equal(signals.analytics_storage, choice === 'denied' ? 'denied' : 'granted');
    for (const key of ['ad_storage', 'ad_user_data', 'ad_personalization']) assert.equal(signals[key], choice === 'all' ? 'granted' : 'denied');
    assert.equal(b.stored['dx-consent'], choice);
    assert.equal(getConsent(), choice);
    assert.equal(tracker.leadTracking().consent, choice);
  }
});

test('cookie notice control reopens after refusal without replaying the stored update', () => {
  const src = readFileSyncForConsent(new URL('../../js/consent.js', import.meta.url), 'utf8');
  const rows: Record<string, unknown>[] = [];
  let open = () => {};
  let click: (e: unknown) => void = () => {};
  let visible = false;
  let stored = 'denied';
  const doc = {
    documentElement: { lang: 'bs' },
    querySelectorAll: () => [{ addEventListener: (_: string, fn: () => void) => { open = fn; } }],
    querySelector: () => visible,
    getElementById: () => null,
    createElement: () => ({ setAttribute() {}, remove() { visible = false; }, addEventListener(_: string, fn: typeof click) { click = fn; } }),
    head: { appendChild() {} }, body: { appendChild() { visible = true; } },
  };
  const win = { __dxStrictConsent: true, dataLayer: rows, dispatchEvent() {} };
  runInNewContext(src, { window: win, document: doc, CustomEvent, localStorage: {
    getItem: () => stored, setItem: (_: string, value: string) => { stored = value; },
  } }, { timeout: 300 });
  assert.equal(visible, false);
  assert.equal(rows.length, 0);
  for (const next of ['analytics', 'all', 'denied']) {
    open();
    assert.equal(visible, true);
    click({ target: { closest: () => ({ getAttribute: () => next }) } });
    assert.equal(visible, false);
    assert.equal(stored, next);
  }
  assert.equal(rows.filter(row => row[1] === 'update').length, 3);
});

test('a withdrawal during hashing prevents enriched data and CAPI for that event', async t => {
  const b = fakeBrowser(t, 'https://digital-x-marketing.com/?fbclid=OLD', { 'dx-consent': 'all' });
  const tracker = createTracker(trackerConfig(false));
  const lead = tracker.trackLead({ formSource: 'mock', email: 'test@example.invalid' });
  b.choose('denied');
  await lead;
  assert.equal(b.capiCalls.length, 0);
  assert.doesNotMatch(JSON.stringify(b.dataLayer), /OLD|user_data/);
});
