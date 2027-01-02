import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { load } from 'cheerio';
import { enhanceCinematicHtml } from '../lib/cinematic-seo.mjs';

const LOCAL_ONLY_KEYS = ['geo', 'openingHoursSpecification', 'priceRange', 'currenciesAccepted', 'hasMap'];

function walkHtml(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const file = `${dir}/${name}`;
    return statSync(file).isDirectory() ? walkHtml(file) : file.endsWith('.html') ? [file] : [];
  });
}

test('plain Organization JSON-LD nodes never carry LocalBusiness-only fields', () => {
  const violations = [];
  for (const file of walkHtml('public')) {
    if (/^public\/cinematic-(?!digitalx)/.test(file)) continue;
    const html = readFileSync(file, 'utf8');
    const $ = load(html, { scriptingEnabled: false });
    $('script[type="application/ld+json"]').each((_, el) => {
      let data;
      try {
        data = JSON.parse($(el).text());
      } catch {
        return;
      }
      const nodes = Array.isArray(data?.['@graph']) ? data['@graph'] : [data];
      for (const node of nodes) {
        if (!node || typeof node !== 'object') continue;
        const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
        const isPlainOrg = types.length === 1 && types[0] === 'Organization';
        if (!isPlainOrg) continue;
        const bad = LOCAL_ONLY_KEYS.filter((k) => k in node);
        if (bad.length) violations.push({ file, id: node['@id'], bad });
      }
    });
  }
  assert.deepEqual(violations, [], `Invalid Organization schema fields: ${JSON.stringify(violations)}`);
});

test('static JS/CSS assets in public/ are minified', () => {
  const pairs = [
    ['js/consent.js', 'public/js/consent.js'],
    ['js/main.js', 'public/js/main.js'],
    ['js/tracking-fallback.js', 'public/js/tracking-fallback.js'],
    ['js/cine-hero.js', 'public/js/cine-hero.js'],
    ['css/fonts.css', 'public/css/fonts.css'],
    ['znanje/assets/site.js', 'public/znanje/assets/site.js'],
    ['assets/dx-home/home.js', 'public/assets/dx-home/home.js'],
  ];
  for (const [src, pub] of pairs) {
    assert.ok(existsSync(pub), `missing ${pub}`);
    const srcLen = statSync(src).size;
    const pubLen = statSync(pub).size;
    assert.ok(pubLen < srcLen, `${pub} (${pubLen} B) should be smaller than ${src} (${srcLen} B)`);
  }
});

