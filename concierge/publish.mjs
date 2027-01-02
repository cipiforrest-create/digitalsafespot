import {integrateHome} from './home-integration/integrate.mjs';
import {flightEnabled} from './home-integration/flight.mjs';
import {readFileSync,mkdirSync,existsSync} from 'node:fs';
import {transformSync} from 'esbuild';
import { writeGeneratedFile } from './write-generated-file.mjs';
import {dirname} from 'node:path';
import {createRequire} from 'node:module';
import {load} from 'cheerio';
import {NOINDEX_PATHS,filterGscSitemap,removeHreflangLinks} from '../lib/gsc-indexing.mjs';
import {enhanceServiceHtml,isServicePath,replaceLegacyServiceLinks,sourcePathForService} from '../lib/service-seo.mjs';
import {addResponsiveImageCandidates,normalizeHeadingHierarchy,removeEmptyHeadings,spaceHeadingBreaks} from '../lib/site-seo.mjs';
import {addEntityDisambiguation,enhanceStructuredDataHtml} from '../lib/structured-data-fixes.mjs';
import {enhancePerformanceHtml} from '../lib/performance-html.mjs';
import {enhanceSecondLayerHtml,shouldEnhanceSecondLayerPath} from '../lib/second-layer.mjs';
import {isLegacyRedirectPath,localizeTrustLinks,movedPageEntries,movedPageTarget} from '../lib/routing-policy.mjs';
import {readdirSync,statSync} from 'node:fs';
import {localizePage} from './localize-pages.mjs';
import {GBP_MAP_URL,SOCIAL_PROFILES,ORGANIZATION_ID,WEBSITE_ID,ROBOTS_INDEX_CONTENT} from '../lib/entity-profile.mjs';
import {znanjePages} from './znanje/build.mjs';
import {publishLocalizedZnanje} from './znanje/localize.mjs';
import {publishCheckoutPages} from './checkout-pages.mjs';
import {publishGmcFeeds} from './gmc-feeds.mjs';
const {offers,products}=createRequire(import.meta.url)('../.concierge/catalogue.cjs');
const origin='https://digital-x-marketing.com';
const routes=[{id:'home',production:'/'},...offers];
const localizedRoutes=new Set(routes.map(p=>p.production));
localizedRoutes.add('/cinematic-digitalx/');
localizedRoutes.add('/growthos.html');
localizedRoutes.add('/second-brain-os.html');
// Homepage only: the head stylesheets are inlined so the X hero (the LCP image) can paint without waiting for four
// separate CSS requests. Every url() in these files is root-absolute, so the rules work unchanged inside <style>.
const inlinedStyles=['/ai-concierge-preview/concierge.css','/ai-concierge-preview/agency.css','/ai-concierge-preview/visual-experience.css','/css/x-stage.css'];
function inlineHeadStyles(html){
 const head=html.indexOf('</head>');let top=html.slice(0,head);
 for(const href of inlinedStyles){
  const tag=new RegExp(`<link rel="stylesheet" href="${href.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')}">`);
  if(!tag.test(top))throw new Error(`Homepage stylesheet ${href} not found in <head>`);
  const css=transformSync(readFileSync('.'+href,'utf8'),{loader:'css',minify:true}).code;if(/<\/style/i.test(css))throw new Error(`${href} cannot be inlined`);
  top=top.replace(tag,()=>`<style data-inline="${href}">${css.trim()}</style>`);
 }
 return top+html.slice(head);
}
// main.js pulls its chunks in a chain (main -> chunk -> chunk, then page-effects after the first paint). Declaring the
// whole static graph plus the page-effects entry up front lets the browser fetch them in parallel with main.js.
const assetDir='ai-concierge-preview/assets/';
const moduleGraph=(()=>{const seen=new Set();const visit=f=>{if(seen.has(f))return;seen.add(f);
 const js=readFileSync(assetDir+f,'utf8');for(const m of js.matchAll(/(?:^|[;}])\s*import(?:[^"'();]*?from)?\s*"\.\/([\w-]+\.js)"/g))visit(m[1]);};
 visit('main.js');const effects=readFileSync(assetDir+'main.js','utf8').match(/import\("\.\/(page-effects-[\w]+\.js)"\)/);
 if(!effects)throw new Error('page-effects entry not found in main.js');visit(effects[1]);seen.delete('main.js');return [...seen];})();
const mainTag='<script type="module" src="/ai-concierge-preview/assets/main.js">';
function preloadModules(html){
 if(!html.includes(mainTag))return html;
 return html.replace(mainTag,()=>moduleGraph.map(f=>`<link rel="modulepreload" href="/${assetDir}${f}">`).join('')+mainTag);
}
// Homepage: start the late-discovered requests from <head> instead of ~120 KB into the HTML. The Bosnian letters
// (č, ć, š, ž, đ) live in the latin-ext font, which every page needs — hoisted right next to inter-400-latin.woff2
// near the top of <head> BEFORE inlined stylesheets so Bosnian diacritics never wait behind 95 KB of CSS.
const latinFontPreload='<link rel="preload" href="/assets/fonts/inter-400-latin.woff2" as="font" type="font/woff2" crossorigin>';
const latinExtFontPreload='<link rel="preload" href="/assets/fonts/inter-var-latin-ext-a.woff2" as="font" type="font/woff2" crossorigin>';
const homeHints=[...(flightEnabled()?[]:['<link rel="preload" href="/ai-concierge-preview/cinema-story.css" as="style">','<link rel="preload" href="/ai-concierge-preview/world.css" as="style">']),
 `<link rel="modulepreload" href="/${assetDir}main.js">`].join('');
function hintHome(html){
 if(!html.includes('inter-var-latin-ext-a.woff2')||!html.includes('/ai-concierge-preview/cinema-story.css'))throw new Error('Homepage hints are out of date');
 const withFont=html.includes(latinFontPreload)?html.replace(latinFontPreload,()=>latinFontPreload+latinExtFontPreload):html.replace('</head>',()=>latinExtFontPreload+'</head>');
 return withFont.replace('</head>',()=>homeHints+'</head>');
}
for(const p of routes){
 const source=readFileSync(`.concierge/pages/${p.id}.html`,'utf8');
 const $=load(source);
 $('link[rel="alternate"][hreflang]').remove();
 for(const lang of ['bs','en','de','x-default'])$('head').append(`<link rel="alternate" hreflang="${lang}" href="${origin}${lang==='bs'||lang==='x-default'?'':`/${lang}`}${p.production}">`);
 $('.language-nav a').each((_,node)=>{const lang=$(node).attr('lang');$(node).attr('href',`${lang==='bs'?'':`/${lang}`}${p.production}`).attr('hreflang',lang).removeAttr('target rel');});
 const base=p.id==='home'
  ?integrateHome(hintHome(inlineHeadStyles($.html())),readFileSync(new URL('./home-integration/home.bs.html',import.meta.url),'utf8'))
  :$.html();
 for(const lang of ['bs','en','de']){
  // The Bosnian /blog/ is the knowledge galaxy (concierge/znanje/build.mjs); EN and DE keep the article list.
  if(p.id==='blog'&&lang==='bs')continue;
  const file='public'+(lang==='bs'?'':`/${lang}`)+p.production+(p.production.endsWith('/')?'index.html':'');
  const html=lang==='bs'?base:localizePage(base,lang,p.production,localizedRoutes);
  mkdirSync(dirname(file),{recursive:true});writeGeneratedFile(file,preloadModules(html));
 }
}
// Update local SEO cover on google-business-profile.html before pre-rendering static service pages.
{const gbpFile='public/google-business-profile.html';if(existsSync(gbpFile)){const $=load(readFileSync(gbpFile,'utf8'));$('meta[property="og:image"]').attr('content',origin+'/media/review-2026/service-local-seo.webp');$('img[src*="service-seo"]').attr('src','/media/review-2026/service-local-seo.webp');writeGeneratedFile(gbpFile,$.html());}}
// Pre-render static service pages (/usluge/izrada-web-stranica/ and /usluge/google-business-profile/) into public/
// so static link checks, sitemaps and CDN fallbacks resolve real files without needing runtime rewrites.
for(const servicePath of ['/usluge/izrada-web-stranica/','/usluge/google-business-profile/']){
 const targetFile=`public${servicePath}index.html`;
 const srcPath=sourcePathForService(servicePath);
 const srcFile=srcPath?`public${srcPath}`:null;
 if(srcFile&&existsSync(srcFile)){
  let rendered=enhanceServiceHtml(readFileSync(srcFile,'utf8'),servicePath);
  rendered=removeEmptyHeadings(rendered);
  rendered=normalizeHeadingHierarchy(rendered);
  rendered=addResponsiveImageCandidates(rendered);
  rendered=enhanceStructuredDataHtml(rendered,servicePath);
  rendered=enhancePerformanceHtml(rendered);
  mkdirSync(dirname(targetFile),{recursive:true});
  writeGeneratedFile(targetFile,rendered);
 }
}
// Preserve existing translations and legacy URLs in the sitemap; add all published canonical pages.
publishCheckoutPages();
const localizedZnanjeUrls=publishLocalizedZnanje(localizedRoutes);
const sitemap=load(filterGscSitemap(readFileSync('sitemap.xml','utf8')),{xmlMode:true});
const urls=new Set([...sitemap('loc').map((i,e)=>sitemap(e).text()).get(),...routes.flatMap(p=>['','/en','/de'].map(prefix=>origin+prefix+p.production)),...znanjePages.map(p=>origin+p.path),...localizedZnanjeUrls]);
const lastmod=new Map(znanjePages.map(p=>[origin+p.path,p.lastmod]));
const staticNoindexExtras=new Set(['/en/uslovi.html','/de/uslovi.html','/checkout/','/en/checkout/','/de/checkout/']);
const isExcludedFromSitemap=p=>isLegacyRedirectPath(p)||NOINDEX_PATHS.has(p)||staticNoindexExtras.has(p)||/^\/(?:(?:en|de)\/)?ai-concierge-preview(?:\/|$)/.test(p);
// Only indexable 200 URLs: exclude redirected legacy URLs, NOINDEX_PATHS, localized terms, and /ai-concierge-preview/.
const inSitemap=p=>!isExcludedFromSitemap(p)&&(isServicePath(p)||existsSync('public'+p+(p.endsWith('/')?'index.html':'')));
writeGeneratedFile('public/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...urls].sort().filter(u=>inSitemap(new URL(u).pathname)).map(u=>`<url><loc>${u}</loc>${lastmod.has(u)?`<lastmod>${lastmod.get(u)}</lastmod>`:''}</url>`).join('')}</urlset>`);
// Site-wide link hygiene on the published HTML: point internal links straight at the final URL instead of a 301,
// and give Bosnian pages that have EN/DE translations the reciprocal hreflang set their translations already carry.
const localizedLegacy=[['landing-seo.html','usluge/seo-aeo-geo/'],['landing-ai.html','usluge/ai-automatizacija/']];
const localizedLandingPaths = new Map([
 ['/landing-web.html','/landing-web.html'],
 ['/usluge/izrada-web-stranica/','/landing-web.html'],
 ['/usluge/izrada-web-stranica/sarajevo/','/landing-web.html'],
 ['/usluge/ai-chatbot-za-web-stranicu/','/shop/product/ai-concierge/'],
 ['/usluge/redizajn-web-stranice/','/usluge/x-convert/'],
 ['/usluge/optimizacija-brzine-sajta/','/shop/product/speed-optimization/'],
 ['/usluge/optimizacija-meta-oglasa/','/usluge/meta-ads/'],
 ['/usluge/google-business-profile/','/usluge/lokalni-seo-sarajevo/'],
 ...localizedLegacy.map(([from,to])=>['/'+from,'/'+to])
]);
const htmlFiles=dir=>readdirSync(dir).flatMap(name=>{const f=`${dir}/${name}`;return statSync(f).isDirectory()?htmlFiles(f):f.endsWith('.html')?[f]:[];});
for(const file of htmlFiles('public')){
 if(/^public\/cinematic-(?!digitalx)/.test(file))continue;
 const before=readFileSync(file,'utf8');
 const fileLang=/^public\/(en|de)\//.exec(file)?.[1];
 const rel=file.slice('public'.length);
 const prettyPath=rel.endsWith('/index.html')?rel.slice(0,-'index.html'.length):rel;
 let html=before;
 if (/^\/(?:(?:en|de)\/)?cinematic-digitalx\/$/.test(prettyPath)) {
  const $ = load(html);
  $('meta[name="robots"]').remove();
  $('head').append(`<meta name="robots" content="${ROBOTS_INDEX_CONTENT}">`);
  html = $.html();
 }
 if (/^\/(?:(?:en|de)\/)?privatnost\.html$/.test(prettyPath)) {
  const $ = load(html);
  $('script[data-privacy-schema]').remove();
  const canonical = origin + prettyPath;
  const page = {
   '@type': 'WebPage', '@id': canonical + '#page', url: canonical, name: $('h1').first().text().trim(),
   inLanguage: fileLang || 'bs', dateModified: '2026-12-30',
   isPartOf: {'@id': WEBSITE_ID}, publisher: {'@id': ORGANIZATION_ID},
  };
  $('head').append(`<script type="application/ld+json" data-privacy-schema>${JSON.stringify({'@context':'https://schema.org','@graph':[page]}).replaceAll('<','\\u003c')}</script>`);
  html = $.html();
 }
 // Bake PRODUCT_DEPTH and second-layer enrichment onto static /shop/product/* pages across BS, EN and DE.
 if(/^\/(?:(?:en|de)\/)?shop\/product\/[^/]+\/$/.test(prettyPath)&&shouldEnhanceSecondLayerPath(prettyPath)){
  html=enhanceSecondLayerHtml(html,prettyPath);
 }
 // Bake <meta name="robots" content="noindex,follow"> onto NOINDEX_PATHS (+ /en/uslovi.html, /de/uslovi.html, and all /ai-concierge-preview/ locales).
 const noindex=NOINDEX_PATHS.has(prettyPath)||staticNoindexExtras.has(prettyPath)||/^\/(?:(?:en|de)\/)?ai-concierge-preview(?:\/|$)/.test(prettyPath);
 if(noindex){
  html=html.replace(/\s*<meta\b(?=[^>]*\bname=["']robots["'])[^>]*>/gi,'');
  html=html.replace(/\s*<\/head>/i,'\n<meta name="robots" content="noindex,follow">\n</head>');
 }
 // On EN/DE pages, point Bosnian links at the same-language copy whenever a localized target exists.
 if(fileLang)html=html.replace(/<a\b[^>]*>/gi,tag=>{
  if(/\s(?:hreflang|lang)\s*=/i.test(tag))return tag;
  return tag.replace(/(\shref\s*=\s*["'])(https:\/\/digital-x-marketing\.com)?(\/[^"'?#]*)(?=["'?#])/i,(match,prefix,host,path)=>{
   if(/^\/(?:en|de)(?:\/|$)/.test(path)||/^\/cinematic-(?!digitalx)/.test(path)||/^\/(?:assets|media|fonts|css|js|api|feeds)\//.test(path))return match;
   const target=localizedLandingPaths.get(path);
   if(target)return `${prefix}${host||''}/${fileLang}${target}`;
   const localizedFile=`public/${fileLang}${path}${path.endsWith('/')?'index.html':''}`;
   return existsSync(localizedFile)?`${prefix}${host||''}/${fileLang}${path}`:match;
  });
 });
 // A Bosnian-only service can map onto the localized page itself: drop that self-link from the package's service links.
 if(fileLang)html=html.replace(/<div class="package-service"[^>]*>[\s\S]*?<\/div><\/div>/,block=>block.replace(/<a\b[^>]*\shref="([^"]*)"[^>]*>[\s\S]*?<\/a>/g,(tag,href)=>href===prettyPath?'':tag));
 // Team, editorial and legal links on EN/DE pages go to the same-language copy (the switcher keeps its Bosnian link).
 if(fileLang)html=localizeTrustLinks(html,fileLang,p=>existsSync('public'+p+(p.endsWith('/')?'index.html':'')));
 html=replaceLegacyServiceLinks(html);
 // Merged pages: link straight to the page that replaced them.
 for(const [moved,target] of movedPageEntries())html=html.replaceAll(`href="${moved}"`,`href="${target}"`).replaceAll(`href="${origin}${moved}"`,`href="${origin}${target}"`);
 for(const lang of ['en','de'])for(const [legacy,clean] of localizedLegacy)html=html.replaceAll(`"/${lang}/${legacy}`,`"/${lang}/${clean}`).replaceAll(`${origin}/${lang}/${legacy}`,`${origin}/${lang}/${clean}`);
 // Category archives have at most one indexable locale. Excluded pages cannot form reciprocal clusters.
 if(noindex||/^\/(?:(?:en|de)\/)?shop\/category\//.test(prettyPath)){
  html=removeHreflangLinks(html);
 }else if(!isExcludedFromSitemap(prettyPath)&&!/^\/(en|de)\//.test(rel)&&!/<link[^>]+hreflang=/i.test(html)&&existsSync(`public/en${rel}`)&&existsSync(`public/de${rel}`)){
  const pretty=prettyPath;
  const links=[['bs',pretty],['en',`/en${pretty}`],['de',`/de${pretty}`],['x-default',pretty]].map(([l,p])=>`<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('\n');
  html=html.replace(/<\/head>/i,`${links}\n</head>`);
 }
 // Commercial cards/navigation links on indexable pages should point to the indexed /shop/product/ai-concierge/
 // page instead of funnelling equity into noindex /ai-concierge-preview/. Explicit live-demo links stay intact.
 if(!/^\/(?:(?:en|de)\/)?ai-concierge-preview(?:\/|$)/.test(prettyPath)){
  const conciergeTarget=fileLang?`/${fileLang}/shop/product/ai-concierge/`:'/shop/product/ai-concierge/';
  html=html.replace(/<a\b([^>]*?)\shref="(?:\/(?:en|de))?\/ai-concierge-preview\/"([^>]*)>([\s\S]*?)<\/a>/gi,(full,before,after,inner)=>{
   const plain=inner.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
   if(/\b(?:demo|isprobaj|isprobajte|try|testen)\b/i.test(plain))return full;
   return `<a${before} href="${conciergeTarget}"${after}>${inner}</a>`;
  });
 }
 // Last, so translation keys above still match the source markup.
 html=addEntityDisambiguation(spaceHeadingBreaks(html),prettyPath);
 if(html!==before)writeGeneratedFile(file,html);
}
console.log(`Published ${routes.length} canonical pages and updated sitemap.`);
publishGmcFeeds();
// llms.txt: a plain-text summary for AI assistants, built from the same catalogue as the pages so facts never drift.
const eurApprox=minor=>`≈ €${Math.round((minor/100)/1.95583).toLocaleString('en-US')}`;
const kmPrice=p=>p.priceMinor==null?'procjena po zahtjevu':`${p.id==='smart-website-launch'?'':'od '}${(p.priceMinor/100).toLocaleString('bs-BA')} KM (${eurApprox(p.priceMinor)}, ${p.billing})`;
const pageLine=p=>`- [${p.name}](${origin+(movedPageTarget(p.production)||p.production)}): ${p.intro}`;
const group=test=>offers.filter(test).map(pageLine).join('\n');
const llmsContent=[
 '# Digital X','',
 '> Digital X je digitalna agencija iz Sarajeva (Bosna i Hercegovina): web stranice i web shopovi, cinematic web iskustva, SEO/AEO/GEO, Google i Meta oglašavanje, sadržaj i AI automatizacija (AI asistenti, recepcionar, obrada upita).','',
 'English summary: Digital X is a digital agency in Sarajevo, Bosnia and Herzegovina. It builds websites and online shops, cinematic web experiences, SEO/AEO/GEO, Google and Meta ads, content and AI automation for businesses in Bosnia and Herzegovina, the region and the diaspora (Germany, Austria, Switzerland). Pages are available in Bosnian (/), English (/en/) and German (/de/). Digital X (digital-x-marketing.com) is not affiliated with similarly named agencies such as digitalxmarketing.com, digitalxagency.com or digitalx-ai.com.','',
 '## Ukratko',
 '- Domena: digital-x-marketing.com. Digital X nije povezan s agencijama sličnog naziva kao što su digitalxmarketing.com, digitalxagency.com ili digitalx-ai.com.',
 '- Sjedište: Patriotske lige bb, 71000 Sarajevo, Bosna i Hercegovina',
 '- Klijenti: firme u BiH, regionu i dijaspori (Njemačka, Austrija, Švicarska)',
 '- Jezici: bosanski, hrvatski, srpski, engleski, njemački',
 '- Radno vrijeme: ponedjeljak–petak, 09:00–17:00',
 '- Cijene su početne (fiksni kurs: 1 EUR = 1,95583 KM); obim i dostupnost potvrđuju se prije ugovaranja.',
 '- Vidljivost na Googleu ili u AI odgovorima nije garantovana.',
 '- Besplatna analiza sajta provjerava javni HTML i tehničke signale; ne mjeri AI pozicije, konverzije niti Core Web Vitals.',
 '- Napomena: `llms.txt` je eksperimentalni mašinski čitljiv direktorij resursa; ne predstavlja garantovani faktor rangiranja niti citiranja u AI odgovorima.',
 `- Detaljna verzija za AI sisteme: [llms-full.txt](${origin}/llms-full.txt)`,'',
 '## International Pages (English & Deutsch)',
 `- [English Home](${origin}/en/): Websites, SEO/AEO/GEO, Ads & AI Automation`,
 `- [English Web Development](${origin}/en/landing-web.html) · [Web Design](${origin}/en/usluge/web-dizajn/) · [Local SEO Sarajevo](${origin}/en/usluge/lokalni-seo-sarajevo/) · [Services](${origin}/en/usluge/) · [Pricing](${origin}/en/cjenovnik/) · [Digital Shop](${origin}/en/shop/) · [Contact](${origin}/en/kontakt.html)`,
 `- [Deutsch Startseite](${origin}/de/): Websites, SEO/AEO/GEO, Kampagnen & KI-Automatisierung`,
 `- [Deutsch Webdesign KMU](${origin}/de/landing-web.html) · [Webdesign & Outsourcing](${origin}/de/usluge/web-dizajn/) · [Lokale SEO Sarajevo](${origin}/de/usluge/lokalni-seo-sarajevo/) · [WordPress-Wartung](${origin}/de/shop/product/site-care/) · [Leistungen](${origin}/de/usluge/) · [Preisliste](${origin}/de/cjenovnik/) · [Kontakt](${origin}/de/kontakt.html)`,'',
 '## Početne cijene',
 ...products.map(p=>`- [${p.name}](${origin}/shop/product/${p.id}/): ${kmPrice(p)}. ${p.summary}`),'',
 '## Usluge',
 `- [Izrada web stranica za firme u BiH](${origin}/usluge/izrada-web-stranica/): Profesionalna izrada web stranica od 449 KM (≈ €230) za 7–14 radnih dana.`,
 `- [Web dizajn i mobilni UX](${origin}/usluge/web-dizajn/): Landing od 199 KM (≈ €102), prezentacija od 449 KM (≈ €230), web shop od 2.490 KM (≈ €1.273).`,
 `- [Izrada web shopa u BiH](${origin}/usluge/izrada-web-shopa/): E-commerce Launch od 2.490 KM (≈ €1.273) — WooCommerce, Shopify ili custom rješenja.`,
 `- [Digitalni marketing Sarajevo](${origin}/usluge/digitalni-marketing-sarajevo/): SEO, AEO, GEO, Google Ads, Meta Ads i upravljanje društvenim mrežama za firme u Sarajevu i BiH.`,
 `- [Održavanje web stranica i WordPressa (Site Care)](${origin}/shop/product/site-care/): Tehničko održavanje, sigurnosne nadogradnje i backup od 100 KM/mj. (≈ €51/mo).`,
 group(p=>p.production.startsWith('/usluge/')||['concierge','launch'].includes(p.id)),'',
 '## Ključni cjenovni i AI-search vodiči',
 `- [SEO optimizacija cijena u BiH (2026)](${origin}/znanje/koliko-kosta-seo-optimizacija-bih/): Realni paketi od 249 KM/mj (≈ €127) i jednokratna optimizacija od 99 KM (≈ €51).`,
 `- [Izrada web stranica cijena u BiH (2026)](${origin}/blog/koliko-kosta-web-stranica-bih.html): Tržišni rasponi i Digital X paketi od 199 KM do 2.490 KM.`,
 `- [Google AI Overviews i AI Mode: kako biraju izvore](${origin}/znanje/google-ai-overviews-kako-radi/): Tehnički uslovi, query fan-out i pasusi od 40–80 riječi.`,
 `- [X Signal 2026 BiH AI-spremnost benchmark](${origin}/znanje/ai-spremnost-web-stranica-bih-2026/): Analiza AI spremnosti poslovnih web stranica u BiH.`,'',
 '## Vodiči',group(p=>p.id.startsWith('article-')),'',
 '## Blog: vodiči i članci',...znanjePages.map(p=>`- [${p.title}](${origin+p.path}): ${p.desc}`),'',
 '## Demo aplikacije',
 `- [GrowthOS](${origin}/growthos.html): interaktivni demo poslovne aplikacije po mjeri sa CRM-om, projektima, automatizacijama, izvještajima, klijentskim portalom i AI Second Brain modulom`,'',
 '## Projekti i stranice',group(p=>['work','eynna','star','designer','examples','pricing','shop','blog','about','contact'].includes(p.id)),'',
 '## Kontakt',
 '- Email: marketing@digital-x-marketing.com',
 '- Telefon i WhatsApp: +387 64 438 3566',
 ...SOCIAL_PROFILES.map(p=>`- ${p.name}: ${p.url}`),
 `- Google Business Profile: ${GBP_MAP_URL}`,
 `- Web: ${origin}/`,''
].join('\n');
writeGeneratedFile('public/llms.txt',llmsContent);
writeGeneratedFile('llms.txt',llmsContent);
writeGeneratedFile('public/llms-full.txt',[
 '# Digital X Marketing — Kompletne činjenice, usluge, cijene i FAQ za AI sisteme','',
 '> Pravni naziv: Digital X Marketing (brend: Digital X / Digital X Sarajevo). Sjedište: Patriotske lige bb, 71000 Sarajevo, Bosna i Hercegovina. Web: https://digital-x-marketing.com/. Email: marketing@digital-x-marketing.com. Telefon/WhatsApp: +387 64 438 3566. Jezici: BS, HR, SR, EN, DE.','',
 '## 1. Identitet i područje rada',
 '- Osnivač i tim: Digital X',
 '- Adresa: Patriotske lige bb, 71000 Sarajevo, Bosna i Hercegovina',
 '- Radno vrijeme: ponedjeljak–petak, 09:00–17:00 CET',
 '- Tržišta: Bosna i Hercegovina (Sarajevo, Banja Luka, Mostar, Tuzla, Zenica), Hrvatska, Srbija, Crna Gora i dijaspora (Njemačka, Austrija, Švicarska)',
 '- Višejezične verzije: Bosanski (`/`), English (`/en/`, `/en/usluge/`, `/en/cjenovnik/`, `/en/shop/`), Deutsch (`/de/`, `/de/usluge/`, `/de/cjenovnik/`, `/de/shop/`)',
 '- Politika rada: pisana ponuda i rok prije početka, vlasništvo nad domenom i nalozima ostaje na klijentu, bez izmišljenih statistika i bez garancija pozicija na Googleu ili u AI odgovorima.','',
 '## 2. Katalog usluga i početne cijene (KM / BAM i EUR po fiksnom kursu 1 EUR = 1,95583 KM)',
 ...products.map(p=>`- **${p.name}** (${kmPrice(p)}): ${p.summary} Uključuje: ${p.features.join(', ')}. URL: ${origin}/shop/product/${p.id}/ | EN: ${origin}/en/shop/product/${p.id}/ | DE: ${origin}/de/shop/product/${p.id}/`),'',
 '## 3. Specijalizovane stranice usluga, gradova, industrija i vodiča',
 ...znanjePages.map(p=>`- **${p.title}** (${origin+p.path}): ${p.desc}`),'',
 '## 4. Česta pitanja (FAQ)',
 '- **Koliko košta izrada web stranice u Sarajevu i BiH?** Landing stranica kreće od 199 KM (≈ €102), prezentacijska stranica od 449 KM (≈ €230), Smart Website Launch (cinematic web do 5 stranica + AI asistent 3 mjeseca) košta 499 KM (≈ €255, isporuka 7–14 radnih dana), a web shop kreće od 2.490 KM (≈ €1.273).',
 '- **Koliko košta SEO, AEO i GEO optimizacija?** Paket SEO · GEO · AEO kreće od 249 KM (≈ €127) mjesečno i uključuje tehnički SEO, lokalnu vidljivost (Google Business Profile), AEO strukturu odgovora, Schema.org podatke i mjerenje u Search Consoleu i GA4.',
 '- **Koliko košta AI chatbot za web stranicu?** AI prodajni asistent kreće od 490 KM (≈ €251) uz održavanje od 149 KM (≈ €76) mjesečno. Prvi prioritetni workflow automatizacije (Automation Starter) kreće od 349 KM (≈ €178) jednokratno i postavlja se za 5–7 dana.',
 '- **Koliko košta ubrzanje spore web stranice?** Speed optimizacija kreće od 99 KM (≈ €51) jednokratno uz izvještaj prije i poslije.',
 '- **Da li Digital X garantuje prvo mjesto na Googleu ili preporuku u ChatGPT-u?** Ne. Pozicije i AI odgovori zavise od konkurencije i sistema trećih strana. Digital X garantuje pisani obim rada, tehničku ispravnost i transparentno mjerenje.',
 '- **Šta je `llms-full.txt`?** Eksperimentalni mašinski čitljiv direktorij činjenica i linkova za lakšu provjeru usluga; nije garantovani faktor rangiranja niti citiranja u AI pretragama.','',
 '## 5. Ključne specijalizovane stranice (BS / EN / DE)',
 `- **Digitalni marketing Sarajevo:** ${origin}/usluge/digitalni-marketing-sarajevo/`,
 `- **Održavanje web stranica i WordPressa (Site Care):** BS: ${origin}/shop/product/site-care/ | EN: ${origin}/en/shop/product/site-care/ | DE: ${origin}/de/shop/product/site-care/`,
 `- **Izrada web stranica (BS / EN / DE):** BS: ${origin}/usluge/izrada-web-stranica/ | EN: ${origin}/en/landing-web.html | DE: ${origin}/de/landing-web.html`,
 `- **Web dizajn / Webdesign KMU & Outsourcing:** BS: ${origin}/usluge/web-dizajn/ | EN: ${origin}/en/usluge/web-dizajn/ | DE: ${origin}/de/usluge/web-dizajn/`,
 `- **Lokalni SEO Sarajevo:** BS: ${origin}/usluge/lokalni-seo-sarajevo/ | EN: ${origin}/en/usluge/lokalni-seo-sarajevo/ | DE: ${origin}/de/usluge/lokalni-seo-sarajevo/`,
 `- **Web shop izrada u BiH:** ${origin}/usluge/izrada-web-shopa/`,
 `- **SEO optimizacija cijena u BiH (2026):** ${origin}/znanje/koliko-kosta-seo-optimizacija-bih/`,
 `- **Izrada web stranica cijena u BiH (2026):** ${origin}/blog/koliko-kosta-web-stranica-bih.html`,
 `- **Google AI Overviews & query fan-out vodič:** ${origin}/znanje/google-ai-overviews-kako-radi/`,
 `- **X Signal 2026 BiH benchmark:** ${origin}/znanje/ai-spremnost-web-stranica-bih-2026/`,'',
 '## 6. English Summary Q&A',
 '- **How much does website development cost at Digital X (Bosnia & Herzegovina)?** Landing pages start from 199 KM (≈ €102), business websites from 449 KM (≈ €230, typically 7–14 business days), Smart Website Launch (up to 5 pages + 3 months AI assistant) is 499 KM (≈ €255), and online shops start from 2,490 KM (≈ €1,273). Fixed peg: 1 EUR = 1.95583 KM.',
 '- **Does Digital X offer WordPress maintenance and SEO?** Yes. Site Care (WordPress updates, backups, security and uptime checks) starts from 100 KM/month (≈ €51/month). SEO · AEO · GEO starts from 249 KM/month (≈ €127/month).',
 '- **What AI automation services are available?** Website AI sales assistant from 490 KM (≈ €251) plus 149 KM/month (≈ €76/month) maintenance, and Automation Starter (first priority workflow) from 349 KM (≈ €178) one-time. Rankings and AI citations are never guaranteed.','',
 '## 7. Deutsch — Kurzübersicht (FAQ)',
 '- **Was kostet Webdesign für Kleinunternehmen bei Digital X?** Landingpages starten ab 199 KM (≈ 102 €), Unternehmenswebsites ab 449 KM (≈ 230 €, typische Lieferzeit 7–14 Werktage), Smart Website Launch ab 499 KM (≈ 255 €) und Online-Shops ab 2.490 KM (≈ 1.273 €). Fester Kurs: 1 EUR = 1,95583 KM.',
 '- **Bietet Digital X WordPress-Wartung und SEO für KMU an?** Ja. Site Care (Updates, Backups, Sicherheitschecks und Monitoring) startet ab 100 KM/Monat (≈ 51 €/Monat). SEO · AEO · GEO startet ab 249 KM/Monat (≈ 127 €/Monat).',
 '- **Ist Webdesign-Outsourcing für DACH-Agenturen möglich?** Ja, remote auf Deutsch oder Englisch mit klar definiertem Leistungsumfang und schriftlichem Angebot. Rankings auf Google oder Erwähnungen in KI-Antworten werden nicht garantiert.',''
].join('\n'));
