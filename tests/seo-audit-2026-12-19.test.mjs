// Regression tests for the 2026-12-19 Technical/Semantic/AEO/GEO/International SEO audit.
// Published-page assertions read public/, so run `npm run build` before `node --test tests/*.test.mjs`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { load } from 'cheerio';
import { withEuro } from '../concierge/localize-pages.mjs';

const origin = 'https://digital-x-marketing.com';

const htmlFiles = (dir) => readdirSync(dir).flatMap((name) => {
  const file = `${dir}/${name}`;
  return statSync(file).isDirectory() ? htmlFiles(file) : file.endsWith('.html') ? [file] : [];
});

const urlToFile = (url) => {
  const path = url.replace(origin, '');
  if (path === '/') return 'public/index.html';
  return path.endsWith('/') ? `public${path}index.html` : `public${path}`;
};

const sitemapUrls = () => {
  const xml = readFileSync('public/sitemap.xml', 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
};

const wordCount = (text) => (text.replace(/\s+/g, ' ').trim().match(/\S+/g) || []).length;

test('withEuro converts KM prices without corrupting exchange rates or nesting euros', () => {
  assert.equal(withEuro('1 EUR = 1,95583 KM', 'de'), '1 EUR = 1,95583 KM');
  assert.equal(withEuro('Fixed peg: 1 EUR = 1.95583 KM.', 'en'), 'Fixed peg: 1 EUR = 1.95583 KM.');
  assert.equal(withEuro('€127/mo (249 KM)', 'en'), '€127/mo (249 KM)');
  assert.equal(withEuro('127 €/Monat (249 KM)', 'de'), '127 €/Monat (249 KM)');
  assert.equal(withEuro('ab 230 € (449 KM)', 'de'), 'ab 230 € (449 KM)');
  assert.equal(withEuro('from 499 KM', 'en'), 'from 499 KM (≈ €255)');
  assert.equal(withEuro('49/149/249 KM', 'en'), '49/149/249 KM (≈ €25/76/127)');
  assert.equal(withEuro('300–1.500 KM', 'en'), '300–1.500 KM (≈ €153–€767)');
  assert.equal(withEuro('300–1.500 KM', 'de'), '300–1.500 KM (≈ 153–767 €)');
});

test('no published HTML file contains nested double-Euro or exchange-rate KM artifacts', () => {
  const doubleEuro = /(?:€\s?\d|\d\s?€)[^()]{0,30}\([^()]*KM\s*\(≈/;
  const badRate = /95583\s*KM\s*\(≈/;
  const offenders = [];
  for (const file of htmlFiles('public')) {
    const html = readFileSync(file, 'utf8');
    if (doubleEuro.test(html) || badRate.test(html)) offenders.push(file);
  }
  assert.deepEqual(offenders, []);
});

test('sitemap URLs have unique titles <= 65 chars, descriptions <= 165 chars, and valid JSON-LD', () => {
  const urls = sitemapUrls();
  assert.ok(urls.length >= 300, `expected >= 300 sitemap URLs, got ${urls.length}`);
  const titleMap = new Map();
  const titleIssues = [];
  const descIssues = [];
  const jsonLdIssues = [];

  for (const url of urls) {
    const file = urlToFile(url);
    assert.ok(existsSync(file), `missing file for sitemap URL ${url}: ${file}`);
    const $ = load(readFileSync(file, 'utf8'));
    const title = $('title').first().text().replace(/\s+/g, ' ').trim();
    const desc = ($('meta[name="description"]').attr('content') || '').replace(/\s+/g, ' ').trim();

    if (!title || title.length > 65) titleIssues.push({ url, len: title.length, title });
    if (title) {
      if (!titleMap.has(title)) titleMap.set(title, []);
      titleMap.get(title).push(url);
    }
    if (!desc || desc.length > 165) descIssues.push({ url, len: desc.length });

    $('script[type="application/ld+json"]').each((i, el) => {
      try {
        JSON.parse($(el).text());
      } catch (err) {
        jsonLdIssues.push({ url, index: i, error: err.message });
      }
    });
  }

  const duplicateTitles = [...titleMap.entries()].filter(([, list]) => list.length > 1);
  assert.deepEqual(duplicateTitles, [], `duplicate sitemap titles: ${JSON.stringify(duplicateTitles)}`);
  assert.deepEqual(titleIssues, [], `title length issues: ${JSON.stringify(titleIssues)}`);
  assert.deepEqual(descIssues, [], `description length issues: ${JSON.stringify(descIssues)}`);
  assert.deepEqual(jsonLdIssues, [], `JSON-LD parse errors: ${JSON.stringify(jsonLdIssues)}`);
});

test('en/landing-web.html and de/landing-web.html carry valid Offer/FAQ/Org JSON-LD and no stale copy', () => {
  for (const [file, returnPath] of [
    ['public/en/landing-web.html', '/en/otkazivanje-povrat.html'],
    ['public/de/landing-web.html', '/de/otkazivanje-povrat.html'],
  ]) {
    const html = readFileSync(file, 'utf8');
    assert.doesNotMatch(html, /Real\s*·\s*auf\s*Englisch/);
    assert.doesNotMatch(html, /3[.,]490\s*KM/);
    const $ = load(html);
    const graph = [];
    $('script[type="application/ld+json"]').each((_, el) => {
      const data = JSON.parse($(el).text());
      graph.push(...(data['@graph'] || [data]));
    });
    const types = new Set(graph.flatMap((n) => Array.isArray(n['@type']) ? n['@type'] : [n['@type']]));
    for (const needed of ['Organization', 'Service', 'BreadcrumbList', 'FAQPage']) {
      assert.ok(types.has(needed), `${file} missing @type ${needed}`);
    }
    const org = graph.find((n) => n['@id'] === `${origin}/#organization` && n.name);
    assert.ok(org?.disambiguatingDescription, `${file} Organization missing disambiguatingDescription`);

    const service = graph.find((n) => {
      const t = Array.isArray(n['@type']) ? n['@type'] : [n['@type']];
      return t.includes('Service') && n.offers;
    });
    assert.ok(service, `${file} missing Service with offers`);
    const offer = Array.isArray(service.offers) ? service.offers[0] : service.offers;
    assert.equal(offer.priceCurrency, 'BAM');
    assert.ok(offer.shippingDetails, `${file} Offer missing shippingDetails`);
    assert.ok(offer.hasMerchantReturnPolicy, `${file} Offer missing hasMerchantReturnPolicy`);
    assert.match(offer.hasMerchantReturnPolicy.merchantReturnLink || '', new RegExp(returnPath.replace(/\./g, '\\.')));
  }
});

test('upgraded commercial and case-study pages contain substantial main content', () => {
  const routes = [
    ['/de/usluge/web-dizajn/', 400],
    ['/en/usluge/web-dizajn/', 400],
    ['/de/usluge/lokalni-seo-sarajevo/', 400],
    ['/en/usluge/lokalni-seo-sarajevo/', 400],
    ['/usluge/redizajn-web-stranice/', 400],
    ['/projekti/eynna-hair/', 350],
    ['/projekti/eynna-hair-dizajner-perika/', 350],
  ];
  for (const [route, minWords] of routes) {
    const file = urlToFile(`${origin}${route}`);
    const $ = load(readFileSync(file, 'utf8'));
    $('script, style, noscript').remove();
    const text = ($('main').first().text() || $('body').text()).trim();
    const words = wordCount(text);
    assert.ok(words > minWords, `${route} expected > ${minWords} words in <main>, got ${words}`);
  }
});

test('llms.txt and llms-full.txt include honest experimental disclaimer and localized key pages', () => {
  const llms = readFileSync('public/llms.txt', 'utf8');
  const full = readFileSync('public/llms-full.txt', 'utf8');
  assert.match(llms, /eksperimentalni/i);
  assert.match(llms, /\/usluge\/digitalni-marketing-sarajevo\//);
  assert.match(llms, /\/shop\/product\/site-care\//);
  assert.match(full, /English Summary Q&A/);
  assert.match(full, /Deutsch — Kurzübersicht/);
  assert.match(full, /\/usluge\/digitalni-marketing-sarajevo\//);
  assert.ok(!existsSync('public/seo-intelligence'), 'seo-intelligence must remain excluded from public/');
});
