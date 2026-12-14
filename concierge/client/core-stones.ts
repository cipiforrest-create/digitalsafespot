// X Core on the homepage (on by default, DX_HOME=0 removes it; markup: concierge/home-integration/home-v2.mjs, styles: assets/dx-home/home-v2.css).
// Choosing a module reveals its stone in the lit render and draws a light path from the X's crossing to the stone; its
// note and link show below. Pointing at a stone previews it. Without motion everything appears at once; without this
// script the HTML already shows the default module's note and link. While the scene is on screen and motion is on,
// binary digits fall in the sky behind the X (the CSS masks the canvas to the sky) and the CSS idle effects run.
import {canAnimate,onMotionChange,readMotion} from './motion-policy';

type Point=[number,number];
const nums=(value:string|undefined)=>(value||'').split(',').map(Number);

// A curve from the crossing to the pin that sags toward the water, like a cable of light.
export function corePath(from:Point,to:Point):string{
 const mx=(from[0]+to[0])/2,my=Math.max(from[1],to[1])+Math.abs(to[0]-from[0])*.12,f=(n:number)=>n.toFixed(1);
 return `M${f(from[0])} ${f(from[1])} Q${f(mx)} ${f(my)} ${f(to[0])} ${f(to[1])}`;
}

type Stream={x:number;y:number;speed:number;size:number;alpha:number;glyphs:string[]};
const bit=()=>Math.random()<.5?'0':'1';

