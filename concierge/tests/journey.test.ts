import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,readFileSync,statSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {follow,station} from '../journey/flight';import {chapters,ui} from '../journey/copy';import type {Lang} from '../journey/copy';import {link,renderPage} from '../journey/page';import type {Clips,Kind} from '../journey/reel';
const langs:Lang[]=['bs','en','de'],media='cinematic-journey/media/',reels=media+'film/';
const clips:Clips=JSON.parse(readFileSync(reels+'clips.json','utf8'));
test('the camera rests on every scene, never runs backwards and never stops',()=>{
 const last=chapters.length-1;for(let i=0;i<=last;i++){const s=station(i/last,last);assert.ok(Math.abs(s.at-i)<1e-9);assert.equal(s.alpha,1);}
 let before=-1;for(let p=0;p<=1;p+=.0005){const {at}=station(p,last);assert.ok(at>before);before=at;}
 assert.equal(station(.5/last,last).alpha,0);
});
test('scroll follow reaches its target without overshoot and limits the speed',()=>{
 let at=0;for(let i=0;i<400;i++){const n=follow(at,3,1/60,12);assert.ok(n>=at&&n<=3);assert.ok(n-at<=Math.max(2.5,3/1.2)/60+1e-9);at=n;}
 assert.equal(at,3);assert.equal(follow(0,11,1/60,12),11,'far jumps are immediate');
});
test('a filmed flight joins every stop to the next one',()=>{
 assert.deepEqual(Object.keys(clips),chapters.slice(1).map((_,i)=>String(i+1)));let end:number|null=null;
 for(const[id,c] of Object.entries(clips)){
  assert.equal(c.time.length,41);assert.equal(c.look.length,41);assert.equal(c.time[0],0);assert.equal(c.time[40],c.n-1);
  c.time.forEach((t,i)=>assert.ok(!i||t>c.time[i-1],`flight ${id} stands still or runs backwards`));assert.ok(c.look.every(v=>v>.12&&v<.88));
  c.look.forEach((v,i)=>assert.ok(!i||Math.abs(v-c.look[i-1])<.06,`phones jump sideways in flight ${id}`));
  if(end!==null)assert.ok(Math.abs(end-c.look[0])<.002,`phones jump at stop ${id}`);end=c.look[40];
  for(const k of ['','p','s','v'] as Kind[]){const f=c.files[k],size=statSync(reels+f.name).size;assert.equal(f.sizes.length,c.n);assert.ok(f.at+f.sizes.reduce((a,b)=>a+b,0)<=size,f.name);}
  const[w,h]=c.flow;assert.equal(gunzipSync(readFileSync(`${reels}clip-${id}-flow.bin`)).length,w*h*c.n*2);
 }
});
test('every stop has complete copy and its pictures',()=>{
 assert.equal(chapters.length,8);
 chapters.forEach((c,i)=>{
  for(const l of langs){for(const v of [c.title,c.text,c.alt,...c.pins.map(p=>p.name)])assert.ok(v[l]);for(const p of c.pins)if(p.items)assert.equal(p.items[l].length,3);}
  for(const p of c.pins)assert.ok(p.href||p.go!==undefined);assert.ok(existsSync(`${media}${i+1}-still.webp`));
 });
 for(let i=1;i<=chapters.length;i++)for(const f of ['','-s','-map','-z'])assert.ok(existsSync(`${reels}${i}${f}.webp`),i+f);
});
test('pages keep one h1, work without script and link to the right language',()=>{
 for(const l of langs){const html=renderPage(l,'x');assert.equal(html.match(/<h1/g)?.length,1);assert.equal(html.match(/data-chapter=/g)?.length,chapters.length);assert.ok(!/<script(?![^>]*src=)/.test(html),'no inline script, the site CSP blocks it');assert.ok(!html.includes('undefined'));assert.ok(html.includes(ui.title[l].split('|')[1].trim()));}
 assert.equal(link('/usluge/x-signal/','de'),'https://digital-x-marketing.com/de/usluge/x-signal/');assert.equal(link('/cinematic-watch/','de'),'https://digital-x-marketing.com/cinematic-watch/');
});
