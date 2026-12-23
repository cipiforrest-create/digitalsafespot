// Generates docs/gtm/digital-x-gtm-container.json: an importable GTM web container (GTM-MRZ2SZT7) whose tags read
// the dataLayer that concierge/tracking pushes. Run: node concierge/tracking/gtm-container.mjs
// Import in GTM: Admin > Import Container > choose file > workspace "Default" > Merge > Rename conflicting.
import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const IDS = {
  gtm: 'GTM-MRZ2SZT7',
  ga4: 'G-TY8M7MTJLN',
  ads: 'AW-18400874265',
  pixel: '1167934509327239',
  // Conversion labels come from Google Ads > Goals > Conversions > (action) > Tag setup > "Use Google Tag Manager".
  labels: { lead: '3VlsCKvIrccdEJmenMZE', contact: 'REPLACE_CONTACT_LABEL', schedule: 'REPLACE_SCHEDULE_LABEL' },
};

const A = '0', C = '0';
const T = (key, value) => ({ type: 'TEMPLATE', key, value: String(value) });
const B = (key, value) => ({ type: 'BOOLEAN', key, value: String(Boolean(value)) });
const row = (k1, v1, k2, v2) => ({ type: 'MAP', map: [T(k1, v1), T(k2, v2)] });
const table = (key, pairs, k1 = 'parameter', k2 = 'parameterValue') => ({ type: 'LIST', key, list: pairs.map(([a, b]) => row(k1, a, k2, b)) });
const INIT = '2147479573'; // built-in "Initialization - All Pages"

