import {createJourney} from './engine';import type {Journey,Manifest} from './engine';import {chapters} from './copy';import {clamp,follow,smooth,station} from './flight';
const COUNT=chapters.length,LAST=COUNT-1;
function mount(root:HTMLElement){
 const q=<T extends HTMLElement>(s:string)=>root.querySelector<T>(s)!,track=q('[data-track]'),stage=q('[data-stage]'),rail=q('[data-rail]'),next=q<HTMLButtonElement>('[data-next-button]'),tour=q<HTMLButtonElement>('[data-tour-button]'),motion=q<HTMLButtonElement>('[data-motion-button]'),say=q('[data-say]'),load=q('[data-load]');
 const canvas=q<HTMLCanvasElement>('[data-canvas]'),sheet=document.querySelector<HTMLDialogElement>('[data-sheet]')!,parts=[...root.querySelectorAll<HTMLElement>('[data-chapter]')],stills=[...root.querySelectorAll<HTMLImageElement>('[data-still]')],steps=[...rail.querySelectorAll('a')],bars=[...rail.querySelectorAll<HTMLElement>('i')];
 const pins=parts.map(p=>[...p.querySelectorAll<HTMLElement>('.pin')]),words=root.dataset as Record<string,string>,query=new URLSearchParams(location.search).get('journey');
 document.documentElement.classList.add('js');
 let engine:Journey|null=null,live=false,progress=0,top=0,length=1,screen=1,raf=0,last=0,time=2,visible=true,touring=false,fly:{from:number;to:number;at:number;ms:number}|null=null,station0=-1,speed=0,seen=0,alpha=-1,narrow=false,dirty=true;
 const calm=matchMedia('(prefers-reduced-motion: reduce)');let still=calm.matches;
 const wake=()=>{if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick);};
 const measure=()=>{const r=track.getBoundingClientRect();top=r.top+scrollY;screen=stage.clientHeight;length=Math.max(1,r.height-screen);narrow=stage.clientWidth/screen<1.1;stage.toggleAttribute('data-narrow',narrow);};
 const wanted=()=>clamp((scrollY-top)/length),jump=(p:number)=>{progress=clamp(p);scrollTo({top:top+progress*length,behavior:'instant'});};
 const showStill=(i:number)=>{for(const k of[i,i+1]){const im=stills[k];if(im?.dataset.src){im.src=im.dataset.src;delete im.dataset.src;}}stills.forEach((s,k)=>s.toggleAttribute('data-on',k===i));};
 function arrive(i:number){if(i===station0)return;station0=i;stage.dataset.station=String(i);parts.forEach((p,k)=>{p.toggleAttribute('data-on',k===i);p.inert=k!==i;});steps.forEach((s,k)=>k===i?s.setAttribute('aria-current','step'):s.removeAttribute('aria-current'));next.lastElementChild!.textContent=i===LAST?words.restart:words.next;if(!live)showStill(i);engine?.release();}
 function stopTour(){if(!touring)return;touring=false;labels();}
 function labels(){tour.setAttribute('aria-pressed',String(touring));tour.setAttribute('aria-label',touring?words.tourStop:words.tour);motion.setAttribute('aria-pressed',String(still));motion.setAttribute('aria-label',still?words.play:words.pause);}
 function go(i:number,announce=true){stopTour();const to=clamp(i,0,LAST);fly={from:progress,to:to/LAST,at:performance.now(),ms:still?0:1000+Math.abs(to-progress*LAST)*700};if(announce)say.textContent=`${to+1} / ${COUNT}. ${chapters[to].title[document.documentElement.lang as 'bs']??''}`;wake();}
 /** Labels sit on the objects they describe and follow the camera. */
 function placePins(i:number,u:number){
  const list=pins[i];if(!engine||narrow||!list.length)return;const W=stage.clientWidth,H=stage.clientHeight;
  list.forEach((el,k)=>{const p=chapters[i].pins[k],s=engine!.locate(i,p.at,p.layer,time,u),w=el.firstElementChild as HTMLElement,x=clamp(s.x-w.offsetWidth/2,14,W-w.offsetWidth-14),y=clamp(s.y-w.offsetHeight/2,76,H-w.offsetHeight-82);el.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;});
 }
 function tick(now:number){
  raf=0;if(!visible||document.hidden)return;const dt=last?Math.min(.12,(now-last)/1000):.016;last=now;if(dirty){dirty=false;measure();engine?.resize();}
  const before=station(progress,LAST).at;
  if(fly){const k=fly.ms?clamp((now-fly.at)/fly.ms):1;jump(fly.from+(fly.to-fly.from)*smooth(k));if(k>=1)fly=null;}
  else if(touring){jump(progress+dt*.0182);if(progress>=1)stopTour();}
  else{const to=wanted(),whole=length/screen;progress=still?to:clamp(follow(progress*whole,to*whole,dt,whole)/whole);if(Math.abs(progress-to)<12e-6)progress=to;}
  const s=station(progress,LAST);if(still){s.at=s.near;s.alpha=1;}s.alpha*=1-clamp((scrollY-top-length)/(screen*.14));   // text leaves before the header slides over it
  speed+=((s.at-before)/Math.max(dt,.004)-speed)*Math.min(1,dt*10);arrive(s.near);
  if(Math.abs(s.alpha-alpha)>.003){alpha=s.alpha;stage.style.setProperty('--a',alpha.toFixed(3));stage.toggleAttribute('data-moving',alpha<.5);}
  bars.forEach((b,i)=>b.style.setProperty('--p',clamp(progress*LAST-i).toFixed(3)));if(!still)time+=dt;
  if(engine){
   engine.stream(s.at,e=>console.warn('Journey scene:',e));
   try{
    if(engine.draw({at:s.at,blend:0,time,dt:still?1:dt,speed:still?0:speed})){if(alpha>.01)placePins(s.near,s.at-s.near);if(!live){live=true;stage.dataset.live='';load.remove();}}
   }catch(e){console.warn('Journey runs on stills:',e);fall();}
   engine?.places.forEach((p,i)=>steps[i].toggleAttribute('data-ready',p.state==='ready'));
  }
  // Paused: draw only while something changes, or while a scene is still loading.
  if(fly||touring||(engine&&!still)||engine?.moving()||Math.abs(progress-wanted())>5e-5||now-seen<900||(engine&&!engine.ready(s.near)))wake();else last=0;
 }
 function fall(){engine?.dispose();engine=null;live=false;delete stage.dataset.live;load.remove();showStill(Math.max(0,station0));}
 const interrupt=()=>{fly=null;stopTour();seen=performance.now();wake();};
 addEventListener('scroll',()=>{seen=performance.now();wake();},{passive:true});addEventListener('wheel',interrupt,{passive:true});addEventListener('touchmove',interrupt,{passive:true});
 new ResizeObserver(()=>{dirty=true;seen=performance.now();wake();}).observe(stage);addEventListener('load',()=>{dirty=true;wake();});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;if(visible)wake();else stopTour();},{rootMargin:'20px'}).observe(stage);
 document.addEventListener('visibilitychange',()=>{last=0;wake();});
 root.addEventListener('click',e=>{const t=e.target as Element,g=t.closest<HTMLElement>('[data-go]');if(g&&!(e.metaKey||e.ctrlKey||e.shiftKey)){e.preventDefault();go(Number(g.dataset.go));return;}
  const c=t.closest<HTMLAnchorElement>('[data-card]');if(c&&!(e.metaKey||e.ctrlKey||e.shiftKey)){e.preventDefault();stopTour();engine?.pulse();sheet.querySelector('#sheet-title')!.textContent=c.textContent!.trim();sheet.querySelector('[data-body]')!.replaceChildren(...[...c.nextElementSibling!.children].map(n=>n.cloneNode(true)));sheet.querySelector<HTMLAnchorElement>('[data-link]')!.href=c.href;sheet.showModal();}});
 sheet.addEventListener('click',e=>{const t=e.target as Element;if(t===sheet||t.closest('[data-close]'))sheet.close();});
 next.addEventListener('click',()=>go(station0>=LAST?0:station0+1));
 tour.addEventListener('click',()=>{if(touring){stopTour();return;}fly=null;if(progress>.997)jump(0);still=false;touring=true;last=0;labels();wake();});
 motion.addEventListener('click',()=>{stopTour();fly=null;still=!still;last=0;labels();wake();});
 calm.addEventListener('change',()=>{still=calm.matches;labels();wake();});
 document.addEventListener('keydown',e=>{if(sheet.open||e.altKey||e.ctrlKey||e.metaKey)return;if(['ArrowUp','ArrowDown','PageUp','PageDown',' '].includes(e.key)){fly=null;stopTour();return;}if(!visible||!(document.activeElement===document.body||stage.contains(document.activeElement)))return;const to=({ArrowRight:station0+1,ArrowLeft:station0-1,Home:0,End:LAST} as Record<string,number>)[e.key];if(to!==undefined){e.preventDefault();go(to);}});
 // Pointer: hovering shifts the camera, dragging walks around the subject.
 let drag:{id:number;x:number;y:number}|null=null;
 stage.addEventListener('pointermove',e=>{if(!engine||!e.isPrimary)return;if(drag){engine.turn((e.clientX-drag.x)*.0034,(e.clientY-drag.y)*.0022);drag.x=e.clientX;drag.y=e.clientY;seen=performance.now();wake();return;}if(e.pointerType==='mouse'&&!still){engine.point(e.clientX/stage.clientWidth*2-1,1-e.clientY/stage.clientHeight*2);wake();}},{passive:true});
 canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);stage.toggleAttribute('data-drag',true);});
 for(const n of['pointerup','pointercancel'] as const)canvas.addEventListener(n,()=>{drag=null;stage.removeAttribute('data-drag');engine?.release();seen=performance.now();wake();});
 stage.addEventListener('pointerleave',()=>engine?.point(0,0));
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fall();});
 measure();progress=wanted();labels();arrive(station(progress,LAST).near);wake();
 const save=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData;
 if(query==='stills'||(save&&query!=='force')||!('WebGL2RenderingContext' in window)){load.remove();return;}
 const small=Math.min(stage.clientWidth,stage.clientHeight)<=600||matchMedia('(pointer:coarse)').matches&&Math.min(screen,innerWidth)<900;
 fetch(root.dataset.base+'scene.json').then(r=>r.ok?r.json():Promise.reject(Error('scene '+r.status))).then((manifest:Manifest)=>createJourney({canvas,base:root.dataset.base!,manifest,small,force:query==='force',progress:v=>load.style.setProperty('--p',String(v))}))
  .then(e=>{engine=e;dirty=true;(window as Window&{__journey?:unknown}).__journey={stats:e.stats,jump:(at:number)=>{fly=null;jump(at);seen=performance.now();wake();}};wake();}).catch(e=>{console.warn('Journey runs on stills:',e?.message||e);load.remove();});
}
const root=document.querySelector<HTMLElement>('[data-journey]');if(root)mount(root);
