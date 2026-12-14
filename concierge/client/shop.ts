// Category links remain usable before hydration and when WebGL is unavailable.
import {readMotion} from './motion-policy';
import {mountAssembler} from './shop-assembler';
import type {Shop3D,IsleId} from './shop-3d';

function webgl():boolean{
 try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch{return false;}
}
const INTRO_KEY='dx-shop-intro';

export function mountShop(signal:AbortSignal){
 mountAssembler(document,signal);
 const filters=document.querySelectorAll<HTMLButtonElement>('[data-shop-filter]');
 const groups=document.querySelectorAll<HTMLElement>('[data-isle-group]');
 filters.forEach(button=>button.addEventListener('click',()=>{
  const category=button.dataset.shopFilter;
  filters.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
  groups.forEach(group=>{group.hidden=!!category&&group.dataset.isleGroup!==category;});
 },{signal}));
 const found=document.querySelector<HTMLElement>('[data-shop-hero]');
 if(!found)return;
 const hero:HTMLElement=found;
 const stage=hero.querySelector<HTMLElement>('[data-shop-stage]')!,frame=hero.querySelector<HTMLElement>('[data-shop-frame]')!;
 const canvas=hero.querySelector<HTMLCanvasElement>('[data-shop-canvas]')!,scroller=hero.querySelector<HTMLElement>('[data-shop-scroll]')!;
 const pins=new Map([...hero.querySelectorAll<HTMLElement>('.sx-pin[data-isle]')].map(p=>[p.dataset.isle!,p] as const));
 let scene:Shop3D|null=null,active:string|null=null,open:string|null=null;

 function setActive(id:string|null){
  active=id;pins.forEach((p,k)=>p.toggleAttribute('data-active',k===(open||id)));
  hero.toggleAttribute('data-focus',!!(id||open));scene?.setActive(id);
 }
 function setOpen(id:string|null,focus=false){
  const previous=open;open=id;
  hero.querySelectorAll<HTMLElement>('[data-isle-panel]').forEach(panel=>{panel.hidden=panel.dataset.islePanel!==id;});
  hero.querySelectorAll<HTMLButtonElement>('[data-isle-open]').forEach(b=>{const on=b.dataset.isleOpen===id;b.setAttribute('aria-expanded',String(on));});
  hero.toggleAttribute('data-open',!!id);
  if(id&&matchMedia('(max-width:1100px)').matches){
   const {paused,reduced}=readMotion();
   stage.scrollIntoView({block:'start',behavior:paused||reduced?'instant':'smooth'});
  }
  scene?.select(id);setActive(active);
  if(focus&&id)hero.querySelector<HTMLElement>(`[data-isle-panel="${id}"] a`)?.focus({preventScroll:true});
  if(!id&&previous&&focus)hero.querySelector<HTMLElement>(`[data-isle-open="${previous}"]`)?.focus({preventScroll:true});
 }

 // ---- pins: hover and focus preview; the button opens the panel ----
 pins.forEach((pin,id)=>{
  pin.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')setActive(id);},{signal});
  pin.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&active===id)setActive(null);},{signal});
  pin.addEventListener('focusin',()=>setActive(id),{signal});
  pin.addEventListener('focusout',e=>{if(!pin.contains(e.relatedTarget as Node)&&active===id)setActive(null);},{signal});

 });
 hero.querySelectorAll<HTMLButtonElement>('[data-isle-open]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.isleOpen!;setOpen(open===id?null:id,open!==id);},{signal}));
 hero.querySelectorAll<HTMLButtonElement>('[data-isle-close]').forEach(b=>b.addEventListener('click',()=>setOpen(null,true),{signal}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open)setOpen(null,true);},{signal});
 hero.dataset.ready='1';

 // ---- the live scene ----
 const motion=readMotion();
 if(new URLSearchParams(location.search).get('shop3d')==='0'||motion.saveData||!webgl())return;
 let intro:'full'|'short'|'none'='none';
 if(!motion.reduced&&!motion.paused){try{intro=sessionStorage.getItem(INTRO_KEY)?'short':'full';sessionStorage.setItem(INTRO_KEY,'1');}catch{intro='full';}}
 hero.classList.add('is-3d');
 const fail=()=>{hero.classList.remove('is-3d','is-live');scene?.dispose();scene=null;};
 const start=()=>{
  if(signal.aborted)return;
  void import('./shop-3d').then(m=>m.mountShop3D({stage,frame,canvas,scroller,intro,
   onLive:()=>hero.classList.add('is-live'),
   onHover:id=>setActive(id),
   onPick:(id:IsleId)=>setOpen(open===id?null:id,false),
   onLost:fail},signal)).then(s=>{if(!s){fail();return;}if(signal.aborted){s.dispose();return;}scene=s;if(active)s.setActive(active);if(open)s.select(open);})
   .catch(fail);
 };
 // After the poster (the LCP image) and the page have loaded, when the main thread is idle.
 const idle=()=>('requestIdleCallback' in window?requestIdleCallback(start,{timeout:1500}):setTimeout(start,200));
 if(document.readyState==='complete')idle();else addEventListener('load',idle,{once:true,signal});
 signal.addEventListener('abort',()=>{scene?.dispose();},{once:true});
}
