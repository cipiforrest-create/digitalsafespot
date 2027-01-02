import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {load} from 'cheerio';
import {products,pageFromPath} from '../shared/catalogue';
import {sampleFlight} from '../client/flight/pose';
import {digitFont,digitLayers} from '../client/digits';
const pages={bs:'public/index.html',en:'public/en/index.html',de:'public/de/index.html'};

test('flight pose: five stations, continuous both ways, no snapping',()=>{
 for(let i=0;i<5;i++){const p=sampleFlight(i/4);assert.equal(p.idx,i);assert.ok(Math.abs(p.phase-i/4)<1e-9);assert.equal(p.hold,true);assert.equal(p.alpha,1);}
 let last=sampleFlight(0).phase;
 for(let n=1;n<=4000;n++){const p=sampleFlight(n/4000);assert.ok(p.phase>last,'camera always moves with the scroll');assert.ok(p.phase-last<.0006,'no jump');last=p.phase;}
 const between=sampleFlight(.125);assert.equal(between.hold,false);assert.equal(between.alpha,0);
 assert.equal(sampleFlight(-1).phase,0);assert.equal(sampleFlight(9).phase,1);
});
test('the approved camera path is unchanged',()=>{
 const source=readFileSync('concierge/client/flight/world.js','utf8');
 assert.ok(source.includes('const path=spline([[-1.1,3.3,12.6],[14,4.8,-14],[26,6.4,-18.5],[4,3.4,-52],[-22,3.6,-57.8],[4,5.2,-92],[24,6.2,-96.5],[8,5,-130],[0,5.8,-135.5]]);'));
 assert.ok(source.includes('const gaze=spline([[.4,3.1,0],[16,3,-22],[26,2.4,-34],[0,2.8,-56],[-22,3.3,-72],[6,3.2,-96],[24,3.1,-112],[6,3.2,-138],[0,2.9,-154]]);'));
 assert.ok(source.includes('const islands=[[0,0,0],[26,0,-34],[-22,0,-72],[24,0,-112],[0,0,-154]];'));
});
for(const [lang,file] of Object.entries(pages))test(`${lang}: flight markup is complete without scripts`,()=>{
 const html=readFileSync(file,'utf8'),$=load(html),prefix=lang==='bs'?'':`/${lang}`;
 assert.equal($('h1').length,1);assert.equal($('#signal h1').length,1);
 const ids=$('[id]').map((_,n)=>$(n).attr('id')).get();assert.deepEqual(ids.filter((id,i)=>ids.indexOf(id)!==i),[]);
 // Old deep links keep working; each target exists once.
 for(const id of ['signal','x-core-map','digitalni-asistent','x-core','povezani-sistemi','jedan-sistem','usluge','cinematic'])assert.equal($(`[id="${id}"]`).length,1,id);
 // Controls the homepage script and the concierge bind to.
 for(const id of ['scan','url','example','start-guide','new-site','signal-board','demo-dial','dial-tip','see-priorities','result','orb','waveform','core-status'])assert.equal($(`#${id}`).length,1,id);
 for(const hook of ['data-talk','data-text','data-audit','data-strategy'])assert.ok($(`#signal [${hook}]`).length>0,hook);
 assert.deepEqual($('#signal .flight-chapter').map((_,n)=>$(n).find('.flight-card').length).get(),[0,4,4,4,6]);
 $('#signal .flight-card').each((_,n)=>{
  const link=$(n).find('a.flight-pin'),href=link.attr('href')!;
  assert.ok(href.startsWith(`${prefix}/`),href);assert.ok(pageFromPath(href),href);assert.ok(link.text().trim().length>3);
  assert.equal($(n).find('.flight-info li').length,3);assert.ok($(n).find('.flight-info strong').text().length>5);assert.ok($(n).find('.flight-info p').text().length>8);
 });
 // Every price shown is a catalogue price.
 const known=new Set(products.filter(p=>p.priceMinor!==null).map(p=>p.priceMinor!/100));
 for(const text of $('#signal .flight-info strong').map((_,n)=>$(n).text()).get())for(const m of text.matchAll(/([\d.,]+) KM/g))assert.ok(known.has(Number(m[1].replace(/[.,]/g,''))),text);
 if(lang!=='bs')assert.ok($('#signal .flight-info strong').first().text().includes('€'));
 assert.equal($('#signal [data-goal][data-goal-prompt]').length,4);assert.equal($('#flight-panel [data-goal]').length,4);
 assert.equal($('.flight-skip').attr('href'),'#usluge');
 assert.equal($('#signal iframe').length,0);
 if(lang!=='bs')assert.doesNotMatch($('#signal,#flight-sheet,#flight-panel').text(),/[čćšžđ]|Pogledajte|usluge|stranic/i);
});
test('the sky of the flight uses the digits of the page background',()=>{
 // One definition (client/digits.ts); the standalone script repeats the values because it is not bundled.
 for(const file of ['concierge/client/ambient.ts','concierge/client/flight/optics.js']){const source=readFileSync(file,'utf8');assert.match(source,/digitFont\(/,file);assert.match(source,/digitLayers\(/,file);assert.doesNotMatch(source,/monospace/,file);}
 const rain=readFileSync('znanje/assets/rain.js','utf8'),short=(n:number)=>String(n).replace(/^0/,'');
 assert.ok(rain.includes(digitFont(40).replace('40px','${BASE}px')));
 const near=digitLayers(false),phone=digitLayers(true);
 near.forEach((l,i)=>assert.ok(rain.includes(`{ size: mobile ? ${phone[i].size} : ${l.size}, speed: ${l.speed}, light: ${short(l.light)}, share: ${short(l.share)} }`),`layer ${i}`));
});
test('flight media is complete and the first still is preloaded once per screen shape',()=>{
 const dir='public/ai-concierge-preview/media/flight-v1/';
 for(const name of ['sanctuary.glb','rocks-far.glb','probe.webp','sanctuary.webp','sanctuary-hd.webp','portrait.webp','LICENSE-Three.txt',...['basalt','calcite','obsidian','steel','reef','signal'].flatMap(n=>[`${n}.webp`,`${n}-m.webp`]),...[0,1,2,3,4].flatMap(i=>[`poster-${i}-wide.avif`,`poster-${i}-tall.avif`])])assert.ok(existsSync(dir+name),name);
 for(const kind of ['wide','tall'])assert.ok(statSync(`${dir}poster-0-${kind}.avif`).size<120_000);
 for(const file of Object.values(pages)){
  const $=load(readFileSync(file,'utf8'));
  assert.deepEqual($('link[rel=preload][as=image]').map((_,n)=>$(n).attr('media')).get(),['(min-aspect-ratio:1101/1000)','(max-aspect-ratio:11/10)']);
  assert.doesNotMatch($.html(),/media\/x-stage\/|cinema-story\.css|home-core-v1/);
 }
});
