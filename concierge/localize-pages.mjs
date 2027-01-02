import {readFileSync} from 'node:fs';
import {load} from 'cheerio';
import {copyTranslations} from './seo-copy.mjs';
import {shopTranslations} from './shop-exhibition.mjs';

const origin='https://digital-x-marketing.com';
const attributes=['alt','title','aria-label','placeholder','data-feature','data-goal-prompt','data-help'];
const optionalAttributes=['data-caption','data-caption-a','data-caption-b'];
const reviewed=JSON.parse(readFileSync(new URL('./locales/reviewed.json',import.meta.url),'utf8'));
const seoEditorialTranslations=JSON.parse(readFileSync(new URL('./locales/seo-editorial-2026-11.json',import.meta.url),'utf8'));
// Homepage answer block, pricing table, FAQ and case studies (reviewed copy, key = Bosnian source: [en, de]).
const homepageTranslations=JSON.parse(readFileSync(new URL('./locales/homepage-2026-11.json',import.meta.url),'utf8'));

// Built-in translations for 3D world captions, deduplicated EN/DE titles, homepage makesOffer items and editorial stamps.
const extraTranslations={
 'Inteligencija · AI usluge':['Intelligence · AI services','Intelligenz · KI-Leistungen'],
 'Digitalno iskustvo · web usluge':['Digital experience · web services','Digitales Erlebnis · Web-Leistungen'],
 'Četiri pokretača rasta':['Four growth drivers','Vier Wachstumstreiber'],
 'Upiti · analitika':['Enquiries · analytics','Anfragen · Analyse'],
 'DIGITAL X — Infrastruktura za rast':['DIGITAL X — Growth Infrastructure','DIGITAL X — Wachstumsinfrastruktur'],
 'Strategija, cinematic web, AI asistenti i marketing povezani u infrastrukturu za rast.':['Strategy, cinematic web, AI assistants and marketing connected into growth infrastructure.','Strategie, Cinematic Web, KI-Assistenten und Marketing verbunden zu einer Wachstumsinfrastruktur.'],
 'STAR Parfimerija | DIGITAL X':['STAR Perfumery — Case Study | DIGITAL X','STAR Parfümerie — Fallstudie | DIGITAL X'],
 'EYNNA Hair | DIGITAL X':['EYNNA Hair — E-Commerce Case Study | DIGITAL X','EYNNA Hair — E-Commerce-Fallstudie | DIGITAL X'],
 'Digital X — Cinematic Brand Experience':['Digital X — Cinematic Brand Experience (EN)','Digital X — Cinematic Markenerlebnis'],
 'Prisustvo koje se pamti.':['A presence that stays with you.','Eine Präsenz, die in Erinnerung bleibt.'],
 'Digital X discipline':['Digital X disciplines','Digital X Disziplinen'],
 'Web & E-commerce':['Web & E-commerce','Web & E-Commerce'],
 'Stranice i trgovine s fokusom na brzinu učitavanja, mobilni prikaz i konverzije.':['Websites and online stores built for fast loading, mobile clarity and conversions.','Websites und Onlineshops mit Fokus auf Ladezeit, mobile Darstellung und Konversionen.'],
 'Aplikacije':['Custom applications','Individuelle Anwendungen'],
 'Rješenja po mjeri vaših procesa: portali, booking, CRM i interni alati.':['Tailored software for your workflows: portals, booking, CRM and internal tools.','Maßgeschneiderte Lösungen für Ihre Prozesse: Portale, Buchung, CRM und interne Tools.'],
 'Tehnički SEO, lokalna vidljivost na Google Mapama, AEO odgovori i GEO struktura za AI pretraživače.':['Technical SEO, local Google Maps visibility, AEO answers and GEO entity structure for AI search.','Technisches SEO, lokale Google-Maps-Sichtbarkeit, AEO-Antworten und GEO-Struktur für KI-Suche.'],
 'Oglašavanje':['Paid advertising','Online-Werbung'],
 'Meta i Google kampanje povezane s landing stranicom i mjerenjem upita.':['Meta and Google campaigns connected to landing pages and lead tracking.','Meta- und Google-Kampagnen verknüpft mit Landingpage und Anfrage-Tracking.'],
 'Sadržaj & Produkcija':['Content & production','Content & Produktion'],
 'Plan sadržaja, copy, fotografija i kratki video formati.':['Content planning, copywriting, photography and short-form video.','Content-Planung, Copywriting, Fotografie und Kurzvideo-Formate.'],
 'AI Automatizacija':['AI automation','KI-Automatisierung'],
 'AI prodajni asistenti, podsjetnici, recenzije i povezani CRM tokovi.':['AI sales assistants, reminders, review workflows and connected CRM automations.','KI-Verkaufsassistenten, Erinnerungen, Bewertungsprozesse und verknüpfte CRM-Workflows.'],
 'Landing stranica':['Landing page','Landingpage'],
 'Jedna stranica, jedan cilj. Spremna za oglase.':['One page, one goal — ready for ad campaigns.','Eine Seite, ein Ziel — bereit für Kampagnen.'],
 'Prezentacijska':['Business website','Unternehmenswebsite'],
 'Advokati, ordinacije, obrti, saloni.':['Law firms, clinics, trades and service businesses.','Kanzleien, Praxen, Handwerk und Dienstleister.'],
 'E-commerce':['E-commerce store','E-Commerce-Shop'],
 'Trgovina spremna za prodaju.':['Online store ready for sales.','Verkaufsbereiter Onlineshop.'],
 'E-commerce + SEO/AEO':['E-commerce + SEO/AEO','E-Commerce + SEO/AEO'],
 'Trgovina + 3 mjeseca optimizacije.':['Online store + 3 months of SEO/AEO optimization.','Onlineshop + 3 Monate SEO/AEO-Optimierung.'],
 'Društvene mreže':['Social media management','Social-Media-Betreuung'],
 'AI chatbot 24/7':['24/7 AI chatbot','24/7 KI-Chatbot'],
 'Speed optimizacija':['Speed optimization','Speed-Optimierung'],
 'Održavanje':['Website maintenance','Website-Wartung'],
 'Redizajn':['Website redesign','Website-Redesign'],
 'Web stranica s AI asistentom za upite, plan isporuke 7–14 radnih dana.':['Website with an AI enquiry assistant, 7–14 business day delivery plan.','Website mit KI-Anfrageassistent, Lieferplan 7–14 Werktage.'],
 'Početna cijena. Konačan obim i cijena potvrđuju se prije početka.':['Starting price. Final scope and price are confirmed before work begins.','Einstiegspreis. Endgültiger Umfang und Preis werden vor Projektbeginn bestätigt.'],
 'Zadnje ažurirano:':['Last updated:','Zuletzt aktualisiert:'],
 'Zadnje ažurirano':['Last updated','Zuletzt aktualisiert'],
 'Ažurirano:':['Updated:','Aktualisiert:'],
 'Ažurirano':['Updated','Aktualisiert'],
 '27. novembar 2026.':['27 November 2026','27. November 2026'],
 '27. 11. 2026.':['27 Nov 2026','27.11.2026'],
 'novembar 2026.':['November 2026','November 2026'],
 'Zatražite ponudu ↗':['Request a proposal ↗','Angebot anfordern ↗'],
 'Zatražite ponudu':['Request a proposal','Angebot anfordern'],
};

