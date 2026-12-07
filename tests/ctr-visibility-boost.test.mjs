import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { load } from 'cheerio';
import { canonicalHostTarget } from '../lib/routing-policy.mjs';

const read = (p) => readFileSync(`public${p}`, 'utf8');

test('EN and DE high-impression SERP titles and descriptions display EUR prices', () => {
  const checks = [
    ['/en/blog/ai-chatbot-vodic.html', /€251/, /€251/],
    ['/de/blog/ai-chatbot-vodic.html', /251 €/, /251 €/],
    ['/en/usluge/cinematic-web-stranice/index.html', /€255/, /€255/],
    ['/de/usluge/cinematic-web-stranice/index.html', /255 €/, /255 €/],
    ['/en/shop/index.html', /€25/, /€102/],
    ['/de/shop/index.html', /25 €/, /102 €/],
    ['/en/usluge/seo-aeo-geo/index.html', /€127/, /€127/],
    ['/en/usluge/ai-automatizacija/index.html', /€178/, /€178/],
    ['/en/usluge/meta-ads/index.html', /€127/, /€127/],
  ];
  for (const [file, titleRe, descRe] of checks) {
    const $ = load(read(file));
    const title = $('title').text().trim();
    const desc = $('meta[name="description"]').attr('content') || '';
    assert.match(title, titleRe, `${file} title: ${title}`);
    assert.match(desc, descRe, `${file} desc: ${desc}`);
    assert.ok(desc.length <= 160, `${file} desc length ${desc.length} > 160`);
  }
});

test('EN and DE pages rewrite Bosnian-only and localized deep-links into the visitor locale', () => {
  const enChatbot = read('/en/blog/ai-chatbot-vodic.html');
  assert.doesNotMatch(enChatbot, /href="\/usluge\/ai-chatbot-za-web-stranicu\/"/);
  assert.match(enChatbot, /href="\/en\/shop\/product\/ai-concierge\/"/);

  const deSeo = read('/de/usluge/seo-aeo-geo/index.html');
  assert.match(deSeo, /href="\/de\/usluge\/seo-aeo-geo-cijena\/"/);
  assert.match(deSeo, /href="\/de\/znanje\/ai-spremnost-web-stranica-bih-2026\/"/);

  const enCinematic = read('/en/usluge/cinematic-web-stranice/index.html');
  assert.match(enCinematic, /href="\/en\/industrije\/"/);
});

test('showcase pages render playable <video> with valid localized VideoObject JSON-LD', () => {
  const routes = [
    '/usluge/cinematic-web-stranice/',
    '/en/usluge/cinematic-web-stranice/',
    '/de/usluge/cinematic-web-stranice/',
    '/primjeri-web-stranica/',
    '/en/primjeri-web-stranica/',
    '/de/primjeri-web-stranica/',
    '/usluge/video-proizvoda/',
    '/en/usluge/video-proizvoda/',
    '/de/usluge/video-proizvoda/',
  ];
  for (const route of routes) {
    const $ = load(read(`${route}index.html`));
    const videoEl = $('main video');
    assert.equal(videoEl.length, 1, `${route} playable <video>`);
    assert.equal(videoEl.attr('preload'), 'none', `${route} preload=none preserves LCP`);
    const videoSrc = videoEl.attr('src');
    assert.ok(videoSrc && existsSync(`public${videoSrc}`), `${route} video asset ${videoSrc}`);

    const nodes = $('script[type="application/ld+json"]').toArray()
      .flatMap((el) => JSON.parse($(el).text())['@graph'] || []);
    const videoSchema = nodes.find((n) => n['@type'] === 'VideoObject');
    assert.ok(videoSchema, `${route} VideoObject JSON-LD`);
    assert.equal(videoSchema['@id'], `https://digital-x-marketing.com${route}#video`);
    assert.equal(videoSchema.contentUrl, `https://digital-x-marketing.com${videoSrc}`);
    assert.equal(videoSchema.embedUrl, `https://digital-x-marketing.com${route}`);
    assert.match(videoSchema.uploadDate, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/);
    assert.ok(Array.isArray(videoSchema.thumbnailUrl) && videoSchema.thumbnailUrl.length >= 1);
  }
});

test('retired www promo and showcase subpaths redirect in a single hop to canonical apex URLs', () => {
  const { redirects } = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const wildcard = redirects.findIndex((r) => r.source === '/(.*)' && r.has?.some((h) => h.value === 'www.digital-x-marketing.com'));
  assert.ok(wildcard >= 0);
  const preWildcard = redirects.slice(0, wildcard);
  assert.ok(preWildcard.some((r) => r.source === '/promocije/smart-website-launch/' && r.destination === 'https://digital-x-marketing.com/shop/product/smart-website-launch/'));
  assert.ok(preWildcard.some((r) => r.source === '/primjeri-web-stranica/:slug(halcyon|deepsea)/' && r.destination === 'https://digital-x-marketing.com/primjeri-web-stranica/'));
  assert.equal(canonicalHostTarget('https://www.digital-x-marketing.com/promocije/smart-website-launch/'), 'https://digital-x-marketing.com/shop/product/smart-website-launch/');
  assert.equal(canonicalHostTarget('https://www.digital-x-marketing.com/primjeri-web-stranica/halcyon/'), 'https://digital-x-marketing.com/primjeri-web-stranica/');
  assert.equal(canonicalHostTarget('https://www.digital-x-marketing.com/primjeri-web-stranica/deepsea/'), 'https://digital-x-marketing.com/primjeri-web-stranica/');
});
