/** Reads one flight picture by picture, forwards and backwards, and keeps the pictures around the camera on the graphics card. */
import {clamp} from './flight';
export type Track={name:string;w:number;h:number;codec:string;head?:string;at:number;sizes:number[]};
/** Computers, upright phones (their own tall film), other small screens, and VP9 for browsers without H.264. */
export type Kind=''|'p'|'s'|'v';
/** tint: how much red, green and blue the phone film needs at its start and end to match the sharp pictures. */
export type Clip={n:number;gop:number;files:Record<Kind,Track>;flow:[number,number,number];pflow:[number,number,number];time:number[];look:number[];rain:[number,number];prain:[number,number];tint?:[number[],number[]]};
export type Clips=Record<string,Clip>;
/** A scene's own film while the camera rests: the part of the wide picture it covers (left, top, right, bottom) and, per tab, where its movement starts, where the hand touches (from, to) and where it ends. Without tabs it is one loop. */
export type Act={n:number;gop:number;files:Record<'s'|'v'|'',Track>;rect:[number,number,number,number];segs?:[number,number,number,number][];rain?:[number,number];items?:Item[]};
/** One object of a scene with a film of its own, for computers with a mouse: first a quiet loop (idle pictures), then its movement, from rest back to rest, and how many seconds it waits before it starts again. */
export type Item={n:number;gop:number;files:Record<''|'v',Track>;rect:[number,number,number,number];idle:number;pause:number};
export type Acts=Record<string,Act>;
type Slot={tex:WebGLTexture;frame:number};
const decoderFor=(t:Track):VideoDecoderConfig=>({codec:t.codec,codedWidth:t.w,codedHeight:t.h,optimizeForLatency:true,...(t.head?{description:Uint8Array.from(atob(t.head),c=>c.charCodeAt(0))}:{})});
/** H.264 where the browser has it, VP9 otherwise; null means: step through a video element instead. */
export async function pick(clip:{files:Partial<Record<Kind,Track>>},kind:Kind):Promise<{track:Track;key:Kind;direct:boolean}>{
 if('VideoDecoder' in globalThis)for(const key of[kind,'v'] as Kind[])try{if((await VideoDecoder.isConfigSupported(decoderFor(clip.files[key]!))).supported)return{track:clip.files[key]!,key,direct:true};}catch{/* Try the next kind. */}
 const key:Kind=document.createElement('video').canPlayType(`video/mp4; codecs="${clip.files[kind]!.codec}"`)?kind:'v';return{track:clip.files[key]!,key,direct:false};
}
export async function load(url:string,progress?:(part:number)=>void){
 const r=await fetch(url);if(!r.ok||!r.body)throw Error(`${url}: ${r.status}`);const total=Number(r.headers.get('content-length'))||3e6,parts:Uint8Array[]=[];let got=0;
 for(const reader=r.body.getReader();;){const{done,value}=await reader.read();if(done)break;parts.push(value);got+=value.length;progress?.(Math.min(1,got/total));}
 const all=new Uint8Array(got);let o=0;for(const p of parts){all.set(p,o);o+=p.length;}return all;
}
export class Reel{
 private slots:Slot[]=[];private dec:VideoDecoder|null=null;private next=-1;private aim=0;private way=1;private ahead:number;private offs:number[];private movie:HTMLVideoElement|null=null;private seeking=-1;private url='';dead=false;
 constructor(private gl:WebGL2RenderingContext,readonly clip:Clip|Act|Item,private track:Track,private data:Uint8Array,private direct:boolean,readonly flow:Int8Array,private room:number){
  this.ahead=Math.max(3,Math.floor(room/3));this.offs=[];let o=track.at;for(const s of track.sizes){this.offs.push(o);o+=s;}
 }
 /** Memory for pictures is taken only when it is needed. */
 private slot(){const gl=this.gl,track=this.track,tex=gl.createTexture()!;gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,track.w,track.h);for(const[k,v] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);const s:Slot={tex,frame:-1};this.slots.push(s);return s;}
 /** Keeps only the pictures closest to where it was read last. */
 trim(count:number){this.slots.sort((a,b)=>Math.abs(a.frame-this.aim)-Math.abs(b.frame-this.aim)).splice(count).forEach(s=>this.gl.deleteTexture(s.tex));}
 private has(f:number){return this.slots.some(s=>s.frame===f);}
 private keep(f:number,source:TexImageSource){
  if(this.dead||this.has(f))return;let far=this.slots.length<this.room?this.slot():this.slots[0];const cost=(s:Slot)=>s.frame<0?1e9:Math.abs(s.frame-this.aim)*((s.frame-this.aim)*this.way<-1?1.6:1);for(const s of this.slots)if(cost(s)>cost(far))far=s;
  if(far.frame>=0&&Math.abs(f-this.aim)>Math.abs(far.frame-this.aim)+1)return;
  const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,far.tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,this.track.w,this.track.h,gl.RGBA,gl.UNSIGNED_BYTE,source);far.frame=f;
 }
 private open(){
  const d=new VideoDecoder({output:v=>{const f=Math.round(v.timestamp/1e4);this.sent.delete(f);this.keep(f,v);v.close();},error:()=>{if(this.dec===d)this.dec=null;this.next=-1;if(++this.faults>3)this.direct=false;}});d.configure(decoderFor(this.track));this.dec=d;this.next=-1;this.sent.clear();return d;
 }
 private faults=0;
 private feed(d:VideoDecoder,f:number){d.decode(new EncodedVideoChunk({type:f%this.clip.gop?'delta':'key',timestamp:f*1e4,data:this.data.subarray(this.offs[f],this.offs[f]+this.track.sizes[f])}));this.next=f+1;}
 /** Asks for the pictures at a moment of the flight; call it every time something is drawn. */
 want(at:number,way:number,ahead=this.ahead){
  const n=this.clip.n,f0=Math.min(n-1,Math.floor(at));this.aim=at;if(way)this.way=Math.sign(way);
  const list=[f0,Math.min(n-1,f0+1)];for(let k=1;k<=ahead;k++){const f=this.way>0?f0+1+k:f0-k;if(f>=0&&f<n)list.push(f);}
  const now=performance.now();
  for(let round=0;round<4;round++){
   const miss=list.find(f=>!this.has(f)&&f!==this.seeking&&!(this.direct&&now-(this.sent.get(f)??-1e9)<1200));   // on its way already: ask for the next one
   if(miss===undefined){const f=this.next;if(this.direct&&this.dec&&!this.calm(at)&&f>f0&&f<Math.min(n,f0+14)&&this.dec.decodeQueueSize<4){this.feed(this.dec,f);this.sent.set(f,now);}return;}   // decoders hold back their last pictures until more arrive
   if(!this.direct){this.seek(list.find(f=>!this.has(f))!);return;}
   const d=this.dec&&this.dec.state==='configured'?this.dec:this.open();if(d.decodeQueueSize>this.clip.gop)return;
   // Pictures build on the one before, so start at the last full picture unless the reader is already on its way there.
   const key=miss-miss%this.clip.gop,from=this.next>key&&this.next<=miss?this.next:key;for(let f=from;f<=miss;f++){this.feed(d,f);this.sent.set(f,now);}
  }
 }
 private sent=new Map<number,number>();
 private seek(f:number){
  if(!this.movie){const v=this.movie=document.createElement('video');v.muted=v.playsInline=true;v.preload='auto';this.url=v.src=URL.createObjectURL(new Blob([this.data as Uint8Array<ArrayBuffer>],{type:'video/mp4'}));v.addEventListener('seeked',()=>{if(this.seeking>=0)this.keep(this.seeking,v);this.seeking=-1;});v.load();}
  if(this.seeking>=0||this.movie.readyState<1)return;this.seeking=f;this.movie.currentTime=(f+.5)/24;
 }
 /** The two pictures on either side of a moment and how far it is between them. Falls back to the closest picture there is. */
 around(at:number):{a:WebGLTexture;b:WebGLTexture;k:number;i:number}|null{
  const f=clamp(Math.floor(at),0,this.clip.n-1),a=this.slots.find(s=>s.frame===f),b=this.slots.find(s=>s.frame===Math.min(f+1,this.clip.n-1));if(a&&b)return{a:a.tex,b:b.tex,k:at-f,i:f};
  let best:Slot|null=null;for(const s of this.slots)if(s.frame>=0&&(!best||Math.abs(s.frame-at)<Math.abs(best.frame-at)))best=s;return best?{a:best.tex,b:best.tex,k:0,i:best.frame}:null;
 }
 /** Settled: nothing left to fetch for this moment. */
 calm(at:number){const f=Math.floor(at);return this.has(f)&&this.has(Math.min(f+1,this.clip.n-1));}
 state(){return{have:this.slots.filter(s=>s.frame>=0).map(s=>s.frame).sort((a,b)=>a-b),direct:this.direct,faults:this.faults};}
 close(){if(this.dead)return;this.dead=true;try{this.dec?.close();}catch{/* Already closed. */}this.dec=null;this.slots.forEach(s=>this.gl.deleteTexture(s.tex));this.slots=[];if(this.url)URL.revokeObjectURL(this.url);this.movie?.removeAttribute('src');this.movie=null;}
}
