import {createFilm} from './film';import type {Film} from './film';import {chapters} from './copy';import {clamp,follow,smooth,station} from './flight';import {fit,grown,spots,toTall} from './places';import type {Point} from './places';
function mount(root:HTMLElement){
 const COUNT=root.querySelectorAll('[data-chapter]').length,LAST=COUNT-1;
 const q=<T extends HTMLElement>(s:string)=>root.querySelector<T>(s)!,track=q('[data-track]'),stage=q('[data-stage]'),rail=q('[data-rail]'),next=q<HTMLButtonElement>('[data-next-button]'),tour=q<HTMLButtonElement>('[data-tour-button]'),motion=q<HTMLButtonElement>('[data-motion-button]'),say=q('[data-say]'),load=q('[data-load]');
 const canvas=q<HTMLCanvasElement>('[data-canvas]'),sheet=document.querySelector<HTMLDialogElement>('[data-sheet]')!,parts=[...root.querySelectorAll<HTMLElement>('[data-chapter]')],stills=[...root.querySelectorAll<HTMLImageElement>('[data-still]')],steps=[...rail.querySelectorAll('a')],bars=[...rail.querySelectorAll<HTMLElement>('i')];
 const pins=parts.map(p=>[...p.querySelectorAll<HTMLElement>('.pin')]);pins.forEach(l=>l.forEach((el,k)=>el.style.setProperty('--i',String(k))));const words=root.dataset as Record<string,string>,query=new URLSearchParams(location.search).get('journey');
 document.documentElement.classList.add('js');
 let engine:Film|null=null,live=false,progress=0,top=0,length=1,screen=1,raf=0,last=0,time=2,visible=true,touring=false,fly:{from:number;to:number;at:number;ms:number}|null=null,station0=-1,speed=0,seen=0,alpha=-1,narrow=false,dirty=true,lit=-1,since=0,held=-1,sized='',finger=false,way=1,mine=-1,edge=[70,0];
 const calm=matchMedia('(prefers-reduced-motion: reduce)');let still=calm.matches;
 const wake=()=>{if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick);};
 const measure=()=>{const r=track.getBoundingClientRect();top=r.top+scrollY;screen=stage.clientHeight;length=Math.max(1,r.height-screen);narrow=stage.clientWidth/screen<1;stage.toggleAttribute('data-narrow',narrow);};
 const wanted=()=>clamp((scrollY-top)/length),jump=(p:number)=>{progress=clamp(p);scrollTo({top:top+progress*length,behavior:'instant'});mine=scrollY;};
 const showStill=(i:number)=>{for(const k of[i,i+1]){const im=stills[k],from=im?.previousElementSibling as HTMLSourceElement|null;if(from?.dataset.srcset){from.srcset=from.dataset.srcset;delete from.dataset.srcset;}if(im?.dataset.src){im.src=im.dataset.src;delete im.dataset.src;}}stills.forEach((s,k)=>s.toggleAttribute('data-on',k===i));};
 function arrive(i:number){if(i===station0)return;station0=i;shine(-1);held=-1;since=0;stage.dataset.station=String(i);parts.forEach((p,k)=>{p.toggleAttribute('data-on',k===i);p.inert=k!==i;});steps.forEach((s,k)=>k===i?s.setAttribute('aria-current','step'):s.removeAttribute('aria-current'));next.lastElementChild!.textContent=i===LAST?words.restart:words.next;if(!live)showStill(i);engine?.release();}
 function stopTour(){if(!touring)return;touring=false;labels();}
 function labels(){tour.setAttribute('aria-pressed',String(touring));tour.setAttribute('aria-label',touring?words.tourStop:words.tour);motion.setAttribute('aria-pressed',String(still));motion.setAttribute('aria-label',still?words.play:words.pause);}
 function go(i:number,announce=true){stopTour();const to=clamp(i,0,LAST);fly={from:progress,to:to/LAST,at:performance.now(),ms:still?0:1000+Math.abs(to-progress*LAST)*700};if(announce)say.textContent=`${to+1} / ${COUNT}. ${chapters[to].title[document.documentElement.lang as 'bs']??''}`;wake();}
 /** One tab after the other lights up, and the object behind it with it. */
 function shine(k:number){if(k===lit)return;pins[station0]?.[lit]?.removeAttribute('data-lit');lit=k;const el=pins[station0]?.[k];if(!el){engine?.light(null);return;}el.toggleAttribute('data-lit',true);const s=spots[station0][k],tall=!!engine?.tall(),c=tall?toTall(station0,s.at):s.at,f=s.face?.map(p=>tall?toTall(station0,p):p);engine?.light(f?[c[0],c[1],Math.abs(f[1][0]-f[0][0])*.62,Math.abs(f[3][1]-f[0][1])*.68]:[c[0],c[1],tall?.16:.075,tall?.05:.12]);}
 /** Names are written on the glass they belong to; where the glass is too small, a sign stands beside it, tied to it with a line of light. Both follow the camera. */
 function placeTabs(i:number){
  const list=pins[i],W=stage.clientWidth,H=stage.clientHeight;if(!engine||!list.length)return;const film=engine,tall=film.tall(),key=`${i} ${W} ${H} ${tall}`,fresh=key!==sized;sized=key;if(fresh){const box=pins[i][0].closest('.chapter')!,base=stage.getBoundingClientRect().top,foot=box.querySelector('.foot-row')?.getBoundingClientRect();edge=narrow?[Math.max(70,box.querySelector('.copy')!.getBoundingClientRect().bottom-base+8),foot?.height?foot.top-base-8:H-70]:[70,H-70];}   // signs keep clear of the title and the buttons
  list.forEach((el,k)=>{
   const s=spots[i][k],a=el.querySelector('a')!,thread=el.querySelector<HTMLElement>('.thread')!,at=(p:Point)=>tall?toTall(i,p):p,mid=at(s.at),sign=tall?s.tall:s.wide;let face=s.face?.map(at);
   if(face&&tall&&s.grow)face=grown(face,s.grow);const quad=face?.map(p=>film.project(i,p,mid)),out=W*(el.dataset.kind==='glass'?.05:.02),kind=quad&&!sign&&quad.every(p=>p[0]>-out&&p[0]<W+out)?'glass':'sign',size=fresh||el.dataset.kind!==kind;el.dataset.kind=kind;
   if(quad&&kind==='glass'){
    if(size){const len=(p:Point,q:Point)=>Math.hypot(p[0]-q[0],p[1]-q[1]),w=Math.round((len(quad[0],quad[1])+len(quad[3],quad[2]))/2),h=Math.round((len(quad[0],quad[3])+len(quad[1],quad[2]))/2);a.style.width=w+'px';a.style.height=h+'px';a.style.fontSize=clamp(w*.082,11.5,21).toFixed(1)+'px';a.dataset.w=String(w);a.dataset.h=String(h);}
    thread.hidden=true;a.style.transform=fit(Number(a.dataset.w),Number(a.dataset.h),quad);return;
   }
   if(size)a.style.width=a.style.height=a.style.fontSize='';
   const w=a.offsetWidth,h=a.offsetHeight,c=film.project(i,sign??mid,mid),x=clamp(c[0],w/2+8,W-w/2-8),y=clamp(c[1],h/2+edge[0],edge[1]-h/2);a.style.transform=`translate3d(${(x-w/2).toFixed(1)}px,${(y-h/2).toFixed(1)}px,0)`;
   // The line starts at the edge of the sign and ends on the object
   const ends:Point[]=s.face?[[(s.face[0][0]+s.face[1][0])/2,(s.face[0][1]+s.face[1][1])/2],[(s.face[3][0]+s.face[2][0])/2,(s.face[3][1]+s.face[2][1])/2]]:[s.at],to=ends.map(p=>film.project(i,at(p),mid)).sort((p,q)=>Math.hypot(p[0]-x,p[1]-y)-Math.hypot(q[0]-x,q[1]-y))[0],dx=to[0]-x,dy=to[1]-y,cut=Math.min(1,(w/2)/Math.max(1,Math.abs(dx)),(h/2)/Math.max(1,Math.abs(dy))),len=Math.hypot(dx,dy)*(1-cut);
   thread.style.width=Math.max(0,len).toFixed(1)+'px';thread.hidden=len<9;thread.style.transform=`translate3d(${(x+dx*cut).toFixed(1)}px,${(y+dy*cut).toFixed(1)}px,0) rotate(${Math.atan2(dy,dx).toFixed(4)}rad)`;
  });
 }
 /** The camera never rests between two scenes: when scrolling ends on the way, it glides on to the next one. */
 function settle(){if(still||touring||fly||finger||!live||document.querySelector('dialog[open]'))return;const t=wanted()*LAST;if(t<=0||t>=LAST)return;const part=t-Math.floor(t);if(Math.min(part,1-part)<.0015)return;const to=part<.03?Math.floor(t):part>.97?Math.ceil(t):way>0?Math.ceil(t):Math.floor(t);fly={from:progress,to:to/LAST,at:performance.now(),ms:420+Math.abs(to-t)*1900};wake();}
 function tick(now:number){
  raf=0;if(!visible||document.hidden)return;const dt=last?Math.min(.12,(now-last)/1000):.016;last=now;if(dirty){dirty=false;const was=screen;measure();if(was>1&&Math.abs(screen/was-1)>.2&&progress>0&&progress<1)jump(progress);engine?.resize();}   // a turned phone keeps its place
  const before=station(progress,LAST).at;
  if(fly){const k=fly.ms?clamp((now-fly.at)/fly.ms):1;jump(fly.from+(fly.to-fly.from)*smooth(k));if(k>=1)fly=null;}
  else if(touring){jump(progress+dt*.0182);if(progress>=1)stopTour();}
  else{const to=wanted(),whole=length/screen;progress=still?to:clamp(follow(progress*whole,to*whole,dt,whole)/whole);if(Math.abs(progress-to)<12e-6)progress=to;}
  const s=station(progress,LAST);if(still){s.at=s.near;s.alpha=1;}s.alpha*=1-clamp((scrollY-top-length)/(screen*.14));   // text leaves before the header slides over it
  speed+=((s.at-before)/Math.max(dt,.004)-speed)*Math.min(1,dt*10);arrive(s.near);
  if(Math.abs(s.alpha-alpha)>.003){alpha=s.alpha;stage.style.setProperty('--a',alpha.toFixed(3));stage.toggleAttribute('data-moving',alpha<.5);}
  bars.forEach((b,i)=>b.style.setProperty('--p',clamp(progress*LAST-i).toFixed(3)));if(!still)time+=dt;
  if(engine){
   try{
    if(engine.draw({at:s.at,time,dt:still?1:dt,speed:still?0:speed})){if(alpha>.01)placeTabs(s.near);if(alpha>.9&&!still){since+=dt;const n=pins[station0].length;if(held>=0)shine(held);else if(n)shine(since<.7?-1:Math.floor((since-.7)/2.3)%n);}else if(held<0)shine(-1);if(!live){live=true;stage.dataset.live='';load.remove();}}
   }catch(e){console.warn('Journey runs on stills:',e);fall();}
  }
  stage.toggleAttribute('data-wait',!!engine?.waiting());
  // Paused: draw only while something changes, or while a scene is still loading.
  if(fly||touring||(engine&&!still)||engine?.moving()||Math.abs(progress-wanted())>5e-5||now-seen<900)wake();else last=0;
 }
 function fall(){engine?.dispose();engine=null;live=false;delete stage.dataset.live;load.remove();showStill(Math.max(0,station0));}
 const interrupt=()=>{fly=null;stopTour();seen=performance.now();wake();};let was=scrollY,rest=0;const quiet='onscrollend' in window;
 addEventListener('scroll',()=>{const y=scrollY;if(!fly&&!touring&&y!==was&&Math.abs(y-mine)>1.5)way=Math.sign(y-was);   // only the visitor's own scrolling has a direction
  was=y;seen=performance.now();if(!quiet){clearTimeout(rest);rest=window.setTimeout(settle,170);}wake();},{passive:true});
 if(quiet)addEventListener('scrollend',()=>{clearTimeout(rest);rest=window.setTimeout(settle,140);});
 addEventListener('touchstart',()=>{finger=true;if(fly){fly=null;}},{passive:true});for(const n of['touchend','touchcancel'] as const)addEventListener(n,()=>{finger=false;clearTimeout(rest);rest=window.setTimeout(settle,quiet?420:170);},{passive:true});addEventListener('wheel',interrupt,{passive:true});addEventListener('touchmove',interrupt,{passive:true});
 new ResizeObserver(()=>{dirty=true;seen=performance.now();wake();}).observe(stage);addEventListener('load',()=>{dirty=true;wake();});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;if(visible)wake();else stopTour();},{rootMargin:'20px'}).observe(stage);
 document.addEventListener('visibilitychange',()=>{last=0;wake();});
 root.addEventListener('click',e=>{const t=e.target as Element,g=t.closest<HTMLElement>('[data-go]');if(t.closest('[data-tour-start]')){if(!touring)tour.click();return;}if(g&&!(e.metaKey||e.ctrlKey||e.shiftKey)){e.preventDefault();go(Number(g.dataset.go));return;}
  const c=t.closest<HTMLAnchorElement>('[data-card]');if(c&&!(e.metaKey||e.ctrlKey||e.shiftKey)){e.preventDefault();stopTour();engine?.pulse();sheet.querySelector('#sheet-title')!.textContent=c.textContent!.trim();sheet.querySelector('[data-body]')!.replaceChildren(...[...c.parentElement!.querySelector('.pin-info')!.children].map(n=>n.cloneNode(true)));sheet.querySelector<HTMLAnchorElement>('[data-link]')!.href=c.href;sheet.showModal();}});
 for(const[list] of pins.map(l=>[l]))list.forEach((el,k)=>{const a=el.querySelector('a')!;for(const n of['pointerenter','focus'] as const)a.addEventListener(n,()=>{held=k;wake();});for(const n of['pointerleave','blur'] as const)a.addEventListener(n,()=>{held=-1;since=.7+k*2.3;});});
 // The site's security rules only let forms post to the site itself, so the address travels in the link.
 root.addEventListener('submit',e=>{const form=(e.target as Element).closest<HTMLFormElement>('.scan');if(!form)return;e.preventDefault();const to=new URL(form.action),address=form.querySelector('input')!.value.trim();if(address)to.searchParams.set('url',address);location.assign(to.href);});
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
 stage.addEventListener('scroll',()=>{stage.scrollTop=stage.scrollLeft=0;},{passive:true});   // returning to a tab never pushes the picture aside
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fall();});
 measure();progress=wanted();labels();arrive(station(progress,LAST).near);wake();
 const save=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData;
 if(query==='stills'||(save&&query!=='force')||!('WebGL2RenderingContext' in window)){load.remove();return;}
 const small=Math.min(stage.clientWidth,stage.clientHeight)<=600||matchMedia('(pointer:coarse)').matches&&Math.min(screen,innerWidth)<900;
 const setup={canvas,base:root.dataset.base!,version:root.dataset.version!,small,force:query==='force',stops:COUNT,progress:(v:number)=>load.style.setProperty('--p',String(v))};
 createFilm(setup).then(e=>{engine=e;dirty=true;(window as Window&{__journey?:unknown}).__journey={stats:e.stats,jump:(at:number)=>{fly=null;jump(at);seen=performance.now();wake();}};wake();}).catch(e=>{console.warn('Journey runs on stills:',e?.message||e);load.remove();});
}
const root=document.querySelector<HTMLElement>('[data-journey]');if(root)mount(root);