test('homepages maintain healthy visible text-to-HTML ratio (>= 11%)', () => {
  for (const file of ['public/index.html', 'public/en/index.html', 'public/de/index.html']) {
    const html = readFileSync(file, 'utf8');
    const visible = html
      .replace(/<(script|style|svg)[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const ratio = (visible.length / html.length) * 100;
    assert.ok(ratio >= 11, `${file} text-to-HTML ratio too low: ${ratio.toFixed(2)}% (${visible.length}/${html.length})`);
  }
});

test('homepage external CSS bundles exist and are referenced', () => {
  assert.ok(existsSync('public/assets/dx-home/home-base.css'), 'missing home-base.css');
  assert.ok(existsSync('public/assets/dx-home/home-v2-bundle.css'), 'missing home-v2-bundle.css');
  for (const file of ['public/index.html', 'public/en/index.html', 'public/de/index.html']) {
    const html = readFileSync(file, 'utf8');
    assert.match(html, /href="\/assets\/dx-home\/home-base\.css\?v=[0-9a-f]{8}"/, `${file} missing home-base.css`);
    assert.match(html, /href="\/assets\/dx-home\/home-v2-bundle\.css\?v=[0-9a-f]{8}"/, `${file} missing home-v2-bundle.css`);
    assert.match(html, /<style data-inline="\/assets\/dx-home\/flight\.css">/, `${file} must keep the first-screen style inline`);
  }
});

test('key money and AI-search pages expose knowsAbout on Organization and speakable on WebPage', () => {
  const pages = [
    'public/usluge/izrada-web-stranica/index.html',
    'public/usluge/seo-aeo-geo/index.html',
    'public/usluge/web-dizajn/index.html',
    'public/usluge/izrada-web-shopa/index.html',
    'public/znanje/koliko-kosta-seo-optimizacija-bih/index.html',
    'public/cinjenice/index.html',
  ];
  for (const file of pages) {
    const $ = load(readFileSync(file, 'utf8'), { scriptingEnabled: false });
    const nodes = [];
    $('script[type="application/ld+json"]').each((_, el) => {
      const data = JSON.parse($(el).text());
      nodes.push(...(Array.isArray(data?.['@graph']) ? data['@graph'] : [data]));
    });
    const org = nodes.find((n) => n?.['@id'] === 'https://digital-x-marketing.com/#organization');
    assert.ok(Array.isArray(org?.knowsAbout) && org.knowsAbout.length >= 5, `${file} missing knowsAbout on #organization`);
    const pageTypes = new Set(['WebPage', 'AboutPage', 'ProfilePage', 'CollectionPage']);
    const wp = nodes.find((n) => {
      const t = Array.isArray(n?.['@type']) ? n['@type'] : [n?.['@type']];
      return t.some((x) => pageTypes.has(x));
    });
    assert.equal(wp?.speakable?.['@type'], 'SpeakableSpecification', `${file} missing speakable on WebPage`);
  }
});

test('all static JS/CSS directories in public/ are minified', () => {
  const dirs = [
    'public/js',
    'public/css',
    'public/znanje/assets',
    'public/cinematic-shared',
    'public/assets/dx-home',
    'public/ai-concierge-preview',
  ];
  const shouldSkip = (name) =>
    name.endsWith('.min.js') ||
    name.endsWith('.min.css') ||
    name.startsWith('chunk-') ||
    name.startsWith('deck-');
  const unminified = [];
  for (const dir of dirs) {
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      if (!name.endsWith('.js') && !name.endsWith('.css')) continue;
      if (shouldSkip(name)) continue;
      const fp = `${dir}/${name}`;
      if (!statSync(fp).isFile()) continue;
      const lines = readFileSync(fp, 'utf8').split(/\r?\n/).length;
      if (lines > 30) unminified.push({ fp, lines });
    }
  }
  assert.deepEqual(unminified, [], `Unminified static assets found: ${JSON.stringify(unminified)}`);
});

test('vercel.json caches pcm-worklet.js publicly instead of no-store', () => {
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const headers = vercel.headers || [];
  const noStoreRule = headers.find((h) => h.source?.startsWith('/ai-concierge-preview/((?!media/'));
  assert.ok(noStoreRule, 'missing /ai-concierge-preview/ no-store rule');
  assert.match(noStoreRule.source, /pcm-worklet/, 'no-store rule must exclude pcm-worklet.js');
  const publicRule = headers.find(
    (h) => h.source?.includes('pcm-worklet') && h.headers?.some((x) => x.key === 'Cache-Control' && /^public,/.test(x.value))
  );
  assert.ok(publicRule, 'missing public Cache-Control rule for pcm-worklet.js');
});

test('every sitemap URL has a raw <title> between 30 and 65 characters', () => {
  const sitemap = readFileSync('public/sitemap.xml', 'utf8');
  const locs = [...sitemap.matchAll(/<loc>https:\/\/digital-x-marketing\.com([^<]+)<\/loc>/g)].map((m) => m[1]);
  const bad = [];
  for (const p of locs) {
    const fp = p.endsWith('/') ? `public${p}index.html` : `public${p}`;
    if (!existsSync(fp)) continue;
    const html = readFileSync(fp, 'utf8');
    const m = html.match(/<title>([^<]+)<\/title>/i);
    const raw = m ? m[1].trim() : '';
    if (raw.length < 30 || raw.length > 65) bad.push({ p, len: raw.length, raw });
  }
  assert.deepEqual(bad, [], `Sitemap titles out of [30, 65] raw length: ${JSON.stringify(bad)}`);
});

test('high-CPC DACH titles and Wave 2 de-cannibalization links are live in public/', () => {
  const deCost = readFileSync('public/de/blog/koliko-kosta-web-stranica-bih.html', 'utf8');
  assert.match(deCost, /<title>[^<]*Website erstellen lassen Kosten[^<]*<\/title>/);
  const deSeo = readFileSync('public/de/usluge/seo-aeo-geo-cijena/index.html', 'utf8');
  assert.match(deSeo, /<title>[^<]*SEO Agentur Kosten[^<]*<\/title>/);
  const deLanding = readFileSync('public/de/landing-web.html', 'utf8');
  assert.match(deLanding, /<title>[^<]*Website erstellen lassen ab 230 €[^<]*<\/title>/);

  const blogHub = readFileSync('public/blog/index.html', 'utf8');
  assert.match(blogHub, /href="\/usluge\/digitalni-marketing-sarajevo\/"/);

  const seoGuide = readFileSync('public/znanje/sta-je-seo-optimizacija/index.html', 'utf8');
  assert.match(seoGuide, /href="\/usluge\/seo-aeo-geo\/"/);
  assert.match(seoGuide, /href="\/znanje\/koliko-kosta-seo-optimizacija-bih\/"/);

  const costGuide = readFileSync('public/blog/koliko-kosta-web-stranica-bih.html', 'utf8');
  assert.match(costGuide, /<a href="\/usluge\/izrada-web-shopa\/">E-commerce Launch<\/a>/);
});

test('homepages omit invalid top-level availableLanguage and app pages use Service without unrated SoftwareApplication', () => {
  for (const file of ['public/index.html', 'public/en/index.html', 'public/de/index.html']) {
    const $ = load(readFileSync(file, 'utf8'), { scriptingEnabled: false });
    $('script[type="application/ld+json"]').each((_, el) => {
      const data = JSON.parse($(el).text());
      const nodes = Array.isArray(data?.['@graph']) ? data['@graph'] : [data];
      for (const node of nodes) {
        if (node?.['@id'] === 'https://digital-x-marketing.com/#organization') {
          assert.equal('availableLanguage' in node, false, `${file} must not emit availableLanguage on #organization`);
        }
      }
    });
  }
  const appPages = [
    'public/growthos.html',
    'public/en/growthos.html',
    'public/de/growthos.html',
    'public/second-brain-os.html',
    'public/en/second-brain-os.html',
    'public/de/second-brain-os.html',
  ];
  for (const file of appPages) {
    const html = readFileSync(file, 'utf8');
    assert.doesNotMatch(html, /"@type":\s*"SoftwareApplication"/, `${file} should not use SoftwareApplication without ratings`);
    assert.match(html, /"@type":\s*"Service"/, `${file} should expose Service schema`);
  }
  const growthTitle = readFileSync('public/growthos.html', 'utf8').match(/<title>([^<]+)<\/title>/i)?.[1]?.trim() || '';
  assert.ok(growthTitle.length <= 65, `growthos.html title too long (${growthTitle.length}): ${growthTitle}`);
});

test('checkout pages link localized homepages with trailing slash and thin pages are expanded', () => {
  for (const file of ['public/en/checkout/index.html', 'public/de/checkout/index.html']) {
    const html = readFileSync(file, 'utf8');
    assert.doesNotMatch(html, /href="\/(?:en|de)"/, `${file} has bare /en or /de link without trailing slash`);
  }
  for (const file of ['public/de/cinjenice/index.html', 'public/de/industrije/index.html', 'public/en/industrije/index.html']) {
    const html = readFileSync(file, 'utf8');
    const text = html.replace(/<(script|style|svg|noscript)[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const words = text.split(' ').filter(Boolean).length;
    assert.ok(words >= 280, `${file} too thin: ${words} words`);
  }
  const gbp = readFileSync('public/usluge/google-business-profile/index.html', 'utf8');
  assert.match(gbp, /hreflang="bs" href="https:\/\/digital-x-marketing\.com\/usluge\/google-business-profile\/"/);
});

test('Wave 3 On-Page SEO Checker H1 and keyword targets are present', () => {
  assert.match(readFileSync('public/usluge/digitalni-marketing-sarajevo/index.html', 'utf8'), /<h1[^>]*>[^<]*Agencija za digitalni marketing Sarajevo/i);
  assert.match(readFileSync('public/usluge/web-dizajn/index.html', 'utf8'), /<h1[^>]*>[^<]*Web dizajn Sarajevo/i);
  assert.match(readFileSync('public/znanje/google-oglasi-cijena/index.html', 'utf8'), /<h1[^>]*>[^<]*Google oglasi cijena/i);
  assert.match(readFileSync('public/znanje/izrada-web-stranica-vodic/index.html', 'utf8'), /<h1[^>]*>[^<]*Izrada web stranica za firme i održavanje/i);
  assert.match(readFileSync('public/usluge/izrada-web-stranica/sarajevo/index.html', 'utf8'), /<h1[^>]*>[^<]*Izrada web stranica Sarajevo/i);
  assert.match(readFileSync('public/index.html', 'utf8'), /agencija za digitalni marketing/i);
});

test('Wave 4 cinematic CLS fix and remaining On-Page SEO Checker updates are in place', () => {
  const cinematicSeo = readFileSync('lib/cinematic-seo.mjs', 'utf8');
  assert.match(cinematicSeo, /#root\{min-height:100vh\}/);
  const cinematicHotel = enhanceCinematicHtml(readFileSync('public/cinematic-hotel/index.html', 'utf8'), 'cinematic-hotel');
  assert.match(cinematicHotel, /#root\{min-height:100vh\}/);
  const aiGuide = readFileSync('public/blog/ai-automatizacija-vodic.html', 'utf8');
  assert.match(aiGuide, /<meta[^>]*name="description"[^>]*content="[^"]*AI automatizacija poslovanja/i);
  const localSeo = readFileSync('public/usluge/lokalni-seo-sarajevo/index.html', 'utf8');
  assert.match(localSeo, /<h1[^>]*>[^<]*Lokalni SEO Sarajevo/i);
  const seoWhat = readFileSync('public/znanje/sta-je-seo-optimizacija/index.html', 'utf8');
  assert.match(seoWhat, /SEO analiza web stranice BiH/i);
});
