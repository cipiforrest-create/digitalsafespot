import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {follow,station} from '../journey/flight';import {chapters,ui} from '../journey/copy';import type {Lang} from '../journey/copy';import {link,renderPage} from '../journey/page';import {route} from '../journey/path';import type {Layout} from '../journey/path';
const langs:Lang[]=['bs','en','de'],media='cinematic-journey/media/';
const layout=(f:string):Layout=>{const b=gunzipSync(readFileSync(media+f));return JSON.parse(b.subarray(4,4+b.readUInt32LE(0)).toString());};
test('the camera rests on every scene, never runs backwards and never stops',()=>{
 const last=chapters.length-1;for(let i=0;i<=last;i++){const s=station(i/last,last);assert.ok(Math.abs(s.at-i)<1e-9);assert.equal(s.alpha,1);}
 let before=-1;for(let p=0;p<=1;p+=.0005){const {at}=station(p,last);assert.ok(at>before);before=at;}
 assert.equal(station(.5/last,last).alpha,0);
});
test('scroll follow reaches its target without overshoot and limits the speed',()=>{
 let at=0;for(let i=0;i<400;i++){const n=follow(at,3,1/60,12);assert.ok(n>=at&&n<=3);assert.ok(n-at<=Math.max(2.5,3/1.2)/60+1e-9);at=n;}
 assert.equal(at,3);assert.equal(follow(0,11,1/60,12),11,'far jumps are immediate');
});
test('the flight is one unbroken move: no cut, no jump, no sudden turn',()=>{
 for(const f of ['world.bin','world-s.bin'])for(const narrow of [false,true]){
  const way=route(layout(f)),step=.002,see=(at:number)=>{const c=way.at(at,narrow),e=c.eye.clone();return{e,d:c.look.clone().sub(e).normalize(),fov:c.fov};};
  let a=see(0),move=0;for(let at=step;at<=7+1e-9;at+=step){const b=see(at),m=b.e.distanceTo(a.e),turn=a.d.angleTo(b.d)*180/Math.PI;
   assert.ok(Number.isFinite(m)&&m>1e-4,`stands still at ${at}`);assert.ok(turn<1.1,`turns ${turn.toFixed(2)} degrees at ${at.toFixed(3)}`);assert.ok(Math.abs(b.fov-a.fov)<.5);
   if(move>.05)assert.ok(m<move*1.35+.05,`jumps at ${at.toFixed(3)}`);move=m;a=b;}
 }
});
test('every stop has complete copy and the world has its files',()=>{
 assert.equal(chapters.length,8);
 chapters.forEach((c,i)=>{
  for(const l of langs){for(const v of [c.title,c.text,c.alt,...c.pins.map(p=>p.name)])assert.ok(v[l]);for(const p of c.pins)if(p.items)assert.equal(p.items[l].length,3);}
  for(const p of c.pins)assert.ok(p.href||p.go!==undefined);assert.ok(existsSync(`${media}${i+1}-still.webp`));
 });
 const engine=readFileSync('concierge/journey/engine.ts','utf8');
 for(const n of ['sky','space','cloud','stone','stone-n','cliff','cliff-n','moss','slate','slate-n','granite','granite-n','water-n','lm-a','lm-h','asst','asst-z','loops','env-corr','env-gal','env-hall']){assert.ok(engine.includes(`'${n}'`),n);assert.ok(existsSync(`${media}${n}.webp`),n);if(!/^(env|cloud|water|asst|loops)/.test(n))assert.ok(existsSync(`${media}${n}-s.webp`),n+'-s');}
 for(const n of ['watch','villa','moda','parfem'])for(const e of ['webm','mp4'])assert.ok(existsSync(`${media}${n}.${e}`),n);
});
test('pages keep one h1, work without script and link to the right language',()=>{
 for(const l of langs){const html=renderPage(l,'x');assert.equal(html.match(/<h1/g)?.length,1);assert.equal(html.match(/data-chapter=/g)?.length,chapters.length);assert.ok(!/<script(?![^>]*src=)/.test(html),'no inline script, the site CSP blocks it');assert.ok(!html.includes('undefined'));assert.ok(html.includes(ui.title[l].split('|')[1].trim()));}
 assert.equal(link('/usluge/x-signal/','de'),'https://digital-x-marketing.com/de/usluge/x-signal/');assert.equal(link('/cinematic-watch/','de'),'https://digital-x-marketing.com/cinematic-watch/');
});
