export const SITE_ORIGIN = 'https://digital-x-marketing.com';
export const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;
export const LOCAL_BUSINESS_ID = `${SITE_ORIGIN}/#local-business`;
export const LOCAL_BUSINESS_IMAGE = `${SITE_ORIGIN}/media/live/hero-portal.jpg`;
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
export const EDITORIAL_POLICY_URL = `${SITE_ORIGIN}/uredjivacka-politika/`;
export const TEAM_PROFILE_URL = `${SITE_ORIGIN}/tim/`;
export const ROBOTS_INDEX_CONTENT = 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1';

// Exact site coordinates supplied by the owner; the Maps URL below identifies the business listing.
export const BUSINESS_GEO = Object.freeze({ '@type': 'GeoCoordinates', latitude: 43.878031175370054, longitude: 18.410297111384523 });

// Verified public profiles.
export const GBP_MAP_URL = 'https://www.google.com/maps/place/Digital+X/@43.8778688,18.4077544,17z/data=!4m6!3m5!1s0x4758cfea08e87259:0xd478d21abc9b26ec!8m2!3d43.8778688!4d18.4103293!16s%2Fg%2F11ntfjpll8';
// The owner's Google share link (share.google/t0jbmAwUg2G1zVuLu) resolves to Knowledge Graph id /g/11ntfjpll8,
// the same Business Profile as GBP_MAP_URL.
export const GBP_KNOWLEDGE_GRAPH_ID = '/g/11ntfjpll8';
export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@DigitalXMarketingSarajevo';
export const INSTAGRAM_URL = 'https://www.instagram.com/digitalxmarketing.ba';
export const WHATSAPP_URL = 'https://api.whatsapp.com/send/?phone=387644383566&text&type=phone_number&app_absent=0';
export const FACEBOOK_PAGE_URL = 'https://www.facebook.com/digitalxmarketing.ba/';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/digital-x-marketing-sarajevo';

// Profiles shown to visitors (footers, /cinjenice/, llms.txt). GitHub, LinkedIn and Threads stay in SAME_AS only.
export const SOCIAL_PROFILES = Object.freeze([
  Object.freeze({ name: 'Instagram', url: INSTAGRAM_URL }),
  Object.freeze({ name: 'Facebook', url: FACEBOOK_PAGE_URL }),
  Object.freeze({ name: 'YouTube', url: YOUTUBE_CHANNEL_URL }),
]);

export const SAME_AS = Object.freeze([
  INSTAGRAM_URL,
  FACEBOOK_PAGE_URL,
  LINKEDIN_URL,
  'https://www.threads.com/@digitalxmarketing.ba',
  YOUTUBE_CHANNEL_URL,
  'https://github.com/cipiforrest-create',
  GBP_MAP_URL,
]);

// Tells search engines which "Digital X" this is. Keep it to facts already shown on /cinjenice/ and in llms.txt.
export const DISAMBIGUATION = Object.freeze({
  bs: 'Digitalna agencija iz Sarajeva (digital-x-marketing.com) za web stranice, SEO i AI automatizaciju. Nije povezana s drugim firmama ili događajima sličnog naziva.',
  en: 'Digital agency in Sarajevo (digital-x-marketing.com) for websites, SEO and AI automation. Not affiliated with other companies or events that use a similar name.',
  de: 'Digitalagentur in Sarajevo (digital-x-marketing.com) für Websites, SEO und KI-Automatisierung. Steht nicht in Verbindung mit anderen Unternehmen oder Veranstaltungen ähnlichen Namens.',
});

export const SERVICE_COUNTRIES = Object.freeze(['BA', 'HR', 'RS', 'ME', 'DE', 'AT', 'CH']);

export const ORGANIZATION_KNOWS_ABOUT = Object.freeze([
  'Web development',
  'E-commerce',
  'Web design',
  'SEO',
  'Local SEO',
  'Answer Engine Optimization (AEO)',
  'Generative Engine Optimization (GEO)',
  'Google Business Profile',
  'Google Ads',
  'Meta Ads',
  'AI automation',
  'AI chatbots and voice assistants',
  'Core Web Vitals',
]);

export const SPEAKABLE_SPEC = Object.freeze({
  '@type': 'SpeakableSpecification',
  cssSelector: ['h1', '.answer-lead', '.answer'],
});

export const DIGITAL_SHIPPING_DETAILS = Object.freeze({
  '@type': 'OfferShippingDetails',
  shippingRate: Object.freeze({ '@type': 'MonetaryAmount', value: '0.00', currency: 'BAM' }),
  shippingDestination: Object.freeze(
    SERVICE_COUNTRIES.map((addressCountry) => Object.freeze({ '@type': 'DefinedRegion', addressCountry })),
  ),
  deliveryTime: Object.freeze({
    '@type': 'ShippingDeliveryTime',
    handlingTime: Object.freeze({ '@type': 'QuantitativeValue', minValue: 0, maxValue: 3, unitCode: 'DAY' }),
    transitTime: Object.freeze({ '@type': 'QuantitativeValue', minValue: 0, maxValue: 14, unitCode: 'DAY' }),
  }),
});

export function merchantReturnPolicy(locale = 'bs') {
  const prefix = locale === 'en' ? '/en' : locale === 'de' ? '/de' : '';
  return {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: [...SERVICE_COUNTRIES],
    returnPolicyCountry: 'BA',
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: 15,
    returnMethod: 'https://schema.org/ReturnByMail',
    returnFees: 'https://schema.org/FreeReturn',
    refundType: 'https://schema.org/FullRefund',
    merchantReturnLink: `${SITE_ORIGIN}${prefix}/otkazivanje-povrat.html`,
  };
}
