// Regression tests for the December 2026 search visibility audit (docs/seo/2026-12-15-search-audit.md).
// The published-page checks read public/, so run `npm run build` first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { load } from 'cheerio';
import { spaceHeadingBreaks } from '../lib/site-seo.mjs';
import { addEntityDisambiguation } from '../lib/structured-data-fixes.mjs';

const htmlFiles = (dir) => readdirSync(dir).flatMap((name) => {
  const file = `${dir}/${name}`;
  return statSync(file).isDirectory() ? htmlFiles(file) : file.endsWith('.html') ? [file] : [];
});
const published = htmlFiles('public');
const read = (file) => readFileSync(file, 'utf8');
const isDemo = (file) => /^public\/cinematic-(?!digitalx)/.test(file);

test('spaceHeadingBreaks separates words around <br> in headings and changes nothing else', () => {
  assert.equal(spaceHeadingBreaks('<h2>Ne uklapate se<br><span>u gotov paket?</span></h2>'), '<h2>Ne uklapate se <br><span>u gotov paket?</span></h2>');
  assert.equal(spaceHeadingBreaks('<h1 class="a">Web <br/>stranice</h1>'), '<h1 class="a">Web <br/>stranice</h1>');
  assert.equal(spaceHeadingBreaks('<h2>A\n<br>B</h2>'), '<h2>A\n<br>B</h2>');
  assert.equal(spaceHeadingBreaks('<h2><br>B</h2>'), '<h2><br>B</h2>');
  assert.equal(spaceHeadingBreaks('<p>jedan<br>dva</p>'), '<p>jedan<br>dva</p>');
  const once = spaceHeadingBreaks('<h3>A<br><br>B</h3>');
  assert.equal(spaceHeadingBreaks(once), once, 'idempotent: the middleware may run it again');
});

test('no published heading joins two words across a line break', () => {
  const joined = published.filter((file) => !isDemo(file)).filter((file) =>
    [...read(file).matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].some(([, , body]) => /[^\s>](?:<\/[a-z]+>)*<br\b[^>]*>(?:<[a-z][^>]*>)*[^\s<]/i.test(body)));
  assert.deepEqual(joined, []);
});

test('robots.txt names the AI search and user-request crawlers with the same rules as everyone else', () => {
  const groups = read('public/robots.txt').split(/\r?\n\s*\r?\n/);
  for (const bot of ['Claude-SearchBot', 'Claude-User', 'Perplexity-User', 'Applebot', 'Meta-WebIndexer', 'Amzn-SearchBot']) {
    const group = groups.find((text) => text.split(/\r?\n/).includes(`User-agent: ${bot}`));
    assert.ok(group, `${bot} has its own group`);
    assert.match(group, /^Allow: \/\s*$/m, `${bot} may crawl`);
    // A named group replaces the * group, so the API rule has to be repeated.
    assert.match(group, /^Disallow: \/api\/\s*$/m, `${bot} stays out of /api/`);
  }
});

test('addEntityDisambiguation describes only the Digital X organisation, in the page language', () => {
  const page = (lang, graph) => `<html lang="${lang}"><script type="application/ld+json">${JSON.stringify({ '@graph': graph })}</script></html>`;
  const id = 'https://digital-x-marketing.com/#organization';
  const nodes = (html) => JSON.parse(load(html)('script').text())['@graph'];
  const [org, reference, other] = nodes(addEntityDisambiguation(page('de', [
    { '@type': 'Organization', '@id': id, name: 'Digital X' }, { '@type': 'WebSite', publisher: { '@id': id } }, { '@type': 'Organization', name: 'EYNNA Hair' },
  ]), '/de/'));
  assert.match(org.disambiguatingDescription, /Sarajevo.*digital-x-marketing\.com/);
  assert.match(org.disambiguatingDescription, /nicht/);
  assert.deepEqual(reference.publisher, { '@id': id }, 'bare references stay bare');
  assert.equal(other.disambiguatingDescription, undefined);
});

test('every published Digital X organisation node carries the disambiguation', () => {
  const missing = [];
  let seen = 0;
  for (const file of published.filter((f) => !isDemo(f))) {
    const $ = load(read(file));
    $('script[type="application/ld+json"]').each((_, el) => {
      const data = JSON.parse($(el).text());
      for (const node of data['@graph'] || [data]) {
        if (node['@id'] !== 'https://digital-x-marketing.com/#organization' || !node.name) continue;
        seen += 1;
        if (!node.disambiguatingDescription) missing.push(file);
      }
    });
  }
  assert.ok(seen > 200, `checked ${seen} organisation nodes`);
  assert.deepEqual(missing, []);
});

test('German pages no longer use the literal translations the audit quoted', () => {
  const bad = /Sozialwachstum|KI-Sichtverfolgung|Seien Sie dort, wo die Frage beginnt/;
  assert.deepEqual(published.filter((file) => file.startsWith('public/de/') && bad.test(read(file))), []);
});
