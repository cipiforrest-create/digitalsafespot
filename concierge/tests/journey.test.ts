import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,readFileSync} from 'node:fs';
import {follow,station} from '../journey/flight';import {chapters,ui} from '../journey/copy';import type {Lang} from '../journey/copy';import {link,renderPage} from '../journey/page';import {shots} from '../journey/scenes';
const langs:Lang[]=['bs','en','de'],media='cinematic-journey/media/';
test('the camera rests on every scene, never runs backwards and never stops',()=>{
 const last=chapters.length-1;for(let i=0;i<=last;i++){const s=station(i/last,last);assert.ok(Math.abs(s.at-i)<1e-9);assert.equal(s.alpha,1);}
 let before=-1;for(let p=0;p<=1;p+=.0005){const {at}=station(p,last);assert.ok(at>before);before=at;}
 assert.equal(station(.5/last,last).alpha,0);
});
test('scroll follow reaches its target without overshoot and limits the speed',()=>{
 let at=0;for(let i=0;i<400;i++){const n=follow(at,3,1/60,12);assert.ok(n>=at&&n<=3);assert.ok(n-at<=Math.max(2.5,3/1.2)/60+1e-9);at=n;}
 assert.equal(at,3);assert.equal(follow(0,11,1/60,12),11,'far jumps are immediate');
});
test('every scene has complete copy, a shot and its files',()=>{
 assert.equal(chapters.length,shots.length);const scene=JSON.parse(readFileSync(media+'scene.json','utf8'));
 chapters.forEach((c,i)=>{
  for(const l of langs){for(const v of [c.title,c.text,c.alt,...c.pins.map(p=>p.name)])assert.ok(v[l]);for(const p of c.pins)if(p.items)assert.equal(p.items[l].length,3);}
  const layers=scene[i+1].layers.map((l:{id:string})=>l.id);for(const p of c.pins){assert.ok(layers.includes(p.layer));assert.ok(p.href||p.go!==undefined);}
  for(const f of ['geo','mask','still',...layers,...layers.map((l:string)=>l+'-m')])assert.ok(existsSync(`${media}${i+1}-${f}.webp`),`${i+1}-${f}`);
 });
});
test('pages keep one h1, work without script and link to the right language',()=>{
 for(const l of langs){const html=renderPage(l,'x');assert.equal(html.match(/<h1/g)?.length,1);assert.equal(html.match(/data-chapter=/g)?.length,chapters.length);assert.ok(!/<script(?![^>]*src=)/.test(html),'no inline script, the site CSP blocks it');assert.ok(!html.includes('undefined'));assert.ok(html.includes(ui.title[l].split('|')[1].trim()));}
 assert.equal(link('/usluge/x-signal/','de'),'https://digital-x-marketing.com/de/usluge/x-signal/');assert.equal(link('/cinematic-watch/','de'),'https://digital-x-marketing.com/cinematic-watch/');
});
