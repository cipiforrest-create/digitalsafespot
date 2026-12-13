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
