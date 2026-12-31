// The lamp, the suitcase, the sofa and the kitchen are filmed, not modelled: `progress` picks a frame between closed (0) and fully open (1).
const FILMS={1:4.1,2:3.2,5:4.25,7:5.67}; // seconds from closed to open, close to the source videos
const filmed=()=>index in FILMS;
const opens=()=>index===2||index===7; // opened and closed rather than taken apart
const reels={},filmReady=i=>i.complete&&i.naturalWidth>0;
let shown='';
function reel(k){
 if(reels[k])return reels[k];
 const set=preset.films?.[k];
 const urls=set?Array.from({length:set.count},(_,i)=>set.path+String(i).padStart(3,'0')+'.webp'):bakedFilms[k];
 const frames=reels[k]=urls.map(()=>null),last=urls.length-1;
 const load=i=>{
  if(frames[i])return;
  const img=frames[i]=document.createElement('img');
  img.onload=()=>{if(i===0)rest();if(index===k)schedule()};
  img.onerror=()=>{if(i===0)rest()};
  img.src=urls[i]
 };
 // The closed product first, then the whole movement in ever finer steps, so it can be opened before everything has arrived.
 const rest=()=>{load(last);for(const step of [8,4,2,1])for(let i=0;i<=last;i+=step)load(i)};
 load(0);
 return frames
}
function paintFilm(){
 const frames=reel(index),want=Math.round(progress*(frames.length-1));
 let at=-1;
 for(let d=0;d<frames.length&&at<0;d++)at=[want-d,want+d].find(i=>frames[i]&&filmReady(frames[i]))??-1;
 const key=[index,at,zoom].join('/');
 if(at<0||key===shown)return;
 const img=frames[at],w=img.naturalWidth,h=img.naturalHeight,screen=$('film'),g=screen.getContext('2d');
 if(screen.width!==w||screen.height!==h){screen.width=w;screen.height=h}
 g.drawImage(img,(w-w*zoom)/2,(h-h*zoom)/2,w*zoom,h*zoom);shown=key
}
// Leaves nothing of the previous product behind when the visitor moves between a model and a film.
function switchStage(){
 const on=filmed(),screen=$('film');
 app.classList.toggle('filmed',on);screen.hidden=!on;shown='';
 screen.width=screen.height=2;
 if(on&&engine)engine.canvas.width=engine.canvas.height=2
}
