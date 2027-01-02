import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,readFileSync,statSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {LENGTH,STOPS,camera,follow,placeOf,route,station} from '../journey/flight';import {chapters,ui} from '../journey/copy';import type {Lang} from '../journey/copy';import {link,renderPage} from '../journey/page';import type {Acts,Clips,Kind} from '../journey/reel';import {LOOK,TALL,fit,grown,spots,toTall} from '../journey/places';
const langs:Lang[]=['bs','en','de'],media='cinematic-journey/media/',reels=media+'film/';
const clips:Clips=JSON.parse(readFileSync(reels+'clips.json','utf8')),acts:Acts=JSON.parse(readFileSync(reels+'acts.json','utf8'));
test('the camera holds at five stops, rests briefly in the gallery and over the fjord, flies past the other scenes and never runs backwards',()=>{
 assert.deepEqual(STOPS,[0,2,3,6,7]);assert.deepEqual(route.map(r=>r.scene),[0,2,3,4,5,6,7]);assert.ok(route[3].to-route[3].from<1);assert.ok(route[4].to-route[4].from>1,'a hard swipe still sees the view over the fjord stand still');const last=chapters.length-1;assert.equal(camera(0),0);assert.equal(camera(1),last);
 for(let i=0;i<=last;i++){const s=station(placeOf(i));assert.ok(Math.abs(s.at-i)<1e-6);assert.equal(s.near,i);assert.equal(s.alpha,1);}
 for(const r of route)for(const k of[0,.5,1])assert.equal(camera((r.from+(r.to-r.from)*k)/LENGTH),r.scene);
 let before=0;for(let p=0;p<=1;p+=.0005){const at=camera(p);assert.ok(at>=before);assert.ok(at-before<.01,'no jumps');before=at;}
 // Between two stops every bit of scroll moves the camera, also where it only passes
 for(let k=1;k<route.length;k++)for(let s=route[k-1].to+.03;s<route[k].from-.03;s+=.01)assert.ok(camera((s+.01)/LENGTH)>camera(s/LENGTH));
});
test('scroll follow reaches its target without overshoot and stays there',()=>{
 let at=0;for(let i=0;i<520;i++){const n=follow(at,2,1/60);assert.ok(n>=at&&n<=2);assert.ok(n-at<1.55/60,'a hard swipe never makes the camera rush');at=n;}
 assert.equal(at,2);assert.equal(follow(0,11,1/60),11,'far jumps are immediate');
});
test('the picture is never read at a size the graphics chip guesses, which scatters black specks',()=>{
 const src=readFileSync('concierge/journey/film.ts','utf8'),frag=src.slice(src.indexOf('const FRAG'),src.indexOf('type Path'));assert.ok(frag.includes('textureLod('));assert.ok(!/\b(texture|dFdx|dFdy|fwidth)\(/.test(frag));
});
test('a filmed flight joins every stop to the next one',()=>{
 assert.deepEqual(Object.keys(clips),chapters.slice(1).map((_,i)=>String(i+1)));let end:number|null=null;
 for(const[id,c] of Object.entries(clips)){
  assert.equal(c.time.length,41);assert.equal(c.look.length,41);assert.equal(c.time[0],0);assert.equal(c.time[40],c.n-1);
  c.time.forEach((t,i)=>assert.ok(!i||t>c.time[i-1],`flight ${id} stands still or runs backwards`));assert.ok(c.look.every(v=>v>.12&&v<.88));
  c.look.forEach((v,i)=>assert.ok(!i||Math.abs(v-c.look[i-1])<.06,`narrow windows jump sideways in flight ${id}`));
  if(end!==null)assert.ok(Math.abs(end-c.look[0])<.002,`narrow windows jump at stop ${id}`);end=c.look[40];assert.ok(Math.abs(c.look[0]-LOOK[+id-1])<.002&&Math.abs(end-LOOK[+id])<.002,`the still of stop ${id} stands where its film stands`);
  for(const k of ['','p','s','v'] as Kind[]){const f=c.files[k],size=statSync(reels+f.name).size;assert.equal(f.sizes.length,c.n);assert.ok(f.at+f.sizes.reduce((a,b)=>a+b,0)<=size,f.name);}
  assert.equal((c.files.p.w/c.files.p.h).toFixed(3),'0.450','the phone film is tall');for(const[grid,f] of[[c.flow,'flow'],[c.pflow,'pflow']] as const)assert.equal(gunzipSync(readFileSync(`${reels}clip-${id}-${f}.bin`)).length,grid[0]*grid[1]*c.n*2);
  for(const[grid,f] of[[c.rain,'rain'],[c.prain,'prain']] as const)assert.equal(gunzipSync(readFileSync(`${reels}clip-${id}-${f}.bin`)).length,grid[0]*grid[1]*c.n,'every picture knows where it is open air');
 }
});
test('the scenes move while the camera rests, and she touches the panel of every tab',()=>{
 assert.deepEqual(Object.keys(acts),['3','4','6','7']);
 for(const[i,a] of Object.entries(acts)){
  assert.equal(a.gop,10);const[l,t,r,b]=a.rect;assert.ok(l>=0&&t>=0&&r<=1&&b<=1&&l<r&&t<b);
  for(const k of['','s','v'] as const){const f=a.files[k]!;assert.equal(f.sizes.length,a.n);assert.ok(f.at+f.sizes.reduce((x,y)=>x+y,0)<=statSync(reels+f.name).size,f.name);}
  if(a.items){assert.equal(a.items.length,chapters[+i].pins.length,'every tab has its object');for(const t of a.items){assert.ok(t.idle>0&&t.idle<t.n&&t.pause>=0);assert.ok(t.rect[0]>=l&&t.rect[1]>=.1&&t.rect[2]<=r&&t.rect[3]<=b);for(const k of['','v'] as const){const f=t.files[k];assert.equal(f.sizes.length,t.n);assert.ok(f.at+f.sizes.reduce((x,y)=>x+y,0)<=statSync(reels+f.name).size,f.name);}}}
  if(a.rain)assert.equal(gunzipSync(readFileSync(`${reels}act-${+i+1}-rain.bin`)).length,a.rain[0]*a.rain[1]*a.n);
  if(!a.segs)continue;assert.equal(a.segs.length,chapters[+i].pins.length);let end=-1;for(const[s,h0,h1,e] of a.segs){assert.equal(s,end+1);assert.ok(s<h0&&h0<h1&&h1<e);end=e;}assert.equal(end,a.n-1);
 }
 assert.ok(acts['3'].segs&&acts['3'].rain);assert.ok(acts['4'].items);
});
test('every stop has complete copy and its pictures',()=>{
 assert.equal(chapters.length,8);
 chapters.forEach((c,i)=>{
  for(const l of langs){for(const v of [c.title,c.text,c.alt,...c.pins.map(p=>p.name)])if(v)assert.ok(v[l]);if(STOPS.includes(i))assert.ok(c.title);for(const p of c.pins)if(p.items)assert.equal(p.items[l].length,3);}
  for(const p of c.pins)assert.ok(p.href);assert.ok(existsSync(`${media}${i+1}-still.webp`));
 });
 for(let i=1;i<=chapters.length;i++)for(const f of ['','-s','-map','-z','-t','-t-map','-t-z','-sky','-t-sky'])assert.ok(existsSync(`${reels}${i}${f}.webp`),i+f);
});
test('pages keep one h1, work without script and link to the right language',()=>{
 for(const l of langs){const html=renderPage(l,'x');assert.equal(html.match(/<h1/g)?.length,1);assert.equal(html.match(/data-chapter=/g)?.length,chapters.length);assert.ok(!/<script(?![^>]*src=)/.test(html),'no inline script, the site CSP blocks it');assert.ok(!html.includes('undefined'));assert.ok(html.indexOf('start.js')<html.indexOf('<body>'),'the first picture is never the plain page');assert.ok(html.includes('logo.webp'));assert.ok(html.includes(ui.title[l].split('|')[1].trim()));}
 assert.equal(link('/usluge/x-signal/','de'),'https://digital-x-marketing.com/de/usluge/x-signal/');assert.equal(link('/cinematic-watch/','de'),'https://digital-x-marketing.com/cinematic-watch/');
});
test('every scene has its tabs, in every language and with a place in the picture',()=>{
 assert.deepEqual(chapters.map(c=>c.pins.length),[0,0,4,4,4,4,4,6]);
 chapters.forEach((c,i)=>{
  assert.equal(c.pins.length,spots[i].length,`stop ${i+1}`);
  for(const a of[...c.top??[],...c.foot??[]]){for(const l of langs)assert.ok(a.label[l]);assert.ok(a.href||a.go!==undefined||a.tour);}
  const[a,b,t,e]=TALL[i];assert.ok(a<b&&t<e&&(b-a)<=1);
  for(const s of spots[i]){for(const p of[s.at,...s.face??[]]){assert.ok(p.every(v=>v>0&&v<1));const q=toTall(i,p);assert.ok(q.every(v=>v>=-.02&&v<=1.02),`a tab at stop ${i+1} leaves the phone view`);}if(s.face)assert.equal(s.face.length,4);}
 });
 for(const l of langs){const html=renderPage(l,'x');assert.equal(html.match(/class="pin"/g)?.length,chapters.reduce((n,c)=>n+c.pins.length,0));assert.ok(!/href="(undefined)?"/.test(html));}
});
test('a name lies exactly on its glass',()=>{
 const face:[number,number][]=[[10,20],[210,40],[190,170],[20,150]],m=fit(100,60,face).slice(9,-1).split(',').map(Number),put=(x:number,y:number)=>{const w=m[3]*x+m[7]*y+m[15];return[(m[0]*x+m[4]*y+m[12])/w,(m[1]*x+m[5]*y+m[13])/w];};
 ([[0,0],[100,0],[100,60],[0,60]] as const).forEach(([x,y],i)=>put(x,y).forEach((v,k)=>assert.ok(Math.abs(v-face[i][k])<.1)));
 assert.deepEqual(grown([[0,0],[10,0],[10,10],[0,10]],[0,0,0,0]),[[0,0],[10,0],[10,10],[0,10]]);
});
