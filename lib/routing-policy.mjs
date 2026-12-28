import { cleanPathForLegacy } from './service-seo.mjs';

const CANONICAL_HOST = 'digital-x-marketing.com';
// WWW and the production vercel.app alias both serve the live site; send them to the apex domain so search
// engines see one host. Preview hosts (digital-x-agency-<hash>/-git-<branch>) are left alone.
const REDIRECTED_HOSTS = new Set(['www.digital-x-marketing.com', 'digital-x-agency.vercel.app']);

export function canonicalHostTarget(input) {
  const url = input instanceof URL ? new URL(input.href) : new URL(String(input));
  if (url.hostname === CANONICAL_HOST) return null;
  if (!REDIRECTED_HOSTS.has(url.hostname)) return null;
  const moved = legacyServiceTarget(url);
  if (moved) return moved;
  url.protocol = 'https:';
  url.hostname = CANONICAL_HOST;
  return url.href;
}

// EN/DE copies of legacy landings whose service now has a localized /usluge/ page.
const LOCALIZED_LEGACY = new Map([
  ['/landing-seo.html', '/usluge/seo-aeo-geo/'],
  ['/landing-ai.html', '/usluge/ai-automatizacija/'],
]);

function localizedLegacyTarget(pathname) {
  const match = /^\/(en|de)(\/.*)$/.exec(String(pathname || ''));
  if (!match) return null;
  const clean = LOCALIZED_LEGACY.get(match[2]);
  return clean ? `/${match[1]}${clean}` : null;
}

// Pages merged into another page. The knowledge hub (/znanje/) is now the Blog; its guides keep their URLs.
const MOVED_PAGES = new Map([
  ['/znanje', '/blog/'],
  ['/znanje/', '/blog/'],
  ['/znanje/index.html', '/blog/'],
  // Thin regional city pages consolidated into the main web development service page to avoid doorway duplication.
  ...['banja-luka', 'mostar', 'tuzla', 'zenica'].flatMap((city) => ['', '/', '/index.html'].map((tail) => [
    `/usluge/izrada-web-stranica/${city}${tail}`,
    '/usluge/izrada-web-stranica/',
  ])),
  ...['banja-luka', 'mostar', 'tuzla', 'zenica'].flatMap((city) => ['', '/', '.html'].map((tail) => [
    `/izrada-web-stranica-${city}${tail}`,
    '/usluge/izrada-web-stranica/',
  ])),
  ...['', '/', '.html'].map((tail) => [
    `/izrada-web-stranica-sarajevo${tail}`,
    '/usluge/izrada-web-stranica/sarajevo/',
  ]),
  // Smart Website Launch had two indexable pages with the same H1 and offer. The shop product page is the
  // single canonical one; the concierge offer page and retired promo URL redirect to it in every language.
  ...['', '/en', '/de'].flatMap((prefix) => ['', '/', '/index.html'].map((tail) => [
    `${prefix}/smart-website-launch${tail}`,
    `${prefix}/shop/product/smart-website-launch/`,
  ])),
  ...['', '/', '/index.html'].map((tail) => [
    `/promocije/smart-website-launch${tail}`,
    '/shop/product/smart-website-launch/',
  ]),
  // Retired legacy showcase subpaths consolidate into the main examples gallery.
  ...['halcyon', 'deepsea'].flatMap((slug) => ['', '/', '/index.html'].map((tail) => [
    `/primjeri-web-stranica/${slug}${tail}`,
    '/primjeri-web-stranica/',
  ])),
]);

// Final URL for an internal path that has been merged into another page, or null.
export function movedPageTarget(pathname) {
  return MOVED_PAGES.get(String(pathname || '').split('?')[0].split('#')[0]) || null;
}

export function movedPageEntries() {
  return [...MOVED_PAGES.entries()];
}

const SHOP_PRODUCT_IDS = new Set([
  'web-presence',
  'ecommerce-launch',
  'application-mvp',
  'second-brain-os',
  'ai-concierge',
  'workflow-starter',
  'review-engine',
  'seo-aeo',
  'growth-campaigns',
  'speed-optimization',
  'content-system',
  'digital-partner',
  'smart-website-launch',
  'landing-starter',
  'site-care',
]);

const SHOP_CATEGORY_IDS = new Set([
  'web',
  'ai',
  'automation',
  'growth',
  'content',
]);

function legacyShopQueryTarget(url) {
  const productMatch = /^(\/(?:en|de))?\/shop\/product\.html$/.exec(url.pathname);
  if (productMatch) {
    const prefix = productMatch[1] || '';
    const id = url.searchParams.get('id') || '';
    url.searchParams.delete('id');
    url.protocol = 'https:';
    url.hostname = CANONICAL_HOST;
    url.pathname = SHOP_PRODUCT_IDS.has(id) ? `${prefix}/shop/product/${id}/` : `${prefix}/shop/`;
    return url.href;
  }
  const categoryMatch = /^(\/(?:en|de))?\/shop\/category\.html$/.exec(url.pathname);
  if (categoryMatch) {
    const prefix = categoryMatch[1] || '';
    const category = url.searchParams.get('category') || '';
    url.searchParams.delete('category');
    url.protocol = 'https:';
    url.hostname = CANONICAL_HOST;
    url.pathname = SHOP_CATEGORY_IDS.has(category) ? `${prefix}/shop/category/${category}/` : `${prefix}/shop/`;
    return url.href;
  }
  return null;
}

