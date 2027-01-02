import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { load } from 'cheerio';
import { NOINDEX_PATHS } from '../lib/gsc-indexing.mjs';

test('published HTML omits alternates for excluded pages and single-language indexable categories', () => {
  const excluded = new Set([...NOINDEX_PATHS, '/en/uslovi.html', '/de/uslovi.html', '/ai-concierge-preview/', '/en/ai-concierge-preview/', '/de/ai-concierge-preview/']);
  for (const path of [...excluded, '/en/shop/category/ai/', '/shop/category/web/']) {
    const file = 'public' + path + (path.endsWith('/') ? 'index.html' : '');
    const $ = load(readFileSync(file, 'utf8'));
    assert.equal($('head link[rel="alternate"][hreflang]').length, 0, path);
    assert.equal(/\bnoindex\b/i.test($('meta[name="robots"]').attr('content')), excluded.has(path), path);
  }
});
