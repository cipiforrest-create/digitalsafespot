import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { hashValue, normalizeEmail, normalizeEmailForGoogle, normalizePhone, normalizePhoneForGoogle, normalizeName, sha256Hex } from '../tracking/hash';
import { readAttribution, mergeAttribution, fbcValue, readCookie } from '../tracking/attribution';
import { buildDataLayerEvent, currencyForPath, makeEventId } from '../tracking/datalayer';
import { hashUser, hashUserForGoogle, linkIntent, metaAllowed, serviceFromPath, splitName } from '../tracking/track';
import { META_EVENT } from '../tracking/types';
// @ts-expect-error Plain ESM module shared with the build/edge middleware; no type declarations.
import { injectTracking, stripLegacyTracking, trackingConfigFromEnv, trackingHead } from '../../lib/tracking-head.mjs';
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
  assert.deepEqual(google, { sha256_email_address: sha('ab@gmail.com'), sha256_phone_number: sha('+38761123456'), address: { sha256_first_name: sha('ana') } });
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
  assert.deepEqual(META_EVENT, { page_view: 'PageView', generate_lead: 'Lead', schedule_meeting: 'Schedule', contact_click: 'Contact', view_service: 'ViewContent' });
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
  assert.match(head, /analytics_storage:g/); assert.doesNotMatch(head, /googletagmanager\.com\/gtm\.js/);
  assert.match(trackingHead({ ...cfg, strict: true }), /var d='denied'/);
  const legacy = `<!DOCTYPE html><html><head><meta charset="UTF-8">
<!-- Consent Mode v2 default (before GTM) --><script>window.dataLayer=window.dataLayer||[];gtag('consent','default',{});</script>
<script>(function(w,d,s,l,i){j.src='https://www.googletagmanager.com/gtm.js?id='+i;})(window,document,'script','dataLayer','GTM-5JT2X695');</script>
<title>x</title></head><body><noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5JT2X695" height="0" width="0"></iframe></noscript><p>ok</p></body></html>`;
  const out = injectTracking(legacy, cfg);
  assert.doesNotMatch(out, /GTM-5JT2X695|Consent Mode v2 default/);
  assert.equal(out.match(/dx-tracking-head/g)!.length, 1);
  assert.equal(out.match(/ns\.html\?id=GTM-MRZ2SZT7/g)!.length, 1);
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
  assert.equal(h.get('host'), null); assert.equal(h.get('cookie'), '_ga=1'); assert.equal(h.get('x-gtg-tag-id'), 'GTM-MRZ2SZT7');
  let seen = '';
  const res = await proxyTagGateway(new Request('https://digital-x-marketing.com/metrics/healthy'), 'GTM-MRZ2SZT7', { fetchImpl: async (url: string) => { seen = url; return new Response('ok'); } });
  assert.equal(seen, 'https://gtm-mrz2szt7.fps.goog/metrics/healthy'); assert.equal(await res.text(), 'ok');
  const down = await proxyTagGateway(new Request('https://digital-x-marketing.com/metrics/'), 'GTM-MRZ2SZT7', { fetchImpl: async () => { throw new Error('x'); } });
  assert.equal(down.status, 502);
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