const dictionaries=Object.fromEntries(['en','de'].map((lang,index)=>{
 const cache=JSON.parse(readFileSync(new URL(`./locales/${lang}.json`,import.meta.url),'utf8'));
 for(const [key,values] of Object.entries(reviewed))cache[key]=values[index];
 for(const [key,values] of Object.entries(seoEditorialTranslations))cache[key]=values[index];
 for(const [key,values] of Object.entries(homepageTranslations))cache[key]=values[index];
 for(const [key,values] of Object.entries(extraTranslations))cache[key]=values[index];
 for(const [key,values] of Object.entries(copyTranslations))cache[key]=values[index];
 for(const [key,values] of Object.entries(shopTranslations))cache[key]=values[index];
 // Symbols, numbers and brand names are not prose. Keep them intact.
 for(const key of Object.keys(cache)){
  if(!/\p{L}/u.test(key)||/^(?:INITIALIZING SIGNAL ENGINE|Cinematic (?:Hotel|Watch|Penthouse|KODENT|Perfume|Sneakers|Dentist|Deepsea|VANTA)$|DIGITAL X$|Digital X$)/.test(key))cache[key]=key;
  if(key.endsWith(' ↗')){
   const base=key.slice(0,-2);
   // Machine-translated link labels can end in runs of dots and quotes; a label before the arrow never needs them.
   cache[key]=(cache[base]||cache[key].replace(/[\u0600-\u06ff\uE000-\uF8FF↗]/g,'')).replace(/(?:\s*[.,"']|\s+\d)+\s*$/,'').trim()+' ↗';
  }
 }
 return [lang,cache];
}));
const demoLanguages={hotel:'en',watch:'en',penthouse:'en',clothes:'en',deepsea:'en',vanta:'en',sneakers:'en',dentist:'bs',perfume:'bs',kodent:'sr-Latn-ME'};
const languageNames={en:{en:'English',bs:'Bosnian','sr-Latn-ME':'Montenegrin'},de:{en:'Englisch',bs:'Bosnisch','sr-Latn-ME':'Montenegrinisch'}};
const languageNote={en:'in',de:'auf'};
// The convertible mark is pegged to the euro: 1 EUR = 1.95583 KM.
const KM_PER_EUR=1.95583;
export function withEuro(text,lang){
 if(!text||!text.includes('KM'))return text;
 const number='\\d{1,3}(?:[.,]\\d{3})+|\\d+';
 const toEuro=amount=>Math.round(Number(amount.replace(/[.,]/g,''))/KM_PER_EUR).toLocaleString(lang==='de'?'de-DE':'en-GB');
 // Handles single prices ("499 KM"), slash lists ("100/149/249 KM") and en-dash/hyphen ranges ("300–1.500 KM", "600–1,000 KM").
 // Never matches fractional exchange-rate digits ("1,95583 KM") or prices already paired with an approximate euro value.
 return text.replace(new RegExp(`(?<![\\d.,])((?:${number})(?:\\s*(?:[\\/-]|[–—])\\s*(?:${number}))*)(\\s?)KM\\b(?!\\s*[,(]?\\s*≈)`,'g'),(match,amounts,space,offset,fullText)=>{
  const prevWide=fullText.slice(Math.max(0,offset-35),offset);
  if(/1\s*(?:EUR|€)\s*=/i.test(prevWide))return match;
  const before=fullText.slice(Math.max(0,offset-40),offset);
  if(/(?:€[^()]*|\d\s*€[^()]*)\([^()]*$/.test(before))return match;
  if(/[–—-]/.test(amounts)&&!amounts.includes('/')){
   const parts=amounts.split(/\s*[–—-]\s*/);
   if(parts.some(p=>!Number(p.replace(/[.,]/g,''))))return match;
   const formatted=lang==='de'?`${parts.map(toEuro).join('–')} €`:parts.map(p=>`€${toEuro(p)}`).join('–');
   return `${amounts}${space}KM (≈ ${formatted})`;
  }
  const parts=amounts.split('/');
  if(parts.some(p=>!Number(p.replace(/[.,]/g,''))))return match;
  const euro=parts.map(toEuro).join('/');
  return `${amounts}${space}KM (≈ ${lang==='de'?`${euro} €`:`€${euro}`})`;
 });
}
export function localizePage(source,lang,route,routes){
 const $=load(source,{scriptingEnabled:false}),dictionary=dictionaries[lang];
 if(!dictionary)throw new Error(`Unsupported page language: ${lang}`);
 const translate=value=>{
  if(!value?.trim())return value;
  const key=value.trim();
  if(!(key in dictionary))throw new Error(`Missing ${lang} page translation: ${key}`);
  return value.replace(key,()=>dictionary[key]);
 };
 const translateOptional=value=>{
  if(!value?.trim())return value;
  const key=value.trim();
  return key in dictionary?value.replace(key,()=>dictionary[key]):value;
 };
 const localPath=value=>{
  if(!value||value.startsWith('#'))return value;
  const url=new URL(value,origin);
  if(url.origin!==origin)return value;
  if(['/otkazivanje-povrat.html','/pravne-informacije.html','/privatnost.html','/uslovi.html','/kolacici.html'].includes(url.pathname)){
   const path=`/${lang}${url.pathname}${url.search}${url.hash}`;
   return value.startsWith(origin)?origin+path:path;
  }
  if(!routes.has(url.pathname))return value;
  const path=`/${lang}${url.pathname}${url.search}${url.hash}`;
  return value.startsWith(origin)?origin+path:path;
 };
 $('*').contents().filter((_,node)=>node.type==='text'&&!$(node).parents('script,style,svg,code,pre').length).each((_,node)=>{node.data=translate(node.data);});
 // Visitors from the diaspora and the DACH region think in euros: show the fixed-rate equivalent after each KM price.
 $('body').find('*').contents().filter((_,node)=>node.type==='text'&&!$(node).parents('script,style,svg,code,pre').length).each((_,node)=>{node.data=withEuro(node.data,lang);});
 $('*').each((_,node)=>{
  for(const attr of attributes){const value=$(node).attr(attr);if(value)$(node).attr(attr,translate(value));}
  for(const attr of optionalAttributes){const value=$(node).attr(attr);if(value)$(node).attr(attr,translateOptional(value));}
 });
 $('meta[name="description"],meta[name="keywords"],meta[property="og:title"],meta[property="og:description"],meta[name="twitter:title"],meta[name="twitter:description"]').each((_,node)=>{
  let next=translate($(node).attr('content'));
  const name=$(node).attr('name')||$(node).attr('property')||'';
  if(/description$/i.test(name)&&next){
   const candidate=withEuro(next,lang);
   if(candidate.length<=160)next=candidate;
  }
  $(node).attr('content',next);
 });
 $('a[href]').each((_,node)=>{$(node).attr('href',localPath($(node).attr('href')));});
 // Cinematic demos exist in one language only: keep the original link and say which language it opens in.
 $('a[href]').each((_,node)=>{
  const demoLang=demoLanguages[/^\/cinematic-([a-z]+)\/$/.exec($(node).attr('href'))?.[1]];
  if(!demoLang)return;
  $(node).attr('hreflang',demoLang);
  if(demoLang===lang)return;
  const note=`${languageNote[lang]} ${languageNames[lang][demoLang]}`;
  const label=$(node).attr('aria-label');
  if(label&&!label.includes(note))$(node).attr('aria-label',`${label} (${note})`);
  const eyebrow=$(node).closest('[data-showcase-panel]').find('.showcase-copy .eyebrow').first();
  if(eyebrow.length&&!eyebrow.text().includes(note))eyebrow.text(`${eyebrow.text()} · ${note}`);
 });
 const localizedCanonical=`${origin}/${lang}${route}`;
 const localizedTitle=$('title').text().trim();
 const localizedDesc=$('meta[name="description"]').attr('content')||'';
 const siteEntityIds=new Set([`${origin}/#organization`,`${origin}/#website`,`${origin}/#local-business`]);
 const schema=value=>{
  if(Array.isArray(value))return value.map(schema);
  if(value&&typeof value==='object'){
   const id=typeof value['@id']==='string'?value['@id']:'';
   // Pure @id reference to a site-level entity stays unprefixed across all locales.
   if(siteEntityIds.has(id)&&Object.keys(value).length===1)return value;
   if(id===`${origin}/#website`){
    return {...value,'@id':`${origin}/#website`,url:`${origin}/`,inLanguage:lang};
   }
   if(id===`${origin}/#organization`){
    const copy={...value,'@id':`${origin}/#organization`,url:`${origin}/`};
    if(typeof copy.description==='string')copy.description=dictionary[copy.description]??copy.description;
    if(typeof copy.slogan==='string')copy.slogan=dictionary[copy.slogan]??copy.slogan;
    if(typeof copy.publishingPrinciples==='string')copy.publishingPrinciples=localPath(copy.publishingPrinciples);
    if(copy.hasMerchantReturnPolicy)copy.hasMerchantReturnPolicy=schema(copy.hasMerchantReturnPolicy);
    if(copy.hasOfferCatalog)copy.hasOfferCatalog=schema(copy.hasOfferCatalog);
    if(Array.isArray(copy.makesOffer))copy.makesOffer=copy.makesOffer.map(schema);
    return copy;
   }
   if(value['@type']==='MerchantReturnPolicy'){
    return {...value,merchantReturnLink:`${origin}/${lang}/otkazivanje-povrat.html`};
   }
   if(value['@type']==='WebPage'&&id===`${origin}/#page`){
    return {...value,'@id':`${localizedCanonical}#page`,url:localizedCanonical,name:localizedTitle||schema(value.name),description:localizedDesc||schema(value.description),inLanguage:lang};
   }
   // FAQ answers and questions show the euro amount on the page, so the schema carries the same text.
   if(value['@type']==='Answer'&&typeof value.text==='string')return {...value,text:withEuro(schema(value.text),lang)};
   if(value['@type']==='Question'&&typeof value.name==='string')return {...value,name:withEuro(schema(value.name),lang),acceptedAnswer:schema(value.acceptedAnswer)};
   return Object.fromEntries(Object.entries(value).map(([key,item])=>[
    key,
    key==='inLanguage'?lang:key==='sameAs'||key==='hasMap'||key==='geo'||key==='address'||key==='founder'?item:schema(item),
   ]));
  }
  if(typeof value!=='string')return value;
  if(value.startsWith(origin)){
   const hashIndex=value.indexOf('#');
   if(hashIndex!==-1){
    const base=value.slice(0,hashIndex),frag=value.slice(hashIndex);
    if(siteEntityIds.has(value))return value;
    return localPath(base)+frag;
   }
   return localPath(value);
  }
  return dictionary[value]??value;
 };
 $('script[type="application/ld+json"]').each((_,node)=>{$(node).text(JSON.stringify(schema(JSON.parse($(node).text()))).replace(/</g,'\\u003c'));});
 $('html').attr('lang',lang);
 $('link[rel="canonical"]').attr('href',localizedCanonical);
 $('meta[property="og:url"]').attr('content',localizedCanonical);
 $('meta[property="og:locale"],link[rel="alternate"][hreflang]').remove();
 $('head').append(`<meta property="og:locale" content="${lang==='de'?'de_DE':'en_US'}">`);
 for(const code of ['bs','en','de','x-default'])$('head').append(`<link rel="alternate" hreflang="${code}" href="${origin}${code==='bs'||code==='x-default'?'':`/${code}`}${route}">`);
 if(lang==='de'&&route==='/'){
  const dachSection=`<aside class="wrap dach-overview" id="dach-einstieg" aria-labelledby="dach-einstieg-title" style="margin:3rem auto;padding:2rem;border:1px solid rgba(186,202,217,.22);border-radius:18px;background:rgba(12,18,28,.72)">`+
   `<p class="eyebrow">DACH &amp; SARAJEVO · TRANSPARENTE ZUSAMMENARBEIT</p>`+
   `<h2 id="dach-einstieg-title">Ihr Umsetzungsteam aus Sarajevo für Deutschland, Österreich &amp; Schweiz</h2>`+
   `<p>Digital X (Patriotske lige bb, 71000 Sarajevo) arbeitet remote auf Deutsch, Englisch und BKS mit KMU im gesamten DACH-Raum. Jedes Projekt startet mit schriftlichem Leistungsumfang, vollem Eigentum an Domain und Daten, festem Euro-Richtkurs (1 EUR = 1,95583 KM) und ohne Ranking-Garantien.</p>`+
   `<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:1.25rem">`+
   `<a class="text-link" href="/de/cjenovnik/">Preisliste ansehen ↗</a>`+
   `<a class="text-link" href="/de/projekti/">Projekte &amp; Fallstudien ↗</a>`+
   `<a class="text-link" href="/de/usluge/izrada-web-shopa/">Onlineshop-Erstellung ab 2.490 KM (≈ 1.273 €) ↗</a>`+
   `<a class="text-link" href="/de/cinjenice/">Fakten über Digital X ↗</a>`+
   `<a class="text-link" href="/de/shop/product/seo-aeo/">SEO · GEO · AEO ab 249 KM/Monat (≈ 127 €) ↗</a>`+
   `<a class="text-link" href="/de/tim/">Team &amp; Fachbereiche ↗</a>`+
   `<a class="text-link" href="/de/znanje/seo-aeo-geo-razlika/">Ratgeber: SEO, AEO &amp; GEO Unterschied ↗</a>`+
   `</div></aside>`;
  if($('#main').length)$('#main').append(dachSection);
 }
 $('.language-nav a').each((_,node)=>{
  const code=$(node).attr('lang');
  $(node).attr('href',`${code==='bs'?'':`/${code}`}${route}`).attr('hreflang',code).removeAttr('target rel aria-current');
  if(code===lang)$(node).attr('aria-current','page');
 });
 return $.html();
}
