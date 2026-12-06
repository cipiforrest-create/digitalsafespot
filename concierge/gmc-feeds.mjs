import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { writeGeneratedFile } from './write-generated-file.mjs';
import {
  CATEGORY_LABELS,
  GMC_PRICED_SLUGS,
  GMC_PRODUCTS,
  SITE_ORIGIN,
  formatFeedPrice,
  minorToBamMajor,
  minorToEurMajor,
  productDetailsForLocale,
} from '../lib/gmc-catalog.mjs';

export const EN_TARGET_COUNTRIES = Object.freeze([
  'AT', 'BE', 'CY', 'DE', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR',
  'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PT', 'SI', 'SK',
  'CH', 'GB', 'SE', 'DK', 'NO', 'PL', 'CZ', 'US', 'CA', 'AU',
]);

export const DE_TARGET_COUNTRIES = Object.freeze(['DE', 'AT', 'CH', 'LU']);
export const BA_TARGET_COUNTRIES = Object.freeze(['BA']);

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function renderShippingBlocks(countries, currency, serviceLabel) {
  const rate = formatFeedPrice(0, currency);
  return countries.map((country) => [
    '      <g:shipping>',
    `        <g:country>${country}</g:country>`,
    `        <g:service>${escapeXml(serviceLabel)}</g:service>`,
    `        <g:price>${rate}</g:price>`,
    '        <g:min_handling_time>0</g:min_handling_time>',
    '        <g:max_handling_time>1</g:max_handling_time>',
    '        <g:min_transit_time>0</g:min_transit_time>',
    '        <g:max_transit_time>1</g:max_transit_time>',
    '      </g:shipping>',
  ].join('\n')).join('\n');
}

function renderFeedItem(slug, config) {
  const item = GMC_PRODUCTS[slug];
  const { locale, urlPrefix, currency, countries, serviceLabel } = config;
  const amount = currency === 'BAM' ? minorToBamMajor(item.priceMinor) : minorToEurMajor(item.priceMinor);
  const priceStr = formatFeedPrice(amount, currency);
  const landingUrl = `${SITE_ORIGIN}${urlPrefix}/shop/product/${item.slug}/`;
  const checkoutUrl = `${SITE_ORIGIN}${urlPrefix}/checkout/?sku=${encodeURIComponent(item.gmcId)}`;
  const [primaryImage, ...additionalImages] = item.images.map((src) => `${SITE_ORIGIN}${src}`);
  const details = productDetailsForLocale(slug, locale);
  const highlights = item.highlights[locale] || [];
  const categoryLabel = CATEGORY_LABELS[item.category]?.[locale] || item.category;

  const lines = [
    '    <item>',
    `      <g:id>${escapeXml(item.gmcId)}</g:id>`,
    `      <g:title>${escapeXml(item.gmcTitle[locale])}</g:title>`,
    `      <g:description>${escapeXml(item.gmcDescription[locale])}</g:description>`,
    `      <g:link>${escapeXml(landingUrl)}</g:link>`,
    `      <g:checkout_link_template>${escapeXml(checkoutUrl)}</g:checkout_link_template>`,
    `      <g:image_link>${escapeXml(primaryImage)}</g:image_link>`,
    ...additionalImages.map((img) => `      <g:additional_image_link>${escapeXml(img)}</g:additional_image_link>`),
    '      <g:availability>in_stock</g:availability>',
    `      <g:price>${escapeXml(priceStr)}</g:price>`,
    '      <g:brand>Digital X</g:brand>',
    `      <g:mpn>${escapeXml(item.mpn)}</g:mpn>`,
    '      <g:identifier_exists>yes</g:identifier_exists>',
    '      <g:condition>new</g:condition>',
    '      <g:adult>no</g:adult>',
    `      <g:is_bundle>${item.isBundle ? 'yes' : 'no'}</g:is_bundle>`,
    `      <g:google_product_category>${escapeXml(item.googleProductCategory)}</g:google_product_category>`,
    `      <g:product_type>${escapeXml(item.productType[locale])}</g:product_type>`,
    ...highlights.map((h) => `      <g:product_highlight>${escapeXml(h)}</g:product_highlight>`),
    ...details.map((d) => [
      '      <g:product_detail>',
      `        <g:section_name>${escapeXml(d.section)}</g:section_name>`,
      `        <g:attribute_name>${escapeXml(d.name)}</g:attribute_name>`,
      `        <g:attribute_value>${escapeXml(d.value)}</g:attribute_value>`,
      '      </g:product_detail>',
    ].join('\n')),
    '      <g:shipping_label>digital_delivery</g:shipping_label>',
    '      <g:return_policy_label>default</g:return_policy_label>',
    renderShippingBlocks(countries, currency, serviceLabel),
    '      <g:included_destination>Free_listings</g:included_destination>',
    '      <g:included_destination>Shopping_ads</g:included_destination>',
    '      <g:excluded_destination>Free_local_listings</g:excluded_destination>',
    '      <g:excluded_destination>Local_inventory_ads</g:excluded_destination>',
    `      <g:custom_label_0>${escapeXml(categoryLabel)}</g:custom_label_0>`,
    `      <g:custom_label_1>${escapeXml(item.billingCode)}</g:custom_label_1>`,
    `      <g:custom_label_2>${escapeXml(item.tier)}</g:custom_label_2>`,
    `      <g:custom_label_3>${escapeXml(currency)}</g:custom_label_3>`,
    '      <g:custom_label_4>gmc_enriched_2026</g:custom_label_4>',
    '    </item>',
  ];
  return lines.join('\n');
}

