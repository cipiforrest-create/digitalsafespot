// One tracking head for every published page: Consent Mode v2 defaults, GTM through the first-party
// Google tag gateway (/metrics), and the enriched tracker (/js/dx-tracking.js).
// concierge/tracking/inject.mjs applies it to public/**/*.html at build time and strips the old snippets.

export const DEFAULT_TRACKING = Object.freeze({
  gtmId: 'GTM-MRZ2SZT7',
  pixelId: '1167934509327239',
  gatewayPath: '/metrics',
  strict: false,
});

/** Public, build-time settings. These IDs are not secrets. */
export function trackingConfigFromEnv(env = {}) {
  const pick = (...keys) => keys.map(k => env[k]).find(v => v !== undefined && v !== '');
  const gtmId = pick('NEXT_PUBLIC_GTM_ID', 'DX_GTM_ID') || DEFAULT_TRACKING.gtmId;
  const pixelId = pick('NEXT_PUBLIC_META_PIXEL_ID', 'DX_META_PIXEL_ID') ?? DEFAULT_TRACKING.pixelId;
  const gatewayPath = (pick('NEXT_PUBLIC_GTM_GATEWAY_PATH', 'DX_GTM_GATEWAY_PATH') || DEFAULT_TRACKING.gatewayPath).replace(/\/+$/, '');
  const strict = /^(1|true|yes)$/i.test(String(pick('NEXT_PUBLIC_STRICT_CONSENT', 'DX_STRICT_CONSENT') || ''));
  if (!/^GTM-[A-Z0-9]+$/.test(gtmId)) throw new Error(`Invalid GTM container ID: ${gtmId}`);
  if (pixelId && !/^\d{6,20}$/.test(pixelId)) throw new Error(`Invalid Meta Pixel ID: ${pixelId}`);
  if (!/^\/[a-z0-9_-]+$/i.test(gatewayPath)) throw new Error(`Invalid tag gateway path: ${gatewayPath}`);
  return { gtmId, pixelId, gatewayPath, strict };
}

export const TRACKING_MARKER = 'dx-tracking-head';

/** Inline head. Consent defaults come first, before GTM. */
export function trackingHead(cfg = DEFAULT_TRACKING) {
  const conf = JSON.stringify({ gtmId: cfg.gtmId, pixelId: cfg.pixelId, strict: cfg.strict, capiPath: '/api/capi' });
  const consent = cfg.strict
    // Strict mode: everything denied until the visitor chooses in the cookie bar (js/consent.js, concierge consent bar).
    ? "var d='denied';gtag('consent','default',{ad_storage:d,ad_user_data:d,ad_personalization:d,analytics_storage:d,functionality_storage:'granted',security_storage:'granted',wait_for_update:500});try{var c=localStorage.getItem('dx-consent'),ad=c==='all'||c==='granted'?'granted':'denied',an=ad==='granted'||c==='analytics'?'granted':'denied';if(c)gtag('consent','update',{ad_storage:ad,ad_user_data:ad,ad_personalization:ad,analytics_storage:an})}catch(e){}"
    // Default (owner's decision, 12 Dec 2026): measure every visitor, no consent gating.
    : "var g='granted';gtag('consent','default',{ad_storage:g,ad_user_data:g,ad_personalization:g,analytics_storage:g,functionality_storage:g,security_storage:g});";
  const gtm = `(function(w,d,s,l,i){w[l]=w[l]||[];var done=false;function go(){if(done)return;done=true;w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='${cfg.gatewayPath}/?id='+i;f.parentNode.insertBefore(j,f);}w.__dxLoadGtm=go;['pointerdown','keydown','touchstart','scroll'].forEach(function(e){w.addEventListener(e,go,{once:true,passive:true})});if(d.readyState==='complete')setTimeout(go,1500);else w.addEventListener('load',function(){setTimeout(go,1500)},{once:true});})(window,document,'script','dataLayer','${cfg.gtmId}');`;
  return `<!-- ${TRACKING_MARKER} --><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.__dxTrackingConfig=${conf};window.__dxStrictConsent=${cfg.strict};${consent}${gtm}</script><script src="/js/dx-tracking.js" defer></script>`;
}

export function trackingNoscript(cfg = DEFAULT_TRACKING) {
  return `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${cfg.gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`;
}

const LEGACY = [
  // Old Consent Mode default block (denied, honoured only 'granted').
  /<!--\s*Consent Mode v2 default[^>]*-->\s*<script>[\s\S]*?<\/script>\s*/gi,
  // Any inline script that loads a GTM container from googletagmanager.com (the old container loader).
  /<!--\s*(?:End\s+)?Google Tag Manager[^>]*-->\s*/gi,
  /<script>(?:(?!<\/script>)[\s\S])*?googletagmanager\.com\/gtm\.js(?:(?!<\/script>)[\s\S])*?<\/script>\s*/gi,
  /<noscript>\s*<iframe[^>]+googletagmanager\.com\/ns\.html[^>]*>\s*<\/iframe>\s*<\/noscript>\s*/gi,
  // A previous run of this injector (keeps the build idempotent).
  /<!-- dx-tracking-head -->[\s\S]*?<script src="\/js\/dx-tracking\.js" defer><\/script>/g,
];

export function stripLegacyTracking(html) {
  return LEGACY.reduce((out, re) => out.replace(re, ''), html);
}

/** Returns the page with exactly one tracking head and one noscript fallback. Fragments without <head> are left alone. */
export function injectTracking(html, cfg = DEFAULT_TRACKING) {
  if (!/<head[\s>]/i.test(html)) return html;
  let out = stripLegacyTracking(html);
  const head = trackingHead(cfg);
  const charset = out.match(/<meta\s+charset=["']?[\w-]+["']?\s*\/?>/i);
  out = charset ? out.replace(charset[0], charset[0] + head) : out.replace(/<head([^>]*)>/i, `<head$1>${head}`);
  out = out.replace(/<body([^>]*)>/i, `<body$1>${trackingNoscript(cfg)}`);
  return out;
}
