// X Core on the homepage (DX_HOME=1; markup: concierge/home-integration/home-v2.mjs, styles: assets/dx-home/home-v2.css).
// Choosing a module reveals its stone in the lit render and draws a light path from the X's crossing to the stone; its
// note and link show below. Pointing at a stone previews it. Without motion everything appears at once; without this
// script the HTML already shows the default module's note and link.
import {canAnimate,onMotionChange,readMotion} from './motion-policy';

type Point=[number,number];
const nums=(value:string|undefined)=>(value||'').split(',').map(Number);

// A curve from the crossing to the pin that sags toward the water, like a cable of light.
export function corePath(from:Point,to:Point):string{
 const mx=(from[0]+to[0])/2,my=Math.max(from[1],to[1])+Math.abs(to[0]-from[0])*.12,f=(n:number)=>n.toFixed(1);
 return `M${f(from[0])} ${f(from[1])} Q${f(mx)} ${f(my)} ${f(to[0])} ${f(to[1])}`;
}

export function mountCoreStones(signal:AbortSignal):void{
 const section=document.querySelector<HTMLElement>('[data-core]');
 const stage=section?.querySelector<HTMLElement>('[data-core-stage]');
 if(!section||!stage)return;
 const [w,h]=nums(section.dataset.size),[cx,cy]=nums(section.dataset.crossing);
 const path=stage.querySelector('path'),end=stage.querySelector<SVGCircleElement>('.core-end'),spark=stage.querySelector<SVGCircleElement>('.core-spark');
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
  path!.setAttribute('d',corePath([cx*w,cy*h],[px*w,py*h]));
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
 const apply=()=>stage.classList.toggle('still',still());
 apply();onMotionChange(apply,signal);
 // The first reveal waits until the scene is on screen.
 const io=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return;
  io.disconnect();seen=true;show(chosen);
 },{threshold:.3});
 io.observe(stage);
 signal.addEventListener('abort',()=>io.disconnect(),{once:true});
 section.dataset.ready='1';
}
