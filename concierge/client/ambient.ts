// Binary rain: black-and-white 0/1 streams that only fall, top to bottom, in three depth layers (far digits read
// small and dim, near ones large and bright). Columns never move sideways; the digits keep flipping as they fall.
import {readMotion,onMotionChange} from './motion-policy';

// Quiet zones: the rain never draws over a 3D/interactive scene or a cinematic animation. While one fills at
// least a quarter of the viewport the loop is stopped and the canvas is invisible, so those sections pay nothing.
// New heavy sections opt in with data-quiet-zone instead of extending this list.
export const QUIET_SELECTOR='#signal:not([data-flight]),#journey:not(.journey--flat),#world,[data-x-stage],[data-sequence],[data-cinema-story],.cinematic-embed:not([hidden]),[data-quiet-zone]';
// The Obsidian flight covers the screen until its last view, so the digits start the moment its lower edge comes up.
const QUIET_SHARE=.25,FLIGHT_SHARE=.985,LIGHT=.72;
type FieldState='quiet'|'static'|'paused'|'sleeping'|'running';

export function mountAmbient(signal:AbortSignal){
 const canvas=document.querySelector<HTMLCanvasElement>('#matrix-background'),ctx=canvas?.getContext('2d',{alpha:false});
 if(!canvas||!ctx)return;
 const mobile=innerWidth<768,LEVELS=8,BASE=40,PAD=14,CELL=BASE+PAD*2,DIM=.62;
 // Depth layers: glyph size (px), fall speed (px/s), brightness ceiling, share of columns.
 const layers=[{size:mobile?11:10,speed:38,light:.45,share:.5},{size:mobile?16:15,speed:62,light:.7,share:.33},{size:mobile?24:23,speed:96,light:1,share:.17}];
 const MAX=160,TRAIL=24;
 const colX=new Float32Array(MAX),colY=new Float32Array(MAX),colLen=new Uint8Array(MAX),colLayer=new Uint8Array(MAX),colJitter=new Float32Array(MAX),bits=new Uint8Array(MAX*TRAIL);
 let W=0,H=0,laidW=-1,raf=0,last=0,count=0,drawn=0,frames=0,mid:CanvasGradient|null=null,vig:CanvasGradient|null=null;
 let atlas:HTMLCanvasElement|null=null,state:FieldState|null=null,canvasVisible=true;
 let zones:{top:number;bottom:number;share:number}[]=[];
 // Scrolling quickens the fall a little (up to 1.3x), easing back within half a second of the last scroll.
 let boost=1,scrolledAt=-1e9;
 const rand=(a:number,b:number)=>a+Math.random()*(b-a);
 // Sprite atlas: '0' and '1' at eight brightness levels. Built only when the rain is first needed.
 function buildAtlas(){
  atlas=document.createElement('canvas');atlas.width=CELL*LEVELS;atlas.height=CELL*2;const ax=atlas.getContext('2d')!;
  ax.textAlign='center';ax.textBaseline='middle';ax.font=`500 ${BASE}px Consolas,"SF Mono",ui-monospace,monospace`;
  for(let ch=0;ch<2;ch++)for(let l=0;l<LEVELS;l++){const t=(l+1)/LEVELS;ax.save();ax.shadowColor=`rgba(255,255,255,${.5*t*DIM})`;ax.shadowBlur=4+8*t;ax.fillStyle=t<.75?`rgba(208,208,210,${(.12+.58*t)*DIM})`:`rgba(250,250,250,${.85*t*DIM})`;ax.fillText(String(ch),l*CELL+CELL/2,ch*CELL+CELL/2);ax.restore();}
 }
 function spawn(i:number,anywhere:boolean){
  const l=layers[colLayer[i]],step=l.size*1.15;colLen[i]=(8+Math.random()*(TRAIL-8))|0;colJitter[i]=rand(.85,1.2);
  colY[i]=anywhere?rand(-step*colLen[i],H+step*colLen[i]):-rand(0,H*.6);
 }
 function resize(){
  const dpr=Math.min(devicePixelRatio||1,mobile?1:1.25);W=innerWidth;H=innerHeight;canvas!.width=Math.round(W*dpr);canvas!.height=Math.round(H*dpr);canvas!.style.width=`${W}px`;canvas!.style.height=`${H}px`;ctx!.setTransform(dpr,0,0,dpr,0,0);
  mid=ctx!.createRadialGradient(W/2,H/2,0,W/2,H/2,H*.52);mid.addColorStop(0,'rgba(5,5,6,.35)');mid.addColorStop(1,'rgba(5,5,6,0)');
  vig=ctx!.createRadialGradient(W/2,H/2,H*.32,W/2,H/2,H*.95);vig.addColorStop(0,'rgba(3,3,4,0)');vig.addColorStop(1,'rgba(3,3,4,.74)');
  // Columns sit on fixed x positions (a loose grid per layer), so nothing ever drifts sideways. A height-only change
  // (a phone's browser bar) keeps the streams where they are.
  if(W===laidW)return;laidW=W;count=0;
  layers.forEach((l,li)=>{const n=Math.min(MAX-count,Math.round(W/(mobile?22:24)*l.share*1.6));for(let k=0;k<n;k++){const i=count++;colLayer[i]=li;colX[i]=(k+rand(.2,.8))*W/n;spawn(i,true);for(let j=0;j<TRAIL;j++)bits[i*TRAIL+j]=Math.random()<.5?0:1;}});
 }
 function ready(){if(!atlas){buildAtlas();resize();}}
 // Zone positions are cached in document coordinates on layout changes; scrolling only does arithmetic.
 function measureZones(){
  zones=[...document.querySelectorAll<HTMLElement>(QUIET_SELECTOR)].map(node=>{const r=node.getBoundingClientRect();return {top:r.top+scrollY,bottom:r.bottom+scrollY,share:node.hasAttribute('data-flight-track')?FLIGHT_SHARE:QUIET_SHARE};}).filter(z=>z.bottom>z.top);
 }
 function quiet(){
  const top=scrollY,bottom=top+innerHeight;
  return zones.some(z=>Math.min(bottom,z.bottom)-Math.max(top,z.top)>=innerHeight*z.share);
 }
 function drawFrame(dt:number){
  // Matrix flicker: a few percent of the digits switch 0 ↔ 1 every frame.
  for(let n=Math.ceil(count*TRAIL*.06);n>0;n--){const i=Math.random()*count*TRAIL|0;bits[i]^=1;}
  ctx!.fillStyle='#060607';ctx!.fillRect(0,0,W,H);
  for(let i=0;i<count;i++){
   const l=layers[colLayer[i]],step=l.size*1.15,half=l.size*(CELL/BASE)/2,len=colLen[i];
   colY[i]+=l.speed*colJitter[i]*dt;if(colY[i]-len*step>H+half)spawn(i,false);
   // The head leads the stream downward; the trail fades upward behind it.
   for(let j=0;j<len;j++){
    const y=colY[i]-j*step;if(y<-half||y>H+half)continue;
    const fade=j===0?1:.78*(1-j/len),lvl=Math.max(0,Math.min(7,(l.light*fade*7.9)|0));
    ctx!.drawImage(atlas!,lvl*CELL,bits[i*TRAIL+j]*CELL,CELL,CELL,colX[i]-half,y-half,half*2,half*2);
   }
  }
  ctx!.fillStyle=mid!;ctx!.fillRect(0,0,W,H);ctx!.fillStyle=vig!;ctx!.fillRect(0,0,W,H);
  canvas!.dataset.frames=String(++frames);
 }
 function nextState():FieldState{
  if(quiet())return 'quiet';
  const motion=readMotion();
  if(motion.reduced)return 'static';
  if(motion.paused)return 'paused';
  if(motion.hidden||!canvasVisible)return 'sleeping';
  return 'running';
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function syncLoop(){
  const next=nextState();
  if(next!=='running')stop();
  if(next===state)return;
  const entering=state;state=next;canvas!.dataset.state=next;
  canvas!.style.opacity=next==='quiet'?'0':String(LIGHT);
  // Quiet pays nothing. Reduced motion is black: visual-experience.css hides the canvas, so nothing is built or drawn.
  if(next==='quiet'||next==='static')return;
  ready();
  // A pause that starts before anything was drawn still shows one still frame.
  if(next==='paused'&&!frames)drawFrame(0);
  if(next==='running'&&entering!=='running'){last=0;raf=requestAnimationFrame(tick);}
 }
 function tick(now:number){
  raf=0;if(state!=='running')return;
  raf=requestAnimationFrame(tick);
  if(now-drawn<29)return;drawn=now;
  const dt=Math.min(.1,last?(now-last)/1000:.033);last=now;
  boost+=((now-scrolledAt<240?1.3:1)-boost)*Math.min(1,dt*5);
  drawFrame(dt*boost);
 }
 function onLayout(){measureZones();if(atlas)resize();syncLoop();}
 measureZones();
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{canvasVisible=entries.some(e=>e.isIntersecting);syncLoop();});
  io.observe(canvas);signal.addEventListener('abort',()=>io.disconnect(),{once:true});
 }
 const layout=new ResizeObserver(()=>{measureZones();syncLoop();});
 layout.observe(document.body);
 syncLoop();
 window.addEventListener('resize',onLayout,{signal});
 window.addEventListener('scroll',()=>{scrolledAt=performance.now();syncLoop();},{passive:true,signal});
 document.addEventListener('concierge:navigated',onLayout,{signal});
 onMotionChange(()=>{last=0;syncLoop();},signal);
 signal.addEventListener('abort',()=>{stop();layout.disconnect();canvas!.style.removeProperty('opacity');delete canvas!.dataset.state;},{once:true});
}
