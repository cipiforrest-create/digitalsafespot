import {chapters,ui} from './copy';import {LENGTH,STOPS} from './flight';import {LOOK,RISE} from './places';import type {Action,Lang,Pin} from './copy';
export const SITE='https://digital-x-marketing.com';
const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
export const link=(href:string,lang:Lang)=>href.startsWith('https:')?href:SITE+(lang==='bs'||href.startsWith('/cinematic-')?'':'/'+lang)+href;
const mark='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 3 21 21M21 3 3 21" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 18 18 6m0 10V6H8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
const line=(d:string)=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
/** A small turning galaxy in the sky: points of light on two arms. */
const galaxy='<i class="galaxy" aria-hidden="true"><svg viewBox="0 0 100 100" focusable="false"><g fill="none" stroke="#fff" stroke-linecap="round"><path d="M53.1 49.4h0M57.3 55.4h0M58.8 59.1h0M55 69h0M46.1 68.9h0M29.9 61.6h0M20.3 58.6h0M18.3 49.7h0M25.1 25.9h0M25.6 18.3h0M45.2 11.3h0M67.2 7.5h0M45.4 46.5h0M42.8 39.4h0M46.5 34.7h0M49.6 31.8h0M56.2 33.9h0M71.4 34.1h0M80 57.7h0M77.9 59.6h0M70.8 83.7h0M54.2 90.3h0M45.2 94.8h0M82.2 41.6h0M58.2 9.3h0M30.5 17.6h0M54.3 14.8h0M80.5 52.2h0" stroke-width="1.5"/><path d="M52.5 50.7h0M56.2 56.7h0M58.4 60h0M50.5 66.4h0M35.8 65.6h0M29.9 70.5h0M27.2 59.3h0M18.4 41.6h0M19.6 28.8h0M33.2 14.7h0M63.2 8.4h0M41.5 48.6h0M40.7 46.4h0M45 42.1h0M43.8 37.7h0M54.6 29.8h0M66.3 32.5h0M70.5 34.8h0M80.3 57.8h0M80.8 60.8h0M73.6 82.3h0M65.8 89.2h0M50.4 99.1h0M26.5 50.1h0M25.1 79.7h0M26.5 77.2h0M38 92.5h0M49.9 84.8h0" stroke-width="2.2"/><path d="M53.7 51.1h0M57.2 57.9h0M53.5 64.6h0M47.6 67.6h0M36.8 69.3h0M31.8 67.8h0M21.1 49.3h0M16.2 39.3h0M28.3 22h0M40.2 10.4h0M51.9 3.9h0M41.5 47.9h0M41 46.8h0M48.2 35.6h0M45.2 30.1h0M60.3 31.1h0M71.6 38.3h0M76.7 38.8h0M80.3 58.3h0M75.3 76.9h0M54.6 89.3h0M54.5 93.2h0M68 61.3h0M55.5 14.8h0M44.5 78h0M31.2 24.4h0" stroke-width="3"/></g></svg></i>';
const icons={voice:line('M3 10v4M7 6v12M11 3v18M15 8v8M19 5v14M22 11v2'),flow:line('M4 4h6v5H4zM14 15h6v5h-6zM14 4h6v5h-6zM10 6.5h4M7 9v8.5h7'),net:line('M12 3 20 8v8l-8 5-8-5V8zM12 3v18M4 8l16 8M20 8 4 16'),chart:line('M4 20v-5M9 20v-8M14 20v-6M19 20V9M4 10l5-4 4 2 7-5m0 0h-4m4 0v4'),mic:line('M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21')};
export function renderPage(lang:Lang,version:string){
 const root=lang==='bs'?'':'../',home=SITE+(lang==='bs'?'/':`/${lang}/`),path=(l:Lang)=>lang==='bs'?(l==='bs'?'./':`${l}/`):(l==='bs'?'../':`../${l}/`);
 const pin=(p:Pin)=>{
  const info=p.note?`<div class="pin-info"><p>${esc(p.note[lang])}</p><ul>${(p.items?.[lang]??[]).map(i=>`<li>${esc(i)}</li>`).join('')}</ul>${p.price?`<p class="price">${esc(p.price[lang])}</p>`:''}</div>`:'';
  return `<li class="pin"${p.sky?' data-sky':''}>${p.sky?galaxy:''}<i class="thread" aria-hidden="true"></i><a href="${link(p.href!,lang)}"${p.note?' data-card aria-haspopup="dialog"':''}>${p.icon?icons[p.icon]:''}<span>${esc(p.name[lang])}</span>${arrow}</a>${info}</li>`;};
 const action=(a:Action)=>{const look=a.look??'ghost',name=esc(a.label[lang]);if(a.tour)return `<button type="button" class="${look}" data-tour-start>${name} <span aria-hidden="true">→</span></button>`;if(a.go!==undefined)return `<a class="${look}" href="#${chapters[a.go].id}" data-go="${a.go}">${name}</a>`;return `<a class="${look}" href="${link(a.href!,lang)}">${a.icon?icons[a.icon]:''}${name}</a>`;};
 const row=(list:Action[]|undefined,name:string)=>list?.length?`<div class="${name}${list.length>3?' four':''}">${list.map(action).join('')}</div>`:'';
 const scan=`<form class="scan" action="https://audit.digital-x-marketing.com/" method="get"><label class="sr" for="url">${esc(ui.address[lang])}</label><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12h19M12 2.5c5 5.5 5 13.5 0 19m0-19c-5 5.5-5 13.5 0 19M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><input id="url" name="url" inputmode="url" autocomplete="url" autocapitalize="none" spellcheck="false" maxlength="2048" placeholder="${esc(ui.enter[lang])}" required><button class="solid">${esc(ui.test[lang])} <span aria-hidden="true">→</span></button></form><p class="hint">${esc(ui.first[lang])} <a href="https://audit.digital-x-marketing.com/">${esc(ui.example[lang])} ${arrow}</a></p>`;
 return `<!doctype html>
<html lang="${lang}" style="background:#05080c">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(ui.title[lang])}</title>
<meta name="description" content="${esc(ui.description[lang])}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#05080c">
<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="preload" as="font" type="font/woff2" href="${root}fonts/archivo.woff2" crossorigin>
<link rel="preload" as="image" href="${root}media/1-still.webp" media="(min-aspect-ratio:1/1)" fetchpriority="high">
<link rel="preload" as="image" href="${root}media/film/1-t.webp" media="(max-aspect-ratio:1/1)" fetchpriority="high">
<link rel="stylesheet" href="${root}journey.css?v=${version}">
<script src="${root}start.js?v=${version}"></script>
<script type="module" src="${root}app.js?v=${version}" data-app></script>
</head>
<body>
<a class="skip" href="#kraj">${esc(ui.skip[lang])}</a>
<header class="top">
<a class="brand" href="${home}" aria-label="Digital X"><img src="${root}logo.webp" width="371" height="96" alt="" decoding="async" fetchpriority="high"></a>
<nav class="langs" aria-label="${esc(ui.lang[lang])}">${(['bs','en','de'] as Lang[]).map(l=>`<a href="${path(l)}" lang="${l}" hreflang="${l}"${l===lang?' aria-current="page"':''}>${l.toUpperCase()}</a>`).join('')}</nav>
<a class="solid small" href="https://audit.digital-x-marketing.com/">${esc(ui.audit[lang])}</a>
</header>
<main>
<section class="journey" data-journey data-base="${root}media/" data-version="${version}" data-next="${esc(ui.next[lang])}" data-restart="${esc(ui.restart[lang])}" data-tour="${esc(ui.tour[lang])}" data-tour-stop="${esc(ui.tourStop[lang])}" data-pause="${esc(ui.pause[lang])}" data-play="${esc(ui.play[lang])}" aria-label="Digital X">
<div class="track" data-track style="--screens:${LENGTH.toFixed(3)}"><div class="stage" data-stage data-station="0">
<div class="stills" aria-hidden="true">${chapters.map((_,i)=>`<picture><source media="(max-aspect-ratio:1/1)" ${i?'data-srcset':'srcset'}="${root}media/film/${i+1}-t.webp"><img data-still="${i}" ${i?'data-src':'src'}="${root}media/${i+1}-still.webp" width="1672" height="941" alt="" style="--look:${LOOK[i]};--rise:${RISE[i]}"${i?'':' data-on fetchpriority="high"'}></picture>`).join('')}</div>
<canvas data-canvas aria-hidden="true"></canvas>
<div class="shade" aria-hidden="true"></div>
${chapters.map((c,i)=>`<section class="chapter ${c.place}" id="${c.id}" data-chapter="${i}"${STOPS.includes(i)?'':' data-pass'}${i?'':' data-on'} ${c.title?`aria-labelledby="t${i}"`:`aria-label="${esc(c.alt[lang])}"`}>
<img class="flat" src="${root}media/${i+1}-still.webp" width="1672" height="941" loading="lazy" alt="${esc(c.alt[lang])}">
${c.title?`<div class="copy">${c.kicker?`<p class="kicker">${esc(c.kicker[lang])}</p>`:''}<${i?'h2':'h1'} id="t${i}">${esc(c.title[lang])}${c.second?` <span>${esc(c.second[lang])}</span>`:''}</${i?'h2':'h1'}>${c.text?`<p class="lead">${esc(c.text[lang])}</p>`:''}${i?'':scan}${row(c.top,'actions')}</div>`:''}
${c.pins.length?`<ul class="pins" aria-label="${esc(ui.services[lang])}">${c.pins.map(pin).join('')}</ul>`:''}
${row(c.foot,'foot-row')}
</section>`).join('\n')}
<div class="bar">
<button type="button" class="next" data-next-button><i aria-hidden="true"></i><span>${esc(ui.next[lang])}</span></button>
<nav class="rail" data-rail aria-label="${esc(ui.scenes[lang])}">${STOPS.map((s,i)=>`<a href="#${chapters[s].id}" data-go="${s}" aria-label="${i+1}. ${esc(chapters[s].title![lang])}"${i?'':' aria-current="step"'}>${String(i+1).padStart(2,'0')}</a>${i<STOPS.length-1?'<i aria-hidden="true"></i>':''}`).join('')}</nav>
<div class="controls"><button type="button" data-tour-button aria-pressed="false" aria-label="${esc(ui.tour[lang])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M8 5.5v13l11-6.5z"/><path class="i-stop" d="M7 7h10v10H7z"/></svg></button><button type="button" data-motion-button aria-pressed="false" aria-label="${esc(ui.pause[lang])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M8 6h3v12H8zm5 0h3v12h-3z"/><path class="i-play" d="M8 5.5v13l11-6.5z"/></svg></button></div>
</div>
<div class="load" data-load aria-hidden="true"><i></i></div>
<p class="sr" role="status" data-say></p>
</div></div>
</section>
<section class="end" id="kraj"><div><h2>${esc(ui.endTitle[lang])}</h2><p>${esc(ui.endText[lang])}</p><div class="actions"><a class="solid" href="${home}#strategy">${esc(ui.build[lang])}</a><a class="ghost" href="https://audit.digital-x-marketing.com/">${esc(ui.audit[lang])}</a></div></div></section>
</main>
<dialog class="sheet" data-sheet aria-labelledby="sheet-title"><button type="button" class="close" data-close aria-label="${esc(ui.close[lang])}">${mark}</button><h2 id="sheet-title"></h2><div data-body></div><div class="actions"><a class="solid" data-link href="#">${esc(ui.open[lang])}</a><a class="ghost" href="${home}#strategy">${esc(ui.quote[lang])}</a></div></dialog>
</body>
</html>
`;}
