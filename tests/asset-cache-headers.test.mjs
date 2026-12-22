import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// The unhashed entry bundles were served "private, no-store" (checked live on 13 Dec 2026: main.js, 56 KB), so every
// page view downloaded them again. They must revalidate instead; preview HTML stays no-store.
const rules=JSON.parse(readFileSync('vercel.json','utf8')).headers;
const pattern=source=>new RegExp('^'+source.replace(/:path\*/g,'.*')+'$');
const cacheFor=path=>rules.filter(rule=>pattern(rule.source).test(path)).flatMap(rule=>rule.headers).filter(h=>/^cache-control$/i.test(h.key)).map(h=>h.value);

test('entry bundles revalidate instead of no-store',()=>{
  for(const path of ['/ai-concierge-preview/assets/main.js','/ai-concierge-preview/assets/deck.js']){
    assert.deepEqual(cacheFor(path),['public, max-age=0, must-revalidate'],path);
  }
});

test('hashed chunks stay immutable and preview pages stay no-store',()=>{
  assert.deepEqual(cacheFor('/ai-concierge-preview/assets/chunk-7AEUECM6.js'),['public, max-age=31536000, immutable']);
  assert.ok(cacheFor('/ai-concierge-preview/index.html').includes('private, no-store'));
});

test('static CSS and JS assets are browser-cached instead of no-store',()=>{
  for(const path of [
    '/ai-concierge-preview/concierge.css',
    '/ai-concierge-preview/agency.css',
    '/ai-concierge-preview/visual-experience.css',
    '/ai-concierge-preview/x-signal.css',
    '/js/consent.js',
    '/js/main.js',
    '/css/fonts.css',
    '/znanje/assets/site.js',
    '/assets/dx-home/home.js',
    '/assets/dx-home/home-base.css',
    '/assets/dx-home/home-v2-bundle.css',
  ]){
    const values=cacheFor(path);
    assert.ok(values.some(v=>/public,\s*max-age=\d+/.test(v)),`expected public cache header for ${path}, got ${JSON.stringify(values)}`);
    assert.ok(!values.some(v=>/no-store/i.test(v)),`unexpected no-store for ${path}: ${JSON.stringify(values)}`);
  }
});
