import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { load } from 'cheerio';
import { canonicalHostTarget } from '../lib/routing-policy.mjs';
import { ROBOTS_INDEX_CONTENT, SITE_ORIGIN, WEBSITE_ID } from '../lib/entity-profile.mjs';

test('all retired regional www variants precede the general host redirect', () => {
  const { redirects } = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const wildcard = redirects.findIndex(rule => rule.source === '/(.*)' && rule.has?.some(h => h.value === 'www.digital-x-marketing.com'));
  assert.ok(wildcard >= 0);
  const destination = SITE_ORIGIN + '/usluge/izrada-web-stranica/';
  for (const tail of ['', '/', '/index.html']) {
    const source = '/usluge/izrada-web-stranica/:city(banja-luka|mostar|tuzla|zenica)' + tail;
    assert.ok(redirects.slice(0, wildcard).some(rule => rule.source === source && rule.statusCode === 301 &&
      rule.destination === destination && rule.has?.some(h => h.type === 'host' && h.value === 'www.digital-x-marketing.com')));
    for (const city of ['banja-luka', 'mostar', 'tuzla', 'zenica']) {
      const legacy = 'https://www.digital-x-marketing.com/usluge/izrada-web-stranica/' + city + tail + '?utm_source=map';
      assert.equal(canonicalHostTarget(legacy), destination + '?utm_source=map');
    }
  }
});

test('published output excludes internal material and includes the localized privacy and cinematic head data', () => {
  for (const directory of ['docs', 'tests']) assert.equal(existsSync('public/' + directory), false);
  for (const [locale, prefix] of [['bs', ''], ['en', '/en'], ['de', '/de']]) {
    const cinematic = load(readFileSync('public' + prefix + '/cinematic-digitalx/index.html', 'utf8'));
    assert.equal(cinematic('meta[name=robots]').length, 1);
    assert.equal(cinematic('meta[name=robots]').attr('content'), ROBOTS_INDEX_CONTENT);
    const privacy = load(readFileSync('public' + prefix + '/privatnost.html', 'utf8'));
    const canonical = privacy('link[rel=canonical]').attr('href');
    const pages = privacy('script[type="application/ld+json"]').toArray()
      .flatMap(el => JSON.parse(privacy(el).text())['@graph'] || []).filter(node => node['@id'] === canonical + '#page');
    assert.equal(pages.length, 1);
    assert.equal(pages[0].inLanguage, locale);
    assert.equal(pages[0].name, privacy('h1').text().trim());
    assert.equal(pages[0].isPartOf['@id'], WEBSITE_ID);
  }
});
