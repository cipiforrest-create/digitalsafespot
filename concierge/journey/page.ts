import {chapters,ui} from './copy';import type {Lang,Pin} from './copy';
export const SITE='https://digital-x-marketing.com';
const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
export const link=(href:string,lang:Lang)=>SITE+(lang==='bs'||href.startsWith('/cinematic-')?'':'/'+lang)+href;
const mark='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 3 21 21M21 3 3 21" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 18 18 6m0 10V6H8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
export function renderPage(lang:Lang,version:string,film=0){
 const shown=film?chapters.slice(0,film):chapters;
 const root=lang==='bs'?'':'../',home=SITE+(lang==='bs'?'/':`/${lang}/`),path=(l:Lang)=>lang==='bs'?(l==='bs'?'./':`${l}/`):(l==='bs'?'../':`../${l}/`);
 const pin=(p:Pin)=>{const name=`<span>${esc(p.name[lang])}</span>${arrow}`;
  if(p.go!==undefined)return `<li class="pin"><button type="button" data-go="${p.go}">${name}</button></li>`;
  const info=p.note?`<div class="pin-info"><p>${esc(p.note[lang])}</p><ul>${(p.items?.[lang]??[]).map(i=>`<li>${esc(i)}</li>`).join('')}</ul></div>`:'';
  return `<li class="pin"><a href="${link(p.href!,lang)}"${p.note?' data-card':''}>${name}</a>${info}</li>`;};
 return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(ui.title[lang])}</title>
<meta name="description" content="${esc(ui.description[lang])}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#05080c">
<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="preload" as="font" type="font/woff2" href="${root}fonts/archivo.woff2" crossorigin>
<link rel="preload" as="image" href="${root}media/1-still.webp" fetchpriority="high">
<link rel="stylesheet" href="${root}journey.css?v=${version}">
<script type="module" src="${root}app.js?v=${version}"></script>
</head>
<body>
<a class="skip" href="#kraj">${esc(ui.skip[lang])}</a>
<header class="top">
<a class="brand" href="${home}" aria-label="Digital X">${mark}<span>DIGITAL<b>X</b></span></a>
<nav class="langs" aria-label="${esc(ui.lang[lang])}">${(['bs','en','de'] as Lang[]).map(l=>`<a href="${path(l)}" lang="${l}" hreflang="${l}"${l===lang?' aria-current="page"':''}>${l.toUpperCase()}</a>`).join('')}</nav>
<a class="solid small" href="https://audit.digital-x-marketing.com/">${esc(ui.audit[lang])}</a>
</header>
<main>
<section class="journey" data-journey data-base="${root}media/" data-version="${version}"${film?' data-film':''} data-next="${esc(ui.next[lang])}" data-restart="${esc(ui.restart[lang])}" data-tour="${esc(ui.tour[lang])}" data-tour-stop="${esc(ui.tourStop[lang])}" data-pause="${esc(ui.pause[lang])}" data-play="${esc(ui.play[lang])}" aria-label="Digital X">
<div class="track" data-track><div class="stage" data-stage data-station="0">
<div class="stills" aria-hidden="true">${shown.map((_,i)=>`<img data-still="${i}" ${i?`data-src`:'src'}="${root}media/${i+1}-still.webp" width="1672" height="941" alt="" style="object-position:${chapters[i].focus}"${i?'':' data-on fetchpriority="high"'}>`).join('')}</div>
<canvas data-canvas aria-hidden="true"></canvas>
<div class="shade" aria-hidden="true"></div>
${shown.map((c,i)=>`<section class="chapter ${c.place}" id="${c.id}" data-chapter="${i}"${i?'':' data-on'} aria-labelledby="t${i}">
<img class="flat" src="${root}media/${i+1}-still.webp" width="1672" height="941" loading="lazy" alt="${esc(c.alt[lang])}">
<div class="copy"><${i?'h2':'h1'} id="t${i}">${esc(c.title[lang])}</${i?'h2':'h1'}><p>${esc(c.text[lang])}</p>${i?'':`<div class="actions"><button type="button" class="solid" data-go="1">${esc(ui.begin[lang])}</button><a class="ghost" href="https://audit.digital-x-marketing.com/">${esc(ui.audit[lang])}</a></div>`}</div>
${c.pins.length?`<ul class="pins" aria-label="${esc(ui.services[lang])}">${c.pins.map(pin).join('')}</ul>`:''}
</section>`).join('\n')}
<div class="bar">
<button type="button" class="next" data-next-button><i aria-hidden="true"></i><span>${esc(ui.next[lang])}</span></button>
<nav class="rail" data-rail aria-label="${esc(ui.scenes[lang])}">${shown.map((c,i)=>`<a href="#${c.id}" data-go="${i}" aria-label="${i+1}. ${esc(c.title[lang])}"${i?'':' aria-current="step"'}>${String(i+1).padStart(2,'0')}</a>${i<shown.length-1?'<i aria-hidden="true"></i>':''}`).join('')}</nav>
<div class="controls"><button type="button" data-tour-button aria-pressed="false" aria-label="${esc(ui.tour[lang])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M8 5.5v13l11-6.5z"/><path class="i-stop" d="M7 7h10v10H7z"/></svg></button><button type="button" data-motion-button aria-pressed="false" aria-label="${esc(ui.pause[lang])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M8 6h3v12H8zm5 0h3v12h-3z"/><path class="i-play" d="M8 5.5v13l11-6.5z"/></svg></button></div>
</div>
<div class="load" data-load aria-hidden="true"><i></i></div>
<p class="sr" role="status" data-say></p>
</div></div>
</section>
<section class="end" id="kraj"><div><h2>${esc(ui.endTitle[lang])}</h2><p>${esc(ui.endText[lang])}</p><div class="actions"><a class="solid" href="${home}#strategy">${esc(ui.build[lang])}</a><a class="ghost" href="https://audit.digital-x-marketing.com/">${esc(ui.audit[lang])}</a></div></div></section>
</main>
<dialog class="sheet" data-sheet aria-labelledby="sheet-title"><button type="button" class="close" data-close aria-label="${esc(ui.close[lang])}">${mark}</button><h2 id="sheet-title"></h2><div data-body></div><a class="solid" data-link href="#">${esc(ui.open[lang])}</a></dialog>
</body>
</html>
`;}
