import { DIGITAL_SHIPPING_DETAILS, DISAMBIGUATION, LOCAL_BUSINESS_IMAGE, ORGANIZATION_ID, SITE_ORIGIN, merchantReturnPolicy } from './entity-profile.mjs';

const LOGO_URL = `${SITE_ORIGIN}/assets/icon-512.png`;
const FALLBACK_ARTICLE_IMAGE = `${SITE_ORIGIN}/media/poster/journey-core.jpg`;
const ARTICLE_TYPES = new Set(['Article', 'BlogPosting', 'NewsArticle', 'TechArticle']);

function typesOf(node) {
  const type = node?.['@type'];
  return Array.isArray(type) ? type : type ? [type] : [];
}

function detectLocale(pathname = '/', html = '') {
  if (String(pathname).startsWith('/en/') || pathname === '/en') return 'en';
  if (String(pathname).startsWith('/de/') || pathname === '/de') return 'de';
  const lang = String(html).match(/<html\b[^>]*\blang=["'](en|de|bs)["']/i)?.[1]?.toLowerCase();
  return lang || 'bs';
}

function ogImage(html) {
  return html.match(/<meta\b(?=[^>]*\bproperty=["']og:image["'])[^>]*\bcontent=["']([^"']+)["'][^>]*>/i)?.[1] || FALLBACK_ARTICLE_IMAGE;
}

function patchNode(node, articleImage, locale) {
  if (!node || typeof node !== 'object') return;
  const types = typesOf(node);
  if (types.includes('Organization')) {
    if (!node.logo) node.logo = { '@type': 'ImageObject', url: LOGO_URL };
    if (!node.image) node.image = LOCAL_BUSINESS_IMAGE;
    if (node.founder && typeof node.founder === 'object' && node.founder.name === 'Digital X' && !node.founder['@id']) {
      node.founder['@id'] = ORGANIZATION_ID;
    }
  }
  if (types.includes('LocalBusiness') && !node.image) {
    node.image = LOCAL_BUSINESS_IMAGE;
  }
  if (types.some((type) => ARTICLE_TYPES.has(type)) && !node.image) {
    node.image = articleImage;
  }
  if (types.includes('Offer')) {
    if (!node.availability) node.availability = 'https://schema.org/InStock';
    if (!node.shippingDetails) node.shippingDetails = DIGITAL_SHIPPING_DETAILS;
    if (!node.hasMerchantReturnPolicy) node.hasMerchantReturnPolicy = merchantReturnPolicy(locale);
  }
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach((item) => patchNode(item, articleImage, locale));
    else if (value && typeof value === 'object') patchNode(value, articleImage, locale);
  }
}

function rewriteJsonLd(source, patch) {
  return source.replace(/<script\b([^>]*\btype=["']application\/ld\+json["'][^>]*)>([\s\S]*?)<\/script>/gi, (full, attrs, body) => {
    try {
      const data = JSON.parse(body.trim());
      if (patch(data) === false) return full;
      const safe = JSON.stringify(data).replaceAll('<', '\\u003c');
      return `<script${attrs}>${safe}</script>`;
    } catch {
      return full;
    }
  });
}

// The organisation node is written in many templates and hand-maintained pages; this adds the one shared description.
// Returns false when nothing changed, so untouched scripts keep their original formatting.
function describeOrganization(data, locale) {
  let changed = false;
  for (const node of Array.isArray(data?.['@graph']) ? data['@graph'] : [data]) {
    const types = typesOf(node);
    if (types.includes('LocalBusiness') && !node.image) {
      node.image = LOCAL_BUSINESS_IMAGE;
      changed = true;
    }
    if (types.includes('Organization')) {
      if (!node.image) {
        node.image = LOCAL_BUSINESS_IMAGE;
        changed = true;
      }
      if (node.founder && typeof node.founder === 'object' && node.founder.name === 'Digital X' && !node.founder['@id']) {
        node.founder['@id'] = ORGANIZATION_ID;
        changed = true;
      }
    }
    if (node?.['@id'] !== ORGANIZATION_ID || !node.name || node.disambiguatingDescription) continue;
    node.disambiguatingDescription = DISAMBIGUATION[locale];
    changed = true;
  }
  return changed;
}

export function addEntityDisambiguation(source, pathname = '/') {
  if (typeof source !== 'string') return source;
  const locale = detectLocale(pathname, source);
  return rewriteJsonLd(source, (data) => describeOrganization(data, locale));
}

export function enhanceStructuredDataHtml(source, pathname = '/') {
  if (typeof source !== 'string') return source;
  const image = ogImage(source);
  const locale = detectLocale(pathname, source);
  return rewriteJsonLd(source, (data) => {
    patchNode(data, image, locale);
    describeOrganization(data, locale);
  });
}