export function legacyServiceTarget(input) {
  const url = input instanceof URL ? new URL(input.href) : new URL(String(input));
  const shopTarget = legacyShopQueryTarget(url);
  if (shopTarget) return shopTarget;
  const clean = cleanPathForLegacy(url.pathname) || localizedLegacyTarget(url.pathname) || MOVED_PAGES.get(url.pathname);
  if (!clean) return null;
  url.protocol = 'https:';
  url.hostname = CANONICAL_HOST;
  url.pathname = clean;
  return url.href;
}

// Team, editorial, legal and facts pages exist in every language. EN/DE pages must link to their own copy,
// otherwise a footer click sends an English or German buyer to the Bosnian page.
export const TRUST_PAGE_PATHS = Object.freeze([
  '/tim/',
  '/uredjivacka-politika/',
  '/cinjenice/',
  '/pravne-informacije.html',
  '/privatnost.html',
  '/uslovi.html',
  '/kolacici.html',
  '/otkazivanje-povrat.html',
]);
const TRUST_LINK_ORIGIN = `https://${CANONICAL_HOST}`;

// Points same-site trust links in an EN/DE page at the same-language copy. Language-switcher links
// (anchors with lang or hreflang) deliberately point at another language and are left alone, as are
// links whose translation does not exist (hasPage returns false).
export function localizeTrustLinks(html, lang, hasPage = () => true) {
  if (typeof html !== 'string' || !['en', 'de'].includes(lang)) return html;
  return html.replace(/<a\b[^>]*>/gi, (tag) => {
    if (/\s(?:hreflang|lang)\s*=/i.test(tag)) return tag;
    return tag.replace(/(\shref\s*=\s*")([^"]*)(")/i, (attr, before, href, after) => {
      const match = /^(https:\/\/digital-x-marketing\.com)?(\/[^?#"]*)([?#][^"]*)?$/.exec(href);
      if (!match || !TRUST_PAGE_PATHS.includes(match[2])) return attr;
      const target = `/${lang}${match[2]}`;
      if (!hasPage(target)) return attr;
      return `${before}${match[1] ? TRUST_LINK_ORIGIN : ''}${target}${match[3] || ''}${after}`;
    });
  });
}

export function isRetiredLegacyPath(pathname) {
  return /^\/2023(?:\/|$)/i.test(String(pathname || ''));
}

export function isLegacyRedirectPath(pathname) {
  return Boolean(cleanPathForLegacy(pathname) || localizedLegacyTarget(pathname) || movedPageTarget(pathname));
}

// Pages published as /name.html (lib/html-routes.json, written by the build): /name and /name/ have
// no file behind them, so they go to the .html URL in one hop instead of /name -> /name/ -> 404.
export function htmlTwinTarget(input, htmlRoutes) {
  const url = input instanceof URL ? new URL(input.href) : new URL(String(input));
  const { pathname } = url;
  if (pathname === '/' || !htmlRoutes) return null;
  const stem = pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const last = stem.slice(stem.lastIndexOf('/') + 1);
  if (!last || last.includes('.')) return null;
  const target = `${stem}.html`;
  if (!htmlRoutes.has(target)) return null;
  url.pathname = target;
  return url.href;
}

// Directory pages are canonical with a trailing slash (every sitemap URL ends in "/" or a file
// extension). Send the slashless twin there in one hop so /usluge and /usluge/ don't both answer 200.
export function trailingSlashTarget(input) {
  const url = input instanceof URL ? new URL(input.href) : new URL(String(input));
  const { pathname } = url;
  if (pathname === '/' || pathname.endsWith('/')) return null;
  if (/^\/(?:api|_vercel|_next)(?:\/|$)/.test(pathname)) return null;
  const last = pathname.slice(pathname.lastIndexOf('/') + 1);
  if (!last || last.includes('.')) return null;
  url.pathname = `${pathname}/`;
  return url.href;
}

// Strip redundant ?id= on /shop/product/*/ and ?category= on /shop/category/*/ while preserving
// campaign/attribution parameters (utm_*, gclid, fbclid, etc.) and resolving host/slash in one hop.
export function cleanShopQueryTarget(input) {
  const url = input instanceof URL ? new URL(input.href) : new URL(String(input));
  const productMatch = /^((?:\/(?:en|de))?\/shop\/product\/[^/]+)\/?$/.exec(url.pathname);
  const categoryMatch = /^((?:\/(?:en|de))?\/shop\/category\/[^/]+)\/?$/.exec(url.pathname);
  let changed = false;
  if (productMatch && url.searchParams.has('id')) {
    url.searchParams.delete('id');
    url.pathname = `${productMatch[1]}/`;
    changed = true;
  } else if (categoryMatch && url.searchParams.has('category')) {
    url.searchParams.delete('category');
    url.pathname = `${categoryMatch[1]}/`;
    changed = true;
  }
  if (!changed) return null;
  if (url.hostname === CANONICAL_HOST || REDIRECTED_HOSTS.has(url.hostname)) {
    url.protocol = 'https:';
    url.hostname = CANONICAL_HOST;
  }
  return url.href;
}
