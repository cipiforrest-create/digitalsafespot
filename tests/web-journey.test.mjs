import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { load } from 'cheerio';

const origin = 'https://digital-x-marketing.com';
function page(path) {
  return load(readFileSync('public' + path + (path.endsWith('/') ? 'index.html' : ''), 'utf8'));
}

test('sitemap pages expose a single readable heading and apex URLs without JavaScript', () => {
  const sitemap = load(readFileSync('public/sitemap.xml', 'utf8'), { xmlMode: true });
  assert.ok(sitemap('loc').length);
  for (const loc of sitemap('loc')) {
    const url = new URL(sitemap(loc).text());
    assert.equal(url.origin, origin);
    const $ = page(url.pathname);
    assert.equal($('h1').length, 1, url.href);
    assert.match($('h1').text(), /\p{L}/u, url.href);
    assert.doesNotMatch($.html(), /\/\/www\.digital-x-marketing\.com\b/i, url.href);
    for (const script of $('script[type="application/ld+json"]')) JSON.parse($(script).html());
  }
});

test('preview root and nested pages stay out of search', () => {
  for (const path of ['/ai-concierge-preview/', '/ai-concierge-preview/pricing/']) {
    assert.equal(page(path)('meta[name="robots"]').attr('content'), 'noindex,follow');
  }
});

test('pricing compares both packages, continuation and next steps in each language', () => {
  for (const prefix of ['', '/en', '/de']) {
    const section = page(prefix + '/cjenovnik/')('#web-paketi');
    for (const price of [449, 499, 149]) assert.ok(section.text().includes(price + ' KM'), prefix + price);
    for (const path of ['shop/product/web-presence', 'shop/product/smart-website-launch', 'projekti/eynna-hair', 'usluge/x-signal']) {
      assert.equal(section.find('a[href="' + prefix + '/' + path + '/"]').length, 1, prefix + path);
    }
  }
});
