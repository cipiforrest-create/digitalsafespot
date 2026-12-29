import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import test from 'node:test';
import {load} from 'cheerio';

const pages = dir => readdirSync(dir, {recursive: true}).map(String).filter(f => f.endsWith('.html')).map(f => `${dir}/${f}`);
const squash = text => text.replace(/\s+/g, '');

test('FAQ schema on EN and DE pages repeats the visible question and answer, euro amounts included', () => {
  let checked = 0;
  const wrong = [];
  for (const file of [...pages('public/en'), ...pages('public/de')]) {
    const html = readFileSync(file, 'utf8');
    if (!html.includes('FAQPage')) continue;
    const $ = load(html);
    const graphs = $('script[type="application/ld+json"]').toArray().map(node => JSON.parse($(node).text()));
    $('script,style').remove();
    const visible = squash($('body').text());
    for (const node of graphs.flatMap(graph => graph['@graph'] ?? [graph]).filter(node => node['@type'] === 'FAQPage')) {
      for (const {name, acceptedAnswer} of node.mainEntity) {
        checked++;
        for (const text of [name, acceptedAnswer.text]) {
          if (!visible.includes(squash(load(text).text()))) wrong.push(`${file}: ${text.slice(0, 80)}`);
        }
      }
    }
  }
  assert.ok(checked > 300, `only ${checked} FAQ entries found`);
  assert.deepEqual(wrong, []);
});

// home.js positions exactly 4, 4 and 6 journey cards; one more card stops the script.
test('homepage journey keeps the card count its script expects', () => {
  // The Sarajevo page is Bosnian only, so the EN and DE link opens the localized website page.
  const links = {'public/index.html': '/usluge/izrada-web-stranica/sarajevo/', 'public/en/index.html': '/en/landing-web.html', 'public/de/index.html': '/de/landing-web.html'};
  for (const [file, href] of Object.entries(links)) {
    const $ = load(readFileSync(file, 'utf8'));
    assert.deepEqual($('#world .spatial-links').toArray().map(nav => $(nav).find('.spatial-item').length), [4, 4, 6], file);
    assert.equal($(`#cilj a[href="${href}"]`).length, 1, file);
  }
});

// Browsers keep these files for a day: the address must change with the content or returning visitors get old styles.
test('stylesheets and scripts carry the hash of their current content', () => {
  for (const file of ['index.html', 'en/index.html', '3d-proizvodi/index.html', 'blog/index.html', 'cjenovnik/index.html', 'kontakt.html']) {
    const refs = [...readFileSync(`public/${file}`, 'utf8').matchAll(/(?:href|src)="(\/(?:css|znanje\/assets|assets\/dx-home|ai-concierge-preview)\/(?!assets\/)[^"?]+\.(?:css|js))(?:\?v=([0-9a-f]{8}))?"/g)];
    assert.ok(refs.length, file);
    for (const [, path, version] of refs) {
      assert.equal(version, createHash('sha1').update(readFileSync(`public${path}`)).digest('hex').slice(0, 8), `${file}: ${path}`);
    }
  }
});
