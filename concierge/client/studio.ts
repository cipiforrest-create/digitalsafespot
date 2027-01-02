// Silver Studio. With WebGL the section becomes a pinned, scroll-driven 3D transformation (studio-3d.ts, loaded only
// when the section comes near). Without it, with Save-Data or with ?studio=0 it stays a before/after slider
// ([data-comparison], page-effects.ts) whose two buttons jump to either end.
import {readMotion} from './motion-policy';

function webgl():boolean{
 try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch{return false;}
}

export function mountStudio(signal:AbortSignal){
 const studio=document.querySelector<HTMLElement>('[data-studio]');
 if(!studio)return;
 const input=studio.querySelector<HTMLInputElement>('[data-comparison] input[type=range]');
 if(input){
  const buttons=[...studio.querySelectorAll<HTMLButtonElement>('[data-studio-set]')];
  const sync=()=>buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.studioSet===input.value)));
  buttons.forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.studioSet!;input.dispatchEvent(new Event('input',{bubbles:true}));},{signal}));
  input.addEventListener('input',sync,{signal});
  sync();
 }
 studio.dataset.ready='1';
 const scroller=studio.querySelector<HTMLElement>('[data-studio-scroll]');
 if(!scroller||new URLSearchParams(location.search).get('studio')==='0'||readMotion().saveData||!webgl())return;
 // Reserve the pinned scroll space now (the poster shows until the scene is ready), load the scene when near.
 studio.classList.add('is-3d');
 let started=false;
 const near=new IntersectionObserver(entries=>{
  if(started||!entries.some(e=>e.isIntersecting))return;
  started=true;near.disconnect();
  void import('./studio-3d').then(m=>m.mountStudio3D(studio,signal)).then(scene=>{if(!scene&&!signal.aborted)studio.classList.remove('is-3d');})
   .catch(()=>{if(!signal.aborted)studio.classList.remove('is-3d');});
 },{rootMargin:'1200px 0px'});
 near.observe(scroller);
 signal.addEventListener('abort',()=>near.disconnect(),{once:true});
}