export function buildContainer(ids = IDS) {
  const variables = [], triggers = [], tags = [];
  let vid = 1, tid = 1, gid = 1;
  const v = (name, type, parameter) => { variables.push({ accountId: A, containerId: C, variableId: String(vid++), name, type, parameter, fingerprint: '0', formatValue: {} }); return `{{${name}}}`; };
  const dlv = (key, name = `DLV - ${key}`) => v(name, 'v', [{ type: 'INTEGER', key: 'dataLayerVersion', value: '2' }, B('setDefaultValue', false), T('name', key)]);
  const constant = (name, value) => v(name, 'c', [T('value', value)]);

  // Constants
  const GA4 = constant('Const - GA4 Measurement ID', ids.ga4);
  const ADS = constant('Const - Google Ads Tag ID', ids.ads);
  const ADS_ID = constant('Const - Google Ads Conversion ID', ids.ads.replace(/^AW-/, ''));
  const LABEL = {
    lead: constant('Const - Ads Label - Lead', ids.labels.lead),
    contact: constant('Const - Ads Label - Contact', ids.labels.contact),
    schedule: constant('Const - Ads Label - Schedule', ids.labels.schedule),
  };
  const PIXEL = constant('Const - Meta Pixel ID', ids.pixel);

  // Data layer (names match concierge/tracking/datalayer.ts)
  const D = {};
  for (const key of ['event_id', 'value', 'currency', 'page_location', 'page_path', 'page_title', 'form_source', 'lead_source', 'service', 'service_name',
    'contact_method', 'click_type', 'click_text', 'click_location', 'meta_event_name', 'user_data', 'meta_user_data',
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'landing_page'])
    D[key] = dlv(key);
  D.transaction_id = dlv('ecommerce.transaction_id', 'DLV - ecommerce.transaction_id');

  // Enhanced conversions: the site pushes user_data already SHA-256 hashed in Google's shape.
  const UPD = v('UPD - Enhanced Conversions (hashed)', 'awec', [T('mode', 'CODE'), T('dataSource', D.user_data)]);
  // Meta custom_data object and advanced matching (hashed em/ph/fn/ln/external_id).
  const META_DATA = v('CJS - Meta custom_data', 'jsm', [T('javascript', `function(){var o={};var p={value:${D.value},currency:${D.currency},content_name:${D.service}||${D.service_name},content_category:${D.form_source},contact_method:${D.contact_method},lead_source:${D.lead_source},click_location:${D.click_location}};for(var k in p){if(p[k]!==undefined&&p[k]!==null&&p[k]!=='')o[k]=p[k];}return o;}`)]);
  const META_MATCH = v('CJS - Meta advanced matching', 'jsm', [T('javascript', `function(){var u=${D.meta_user_data}||{};var o={};['em','ph','fn','ln','ct','zp','country','external_id'].forEach(function(k){if(u[k])o[k]=u[k];});return o;}`)]);

  // Triggers
  const ce = (name, event, regex = false) => {
    const id = String(tid++);
    triggers.push({ accountId: A, containerId: C, triggerId: id, name, type: 'CUSTOM_EVENT', fingerprint: '0',
      customEventFilter: [{ type: regex ? 'MATCH_REGEX' : 'EQUALS', parameter: [T('arg0', '{{_event}}'), T('arg1', event)] }] });
    return id;
  };
  const TR = {
    page_view: ce('CE - page_view', 'page_view'),
    generate_lead: ce('CE - generate_lead', 'generate_lead'),
    contact_click: ce('CE - contact_click', 'contact_click'),
    schedule_meeting: ce('CE - schedule_meeting', 'schedule_meeting'),
    dx_events: ce('CE - DX conversion and engagement events', '^(generate_lead|contact_click|schedule_meeting|view_service)$', true),
    ecommerce: ce('CE - ecommerce (begin_checkout, purchase)', '^(begin_checkout|purchase)$', true),
  };

  const meta = { type: 'MAP' };
  const tag = (name, type, parameter, firing, extra = {}) => { const id = String(gid++); tags.push({ accountId: A, containerId: C, tagId: id, name, type, parameter, fingerprint: '0', firingTriggerId: firing, tagFiringOption: 'ONCE_PER_EVENT', monitoringMetadata: meta, consentSettings: { consentStatus: 'NOT_SET' }, ...extra }); return name; };
  const adsConsent = { consentSettings: { consentStatus: 'NEEDED', consentType: { type: 'LIST', list: [{ type: 'TEMPLATE', value: 'ad_storage' }] } } };

  // Google tags (GA4 + Ads), conversion linker
  tag('Google Tag - GA4', 'googtag', [T('tagId', GA4), table('configSettingsTable', [['send_page_view', 'false']])], [INIT]);
  tag('Google Tag - Google Ads', 'googtag', [T('tagId', ADS), table('configSettingsTable', [['allow_enhanced_conversions', 'true']])], [INIT]);
  tag('Conversion Linker', 'gclidw', [B('enableCrossDomain', false), B('enableUrlPassthrough', false), B('enableCookieOverrides', false)], [INIT]);

  // GA4 events
  const attribution = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid', 'landing_page'].map(k => [k, D[k]]);
  tag('GA4 - page_view', 'gaawe', [T('eventName', 'page_view'), T('measurementIdOverride', GA4), B('sendEcommerceData', false), B('enhancedUserId', false),
    table('eventSettingsTable', [['page_location', D.page_location], ['page_title', D.page_title], ['event_id', D.event_id]])], [TR.page_view]);
  tag('GA4 - DX events (lead, contact, schedule, service)', 'gaawe', [T('eventName', '{{Event}}'), T('measurementIdOverride', GA4), B('sendEcommerceData', false), B('enhancedUserId', false),
    table('eventSettingsTable', [['event_id', D.event_id], ['value', D.value], ['currency', D.currency], ['form_source', D.form_source], ['lead_source', D.lead_source],
      ['service', D.service], ['service_name', D.service_name], ['contact_method', D.contact_method], ['click_type', D.click_type], ['click_text', D.click_text],
      ['click_location', D.click_location], ['page_location', D.page_location], ['user_data', UPD], ...attribution])], [TR.dx_events]);
  tag('GA4 - ecommerce (begin_checkout, purchase)', 'gaawe', [T('eventName', '{{Event}}'), T('measurementIdOverride', GA4), B('sendEcommerceData', true), T('getEcommerceDataFrom', 'dataLayer'), B('enhancedUserId', false),
    table('eventSettingsTable', [['user_data', UPD]])], [TR.ecommerce]);

  // Google Ads conversions with enhanced conversions; order_id = event_id deduplicates retries.
  const awct = (name, label, trigger) => tag(name, 'awct', [B('enableNewCustomerReporting', false), B('enableConversionLinker', true), B('enableProductReporting', false),
    B('enableEnhancedConversion', true), T('cssProvidedEnhancedConversionValue', UPD), T('conversionCookiePrefix', '_gcl'), B('enableShippingData', false),
    T('conversionId', ADS_ID), T('conversionLabel', label), T('conversionValue', D.value), T('currencyCode', D.currency), T('orderId', D.event_id), B('rdp', false)], [trigger]);
  awct('Google Ads - Conversion - Lead', LABEL.lead, TR.generate_lead);
  awct('Google Ads - Conversion - Contact', LABEL.contact, TR.contact_click);
  awct('Google Ads - Conversion - Schedule', LABEL.schedule, TR.schedule_meeting);
  tag('Google Ads - Remarketing', 'sp', [B('enableDynamicRemarketing', false), T('conversionId', ADS_ID), B('rdp', false), B('enableConversionLinker', true), T('conversionCookiePrefix', '_gcl')], [TR.page_view], adsConsent);

  // Meta Pixel. event_id = eventID, the same ID /api/capi sends, so Meta keeps one of each pair.
  const base = tag('Meta Pixel - Base (init + advanced matching)', 'html', [T('html', `<script>
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
if(!window.__dxPixelInit){window.__dxPixelInit=true;fbq('init',${PIXEL},${META_MATCH});}
</script>`), B('supportDocumentWrite', false)], [], adsConsent);
  const setup = { setupTag: [{ tagName: base, stopOnSetupFailure: true }] };
  tag('Meta Pixel - PageView', 'html', [T('html', `<script>fbq('trackSingle',${PIXEL},'PageView',{},{eventID:${D.event_id}});</script>`), B('supportDocumentWrite', false)], [TR.page_view], { ...adsConsent, ...setup });
  tag('Meta Pixel - Events (Lead, Contact, Schedule, ViewContent)', 'html', [T('html', `<script>fbq('trackSingle',${PIXEL},${D.meta_event_name},${META_DATA},{eventID:${D.event_id}});</script>`), B('supportDocumentWrite', false)], [TR.dx_events], { ...adsConsent, ...setup });

  const builtIn = ['EVENT', 'PAGE_URL', 'PAGE_PATH', 'PAGE_HOSTNAME', 'REFERRER', 'CLICK_URL', 'CLICK_TEXT'].map(type => ({ accountId: A, containerId: C, type, name: { EVENT: 'Event', PAGE_URL: 'Page URL', PAGE_PATH: 'Page Path', PAGE_HOSTNAME: 'Page Hostname', REFERRER: 'Referrer', CLICK_URL: 'Click URL', CLICK_TEXT: 'Click Text' }[type] }));
  return {
    exportFormatVersion: 2,
    exportTime: '2026-12-12 00:00:00',
    containerVersion: {
      path: `accounts/${A}/containers/${C}/versions/0`, accountId: A, containerId: C, containerVersionId: '0',
      container: { path: `accounts/${A}/containers/${C}`, accountId: A, containerId: C, name: 'Digital X', publicId: ids.gtm, usageContext: ['WEB'], fingerprint: '0', tagManagerUrl: '' },
      tag: tags, trigger: triggers, variable: variables, builtInVariable: builtIn, fingerprint: '0',
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync('docs/gtm', { recursive: true });
  writeFileSync('docs/gtm/digital-x-gtm-container.json', JSON.stringify(buildContainer(), null, 2) + '\n');
  console.log('docs/gtm/digital-x-gtm-container.json written');
}
