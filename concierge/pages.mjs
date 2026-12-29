import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {load} from 'cheerio';
import {writeGeneratedFile} from './write-generated-file.mjs';
import {enhanceVisualPage,homeHead,visualSrc} from './visual-pages.mjs';
import {BUSINESS_GEO,DIGITAL_SHIPPING_DETAILS,EDITORIAL_POLICY_URL,GBP_MAP_URL,LOCAL_BUSINESS_ID,LOCAL_BUSINESS_IMAGE,ORGANIZATION_KNOWS_ABOUT,ROBOTS_INDEX_CONTENT,SAME_AS,SERVICE_COUNTRIES,SPEAKABLE_SPEC,merchantReturnPolicy} from '../lib/entity-profile.mjs';
const require=createRequire(import.meta.url);
const {offers,previewPath,products,posts}=require('../.concierge/catalogue.cjs');
import {pageCopy,answerLabel} from './seo-copy.mjs';
import {signalEnabled,studioEnabled,addAnswerSignal,silverStudio} from './experience-prototypes.mjs';
// Extra FAQ from seo-copy.mjs joins the catalogue FAQ, so it shows on the page and in FAQPage schema alike.
for(const p of offers)for(const [q,a] of pageCopy[p.id]?.faq||[])if(!p.faq.some(([x])=>x===q[0]))p.faq.push([q[0],a[0]]);
const template=readFileSync('concierge/template.html','utf8');
const standalone=existsSync('concierge/kit.json');
const UPDATED_DATE='2026-11-27';
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Guides whose body contains a real ordered checklist under this heading; HowTo schema mirrors it exactly.
const howToSteps={'aeo-vodic':'Pet koraka koje možete uraditi već ovaj mjesec'};
function howTo(article,heading){const source=load(readFileSync('.'+article.url,'utf8'));const h=source('h2,h3').filter((_,n)=>source(n).text().trim()===heading).first();const list=h.nextAll('ol').first();const items=list.children('li').map((_,n)=>source(n).text().replace(/\s+/g,' ').trim()).get();if(!h.length||items.length<2)throw new Error('HowTo steps missing for '+article.id);return items;}
function articleDescription(article){const file='.'+article.url;if(!existsSync(file))return null;const value=load(readFileSync(file,'utf8'))('meta[name="description"]').attr('content')?.trim();return value&&value.length>=70?value:null;}
function articlePublishedDate(article){const file='.'+article.url;if(!existsSync(file))return '2026-07-11';const raw=readFileSync(file,'utf8');const m=raw.match(/"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})"/);return m?m[1]:'2026-07-11';}
// Service pages whose answer copy states a starting price get that price as a schema Offer.
// Core mapped services enforce strict answer-copy parity; secondary mapped services attach an Offer whenever visible copy states the catalogue price.
const strictServiceOfferProducts={visibility:'seo-aeo',growth:'growth-campaigns',automate:'workflow-starter',storefront:'ecommerce-launch','meta-ads':'growth-campaigns','google-ads':'growth-campaigns','social-management':'content-system',content:'content-system'};
const optionalServiceOfferProducts={cinematic:'smart-website-launch',convert:'website-redesign',receptionist:'ai-concierge',concierge:'ai-concierge','social-growth':'content-system',photography:'content-system',video:'content-system',catalogues:'content-system'};
const serviceOfferProducts={...strictServiceOfferProducts,...optionalServiceOfferProducts};
const priceLabel=minor=>String(minor/100).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' KM';
const returnPolicy=merchantReturnPolicy('bs');
const digitalShipping=DIGITAL_SHIPPING_DETAILS;
function serviceOffer(p,url){
 const product=products.find(x=>x.id===serviceOfferProducts[p.id]);
 if(!product||product.priceMinor===null)return {};
 const label=priceLabel(product.priceMinor);
 const answer=pageCopy[p.id]?.answer?.[0]||'';
 if(p.id in strictServiceOfferProducts){
  if(!answer.includes(label))throw new Error(`${p.id}: answer copy does not show ${label}`);
 }else{
  const faqText=(p.faq||[]).flat().join(' ');
  const visibleCopy=`${answer} ${p.intro||''} ${faqText}`;
  if(!visibleCopy.includes(label))return {};
 }
 const price=(product.priceMinor/100).toFixed(2),monthly=String(product.billing||'').startsWith('mjesečno');
 return {offers:{'@type':'Offer',url,priceCurrency:'BAM',price,availability:'https://schema.org/InStock',shippingDetails:digitalShipping,hasMerchantReturnPolicy:returnPolicy,description:'Početna cijena. Konačan obim i cijena potvrđuju se prije početka.',...(monthly?{priceSpecification:{'@type':'UnitPriceSpecification',price,priceCurrency:'BAM',unitCode:'MON'}}:{})}};
}
const searchTitles={visibility:'SEO optimizacija Sarajevo, AEO i GEO | Digital X',automate:'AI automatizacija poslovanja BiH | Digital X'};
const link=(id,label)=>`<a class="text-link" href="${previewPath(id)}">${escape(label||offers.find(p=>p.id===id)?.name||'Početna')} <span aria-hidden="true">↗</span></a>`;
const actions=(audit=false)=>`<div class="offer-actions"><button class="button primary" ${audit?'data-audit':'data-strategy'}>${audit?'Pokreni analizu':'Razgovarajmo o projektu'} <span aria-hidden="true">↗</span></button><button class="button" data-text>Pitajte asistenta</button></div>`;
function art(type='orbit'){return `<div class="offer-art art-${type}" aria-hidden="true"><div class="art-grid"></div><div class="art-ring r1"></div><div class="art-ring r2"></div><div class="art-ring r3"></div><div class="art-object">X</div><div class="art-track"><i></i><i></i><i></i><i></i><i></i></div><span class="art-caption">DIGITAL X / ${type==='voice'?'CONVERSATION':type==='flow'?'CONNECTED SYSTEMS':type==='graph'?'GROWTH':type==='scan'?'SIGNAL':'EXPERIENCE'}</span></div>`;}
const demo=()=>`<div class="workflow"><div class="workflow-header"><span class="status-dot"></span>INTERAKTIVNA DEMONSTRACIJA / SIMULACIJA</div><ol class="workflow-steps">${[['Pretraga i otkrivanje','Kupac pronalazi relevantnu ponudu.'],['Novi upit','Počinje razgovor o stvarnoj potrebi.'],['Kvalifikacija','Sažetak je spreman za pregled.'],['Sljedeći korak','Zahtjev za termin ili predaja timu.']].map(([h,p],i)=>`<li data-demo-step="${i}"><span>0${i+1}</span><div><h3>${h}</h3><p>${p}</p></div></li>`).join('')}</ol><div class="demo-footer"><p id="demo-output" role="status">Istražite tok. Demonstracija ne mjeri pozicije, ne šalje poruke i ne rezerviše termine.</p><button id="run-demo" class="button">Istraži tok ↗</button></div></div>`;
const end=()=>`<section id="strategy" class="strategy-section"><p class="eyebrow">SLJEDEĆI KORAK</p><h2>Šta bi vaše poslovanje<br><span>moglo raditi bolje?</span></h2><p>Počnimo od cilja. Zajnesno ćemo odrediti prvi smislen korak.</p>${actions()}</section>`.replace('Zajnesno','Zajedno');
const pillars=()=>`<div class="pillar-list">${['visibility','convert','growth','automate'].map((id,i)=>{const p=offers.find(p=>p.id===id);return `<a href="${previewPath(id)}"><span class="pillar-number">0${i+1}</span><div><h3>${p.name}</h3><p>${p.intro}</p></div><span aria-hidden="true">↗</span></a>`;}).join('')}</div>`;
function film(){return `<section class="sequence-section" data-sequence><div class="sequence-sticky"><img src="/media/poster/journey-beat-2.webp" width="1600" height="900" alt="Svjetlosna cinematic scena iz Digital X filma" loading="lazy"><canvas class="sequence-canvas" width="1280" height="720" aria-hidden="true"></canvas><div class="sequence-copy"><p class="eyebrow">DIGITAL X / POSTOJEĆA CINEMATIC SEKVENCA</p><h2>Pokret koji vodi priču.</h2><p>Skrolajte kroz film ili koristite klizač.</p><label class="sr-only" for="film-progress">Pozicija u filmu</label><input id="film-progress" type="range" min="0" max="100" value="0"></div></div></section>`;}
const demos=[['cinematic-hotel','Hospitality'],['cinematic-penthouse','Arhitektura'],['cinematic-vanta','Automotive'],['cinematic-dentist','Stomatologija'],['cinematic-watch','Satovi'],['cinematic-kodent','Stomatološka ordinacija'],['cinematic-deepsea','Istraživanje'],['cinematic-digitalx','Digital X']].filter(([id])=>standalone||existsSync(`${id}/index.html`));
function examples(){return `<section class="examples"><p class="eyebrow">RAZLIČITI SVJETOVI / STVARNI PRIKAZI</p><h2>Odaberite atmosferu.</h2><div class="example-tabs" role="group" aria-label="Kategorije primjera">${demos.map(([id,name],i)=>`<button data-example="${id}" aria-pressed="${i===0}">${name}</button>`).join('')}</div><div class="example-view"><p id="example-description">Hospitality — istražite postojeći cinematic prikaz.</p><a id="example-link" class="text-link" href="/${demos[0][0]}/" target="_blank" rel="noopener">Otvori prikaz ↗</a><p class="evidence-note">Prikaz se otvara u novoj kartici. Vratite se ovdje za nastavak razgovora.</p></div></section>`;}
function caseCards(){return `<div class="case-grid">${['eynna','star','designer'].map(id=>{const p=offers.find(p=>p.id===id);const src=id==='designer'?'/assets/images/application-suite.webp':id==='star'?'/media/poster/journey-beat-2.webp':'/media/live/smart-website-launch-cinematic.webp';return `<a class="case-card" href="${previewPath(id)}"><img src="${src}" width="1600" height="900" alt="${id==='designer'?'Vizuelni prikaz aplikacijskog iskustva':'Ilustracija digitalnog iskustva — nije fotografija klijenta'}" loading="lazy"><span class="eyebrow">${id==='designer'?'WEB / KONFIGURATOR':'KONTEKST / VIZUELNI PRISTUP'}</span><h3>${p.name} ↗</h3><p>${p.headline}</p></a>`;}).join('')}</div>`;}
const legacy=[['web-presence','Web Presence'],['ecommerce-launch','E-commerce Launch'],['application-mvp','Application MVP'],['digital-partner','Digital Partner'],['speed-optimization','Optimizacija brzine'],['review-engine','Review Engine']];
function homeStory(){return `<div id="story" class="story"><section id="receptionist" class="story-section"><div><p class="eyebrow">01 / INFRASTRUKTURA ZA RAST</p><h2>Dobar prvi utisak.<br><span>Povezan sljedeći korak.</span></h2><p class="section-lead">Od otkrivanja vaše ponude do razgovora koji vaš tim može nastaviti.</p><p>Strategija, web, sadržaj i automatizacija rade bolje kada slijede isti cilj. Istražite primjer toka — ili isprobajte stvarni razgovor s našim asistentom.</p>${link('receptionist')}${link('lead-desk')}</div>${demo()}</section>
<section id="storefront" class="story-section"><div><p class="eyebrow">02 / CINEMATIC WEBSITES</p><h2>Neka vaš web<br><span>ostavi pravi dojam.</span></h2><p class="section-lead">Vizuelni identitet koji se osjeti. Sadržaj koji se razumije.</p><p>Cinematic iskustvo koristi pokret da približi vašu ponudu. Smart Storefront dodaje razgovor, vođeni izbor i pripremljen sljedeći korak.</p>${link('cinematic')}${link('storefront')}</div><a class="cinematic-preview" href="${previewPath('cinematic')}"><img src="/media/poster/journey-beat-2.webp" width="1600" height="900" alt="Kadar iz postojećeg Digital X cinematic filma" loading="lazy"><span>ISTRAŽI CINEMATIC ↗</span></a></section>
<section id="aeo" class="story-section signal-feature"><div><p class="eyebrow">03 / X SIGNAL</p><h2>Šta kaže<br><span>vaša web stranica?</span></h2><p class="section-lead">Počnite od dokaza, ne od pretpostavki.</p><p>Provjerite javne signale strukture, dostupnosti i puta do upita. Nalazi sadrže izvor i ograničenja. Bez izmišljenih ocjena vidljivosti.</p>${actions(true)}${link('signal','Šta analiza provjerava')}</div>${art('scan')}</section>
<section id="growth" class="pillar-section"><p class="eyebrow">04 / JEDAN SISTEM. ČETIRI SMJERA.</p><h2>Rast ima više dijelova.<br><span>Povežimo ih.</span></h2>${pillars()}</section>
<section class="story-section"><div><p class="eyebrow">05 / AI VISIBILITY TRACKER</p><h2>Gdje se pojavljujete<br><span>u AI odgovorima?</span></h2><p>Relevantna pitanja, definisana tržišta i provjerljivi izvori. Praćenje vidljivosti počinje metodologijom, ne univerzalnim rangom.</p>${link('tracker','Upoznajte metodologiju')}</div><div class="measurement-card"><p class="eyebrow">PRIMJER STRUKTURE IZVJEŠTAJA</p><div><span>Pitanje i tržište</span><strong>Dogovara se</strong></div><div><span>Platforma i datum</span><strong>Uz svako mjerenje</strong></div><div><span>Spominjanje i citati</span><strong>Uz izvor odgovora</strong></div><p>Ilustracija metodologije. Nisu prikazani rezultati vašeg brenda.</p></div></section>
<section id="work" class="work-section"><p class="eyebrow">06 / ODABRANI RADOVI</p><h2>Ideje koje možete istražiti.</h2>${caseCards()}${link('work','Pogledajte radove')}</section>
<section class="catalogue-section"><p class="eyebrow">07 / SADRŽAJ, KAMPANJE, SISTEMI</p><h2>Pravi alat za<br><span>vaš sljedeći korak.</span></h2><div class="service-links">${['meta-ads','google-ads','social-management','social-growth','content','photography','video','catalogues','second-brain'].map(id=>link(id)).join('')}</div>${link('services','Sve usluge i postojeći paketi')}</section>
<section id="process" class="process-section"><p class="eyebrow">KAKO RADIMO</p><h2>Jasan proces. Od početka.</h2><ol class="process-grid">${[['Razumijemo','Cilj, publika i prepreka koju vrijedi ukloniti.'],['Oblikujemo','Ponuda, sadržaj i iskustvo koje vodi odluku.'],['Povezujemo','Dogovorene funkcije i provjerene integracije.'],['Unapređujemo','Stvarni signali i sljedeći smislen korak.']].map(([h,p],i)=>`<li><span>0${i+1}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></section>${end()}</div>`;}
function serviceContent(p,nav){return `${nav}<section class="offer-hero"><div><nav class="breadcrumbs" aria-label="Putanja"><a href="${previewPath('home')}">Početna</a><span>/</span><a href="${previewPath('services')}">Usluge i radovi</a><span>/ ${escape(p.name)}</span></nav><p class="eyebrow">${p.pillar} / ${p.name.toUpperCase()}</p><h1>${p.headline}</h1><p class="offer-intro">${p.intro}</p>${actions(p.id==='signal')}</div>${art(p.visual)}</section>
${p.id==='cinematic'?film():''}<div class="story offer-story"><section class="offer-details">${p.sections.map(([h,b],i)=>`<article><span class="eyebrow">0${i+1} / PRISTUP</span><h2>${h}</h2><p>${b}</p></article>`).join('')}</section>
${p.id==='cinematic'?examples():''}${p.id==='work'?caseCards():''}${p.id==='services'?pillars()+`<div class="service-links">${offers.filter(x=>!['work','services','about','eynna','star','designer'].includes(x.id)).map(x=>link(x.id)).join('')}</div><h2>Postojeći paketi</h2><div class="service-links">${legacy.map(([id,name])=>`<a class="text-link" href="/shop/product/${id}/" target="_blank" rel="noopener">${name} ↗</a>`).join('')}</div>`:''}
${['receptionist','lead-desk'].includes(p.id)?`<section id="receptionist" class="story-section"><div><p class="eyebrow">ISPROBAJTE TOK</p><h2>Od prvog upita do sažetka.</h2><p>Prikaz nije povezan s telefonom, kalendarom, SMS-om ili CRM-om.</p></div>${demo()}</section>`:''}
${p.id==='eynna'?'<p class="source-link"><a class="text-link" href="https://eynna-hair.ba/" target="_blank" rel="noopener">Službena stranica EYNNA Hair ↗</a></p>':p.id==='star'?'<p class="source-link">Javni STAR prikaz trenutno nije dostupan. <button class="text-link" data-chat>Razgovarajte o sličnom projektu ↗</button></p>':p.id==='designer'?'<p class="source-link"><a class="text-link" href="/projekti/eynna-hair-dizajner-perika/" target="_blank" rel="noopener">Izvorni projekt i dokumentovane funkcije ↗</a></p>':''}
<section class="deliverable-section"><p class="eyebrow">OBIM SE DOGOVARA PREMA POTREBI</p><h2>${['work','eynna','star','designer'].includes(p.id)?'Šta iskustvo obuhvata':'Šta možemo obuhvatiti'}</h2><ol class="deliverable-list">${p.deliverables.map((v,i)=>`<li><span>0${i+1}</span>${v}</li>`).join('')}</ol><p>Za konkretan projekt zajedno potvrđujemo obim, materijale, rokove i cijenu prije početka rada.</p></section>
<section class="faq-section"><p class="eyebrow">DOBRO JE ZNATI</p><h2>Pitanja prije sljedećeg koraka.</h2>${p.faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section><section class="related-section"><p class="eyebrow">POVEZANO S VAŠIM CILJEM</p><div class="service-links">${p.related.map(id=>link(id)).join('')}</div></section>${end()}</div>`;}
const report=[];
const keywords={visibility:['SEO i AEO optimizacija','GEO sadržaj','AI vidljivost'],convert:['optimizacija konverzije','odredišne stranice','korisničko iskustvo'],growth:['digitalne kampanje','marketing strategija','kvalitetni upiti'],automate:['automatizacija poslovanja','integracija CRM-a','automatizacija upita'],cinematic:['cinematic web dizajn','interaktivne web stranice','scroll animacija'],storefront:['pametna web stranica','AI prodajni asistent','vođena kupovina'],signal:['analiza web stranice','tehnički SEO pregled','provjera metapodataka'],'lead-desk':['upravljanje upitima','kvalifikacija leadova','predaja prodajnom timu'],receptionist:['AI recepcionar','automatski odgovor na upit','kvalifikacija kontakta'],concierge:['AI asistent za web','glasovni chatbot','navigacija razgovorom'],tracker:['praćenje AI spominjanja','AI citati','metodologija AI vidljivosti'],'second-brain':['poslovna baza znanja','AI pretraga dokumenata','organizacija internog znanja'],'meta-ads':['Facebook oglašavanje','Instagram kampanje','Meta Ads agencija'],'google-ads':['Google oglašavanje','Search kampanje','YouTube oglasi'],'social-management':['vođenje društvenih mreža','plan objava','upravljanje profilima'],'social-growth':['strategija rasta profila','testiranje sadržaja','organski angažman'],content:['produkcija sadržaja','Content Day','sadržaj za kampanje'],photography:['fotografisanje proizvoda','fotografije za webshop','kataloška fotografija'],video:['snimanje proizvoda','video za oglase','montaža kratkog videa'],catalogues:['izrada kataloga','digitalni katalog','priprema za štampu']};
// The homepage FAQ (seo-copy.mjs) is rendered by visual-pages.mjs and published here as FAQPage schema.
for(const p of [{id:'home',name:'Digital X',intro:'Strategija, cinematic web, AI asistenti i marketing povezani u infrastrukturu za rast.',production:'/',faq:(pageCopy.home?.faq||[]).map(([q,a])=>[q[0],a[0]])},...offers]){
 const $=load(template);$('html').attr('data-experience','digital-x-preview');$('body').attr('data-page',p.id);
 for(const [old,id] of [['/#usluge','services'],['/#radovi','work'],['#aeo','visibility'],['/o-nama.html','about']])$(`a[href="${old}"]`).attr('href',previewPath(id));
 $('a[href="/blog/"]').attr('target','_blank').attr('rel','noopener');
 if(p.id==='home')$('#story').replaceWith(homeStory());else{const nav=$('.navigation').toString()+$('#mobile-menu').toString();$('#main').html(serviceContent(p,nav));}
 enhanceVisualPage($,p);
 if(p.id!=='home'&&$('#main').text().includes('EYNNA Hair')&&!$('#main a[href="https://eynna-hair.ba/"]').length)$('#main').append('<p class="source-link"><a href="https://eynna-hair.ba/" target="_blank" rel="noopener">EYNNA Hair — službena stranica ↗</a></p>');
 const canonical=`https://digital-x-marketing.com${p.production}`;
 const copy=pageCopy[p.id]||{};
 const updated=copy.updated||UPDATED_DATE;
 if(copy.updated){
  const label=new Intl.DateTimeFormat('bs',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(updated));
  $('.editorial-provenance time').attr('datetime',updated).text(label);
 }
 const title=p.id==='home'?'DIGITAL X — Infrastruktura za rast':copy.title?.[0]||searchTitles[p.id]||`${p.name}${p.id.startsWith('product-')?' — cijena i obim':''} | DIGITAL X`;
 // Prefer curated search descriptions from seo-copy.mjs; fall back to source article meta description or intro.
 const sourceArticle=posts.find(x=>'article-'+x.id===p.id);
 const description=copy.desc?.[0]||(sourceArticle&&articleDescription(sourceArticle))||p.intro;
 $('title').text(title);$('meta[name="description"]').attr('content',description);
 // Answer-first lead: a plain definition with the starting price, right under the hero intro.
 if(copy.answer)$('.offer-intro').first().after(`<div class="answer-lead"><p class="eyebrow">${answerLabel[0]}</p><p>${escape(copy.answer[0])}</p></div>`);
 // Opt-in X Signal prototypes (concierge/experience-prototypes.mjs); default builds are unchanged.
 const signalPage=signalEnabled()&&p.id==='visibility',studioPage=studioEnabled()&&p.id==='cinematic';
 if(signalPage)addAnswerSignal($);
 if(studioPage)$('.offer-hero').first().after(silverStudio());
 if(signalPage||studioPage)$('head').append('<link rel="stylesheet" href="/ai-concierge-preview/x-signal.css">');
 // An article can carry one table style block marked data-publish; keep it on the published page.
 if(sourceArticle){const css=load(readFileSync('.'+sourceArticle.url,'utf8'))('style[data-publish]').html();if(css)$('head').append(`<style id="dx-guide-table">${css}</style>`);}
 const ogType=sourceArticle?'article':'website';
 $('head').append(`<link rel="canonical" href="${canonical}"><meta property="og:type" content="${ogType}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="https://digital-x-marketing.com/media/poster/journey-beat-2.webp">`);
 const focusKeywords=keywords[p.id]||[p.name,p.id.startsWith('article-')?'Digital X vodič':p.id.startsWith('product-')?'cijena i obim usluge':'digitalne usluge Sarajevo'];
 $('head').append(`<meta name="keywords" content="${escape(focusKeywords.join(', '))}">`);
 const product=products.find(x=>'product-'+x.id===p.id),article=sourceArticle;
 const previewOrigin='https://digital-x-marketing.com';
 const socialImage=`${previewOrigin}${visualSrc(p)}`;
 $('meta[property="og:image"]').attr('content',socialImage);
 $('head').append(`<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${escape(socialImage)}">`);
 const schema={'@context':'https://schema.org','@graph':[
  {'@type':'Organization','@id':'https://digital-x-marketing.com/#organization',name:'Digital X',legalName:'Digital X Marketing',url:'https://digital-x-marketing.com/',email:'marketing@digital-x-marketing.com',telephone:'+387644383566',logo:'https://digital-x-marketing.com/assets/icon-512.png',image:LOCAL_BUSINESS_IMAGE,founder:{'@type':'Organization','@id':'https://digital-x-marketing.com/#organization',name:'Digital X'},publishingPrinciples:EDITORIAL_POLICY_URL,hasMerchantReturnPolicy:returnPolicy,sameAs:[...SAME_AS],areaServed:[...SERVICE_COUNTRIES],knowsLanguage:['bs','hr','sr','en','de'],knowsAbout:[...ORGANIZATION_KNOWS_ABOUT],address:{'@type':'PostalAddress',streetAddress:'Patriotske lige bb',addressLocality:'Sarajevo',postalCode:'71000',addressCountry:'BA'}},
  ...(p.id==='home'?[]:[{'@type':'LocalBusiness','@id':LOCAL_BUSINESS_ID,name:'Digital X Sarajevo',url:'https://digital-x-marketing.com/',image:LOCAL_BUSINESS_IMAGE,email:'marketing@digital-x-marketing.com',telephone:'+387644383566',hasMap:GBP_MAP_URL,parentOrganization:{'@id':'https://digital-x-marketing.com/#organization'},address:{'@type':'PostalAddress',streetAddress:'Patriotske lige bb',addressLocality:'Sarajevo',postalCode:'71000',addressCountry:'BA'},geo:BUSINESS_GEO,openingHoursSpecification:[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'],opens:'09:00',closes:'17:00'}],priceRange:'199 KM - 3490 KM',currenciesAccepted:'BAM, EUR'}]),
  ...(p.id==='home'?[]:[{'@type':'WebSite','@id':'https://digital-x-marketing.com/#website',name:'Digital X',url:'https://digital-x-marketing.com/',publisher:{'@id':'https://digital-x-marketing.com/#organization'},inLanguage:'bs'}]),
  {'@type':'WebPage','@id':canonical+'#page',url:canonical,name:title,description,isPartOf:{'@id':'https://digital-x-marketing.com/#website'},about:{'@id':'https://digital-x-marketing.com/#organization'},speakable:SPEAKABLE_SPEC,dateModified:updated,inLanguage:'bs'},
  ...(p.id==='home'?[]:[{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Digital X',item:'https://digital-x-marketing.com/'},{'@type':'ListItem',position:2,name:p.name,item:canonical}]}]),
  ...(p.faq?.length?[{'@type':'FAQPage',mainEntity:p.faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}]:[]),
  ...(p.pillar&&!['work','services','about','eynna','star','designer','blog','contact','pricing','shop','examples'].includes(p.id)&&!p.id.startsWith('article-')&&!p.id.startsWith('product-')&&!p.id.startsWith('shop-')?[{'@type':'Service','@id':canonical+'#service',name:p.name,url:canonical,image:socialImage,description:p.intro,provider:{'@id':'https://digital-x-marketing.com/#organization'},areaServed:['BA','HR','RS','ME','DE','AT','CH'],...serviceOffer(p,canonical)}]:[])
 ]};
 if(product){
  if(product.priceMinor!==null){
   const price=(product.priceMinor/100).toFixed(2),monthly=String(product.billing||'').startsWith('mjesečno');
   const productOffer={'@type':'Offer',url:canonical,priceCurrency:'BAM',price,availability:'https://schema.org/InStock',shippingDetails:digitalShipping,hasMerchantReturnPolicy:returnPolicy,description:'Početna cijena. Konačan obim i cijena potvrđuju se prije početka.',...(monthly?{priceSpecification:{'@type':'UnitPriceSpecification',price,priceCurrency:'BAM',unitCode:'MON'}}:{})};
   schema['@graph'].push({'@type':'Service','@id':canonical+'#service',name:product.name,url:canonical,image:socialImage,provider:{'@id':'https://digital-x-marketing.com/#organization'},description:product.summary,offers:productOffer});
   schema['@graph'].push({'@type':'Product','@id':canonical+'#product',name:product.name,url:canonical,image:[socialImage],sku:product.id,description:product.summary,brand:{'@type':'Brand',name:'Digital X'},offers:productOffer});
  }else{
   schema['@graph'].push({'@type':'Service','@id':canonical+'#service',name:product.name,url:canonical,image:socialImage,provider:{'@id':'https://digital-x-marketing.com/#organization'},description:product.summary});
  }
 }
 if(article){
  const datePublished=articlePublishedDate(article);
  schema['@graph'].push({'@type':'Article','@id':canonical+'#article',headline:article.title,description,image:[socialImage],datePublished,dateModified:updated,inLanguage:'bs',author:{'@id':'https://digital-x-marketing.com/#organization'},publisher:{'@id':'https://digital-x-marketing.com/#organization'},publishingPrinciples:EDITORIAL_POLICY_URL,isPartOf:{'@id':'https://digital-x-marketing.com/#website'},mainEntityOfPage:canonical});
 }
 // HowTo only where the guide itself publishes numbered steps: the steps are read from the article's own list.
 const steps=article&&howToSteps[article.id]?howTo(article,howToSteps[article.id]):null;
 if(steps)schema['@graph'].push({'@type':'HowTo',name:howToSteps[article.id],inLanguage:'bs',step:steps.map((text,i)=>({'@type':'HowToStep',position:i+1,text}))});
 const videoMeta={
  cinematic:{src:'/assets/primjeri/penthouse/tour.mp4',poster:'/media/live/cinematic-penthouse.jpg',name:'Cinematic Penthouse — video obilazak interaktivne web prezentacije',duration:'PT24S'},
  examples:{src:'/assets/primjeri/penthouse/tour.mp4',poster:'/media/live/cinematic-penthouse.jpg',name:'Cinematic Penthouse — video obilazak interaktivne web prezentacije',duration:'PT24S'},
  video:{src:'/assets/primjeri/watch/macro.mp4',poster:'/media/live/cinematic-watch.webp',name:'Makro video prikaz detalja proizvoda za web i Reels kampanje',duration:'PT15S'}
 }[p.id];
 if(videoMeta)schema['@graph'].push({'@type':'VideoObject','@id':canonical+'#video',name:videoMeta.name,description:'Kratki video isječak iz našeg interaktivnog prikaza: glatko kadriranje prostora i proizvoda bez blokiranja učitavanja stranice.',thumbnailUrl:[`${previewOrigin}${videoMeta.poster}`],uploadDate:'2026-09-11T09:00:00+02:00',duration:videoMeta.duration,contentUrl:`${previewOrigin}${videoMeta.src}`,embedUrl:canonical});
 $('head').append(`<script type="application/ld+json" data-page-schema>${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>`);
 $('meta[name=robots]').attr('content',ROBOTS_INDEX_CONTENT);
 if(p.id==='home')homeHead($);
 mkdirSync('.concierge/pages',{recursive:true});writeFileSync(`.concierge/pages/${p.id}.html`,$.html());
 const dir=p.id==='home'?'ai-concierge-preview':`ai-concierge-preview/${p.id}`;mkdirSync(dir,{recursive:true});writeFileSync(`${dir}/index.html`,$.html().replace(/[ \t]+$/gm,''));
 if(standalone){$('a[href^="/"]').each((_,n)=>{const href=$(n).attr('href');if(!href.startsWith('/ai-concierge-preview'))$(n).attr('href','https://digital-x-marketing.com'+href).attr('target','_blank').attr('rel','noopener');});writeFileSync(`${dir}/index.html`,$.html().replace(/[ \t]+$/gm,''));}
 report.push({id:p.id,preview:previewPath(p.id),production:p.production,title,description:p.intro,primaryIntent:p.name,secondaryKeywords:focusKeywords,keywordEvidence:'Editorial intent mapping; search volume and rankings not measured.',questions:p.faq?.map(([q])=>q)||[],links:p.related||[],action:existsSync('.'+p.production)||existsSync('.'+p.production+'index.html')?'improve_existing':'new_route_proposed',noindex:true});
}
mkdirSync('concierge/.reports',{recursive:true});writeFileSync('concierge/.reports/page-map.json',JSON.stringify(report,null,2));
writeFileSync('concierge/.reports/sitemap-production-draft.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${report.map(p=>`<url><loc>https://digital-x-marketing.com${p.production}</loc></url>`).join('')}</urlset>`);
writeGeneratedFile('lib/concierge-routes.json',JSON.stringify(report.map(p=>p.production)));
const inventory=[];function walk(path){for(const e of readdirSync(path,{withFileTypes:true})){if(['node_modules','public','concierge','ai-concierge-preview'].includes(e.name)||e.name.startsWith('.'))continue;const file=path+'/'+e.name;if(e.isDirectory())walk(file);else if(e.name.endsWith('.html')){const $=load(readFileSync(file,'utf8'));inventory.push({file,title:$('title').text(),canonical:$('link[rel=canonical]').attr('href'),robots:$('meta[name=robots]').attr('content')||'',h1:$('h1').map((_,n)=>$(n).text()).get(),schema:$('script[type="application/ld+json"]').length});}}}walk('.');writeFileSync('concierge/.reports/existing-route-inventory.json',JSON.stringify(inventory,null,2));
// Pages published as /name.html: their slashless and slash twins (/name, /name/) have no file and would 404,
// so the edge middleware sends them to the canonical .html URL in one hop (lib/routing-policy.mjs).
const conciergePaths=new Set(report.map(p=>p.production.replace(/\/$/,'')));
const htmlRoutes=[...new Set(inventory.map(r=>{try{return new URL(r.canonical||'').pathname;}catch{return '';}}).filter(path=>/^\/[^?#]+\.html$/.test(path)&&!/\/(?:index|404)\.html$/.test(path)))].filter(path=>{const stem=path.slice(0,-5);return !conciergePaths.has(stem)&&!existsSync('.'+stem+'/index.html');}).sort();
writeGeneratedFile('lib/html-routes.json',JSON.stringify(htmlRoutes));
console.log(`Generated ${report.length} protected preview pages; inventoried ${inventory.length} existing HTML routes.`);
