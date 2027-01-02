// Drives the Obsidian flight on the homepage: the page's own scroll position is the only source of progress, one animation
// loop paints the scene, and the loop stops whenever the stage is off screen, the tab is hidden or a dialog is open.
// No snapping and no timers: the visitor can stop anywhere for as long as they like. Markup: home-integration/flight.mjs.
import {ui} from './page-language';
import {onMotionChange,readMotion,setPaused} from './motion-policy';
import type {Flight,Pin} from './flight/scene';
import {sampleFlight} from './flight/pose';
import {glide as follow} from '../shared/cinema-timeline';

const MEDIA='/ai-concierge-preview/media/flight-v1/';
// The stills are rendered at this moment of the idle animation, so the first live frame continues from the picture.
export const POSTER_TIME=1.4;
const clamp=(x:number)=>Math.max(0,Math.min(1,x)),ease=(x:number)=>x*x*(3-2*x);

export function mountFlight(root:HTMLElement,signal:AbortSignal){
 const $=<T extends HTMLElement>(q:string)=>root.querySelector<T>(q)!;
 const track=$('[data-flight-track]'),stage=$('[data-flight-stage]'),still=$('[data-flight-still]'),copy=$('[data-flight-copy]');
 const chapters=[...root.querySelectorAll<HTMLElement>('.flight-chapter')],rail=$('[data-flight-rail]');
 const stops=[...rail.querySelectorAll<HTMLAnchorElement>('a')],legs=[...rail.querySelectorAll<HTMLElement>('i')];
 const tourButton=$<HTMLButtonElement>('[data-flight-tour]'),motionButton=$<HTMLButtonElement>('[data-flight-motion]'),nextButton=$<HTMLButtonElement>('[data-flight-next]'),say=$('[data-flight-say]');
 const sheet=document.querySelector<HTMLDialogElement>('#flight-sheet')!,panel=document.querySelector<HTMLDialogElement>('#flight-panel')!;
 const params=new URLSearchParams(location.search).get('flight');
 // A canvas whose context was released cannot be used again, so every mount starts with a fresh one.
 let canvas=$<HTMLCanvasElement>('[data-flight-canvas]');{const fresh=canvas.cloneNode(false) as HTMLCanvasElement;canvas.replaceWith(fresh);canvas=fresh;}

 let engine:Flight|null=null,lost=false,failed=false,restoring=false,layout=true,live=false;
 let raw=0,idx=-1,time=POSTER_TIME,burst=0,last=0,raf=0,hold=true,alpha=-1,moving=false,intro=-1;
 let top=0,span=1,stageHeight=1,visible=true,touring=false;
 let glide:{from:number;to:number;at:number;ms:number}|null=null;
 let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,override=false,paused=document.body.classList.contains('motion-paused');
 let settle=0;
 let drag:{id:number;x:number;y:number;dist:number}|null=null,pointer:{x:number;y:number}|null=null,hot:number|null=null;
 const pins:Pin[][]=chapters.map(c=>[...c.querySelectorAll<HTMLElement>('.flight-pin')].map(el=>({el,W:0,H:0})));
 const resting=()=>paused||(reduced&&!override);
 const busy=()=>sheet.open||panel.open;
 const active=()=>visible&&!document.hidden&&!signal.aborted;
 const wake=()=>{if(!raf&&active()&&!busy())raf=requestAnimationFrame(frame);};

 // ---- Measurements: only on resize, font load and return to the page. The frame loop reads no layout.
 function measure(){
  const box=track.getBoundingClientRect();top=box.top+scrollY;stageHeight=stage.offsetHeight;span=Math.max(1,box.height-stageHeight);
  for(const list of pins)for(const pin of list){pin.W=pin.el.offsetWidth;pin.H=pin.el.offsetHeight;}
 }
 const target=()=>clamp((scrollY-top)/span);
 const jump=(progress:number)=>{raw=clamp(progress);scrollTo({top:top+raw*span,behavior:'instant'});};

 // ---- Stations
 function station(next:number){
  if(idx===next)return;
  idx=next;stage.dataset.station=String(next);
  chapters.forEach((c,i)=>c.toggleAttribute('data-on',i===next));
  stops.forEach((s,i)=>i===next?s.setAttribute('aria-current','step'):s.removeAttribute('aria-current'));
  const label=nextButton.lastElementChild!;label.textContent=next===4?ui('Na početak','Back to start','Zum Anfang'):ui('Skrolajte za nastavak','Scroll to explore','Weiter scrollen');
  highlight(null);
  if(!live)showStill();
 }
 // Stills stand in while the scene is not running: no WebGL, data saver, lost context. Station 1 is the page's own picture.
 function showStill(){
  const upright=stage.clientWidth/Math.max(1,stage.clientHeight)<=1.1,url=`${MEDIA}poster-${idx}-${upright?'tall':'wide'}.avif`;
  if(idx<1){stage.removeAttribute('data-still');return;}
  const img=new Image();img.src=url;
  const place=()=>{if(live||signal.aborted||!url.includes(`poster-${idx}-`))return;still.style.backgroundImage=`url(${url})`;stage.dataset.still='';};
  img.decode().then(place,()=>{});
 }
 function flat(){
  // Without the scene the labels stand in two quiet rows instead of floating over the islands.
  for(const [i,list] of pins.entries()){
   const W=stage.clientWidth,H=stage.clientHeight,upright=W/H<=1.1,half=Math.ceil(list.length/2);
   list.forEach((pin,j)=>{const left=j<half,n=j%half,x=left?W*(upright?.03:.08):W*(upright?.97:.92)-pin.W,y=H*((upright?.72:.74)-n*(upright?.13:.14)*(i===4?.86:1));pin.el.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;});
  }
 }

 // ---- Travel
 function stopTour(){if(touring){touring=false;controls();}}
 function fly(to:number,announce=false){
  stopTour();to=Math.max(0,Math.min(4,to));
  glide={from:raw,to:to/4,at:performance.now(),ms:resting()?0:1000+Math.abs(to-raw*4)*615};
  if(announce)say.textContent=`${to+1} / 5 · ${stops[to].getAttribute('aria-label')}`;
  wake();
 }
 const yieldToVisitor=()=>{if(busy())return;stopTour();glide=null;wake();};
 function controls(){
  const rest=resting();
  tourButton.setAttribute('aria-pressed',String(touring));tourButton.lastElementChild!.textContent=touring?ui('Zaustavi turu','Stop tour','Tour beenden'):ui('Pokreni turu','Play tour','Tour starten');
  tourButton.setAttribute('aria-label',tourButton.lastElementChild!.textContent!);
  motionButton.setAttribute('aria-pressed',String(rest));motionButton.setAttribute('aria-label',rest?ui('Pokreni animacije','Resume animations','Animationen fortsetzen'):ui('Pauziraj animacije','Pause animations','Animationen pausieren'));
  motionButton.title=motionButton.getAttribute('aria-label')!;
 }

 // ---- One loop
 function frame(now:number){
  raf=0;
  if(!active()||busy())return;
  const dt=last?Math.min(.13,(now-last)/1000):.017;last=now;
  if(glide){
   const t=glide.ms?clamp((now-glide.at)/glide.ms):1;jump(glide.from+(glide.to-glide.from)*ease(t));
   if(t>=1)glide=null;
  }else if(touring){
   jump(raw+dt*.032);if(raw>=1)stopTour();
  }else{
   // The same eased, speed-capped playhead as the scroll story this flight replaced: a wheel notch glides instead of
   // stepping, a fast flick still shows the way, and the camera settles exactly on the scroll position.
   const goal=target(),screens=span/Math.max(1,stageHeight);raw=resting()?goal:clamp(follow(raw*screens,goal*screens,dt,screens)/screens);
   if(Math.abs(raw-goal)<.000015)raw=goal;
  }
  const pose=sampleFlight(raw);
  station(pose.idx);
  const shown=engine&&live?pose:{...pose,hold:true,alpha:1};
  hold=shown.hold;
  if(Math.abs(shown.alpha-alpha)>.003||shown.alpha===1&&alpha!==1||shown.alpha===0&&alpha!==0){alpha=shown.alpha;stage.style.setProperty('--a',alpha.toFixed(3));}
  if(moving===hold){moving=!hold;stage.toggleAttribute('data-moving',moving);}
  const veil=1-ease(clamp(pose.phase*6.4));if(Math.abs(veil-intro)>.003){intro=veil;stage.style.setProperty('--intro',veil.toFixed(3));}
  legs.forEach((leg,i)=>leg.style.setProperty('--p',clamp(raw*4-i).toFixed(3)));
  if(!resting())time+=dt;
  burst=Math.max(0,burst-dt*.43);
  if(engine&&!lost&&!failed){
   try{
    if(restoring){engine.restore();restoring=false;layout=true;}
    if(layout){layout=false;measure();engine.resize();}
    if(pointer&&!drag){const {x,y}=pointer;pointer=null;if(!resting())engine.point(x/stage.clientWidth*2-1,y/stage.clientHeight*2-1);highlight(hold?engine.hit(x,y,idx):null);}
    const painted=engine.draw({progress:raw,time,dt:resting()?1:dt,burst,stationary:hold&&!drag&&!glide});
    if(painted&&!live){live=true;stage.dataset.live='';stage.removeAttribute('data-still');}
   }catch(error){console.warn('Flight runs on stills:',(error as Error)?.message||error);fail();}
  }else if(layout){layout=false;measure();flat();}
  readout?.();
  // At rest with animations paused nothing changes, so nothing is painted until the visitor acts.
  if((engine&&live&&!resting())||touring||glide||drag||burst>0||Math.abs(raw-target())>.0005)wake();
  // One more picture once the camera has stood still for a moment: that one is drawn at full sharpness.
  else if(engine&&live&&!engine.sharp()){clearTimeout(settle);settle=window.setTimeout(wake,170);}
 }
 function fail(){failed=true;live=false;delete stage.dataset.live;engine?.dispose();engine=null;layout=true;showStill();}

 // ---- Direct control: rail, drag, keys, pointer
 const railAt=(x:number)=>{const a=stops[0].getBoundingClientRect(),b=stops[4].getBoundingClientRect(),start=a.left+a.width/2;return clamp((x-start)/(b.left+b.width/2-start));};
 let scrub:number|null=null,scrubbed=false;
 rail.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;yieldToVisitor();scrubbed=false;scrub=e.clientX;if((e.target as Element).tagName==='I'){scrubbed=true;rail.setPointerCapture(e.pointerId);jump(railAt(e.clientX));wake();}},{signal});
 rail.addEventListener('pointermove',e=>{if(scrub===null||!e.isPrimary)return;if(!scrubbed&&Math.abs(e.clientX-scrub)>3){scrubbed=true;rail.setPointerCapture(e.pointerId);}if(scrubbed){jump(railAt(e.clientX));wake();}},{signal});
 for(const type of ['pointerup','pointercancel'] as const)rail.addEventListener(type,()=>{scrub=null;},{signal});
 rail.addEventListener('dragstart',e=>e.preventDefault(),{signal});
 rail.addEventListener('click',e=>{const stop=(e.target as Element).closest<HTMLElement>('[data-flight-go]');if(e.ctrlKey||e.metaKey||e.shiftKey)return;if(stop||scrubbed)e.preventDefault();if(scrubbed&&e.detail){scrubbed=false;return;}scrubbed=false;if(stop)fly(Number(stop.dataset.flightGo),true);},{signal});
 nextButton.addEventListener('click',()=>fly(idx===4?0:idx+1,true),{signal});
 tourButton.addEventListener('click',()=>{if(touring){stopTour();return;}if(raw>.997)jump(0);glide=null;if(paused)setPaused(false);if(reduced)override=true;touring=true;controls();wake();},{signal});
 motionButton.addEventListener('click',()=>{const rest=resting();stopTour();glide=null;override=rest;if(paused===rest)setPaused(!rest);controls();last=0;wake();},{signal});
 root.querySelector('[data-flight-spin]')!.addEventListener('click',()=>{engine?.rotate(idx,65,0);wake();spinSettle();},{signal});
 // The sculpture eases into its new angle over a few frames; with animations paused the loop has to run for that long.
 function spinSettle(){if(!resting())return;let n=24;const tick=()=>{wake();if(--n>0&&!signal.aborted)requestAnimationFrame(tick);};tick();}
 window.addEventListener('wheel',yieldToVisitor,{passive:true,signal});
 window.addEventListener('touchmove',yieldToVisitor,{passive:true,signal});
 window.addEventListener('pointerdown',e=>{if(!(e.target as Element).closest?.('[data-flight-tour],[data-flight-motion],[data-flight-rail],[data-flight-next],dialog'))yieldToVisitor();},{passive:true,signal});
 window.addEventListener('scroll',wake,{passive:true,signal});
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||busy())return;
  if(['ArrowUp','ArrowDown','PageUp','PageDown',' '].includes(e.key))yieldToVisitor();
  // Left/Right/Home/End travel between stations only while the focus is inside the flight and not in a field.
  const at=e.target as HTMLElement;if(!stage.contains(at)||at.closest('input,textarea,select,[contenteditable]'))return;
  const to=({ArrowRight:idx+1,ArrowLeft:idx-1,Home:0,End:4} as Record<string,number>)[e.key];
  if(to!==undefined){e.preventDefault();fly(to,true);}
 },{signal});
 // The canvas fills the stage, so client coordinates only need the stage's offset (it is 0 while the stage is stuck).
 const local=(e:PointerEvent)=>{const box=stage.getBoundingClientRect();return {x:e.clientX-box.left,y:e.clientY-box.top};};
 function highlight(k:number|null){if(k===hot)return;hot=k;pins[idx]?.forEach((pin,n)=>pin.el.classList.toggle('hot',n===k));canvas.classList.toggle('over',k!==null);}
 canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0};},{signal});
 canvas.addEventListener('pointermove',e=>{
  if(!e.isPrimary||!engine||!live)return;
  if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.dist+=Math.hypot(dx,dy);if(drag.dist>4&&hold){engine.rotate(idx,dx,dy);wake();}drag.x=e.clientX;drag.y=e.clientY;return;}
  if(e.pointerType==='mouse'){pointer=local(e);wake();}
 },{signal});
 canvas.addEventListener('pointerleave',()=>{pointer=null;engine?.point(0,0);highlight(null);},{signal});
 canvas.addEventListener('pointercancel',()=>{drag=null;},{signal});
 canvas.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;const tap=drag.dist<=5;drag=null;spinSettle();
  if(!tap||!hold||!engine||!live)return;
  const {x,y}=local(e),k=engine.hit(x,y,idx);if(k===null)return;
  if(idx===0)openPanel();else openCard(pins[idx][Math.max(0,k)].el);
 },{signal});

 // ---- Service details
 function openCard(pin:HTMLElement){
  const info=pin.parentElement!.querySelector('.flight-info')!,n=pins[idx].findIndex(p=>p.el===pin);
  sheet.querySelector('[data-sheet-place]')!.textContent=`Digital X / 0${idx+1}.${n+1}`;
  sheet.querySelector('#flight-sheet-title')!.textContent=pin.textContent!.trim();
  sheet.querySelector('[data-sheet-info]')!.replaceChildren(...[...info.children].map(node=>node.cloneNode(true)));
  sheet.querySelector<HTMLAnchorElement>('[data-sheet-link]')!.href=(pin as HTMLAnchorElement).href;
  open(sheet);
 }
 function open(dialog:HTMLDialogElement){stopTour();glide=null;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;}
 const openPanel=()=>open(panel);
 root.addEventListener('click',e=>{
  const at=e.target as Element,pin=at.closest<HTMLAnchorElement>('[data-flight-card]');
  // Ctrl/Cmd/middle click keeps its usual meaning: the service page in a new tab.
  if(pin&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();openCard(pin);return;}
  if(at.closest('[data-flight-panel]'))openPanel();
  if(at.closest('[data-goal]'))burst=1;
 },{signal});
 const result=panel.querySelector<HTMLElement>('#result')!,url=document.querySelector<HTMLInputElement>('#url')!;
 for(const dialog of [sheet,panel]){
  dialog.addEventListener('click',e=>{const at=e.target as Element;if(at===dialog&&e.clientX<dialog.getBoundingClientRect().left||at.closest('[data-flight-close]'))dialog.close();},{signal});
  // The assistant, the forms and the voice panel live outside the dialog: leave it before their own handlers run.
  dialog.addEventListener('click',e=>{if((e.target as Element).closest('[data-goal],[data-strategy],[data-audit],[data-talk],[data-text],[data-tour-start]'))dialog.close();},{signal,capture:true});
  dialog.addEventListener('wheel',e=>{if(e.target===dialog&&dialog.scrollHeight<=dialog.clientHeight)e.preventDefault();},{signal,passive:false});
  dialog.addEventListener('close',()=>{last=0;wake();},{signal});
 }
 // home.js shows the audit and the example in #result and hides it again; the panel follows it.
 const watch=new MutationObserver(()=>{const on=!result.hidden;panel.toggleAttribute('data-result',on);if(on){if(!panel.open)open(panel);result.focus({preventScroll:true});}else if(panel.open){panel.close();}});
 watch.observe(result,{attributes:true,attributeFilter:['hidden']});
 panel.addEventListener('close',()=>{if(result.hidden){url.focus({preventScroll:true});return;}result.querySelector<HTMLElement>('.close')?.click();},{signal});

 // ---- Page state
 onMotionChange(s=>{reduced=s.reduced;paused=s.paused;if(paused)override=false;controls();last=0;wake();},signal);
 const seen=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;if(visible)wake();else stopTour();},{rootMargin:'20px'});seen.observe(stage);
 // The canvas keeps its old picture, cropped rather than stretched, until the next complete frame in the new size.
 let sized='';
 const resized=new ResizeObserver(()=>{const now=`${stage.clientWidth}x${stage.clientHeight}`;if(now===sized)return;sized=now;layout=true;if(!live&&idx>0)showStill();wake();});resized.observe(stage);
 document.addEventListener('visibilitychange',()=>{last=0;wake();},{signal});
 window.addEventListener('load',()=>{layout=true;wake();},{signal});
 void document.fonts?.ready.then(()=>{layout=true;wake();});
 canvas.addEventListener('webglcontextlost',e=>{if(signal.aborted)return;e.preventDefault();lost=true;live=false;drag=null;delete stage.dataset.live;showStill();wake();},{signal});
 canvas.addEventListener('webglcontextrestored',()=>{if(signal.aborted)return;lost=false;restoring=!!engine;last=0;wake();},{signal});

 // ---- Optional readout for device testing: add ?flight=stats to the address.
 let readout:(()=>void)|null=null;
 if(params==='stats'){
  const box=document.createElement('pre');box.style.cssText='position:absolute;left:8px;bottom:110px;z-index:9;margin:0;padding:8px 10px;background:#000c;color:#fff;font:12px/1.45 monospace;pointer-events:none';stage.append(box);
  let n=0,since=performance.now(),worst=0,before=since;
  readout=()=>{const now=performance.now();n++;worst=Math.max(worst,now-before);before=now;if(now-since<1000)return;const s=engine?.stats();box.textContent=`${Math.round(n*1000/(now-since))} fps · worst ${Math.round(worst)} ms\nstation ${idx+1} · ${(raw*100).toFixed(1)} %\n`+(s?`sharpness: travel ${s.scale.toFixed(2)}, rest ${s.rest.toFixed(2)}, screen ${s.display.toFixed(2)} · ${s.smooth?'smooth edges':'plain edges'}\nmeasured ${s.cost.toFixed(1)} ms per frame\n${s.calls} calls · ${s.programs} programs\n${s.textures} textures · ${s.geometries} geometries`:failed?'stills':'loading');n=0;since=now;worst=0;};
 }

 signal.addEventListener('abort',()=>{cancelAnimationFrame(raf);raf=0;clearTimeout(settle);watch.disconnect();seen.disconnect();resized.disconnect();delete stage.dataset.live;live=false;engine?.dispose();engine=null;},{once:true});
 root.dataset.mounted='';
 measure();raw=target();sized=`${stage.clientWidth}x${stage.clientHeight}`;station(sampleFlight(raw).idx);controls();flat();wake();

 // ---- The scene. Data saver and computers that would have to draw it without a graphics chip keep the stills;
 // everything else on the stage works the same.
 const probe=document.createElement('div');probe.style.cssText='position:absolute;height:100svh;visibility:hidden';
 const small=()=>{stage.append(probe);const h=probe.offsetHeight;probe.remove();return h;};
 if(params==='stills'||(readMotion().saveData&&params!=='force'&&params!=='best')||(!('WebGL2RenderingContext' in window))){fail();return;}
 void import('./flight/scene').then(async({createFlight,flightMedia})=>{
  if(signal.aborted)return;
  const compact=Math.min(stage.clientWidth,stage.clientHeight)<=600;
  const made=await createFlight({canvas,signal,strict:!['force','stats','best'].includes(params||''),best:params==='best',media:flightMedia(MEDIA,compact),ui:{stage,pins:i=>pins[i],changed:wake,safe:()=>small()/Math.max(1,stage.clientHeight),
   copyBottom:()=>copy.getBoundingClientRect().bottom-stage.getBoundingClientRect().top}});
  if(signal.aborted){made.dispose();return;}
  engine=made;layout=true;last=0;wake();
 }).catch(error=>{if(signal.aborted||error?.name==='AbortError')return;console.warn('Flight runs on stills:',error?.message||error);fail();wake();});
}
