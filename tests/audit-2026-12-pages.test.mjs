import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { load } from 'cheerio';
import { pageSections, pageCopy } from '../concierge/seo-copy.mjs';

const page = (path) => load(readFileSync(`public${path}${path.endsWith('/') ? 'index.html' : ''}`, 'utf8'));
const prefixes = ['', '/en', '/de'];
// EN/DE pages get an approximate euro amount after KM prices at build time.
const withoutEuro = (value) => value.replace(/ \(≈ [^)]*\)/g, '');
const text = ($, selector) => withoutEuro($(selector).text().replace(/\s+/g, ' ').trim());

// Package page -> the service page that explains the work, per language.
const pairs = {
  'web-presence': ['/usluge/izrada-web-stranica/', '/en/landing-web.html', '/de/landing-web.html'],
  'ecommerce-launch': ['/usluge/izrada-web-shopa/', '/en/usluge/izrada-web-shopa/', '/de/usluge/izrada-web-shopa/'],
  'ai-concierge': ['/usluge/ai-chatbot-za-web-stranicu/', '/en/usluge/ai-receptionist/', '/de/usluge/ai-receptionist/'],
  'workflow-starter': ['/usluge/ai-automatizacija/', '/en/usluge/ai-automatizacija/', '/de/usluge/ai-automatizacija/'],
  'seo-aeo': ['/usluge/seo-aeo-geo/', '/en/usluge/seo-aeo-geo/', '/de/usluge/seo-aeo-geo/'],
};

test('package pages link to their service page in every language, never to themselves', () => {
  for (const [slug, services] of Object.entries(pairs)) {
    prefixes.forEach((prefix, i) => {
      const own = `${prefix}/shop/product/${slug}/`;
      const $ = page(own);
      const links = $('main .package-service a').toArray().map((a) => $(a).attr('href'));
      assert.ok(links.includes(services[i]), `${own} links to ${services[i]}; found ${links}`);
      assert.ok(!links.includes(own), `${own} must not link to itself`);
      assert.equal(new Set(links).size, links.length, `${own} has no duplicate service links`);
      for (const href of links) assert.ok(existsSync(`public${href}${href.endsWith('/') ? 'index.html' : ''}`), href);
    });
  }
});

test('service pages link back to their package', () => {
  for (const [slug, services] of Object.entries(pairs)) {
    prefixes.forEach((prefix, i) => {
      const $ = page(services[i]);
      const target = `${prefix}/shop/product/${slug}/`;
      assert.ok($(`main a[href="${target}"]`).length, `${services[i]} links to ${target}`);
    });
  }
});

test('package titles lead with the package name, not the service query', () => {
  assert.match(text(page('/shop/product/web-presence/'), 'title'), /^Premium web prisustvo:/);
  const shop = text(page('/shop/product/ecommerce-launch/'), 'title');
  assert.match(shop, /^E-commerce Launch:/);
  assert.doesNotMatch(shop, /izrada web shopa/i);
});

test('added sections are visible and fully translated', () => {
  const paths = {
    visibility: '/usluge/seo-aeo-geo/',
    automate: '/usluge/ai-automatizacija/',
    pricing: '/cjenovnik/',
    'social-management': '/usluge/drustvene-mreze/',
    cinematic: '/usluge/cinematic-web-stranice/',
    'article-landing-stranica-vodic': '/blog/landing-stranica-vodic.html',
    'article-aplikacije-po-mjeri': '/blog/aplikacije-po-mjeri.html',
    'meta-ads': '/usluge/meta-ads/',
    star: '/projekti/star-parfimerija/',
    'product-site-care': '/shop/product/site-care/',
    eynna: '/projekti/eynna-hair/',
    designer: '/projekti/eynna-hair-dizajner-perika/',
  };
  for (const [id, sections] of Object.entries(pageSections)) {
    prefixes.forEach((prefix, i) => {
      const $ = page(prefix + paths[id]);
      for (const s of sections) {
        const body = text($, `main #${s.id}`);
        for (const t of [s.heading, ...s.items.flat()]) assert.ok(body.includes(t[i]), `${prefix}${paths[id]}#${s.id}: ${t[i]}`);
      }
      assert.equal($('h1').length, 1);
    });
  }
  assert.ok(pageCopy.visibility.updated && pageCopy.automate.updated);
});

test('web shop pages cite official sources and state the tax caveat in every language', () => {
  const caveat = [/nije porezni ni pravni savjet/, /not tax or legal advice/, /keine Steuer- oder Rechtsberatung/];
  prefixes.forEach((prefix, i) => {
    const $ = page(`${prefix}/usluge/izrada-web-shopa/`);
    const hosts = $('main a[target="_blank"]').toArray().map((a) => new URL($(a).attr('href')).host);
    for (const host of ['fuzip.gov.ba', 'parlamentfbih.gov.ba', 'www.uino.gov.ba']) assert.ok(hosts.includes(host), `${prefix} ${host}`);
    assert.match(text($, 'main'), caveat[i]);
    assert.doesNotMatch(text($, 'main'), /PikPay/);
  });
});

test('pricing exclusions state no VAT status, revision count or AI cost owner until confirmed', () => {
  const $ = page('/cjenovnik/');
  const block = text($, '#sta-nije-ukljuceno');
  assert.match(block, /149 KM mjesečno/);
  assert.doesNotMatch(block, /PDV|revizij/i);
});