export function buildGmcFeedXml(config) {
  const itemsXml = GMC_PRICED_SLUGS.map((slug) => renderFeedItem(slug, config)).join('\n');
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    '  <channel>',
    `    <title>${escapeXml(config.channelTitle)}</title>`,
    `    <link>${escapeXml(`${SITE_ORIGIN}${config.urlPrefix || ''}/shop/`)}</link>`,
    `    <description>${escapeXml(config.channelDescription)}</description>`,
    itemsXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

export const FEED_CONFIGS = Object.freeze([
  {
    file: 'public/feeds/gmc-en.xml',
    locale: 'en',
    urlPrefix: '/en',
    currency: 'EUR',
    countries: EN_TARGET_COUNTRIES,
    serviceLabel: 'Electronic Digital Delivery',
    channelTitle: 'Digital X Shop — International Product Data Feed (EN / EUR)',
    channelDescription: 'Official Google Merchant Center product feed for Digital X turnkey web, e-commerce, SEO/AEO and AI software packages (EUR).',
  },
  {
    file: 'public/feeds/gmc-de.xml',
    locale: 'de',
    urlPrefix: '/de',
    currency: 'EUR',
    countries: DE_TARGET_COUNTRIES,
    serviceLabel: 'Elektronische Bereitstellung',
    channelTitle: 'Digital X Shop — DACH Produktdaten-Feed (DE / EUR)',
    channelDescription: 'Offizieller Google Merchant Center Produktdaten-Feed für Digital X Website-, E-Commerce-, SEO/AEO- und KI-Pakete (EUR).',
  },
  {
    file: 'public/feeds/gmc-ba.xml',
    locale: 'en',
    urlPrefix: '/en',
    currency: 'BAM',
    countries: BA_TARGET_COUNTRIES,
    serviceLabel: 'Electronic Digital Delivery (BiH)',
    channelTitle: 'Digital X Shop — Bosnia & Herzegovina Product Data Feed (EN / BAM)',
    channelDescription: 'Official Google Merchant Center product feed for Digital X in Bosnia & Herzegovina priced in BAM.',
  },
  {
    file: 'public/feeds/gmc-bs.xml',
    locale: 'bs',
    urlPrefix: '',
    currency: 'BAM',
    countries: BA_TARGET_COUNTRIES,
    serviceLabel: 'Digitalna isporuka (BiH)',
    channelTitle: 'Digital X Shop — Katalog paketa za Bosnu i Hercegovinu (BS / BAM)',
    channelDescription: 'Zvanični Google Merchant Center katalog Digital X digitalnih i softverskih paketa u KM (BAM).',
  },
]);

export function publishGmcFeeds() {
  for (const cfg of FEED_CONFIGS) {
    mkdirSync(dirname(cfg.file), { recursive: true });
    writeGeneratedFile(cfg.file, buildGmcFeedXml(cfg));
  }
}
