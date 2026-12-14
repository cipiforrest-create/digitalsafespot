import {reducedMotionQuery} from './motion';
import {ui} from './page-language';
import {readMotion,canDownloadOptional} from './motion-policy';
// Production journey frames/pacing; compressed preload, bounded decoding, fractional blending.
export function mountCinematic(section:HTMLElement,signal:AbortSignal){
 const canvas=section.querySelector<HTMLCanvasElement>('canvas')!,ctx=canvas.getContext('2d'),slider=section.querySelector<HTMLInputElement>('input')!;
 if(!ctx)return;
 const small=matchMedia('(max-width:720px)').matches,count=small?180:360,motion=reducedMotionQuery;
 let reduced=motion.matches,top=0,travel=1;
 const saveData=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData;
 const cacheLimit=small?16:20;
 const blobs=new Map<number,Blob>(),decoded=new Map<number,ImageBitmap>(),decoding=new Set<number>();
 const coarse=new Set(Array.from({length:24},(_,i)=>Math.round(i*(count-1)/23)));
 // Keep compressed keyframes for jumps. Only decode a moving window around the playhead.
 const pendingFetch=new Set(Array.from({length:count},(_,i)=>i));
 function nextFetch(){
  const wanted=Math.round(target*(count-1));
  if(pendingFetch.delete(wanted))return wanted;
  for(const i of coarse)if(pendingFetch.has(i)){pendingFetch.delete(i);return i;}const at=playhead*(count-1);let best=-1,score=Infinity;for(const i of pendingFetch){const s=i>=at-1?i-at:(at-i)*3;if(s<score){score=s;best=i;}}if(best>=0)pendingFetch.delete(best);return best;}
 let alive=true,started=false,visible=false,raf=0,playhead=0,target=0,last=0,manual=false,drawn=-1,revision=0,drawRevision=-1,uiAt=0,workersDone=0,shown=-1,heading=1;
 const clamp=(v:number)=>Math.max(0,Math.min(1,v));
 const frameUrl=(i:number)=>`/media/frames/journey/r2/${small?'sm':'lg'}/frame_${String(i+1).padStart(4,'0')}.webp`;
 const status=section.querySelector<HTMLElement>('[data-film-loading]');
 function decode(index:number){
  const blob=blobs.get(index);if(!alive||!blob||decoded.has(index)||decoding.has(index)||decoding.size>=6)return;
  decoding.add(index);void createImageBitmap(blob).then(image=>{if(!alive){image.close();return;}decoded.set(index,image);revision++;
   if(decoded.size>cacheLimit){const removable=[...decoded.keys()].filter(k=>k!==shown).sort((a,b)=>Math.abs(b-playhead*(count-1))-Math.abs(a-playhead*(count-1)));while(decoded.size>cacheLimit&&removable.length){const k=removable.shift()!;decoded.get(k)?.close();decoded.delete(k);}}
   wake();
  }).catch(()=>{blobs.delete(index);}).finally(()=>{decoding.delete(index);wake();});
 }
 async function worker(){while(alive&&pendingFetch.size){const index=nextFetch();if(index<0)break;try{const response=await fetch(frameUrl(index),{signal,cache:'force-cache'});if(!response.ok)continue;const blob=await response.blob();if(!alive)return;blobs.set(index,blob);if(visible&&Math.abs(index-playhead*(count-1))<8)decode(index);if(status&&(blobs.size%6===0||blobs.size===count))status.textContent=blobs.size===count?ui('Film spreman','Film ready','Film bereit'):`${ui('Priprema filma','Loading film','Film wird geladen')} · ${Math.round(blobs.size/count*100)}%`;section.dataset.preloaded=String(blobs.size);}catch{if(signal.aborted)return;}}
  workersDone++;if(workersDone===6&&alive&&status&&blobs.size<count)status.textContent=ui('Dio filma nije dostupan. Istražite dostupne kadrove klizačem.','Part of the film is unavailable. Explore the available frames with the slider.','Ein Teil des Films ist nicht verfügbar. Mit dem Regler können Sie die verfügbaren Bilder ansehen.');
 }
 function start(){if(started)return;started=true;for(let i=0;i<6;i++)void worker();}
 // Reduced motion: no film download, but one still frame instead of an empty canvas. A chapter or the slider
 // (seek) still loads the rest on request.
 function poster(){if(started||blobs.size||saveData)return;const i=Math.round(target*(count-1));pendingFetch.delete(i);
  void fetch(frameUrl(i),{signal,cache:'force-cache'}).then(r=>r.ok?r.blob():null).then(b=>{if(b&&alive){blobs.set(i,b);decode(i);}}).catch(()=>{});
  if(status)status.textContent=ui('Animacije su isključene u postavkama uređaja. Odaberite poglavlje za pregled kadrova.','Animations are turned off in your device settings. Pick a chapter to view the frames.','Animationen sind in den Geräteeinstellungen ausgeschaltet. Wählen Sie ein Kapitel, um die Bilder anzusehen.');}
 function measure(){
  const rect=section.getBoundingClientRect();
  top=rect.top+scrollY;travel=Math.max(1,rect.height-innerHeight);
  wake();
 }
 function resize(){
  const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,small?1.5:1.25);
  const width=Math.max(1,Math.round(rect.width*dpr)),height=Math.max(1,Math.round(rect.height*dpr));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;drawn=-1;}
  measure();
 }
 function paint(image:ImageBitmap,alpha:number){const ratio=small?Math.min(canvas.width/image.width,canvas.height/image.height)*1.4:Math.max(canvas.width/image.width,canvas.height/image.height);ctx!.globalAlpha=alpha;ctx!.drawImage(image,(canvas.width-image.width*ratio)/2,(canvas.height-image.height*ratio)/2,image.width*ratio,image.height*ratio);}
 function tick(time:number){raf=0;if(!alive||!visible||document.hidden)return;
  const paused=document.body.classList.contains('motion-paused');
  if(!manual&&!reduced&&!paused)target=clamp((scrollY-top)/travel);
  const dt=last?Math.min(50,time-last):16.67;last=time;
  // Ease wheel steps briefly. Explicit seeks and jumps must not play through stale frames.
  const gap=target-playhead;
  playhead=manual||reduced||paused||Math.abs(gap)>.25?target:playhead+gap*(1-Math.exp(-dt/85));
  if(Math.abs(target-playhead)<.0001)playhead=target;
  const index=playhead*(count-1),floor=Math.floor(index);if(Math.abs(index-drawn)>.01)heading=index>drawn?1:-1;
  // Decode the frames around the playhead, reaching further in the direction of travel.
  for(const k of [0,1,-1,2,3,-2,4,5,6])for(const i of [floor+k*heading])if(i>=0&&i<count)decode(i);

  if(Math.abs(index-drawn)>.008||revision!==drawRevision){
   // Blend only neighbouring frames. If the exact frame is not decoded yet, show the decoded frame closest to it
   // between the last shown frame and the target — so the picture can pause briefly but never jumps backwards.
   let lo:number|undefined,hi:number|undefined;
   if(decoded.has(floor)){lo=floor;if(decoded.has(floor+1))hi=floor+1;}
   else{const from=shown>=0?shown:floor,a=Math.min(from,floor),b=Math.max(from,floor);let best:number|undefined;for(const k of decoded.keys())if(k>=a&&k<=b&&(best===undefined||Math.abs(k-floor)<Math.abs(best-floor)))best=k;
    lo=best??(decoded.has(shown)?shown:[...decoded.keys()].sort((x,y)=>Math.abs(x-floor)-Math.abs(y-floor))[0]);}
   if(lo!==undefined){ctx!.globalAlpha=1;ctx!.fillStyle='#08090b';ctx!.fillRect(0,0,canvas.width,canvas.height);paint(decoded.get(lo)!,1);if(hi!==undefined)paint(decoded.get(hi)!,index-lo);shown=lo;ctx!.globalAlpha=1;canvas.dataset.frame=index.toFixed(2);canvas.dataset.decoded=String(decoded.size);canvas.style.opacity='1';}
   drawn=index;drawRevision=revision;if(time-uiAt>100||playhead===target){uiAt=time;slider.value=String(Math.round(playhead*100));section.style.setProperty('--film-progress',String(playhead));section.querySelectorAll<HTMLElement>('[data-film-chapter]').forEach(b=>b.setAttribute('aria-pressed',String(Math.round(playhead*5)===Number(b.dataset.filmChapter))));}
  }
  if(!paused&&playhead!==target)raf=requestAnimationFrame(tick);else last=0;
 }
 function wake(){if(alive&&visible&&!raf&&!document.hidden)raf=requestAnimationFrame(tick);}
 function seek(value:number){measure();target=clamp(value);manual=true;playhead=target;start();wake();if(!reduced)window.scrollTo({top:top+target*travel,behavior:'instant'});}
 slider.addEventListener('input',()=>seek(Number(slider.value)/100),{signal});
 section.addEventListener('concierge:film-seek',e=>{const value=(e as CustomEvent<number>).detail;if(Number.isFinite(value))seek(value);},{signal});
 section.querySelectorAll<HTMLElement>('[data-film-chapter]').forEach(b=>b.addEventListener('click',()=>seek(Number(b.dataset.filmChapter)/5),{signal}));
 window.addEventListener('scroll',()=>{if(!reduced)manual=false;wake();},{passive:true,signal});window.addEventListener('resize',resize,{signal});
 document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else wake();},{signal});document.addEventListener('concierge:motion',wake,{signal});
 const layout=new ResizeObserver(resize);
 layout.observe(document.body);layout.observe(section);layout.observe(canvas);
 // Start as the film approaches. The old timer competed with the 3D scene even when the visitor never reached the film.
 const preload=new IntersectionObserver(entries=>{if(!reduced&&!saveData&&entries.some(e=>e.isIntersecting))start();},{rootMargin:'1200px'});
 preload.observe(section);
 motion.addEventListener('change',()=>{reduced=motion.matches;manual=false;resize();if(visible&&canDownloadOptional(readMotion()))start();},{signal});
 // Under Save-Data the film downloads nothing until the visitor asks for it (slider or chapter button: seek() starts).
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;document.body.classList.toggle('film-visible',visible);if(visible){last=0;measure();if(canDownloadOptional(readMotion()))start();else if(reduced)poster();else if(saveData&&!started&&status)status.textContent=ui('Film je pauziran radi uštede podataka. Odaberite poglavlje ili pomjerite klizač.','Film paused to save data. Pick a chapter or move the slider.','Film pausiert, um Daten zu sparen. Wählen Sie ein Kapitel oder bewegen Sie den Regler.');}else{cancelAnimationFrame(raf);raf=0;}},{rootMargin:'0px'});observer.observe(section);
 resize();signal.addEventListener('abort',()=>{alive=false;layout.disconnect();observer.disconnect();preload.disconnect();cancelAnimationFrame(raf);decoded.forEach(i=>i.close());decoded.clear();blobs.clear();pendingFetch.clear();document.body.classList.remove('film-visible');},{once:true});
}