// Columns of 0/1 drifting down, brightest at the head. Drawn about 30 times a second, only while running.
export function fallingDigits(canvas:HTMLCanvasElement){
 const ctx=canvas.getContext('2d');
 let w=0,h=0,ratio=1,streams:Stream[]=[],raf=0,last=0,spare=0;
 const spawn=(s:Stream,top:boolean)=>{
  s.size=(10+Math.random()*5)*Math.min(1.25,Math.max(.8,w/1440));
  s.speed=s.size*(1.6+Math.random()*2.6);s.alpha=.35+Math.random()*.55;
  s.glyphs=Array.from({length:6+Math.floor(Math.random()*11)},bit);
  s.y=top?-Math.random()*h*.35:Math.random()*h*.6;
 };
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;ratio=Math.min(window.devicePixelRatio||1,1.5);
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  const count=Math.max(12,Math.round(w/30));
  streams=Array.from({length:count},(_,i)=>{const s={x:(i+.2+Math.random()*.6)*w/count} as Stream;spawn(s,false);return s;});
 }
 function draw(dt:number){
  if(!ctx)return;
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);ctx.textAlign='center';
  const floor=h*.62;
  for(const s of streams){
   s.y+=s.speed*dt;const line=s.size*1.15;
   if(s.y-s.glyphs.length*line>floor)spawn(s,true);
   if(Math.random()<dt*2)s.glyphs[Math.floor(Math.random()*s.glyphs.length)]=bit();
   ctx.font=`500 ${s.size.toFixed(1)}px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;
   s.glyphs.forEach((g,k)=>{
    const y=s.y-k*line;if(y<-line||y>floor+line)return;
    ctx.fillStyle=`rgba(236,240,238,${(s.alpha*(k?.62*(1-k/s.glyphs.length):1)).toFixed(3)})`;
    ctx.fillText(g,s.x,y);
   });
  }
 }
 function frame(now:number){
  raf=requestAnimationFrame(frame);
  const dt=last?Math.min(.1,(now-last)/1000):0;last=now;spare+=dt;
  if(spare<1/30)return;
  draw(spare);spare=0;
 }
 return {
  start(){if(raf)return;if(!w)resize();last=0;spare=1;raf=requestAnimationFrame(frame);},
  stop(){cancelAnimationFrame(raf);raf=0;},
  resize(){if(!w)return;resize();},
 };
}

export function mountCoreStones(signal:AbortSignal):void{
 const section=document.querySelector<HTMLElement>('[data-core]');
 const stage=section?.querySelector<HTMLElement>('[data-core-stage]');
 if(!section||!stage)return;
 const [w,h]=nums(section.dataset.size),[cx,cy]=nums(section.dataset.crossing);
 const path=stage.querySelector('path'),flow=stage.querySelector('.core-flow'),end=stage.querySelector<SVGCircleElement>('.core-end'),spark=stage.querySelector<SVGCircleElement>('.core-spark');
 const pins=[...section.querySelectorAll<HTMLButtonElement>('[data-core-module]')];
 const details=[...section.querySelectorAll<HTMLElement>('[data-core-detail]')];
 if(!path||!end||!spark||!pins.length||!(w>0&&h>0))return;
 spark.setAttribute('cx',String(cx*w));spark.setAttribute('cy',String(cy*h));
 let chosen=pins.find(p=>p.getAttribute('aria-pressed')==='true')?.dataset.coreModule||pins[0].dataset.coreModule!;
 let shown='',seen=false;
 const still=()=>!canAnimate(readMotion());
 function show(id:string){
  if(!seen||id===shown)return;
  const pin=pins.find(p=>p.dataset.coreModule===id);if(!pin)return;
  shown=id;
  const [px,py]=nums(pin.dataset.pin),[bx,by]=nums(pin.dataset.base),r=Number(pin.dataset.r);
  const d=corePath([cx*w,cy*h],[px*w,py*h]);path!.setAttribute('d',d);flow?.setAttribute('d',d);
  end!.setAttribute('cx',String(px*w));end!.setAttribute('cy',String(py*h));
  stage!.style.setProperty('--bx',`${(bx*100).toFixed(2)}%`);
  stage!.style.setProperty('--by',`${((py+by)/2*100).toFixed(2)}%`);
  stage!.style.setProperty('--rx',(r*135).toFixed(2));
  stage!.style.setProperty('--ry',(r*135*w/h*.9).toFixed(2));
  pins.forEach(p=>p.classList.toggle('is-lit',p===pin));
  // Restart from nothing, then grow (or jump, when motion is off).
  stage!.classList.add('no-ease');stage!.style.setProperty('--draw','0');stage!.style.setProperty('--lr','0');
  void stage!.offsetWidth;
  stage!.classList.toggle('no-ease',still());
  stage!.style.setProperty('--draw','1');stage!.style.setProperty('--lr','1');
  stage!.dataset.shown=id;
 }
 function select(id:string){
  chosen=id;
  pins.forEach(p=>p.setAttribute('aria-pressed',String(p.dataset.coreModule===id)));
  details.forEach(d=>{d.hidden=d.dataset.coreDetail!==id;});
  show(id);
 }
 for(const pin of pins){
  pin.addEventListener('click',()=>select(pin.dataset.coreModule!),{signal});
  pin.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(pin.dataset.coreModule!);},{signal});
  pin.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')show(chosen);},{signal});
 }
 const canvas=stage.querySelector<HTMLCanvasElement>('.core-digits');
 const rain=canvas?fallingDigits(canvas):null;
 let inView=false;
 const run=()=>{if(rain&&inView&&!still()&&!document.hidden)rain.start();else rain?.stop();};
 const apply=()=>{stage.classList.toggle('still',still());run();};
 apply();onMotionChange(apply,signal);
 document.addEventListener('visibilitychange',run,{signal});
 // The first reveal waits until the scene is on screen.
 const io=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return;
  io.disconnect();seen=true;show(chosen);
 },{threshold:.3});
 io.observe(stage);
 // Idle effects run only while any of the scene is on screen.
 const near=new IntersectionObserver(entries=>{
  inView=entries[entries.length-1].isIntersecting;stage.classList.toggle('in-view',inView);run();
 });
 near.observe(stage);
 const sized=new ResizeObserver(()=>rain?.resize());
 if(canvas)sized.observe(canvas);
 signal.addEventListener('abort',()=>{io.disconnect();near.disconnect();sized.disconnect();rain?.stop();},{once:true});
 section.dataset.ready='1';
}
