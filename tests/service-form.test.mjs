import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as cheerio from 'cheerio';

const pages = { bs: 'public/usluge/content-engine', en: 'public/en/usluge/content-engine', de: 'public/de/usluge/content-engine' };
const load = dir => cheerio.load(fs.readFileSync(new URL(`../${dir}/index.html`, import.meta.url), 'utf8'));

for (const [lang, dir] of Object.entries(pages)) {
  test(`content engine page (${lang}) has one labelled enquiry form with required consent`, () => {
    const $ = load(dir);
    const form = $('form[data-service-form]');
    assert.equal(form.length, 1);
    assert.equal($('html').attr('lang'), lang);
    assert.equal($('h1').length, 1);
    form.find('input:not([type=hidden],[type=checkbox],[name=website]),select,textarea').each((_, el) => {
      assert.equal(form.find(`label[for="${el.attribs.id}"]`).length, 1, `${el.attribs.name} needs a label`);
    });
    for (const name of ['ime', 'email', 'poruka', 'consent']) assert.ok(form.find(`[name=${name}]`).is('[required]'), name);
    assert.equal(form.find('[name=website]').attr('tabindex'), '-1');
    assert.equal(form.find('.svc-consent a').attr('href'), lang === 'bs' ? '/privatnost.html' : `/${lang}/privatnost.html`);
    assert.equal($('a.btn-primary[href="#upit"]').length, 1);
    assert.equal($('#upit').length, 1);
    assert.equal($('script[src="/znanje/assets/service-form.js"]').length, 1);
  });

  test(`content engine page (${lang}) claims no price or offer and matches its FAQ schema`, () => {
    const $ = load(dir);
    const schema = $('script[type="application/ld+json"]').map((_, el) => $(el).text()).get().join('\n');
    assert.doesNotMatch(schema, /"@type":\s*"(?:Offer|AggregateRating|Review)"/);
    assert.doesNotMatch($('main').text(), /\d\s*(?:KM|EUR|€|%)/);
    const nodes = JSON.parse($('script[type="application/ld+json"]').first().text());
    const faq = (nodes['@graph'] || [nodes]).find(n => n['@type'] === 'FAQPage');
    assert.deepEqual(faq.mainEntity.map(q => q.name), $('#pitanja h3').map((_, el) => $(el).text()).get());
  });
}

test('service pages without the form option do not load the form script', () => {
  const $ = load('public/usluge/digitalne-kampanje');
  assert.equal($('form[data-service-form]').length, 0);
  assert.equal($('script[src="/znanje/assets/service-form.js"]').length, 0);
});
