import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { load } from 'cheerio';
import { ROBOTS_INDEX_CONTENT } from '../lib/entity-profile.mjs';

const origin = 'https://digital-x-marketing.com';
function page(path) {
  const file = path.endsWith('/') ? path + 'index.html' : path;
  const html = readFileSync('public' + file, 'utf8');
  const $ = load(html);
  assert.deepEqual($('link[rel="canonical"]').map((_, el) => $(el).attr('href')).get(), [origin + path]);
  return { $, html };
}

for (const locale of ['en', 'de']) {
  test(locale + ' privacy keeps one preview-enabled robots directive', () => {
    const { $ } = page('/' + locale + '/privatnost.html');
    const tags = $('meta[name="robots"]');
    assert.equal(tags.length, 1);
    assert.equal(tags.attr('content'), ROBOTS_INDEX_CONTENT);
  });
}

for (const [prefix, answerStart, explanation, timing] of [
  ['', /^Da\./, /može pogrešno|može pogriješiti/i, '3–7 radnih dana'],
  ['/en', /^Yes\./, /can still/i, '3–7 business days'],
  ['/de', /^Ja\./, /kann aber|dennoch/i, '3–7 Werktage'],
]) {
  const lang = prefix.slice(1) || 'bs';
  test(lang + ' RAG guide acknowledges errors in copy, metadata and FAQ schema', () => {
    const { $, html } = page(prefix + '/znanje/ai-chatbot-rag-za-web-stranicu/');
    assert.equal($('h1').length, 1);
    assert.match($('h1').text(), /RAG/i);
    assert.match($('meta[name="description"]').attr('content'), explanation);
    assert.doesNotMatch(html, /bez halucinacija|bez izmišljanja popusta|bez greške|without hallucinations|without inventing discounts|prevents? (?:AI chatbots|hallucinations)|ohne (?:Fehler|Halluzinationen|erfundene Rabatte)|Halluzinationen verhindern/i);
    const nodes = $('script[type="application/ld+json"]').toArray().flatMap(el => {
      const json = JSON.parse($(el).html());
      return json['@graph'] ?? json;
    });
    const faqs = nodes.filter(node => node['@type'] === 'FAQPage');
    assert.equal(faqs.length, 1);
    const questions = faqs[0].mainEntity;
    const pricing = questions.find(q => /popust|discount|Rabatte/i.test(q.name));
    assert.ok(pricing);
    assert.match(pricing.acceptedAnswer.text, answerStart);
    const visible = $('body').clone();
    visible.find('script,style,template,noscript').remove();
    const text = visible.text().replace(/\s+/g, ' ');
    assert.match(text, explanation);
    for (const q of questions) {
      assert.ok(text.includes(q.name), q.name);
      assert.ok(text.includes(q.acceptedAnswer.text), q.acceptedAnswer.text);
    }
  });

  test(lang + ' landing guide defers timing to the package and retains pricing', () => {
    const productPath = prefix + '/shop/product/landing-starter/';
    const guide = page(prefix + '/blog/landing-stranica-vodic.html');
    const product = page(productPath);
    for (const { html } of [guide, product]) {
      assert.doesNotMatch(html, /3\s*[–-]\s*5 (?:dana|days|tage[n]?)/i);
      assert.match(html, /199 KM/);
    }
    assert.ok(guide.$('a[href="' + productPath + '"]').length > 0);
    assert.ok(product.$('table').text().includes(timing));
    assert.ok(product.html.includes('"value":"' + timing + '"'));
  });
}

for (const [prefix, form, risk, redirect] of [
  ['', /povratni poziv/i, /Pozicije mogu oscilirati/, /plan preusmjerenja/i],
  ['/en', /for a callback/i, /Rankings can fluctuate/, /plan redirects/i],
  ['/de', /für einen Rückruf/i, /Rankings können schwanken/, /Weiterleitungen für geänderte URLs/i],
]) {
  const lang = prefix.slice(1) || 'bs';
  test(lang + ' landing guide gives a testable form example', () => {
    const { $, html } = page(prefix + '/blog/landing-stranica-vodic.html');
    assert.match($('li').text(), form);
    assert.doesNotMatch(html, /Svako dodatno polje|Every extra field reduces|Jedes zusätzliche Feld senkt/i);
  });

  test(lang + ' migration guide and X Convert explain risk and URL handling', () => {
    const guide = page(prefix + '/znanje/redizajn-web-stranice-bez-gubitka-seo/');
    const offer = page(prefix + '/usluge/x-convert/');
    assert.match(guide.$('body').text(), risk);
    assert.match(offer.$('body').text(), redirect);
    for (const { html } of [guide, offer]) {
      assert.doesNotMatch(html, /zero history|bez historije|ohne Historie|preserving existing SEO rankings|bez gubitka SEO pozicija|ohne SEO-Verlust|without losing SEO rankings/i);
      assert.match(html, /449 KM/);
    }
  });
}

