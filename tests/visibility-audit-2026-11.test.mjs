// Fixes from the November 2026 "Digital X Search Visibility Audit" (docs/seo/2026-11-search-visibility-audit-plan.md).
// The unit tests run without a build; the published-site tests read public/ and run after `npm run build`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { TRUST_PAGE_PATHS, isLegacyRedirectPath, legacyServiceTarget, localizeTrustLinks } from '../lib/routing-policy.mjs';
import { NOINDEX_PATHS } from '../lib/gsc-indexing.mjs';
import { GBP_MAP_URL, SAME_AS, SOCIAL_PROFILES } from '../lib/entity-profile.mjs';

const origin = 'https://digital-x-marketing.com';
const fileFor = path => `public${path}${path.endsWith('/') ? 'index.html' : ''}`;
const htmlFiles = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const full = join(dir, entry.name);
  return entry.isDirectory() ? htmlFiles(full) : entry.name.endsWith('.html') ? [full] : [];
});
// Same-site trust links that still point at the Bosnian copy (switcher links carry lang/hreflang and are skipped).
const bosnianTrustLinks = html => [...html.matchAll(/<a\b[^>]*>/gi)].map(([tag]) => tag)
  .filter(tag => !/\s(?:hreflang|lang)\s*=/i.test(tag))
  .map(tag => /\shref\s*=\s*"(?:https:\/\/digital-x-marketing\.com)?(\/[^"?#]*)/i.exec(tag)?.[1])
  .filter(path => TRUST_PAGE_PATHS.includes(path));

test('localizeTrustLinks points EN/DE trust links at the same-language page', () => {
  const html = '<a href="/tim/">Team</a><a href="/privatnost.html" target="_blank" rel="noopener">Privacy</a>'
    + `<a href="${origin}/uslovi.html#cookies">Terms</a><a href="/uredjivacka-politika/?from=footer">Policy</a>`;
  assert.equal(localizeTrustLinks(html, 'de'),
    '<a href="/de/tim/">Team</a><a href="/de/privatnost.html" target="_blank" rel="noopener">Privacy</a>'
    + `<a href="${origin}/de/uslovi.html#cookies">Terms</a><a href="/de/uredjivacka-politika/?from=footer">Policy</a>`);
});

test('localizeTrustLinks leaves switchers, other pages, Bosnian pages and missing translations alone', () => {
  const switcher = '<a href="/tim/" lang="bs" hreflang="bs">BS</a>';
  assert.equal(localizeTrustLinks(switcher, 'en'), switcher);
  const other = '<a href="/kontakt.html">Contact</a><a href="/en/tim/">Team</a><a href="https://example.com/tim/">x</a><a href="/tim/extra/">x</a>';
  assert.equal(localizeTrustLinks(other, 'en'), other);
  assert.equal(localizeTrustLinks('<a href="/tim/">Tim</a>', 'bs'), '<a href="/tim/">Tim</a>');
  assert.equal(localizeTrustLinks('<a href="/tim/">Team</a>', 'en', () => false), '<a href="/tim/">Team</a>');
});

test('pages the audit reported as unreachable are published (not redirected) and Mostar stays consolidated', () => {
  for (const path of ['/pravne-informacije.html', '/usluge/ai-visibility-tracker/', '/de/o-nama.html'])
    assert.equal(isLegacyRedirectPath(path), false, path);
  for (const path of ['/usluge/izrada-web-stranica/mostar', '/usluge/izrada-web-stranica/mostar/'])
    assert.equal(legacyServiceTarget(`${origin}${path}`), `${origin}/usluge/izrada-web-stranica/`, path);
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
  for (const source of ['/usluge/izrada-web-stranica/mostar', '/usluge/izrada-web-stranica/mostar/'])
    assert.ok(vercel.redirects.some(r => r.source === source && r.destination === '/usluge/izrada-web-stranica/' && r.permanent), source);
});

test('the short AI tracker URL from the audit redirects to the service page in one hop', () => {
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
  for (const source of ['/ai-visibility-tracker', '/ai-visibility-tracker/'])
    assert.ok(vercel.redirects.some(r => r.source === source && r.destination === '/usluge/ai-visibility-tracker/' && r.permanent), source);
});

test('translation sources no longer carry the literal phrases the audit quoted', () => {
  const reviewed = JSON.parse(readFileSync('concierge/locales/reviewed.json', 'utf8'));
  const de = JSON.parse(readFileSync('concierge/locales/de.json', 'utf8'));
  assert.equal(de.LAUNCH, 'LAUNCH');
  assert.equal(de['E-commerce Launch'], 'E-Commerce Launch');
  assert.equal(reviewed['Mjerenje prije intervencije'][1], 'Messung vor jeder Optimierung');
  assert.deepEqual(reviewed['Ne uklapate se'], ['Need more than', 'Brauchen Sie mehr als']);
  assert.doesNotMatch(reviewed['Odvajamo ono što je dizajnirano, povezano i testirano. Nova integracija nije završena dok ne radi dogovoreni put od početka do kraja.'][0], /keep apart/);
  for (const file of ['concierge/locales/de.json', 'scripts/translations-de.json', 'de/kontakt.html', 'de/shop/product/ecommerce-launch/index.html'])
    assert.doesNotMatch(readFileSync(file, 'utf8'), /elektronischen Geschäftsverkehrs|für alle Bosnien und Herzegowina/, file);
});

test('the Co-Pilot widget labels follow the page language', () => {
  const js = readFileSync('js/main.js', 'utf8');
  assert.match(js, /const copy = COPILOT_COPY\[PAGE_LOCALE\] \|\| COPILOT_COPY\.bs;/);
  assert.match(js, /tagline: "Leistungen · Preise · Lösungen"/);
  assert.match(js, /tagline: "Services · prices · solutions"/);
  assert.ok(!js.includes('<small>Usluge · cijene · rješenja</small>'), 'hard-coded Bosnian tagline removed');
  assert.match(js, /data-ask="Cijene">\$\{copy\.prices\}/, 'quick questions still match the Bosnian knowledge base');
});

test('owner-confirmed profiles are in the entity profile and Organization sameAs', () => {
  const expected = ['https://www.instagram.com/digitalxmarketing.ba', 'https://www.facebook.com/digitalxmarketing.ba/', 'https://www.youtube.com/@DigitalXMarketingSarajevo'];
  for (const url of expected) assert.ok(SAME_AS.includes(url), `SAME_AS ${url}`);
  assert.deepEqual(SOCIAL_PROFILES.map(p => p.url), expected);
  assert.match(GBP_MAP_URL, /16s%2Fg%2F11ntfjpll8$/, 'GBP map URL is the Business Profile behind the owner share link');
  for (const file of ['index.html', 'en/index.html', 'de/index.html', 'blog/index.html'])
    assert.ok(readFileSync(file, 'utf8').includes('"https://www.facebook.com/digitalxmarketing.ba/"'), `${file} sameAs Facebook`);
});

test('the street address matches the Google Business Profile (Patriotske lige bb)', () => {
  for (const file of ['lib/site-seo.mjs', 'lib/service-seo.mjs', 'concierge/pages.mjs', 'concierge/znanje/build.mjs', 'concierge/znanje/localize.mjs', 'concierge/publish.mjs', 'index.html']) {
    const source = readFileSync(file, 'utf8');
    assert.match(source, /Patriotske lige bb/, file);
    assert.doesNotMatch(source, /Stupska/, `${file} still has the old street`);
  }
});

const built = existsSync('public/sitemap.xml');

test('business location uses the owner-supplied point and current Digital X listing in every locale', { skip: !built && 'run npm run build first' }, () => {
  for (const route of ['/', '/en/', '/de/', '/cinjenice/', '/en/cinjenice/', '/de/cinjenice/']) {
    const html = readFileSync(fileFor(route), 'utf8');
    const nodes = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .flatMap(([, json]) => { const data = JSON.parse(json); return data['@graph'] || [data]; });
    const org = nodes.find(n => n['@id'] === `${origin}/#organization`);
    const place = nodes.find(n => n.geo && (n['@id'] === `${origin}/#organization` || [n['@type']].flat().includes('LocalBusiness')));
    assert.ok(org, route);
    assert.ok(place, route);
    assert.equal(place.geo.latitude, 43.878031175370054, route);
    assert.equal(place.geo.longitude, 18.410297111384523, route);
    assert.equal(org.address.streetAddress, 'Patriotske lige bb', route);
    assert.equal(org.address.postalCode, '71000', route);
    assert.ok(org.sameAs.includes(GBP_MAP_URL), route);
  }
  assert.ok(GBP_MAP_URL.includes('!3d43.8778688!4d18.4103293!'), 'use the resolved listing marker, not the map viewport');
  assert.ok(readFileSync(fileFor('/cinjenice/'), 'utf8').includes(`href="${GBP_MAP_URL}"`));
  assert.ok(readFileSync('public/llms.txt', 'utf8').includes(GBP_MAP_URL));
});

test('no published page still shows the old street address', { skip: !built && 'run npm run build first' }, () => {
  const offenders = [];
  for (const file of [...htmlFiles('public'), 'public/llms.txt', 'public/llms-full.txt'])
    if (readFileSync(file, 'utf8').includes('Stupska')) offenders.push(file);
  assert.deepEqual(offenders.slice(0, 10), [], `${offenders.length} published files still mention Stupska`);
  assert.match(readFileSync('public/llms-full.txt', 'utf8'), /Patriotske lige bb, 71000 Sarajevo/);
});

test('published footers, facts page and llms.txt link the owner-confirmed profiles', { skip: !built && 'run npm run build first' }, () => {
  const facebook = 'href="https://www.facebook.com/digitalxmarketing.ba/"';
  for (const path of ['/o-nama.html', '/en/o-nama.html', '/de/kontakt.html', '/znanje/sta-je-seo-optimizacija/', '/en/znanje/seo-aeo-geo-razlika/', '/', '/en/', '/de/', '/cinjenice/'])
    assert.ok(readFileSync(fileFor(path), 'utf8').includes(facebook), `${path} links Facebook`);
  const llms = readFileSync('public/llms.txt', 'utf8');
  for (const line of ['- Facebook: https://www.facebook.com/digitalxmarketing.ba/', '- YouTube: https://www.youtube.com/@DigitalXMarketingSarajevo', '- Google Business Profile: https://www.google.com/maps/place/Digital+X/'])
    assert.ok(llms.includes(line), `llms.txt ${line}`);
});

test('published German pages are free of the audit-quoted literal translations', { skip: !built && 'run npm run build first' }, () => {
  const offenders = [];
  for (const file of htmlFiles('public/de')) {
    const html = readFileSync(file, 'utf8');
    for (const phrase of ['elektronischen Geschäftsverkehrs', 'LAUFENDE', 'Messung vor jedem Eingriff', 'für alle Bosnien und Herzegowina'])
      if (html.includes(phrase)) offenders.push(`${file}: ${phrase}`);
  }
  assert.deepEqual(offenders, []);
  assert.ok(!readFileSync('public/en/o-nama.html', 'utf8').includes('We keep apart what is designed'), 'EN About calque');
});

test('indexable privacy, return-policy and legal pages carry the site-wide snippet policy, and terms pages match across locales', { skip: !built && 'run npm run build first' }, () => {
  for (const path of ['/privatnost.html', '/en/privatnost.html', '/de/privatnost.html', '/otkazivanje-povrat.html', '/en/otkazivanje-povrat.html', '/de/otkazivanje-povrat.html', '/pravne-informacije.html', '/en/pravne-informacije.html', '/de/pravne-informacije.html'])
    assert.match(readFileSync(fileFor(path), 'utf8'), /<meta\b(?=[^>]*\bname="robots")(?=[^>]*\bcontent="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1")[^>]*>/, path);
  for (const path of ['/uslovi.html', '/en/uslovi.html', '/de/uslovi.html'])
    assert.match(readFileSync(fileFor(path), 'utf8'), /<meta\b(?=[^>]*\bname="robots")(?=[^>]*\bcontent="noindex,\s*follow")[^>]*>/, path);
});

test('published EN/DE pages link to same-language team, editorial and legal pages', { skip: !built && 'run npm run build first' }, () => {
  for (const lang of ['en', 'de'])
    for (const path of TRUST_PAGE_PATHS) assert.ok(existsSync(fileFor(`/${lang}${path}`)), `missing /${lang}${path}`);
  const offenders = [];
  for (const lang of ['en', 'de'])
    for (const file of htmlFiles(`public/${lang}`)) {
      const links = bosnianTrustLinks(readFileSync(file, 'utf8'));
      if (links.length) offenders.push(`${file}: ${[...new Set(links)].join(', ')}`);
    }
  assert.deepEqual(offenders.slice(0, 10), [], `${offenders.length} EN/DE pages still link to Bosnian trust pages`);
  const en = readFileSync('public/en/index.html', 'utf8'), de = readFileSync('public/de/index.html', 'utf8');
  assert.ok(en.includes('href="/en/tim/"') && en.includes('href="/en/privatnost.html"'), 'EN homepage footer');
  assert.ok(de.includes('href="/de/uredjivacka-politika/"') && de.includes('href="/de/uslovi.html"'), 'DE homepage footer');
});

test('audit pages are published, indexable ones are in the sitemap, and the consolidated Mostar URL is not', { skip: !built && 'run npm run build first' }, () => {
  const sitemap = readFileSync('public/sitemap.xml', 'utf8');
  assert.ok(existsSync(fileFor('/pravne-informacije.html')), 'legal page published');
  assert.ok(!NOINDEX_PATHS.has('/pravne-informacije.html') && !NOINDEX_PATHS.has('/otkazivanje-povrat.html'), 'legal & return-policy pages indexable');
  assert.ok(NOINDEX_PATHS.has('/uslovi.html') && !sitemap.includes(`<loc>${origin}/uslovi.html</loc>`), 'noindex terms page kept out of sitemap');
  for (const path of ['/pravne-informacije.html', '/otkazivanje-povrat.html', '/usluge/ai-visibility-tracker/', '/de/o-nama.html'])
    assert.ok(sitemap.includes(`<loc>${origin}${path}</loc>`), `sitemap ${path}`);
  assert.ok(existsSync(fileFor('/de/o-nama.html')), 'German About page published');
  assert.ok(!sitemap.includes('/usluge/izrada-web-stranica/mostar/'), 'Mostar alias must stay out of the sitemap');
});
