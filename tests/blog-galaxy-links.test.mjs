import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

// The /blog/ galaxy draws one thread per link an article makes to another article on the map.
const hub = readFileSync('public/blog/index.html', 'utf8');
const galaxy = JSON.parse(hub.match(/<script type="application\/json" id="galaxy-data">([\s\S]*?)<\/script>/)[1]);
const hrefs = galaxy.clusters.flatMap(c => c.nodes.map(n => n.h));

// The article's own text: the guide body before its related lists, or a blog post's <article>.
function articleText(href) {
  const html = readFileSync(href.endsWith('/') ? `public${href}index.html` : `public${href}`, 'utf8');
  if (href.startsWith('/znanje/')) return html.slice(html.indexOf('<div class="guide-body">'), html.indexOf('<section class="related">'));
  return (html.match(/<article[^>]*>([\s\S]*?)<\/article>/) || [, ''])[1];
}

test('galaxy threads come from real links inside the articles', () => {
  assert.ok(Array.isArray(galaxy.links) && galaxy.links.length >= 20, 'expected the article link web');
  for (const [from, to, count] of galaxy.links) {
    assert.ok(hrefs[from] && hrefs[to] && from !== to && count >= 1, `bad link entry ${from}→${to}`);
    const target = hrefs[to];
    const found = [...articleText(hrefs[from]).matchAll(/href="([^"]+)"/g)]
      .map(m => m[1].replace(/^https?:\/\/(www\.)?digital-x-marketing\.com/, '').split('#')[0].split('?')[0])
      .filter(h => h === target).length;
    assert.ok(found >= count, `${hrefs[from]} links to ${target} ${found}× in its text, galaxy says ${count}×`);
  }
});

test('every galaxy article exists', () => {
  for (const h of hrefs) assert.ok(existsSync(h.endsWith('/') ? `public${h}index.html` : `public${h}`), h);
});