for (const lang of ['en', 'de']) {
  test(lang + ' design links to the matching cinematic service', () => {
    const { $ } = page('/' + lang + '/usluge/web-dizajn/');
    const target = '/' + lang + '/usluge/cinematic-web-stranice/';
    assert.equal($('p a[href="' + target + '"]').length, 1);
    page(target);
  });
}

for (const [path, marker] of [
  ['/usluge/redizajn-web-stranice/', 'Pozicije mogu oscilirati'],
  ['/en/usluge/web-dizajn/', 'Rankings can fluctuate'],
]) {
  test(path + ' visible redesign FAQ agrees with the structured answer', () => {
    const { $, html } = page(path);
    const nodes = $('script[type="application/ld+json"]').toArray().flatMap(el => {
      const json = JSON.parse($(el).html());
      return json['@graph'] ?? json;
    });
    const faq = nodes.find(node => node['@type'] === 'FAQPage');
    const question = faq.mainEntity.find(item => item.acceptedAnswer.text.includes(marker));
    assert.ok(question);
    assert.ok($('details').text().includes(question.acceptedAnswer.text));
    assert.doesNotMatch(html, /Bez gubitka pozicija na Googleu|Yes\. We inventory existing URLs/i);
  });
}

test('platform comparison labels its one-year example and checks the arithmetic', () => {
  const { $ } = page('/znanje/wordpress-shopify-ili-custom/');
  assert.ok($('body').text().includes('449 KM + 12 × 100 KM = 1.649 KM'));
  assert.match($('body').text(), /pretpostavku/);
});

for (const prefix of ['', '/en', '/de']) {
  test((prefix || 'bs') + ' SEO pricing separates own rates from unsupported market claims', () => {
    const { $, html } = page(prefix + '/znanje/koliko-kosta-seo-optimizacija-bih/');
    const desc = $('meta[name="description"]').attr('content');
    assert.match(desc, /249 KM/);
    assert.match(desc, /99 KM/);
    assert.doesNotMatch(html, /500\s*[–-]\s*900 KM|2[.,]500\+ KM|dovoljan je jedan novi klijent|najčešće iznosi|typically costs between|kostet für KMU meist/i);
    assert.match($('body').text(), /mjesečni izvještaj|monthly report|Monatsbericht/i);
  });

  test((prefix || 'bs') + ' catalogue size and margin examples are scoped and visible', () => {
    const shop = page(prefix + '/usluge/izrada-web-shopa/');
    assert.match(shop.$('main').text(), /20 (?:ili|or|oder) 200/);
    assert.match(shop.$('main').text(), /150/);
    const store = page(prefix + '/usluge/smart-storefront/');
    const example = /80 ÷ 0[.,]80 = 100 (?:novčanih jedinica|currency units|Geldeinheiten)/;
    const body = store.$('body').clone();
    body.find('script,style,template,noscript').remove();
    assert.match(body.text(), example);
    assert.match(store.$('script[type="application/ld+json"]').text(), example);
  });
}

for (const path of [
  '/de/cinjenice/',
  ...['de', 'en'].flatMap(lang => [
    'industrije/hoteli-i-turizam/', 'industrije/nekretnine/',
    'industrije/stomatologija/', 'usluge/web-dizajn/',
  ].map(route => '/' + lang + '/' + route)),
]) {
  test(path + ' renders ampersands once and preserves existing section anchors', () => {
    const { $ } = page(path);
    const links = $('.guide-toc a[href*="-amp-"]');
    assert.equal(links.length, /nekretnine|stomatologija/.test(path) ? 1 : 2);
    links.each((_, link) => {
      const label = $(link).text().trim();
      const target = $($(link).attr('href'));
      assert.equal(target.length, 1);
      assert.equal(target.children('h2').first().text().trim(), label);
      assert.match(label, / & /);
      assert.doesNotMatch(label, /&amp;/);
    });
  });
}
