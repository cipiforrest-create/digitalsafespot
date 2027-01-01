/** The journey as one filmed flight: sharp living pictures at the stops, real footage in between, both driven by the scroll. */
import {clamp,smooth} from './flight';import {Reel,load,pick} from './reel';import type {Clips,Track} from './reel';import {TALL} from './places';import type {Point} from './places';
const software=/swiftshader|llvmpipe|softpipe|software|basic render/i,RATIO=1672/941,ZOOM=1.05,HOLD=.05;
/** Upright phones get their own, taller film: its shape, a little room for the camera, and the height the camera looks at per stop. */
const SLIM=864/1920,ROOM=1.035,RISE=[.446,.49,.492,.44,.485,.487,.458,.487];
/** Stops where the footage keeps playing in one soft spot while the visitor looks: the place (middle, size) and how many pictures it swings. */
const ALIVE:Record<number,{spot:[number,number,number,number];swing:number;beat:number}>={3:{spot:[.535,.27,.15,.3],swing:10,beat:4.6}};
/** How much the water, the sky and the lines of light move at each stop; and where the digits may fall: behind this distance, above the roof line (phones), down to the horizon. */
const LIFE=[[1,1,1.5],[.9,1,1.6],[.8,1,1.4],[.25,.35,1.5],[.16,.45,1.7],[.42,1,.9],[0,.4,.4],[.12,.35,1.6]],FAR:[number,number,number][]=[[.16,-1,.62],[.08,-1,.5],[.13,-1,.5],[.15,-1,.6],[.055,-1,.54],[.1,-1,.34],[.3,-1,.6],[.1,-1,.6]],FARTALL:[number,number,number][]=[[.24,.33,.6],[.12,.36,.53],[.62,.35,.6],[.34,.33,.6],[.45,.36,.5],[.3,-1,.46],[.4,.2,.56],[.36,.35,.55]],DRIFT=[[.013,.002],[.012,.0015],[.011,.0015],[.009,.001],[.009,.001],[.013,-.003],[-.009,-.0015],[-.009,-.001]],FOCUS=[.62,.3,.6,.6,.35,.2,.6,.5];
const VERT=`#version 300 es
out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FRAG=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;
uniform sampler2D A,B,F,P0,M0,Z0,P1,M1,Z1,N,C;uniform vec4 view,grain,spot,hot;uniform vec2 eye,drift0,drift1,size,css,reach;uniform vec3 life0,life1,far0,far1;uniform float live,k,w0,w1,hasF,hasP1,time,flash,fade,focus0,focus1,asp,fine,glow,slim;float back;
float n(vec2 p){return textureLod(N,p,0.).r;}
/** The footage, sharpened a little. No point may leave the range of its neighbours, so bright edges never get dark lines. */
vec3 clip(sampler2D T,vec2 u){vec2 p=1.1/size;vec3 c=texture(T,u).rgb,l=texture(T,u-vec2(p.x,0.)).rgb,r=texture(T,u+vec2(p.x,0.)).rgb,t=texture(T,u-vec2(0.,p.y)).rgb,b=texture(T,u+vec2(0.,p.y)).rgb;return clamp(c+(c-(l+r+t+b)*.25)*.6,min(c,min(min(l,r),min(t,b))),max(c,max(max(l,r),max(t,b))));}
vec3 film(vec2 u){vec2 f=texture(F,u).rg*reach;return mix(clip(A,u-f*k),clip(B,u+f*(1.-k)),k);}
float hash(float p){return fract(sin(p*345.12)*714.13);}
/** Falling 0s and 1s, as on the homepage: ink and soft halo of one layer, in CSS pixels from the top left. */
vec2 stream(vec2 p,float size,float space,float speed,float light,float seed){
 float col=floor(p.x/space),a=hash(col+seed),x=(p.x-(col+.2+.6*a)*space)/size;if(abs(x)>.7)return vec2(0.);
 float b=hash(col*1.7+seed+9.),line=size*1.15,y=(p.y-time*speed*(.85+.35*b))/line+a*197.,row=floor(y),len=8.+floor(16.*hash(col*2.3+seed+4.)),period=floor(.8*css.y/line)+len,j=period-1.-mod(row,period);if(j>=len)return vec2(0.);
 float shine=light*(j<.5?1.:.78*(1.-j/len)),kind=step(.5,hash(mod(row,811.)*.73+col*3.1+seed+.37*floor(time*1.8+7.*hash(mod(row,577.)+col))));
 vec2 cell=vec2(.5+x*.5882,.5+(y-row-.5)*.6765),ink=textureLod(C,vec2((clamp(cell.x,.02,.98)+kind)*.5,cell.y),max(0.,log2(40./(size*fine)))).rg;return vec2(ink.r,max(ink.r,ink.g))*(.26+.74*shine);
}
vec2 digits(vec2 p){return min(slim>.5?stream(p,11.,27.5,38.,.45,3.)+stream(p,16.,41.667,62.,.7,44.)+stream(p,24.,80.882,96.,1.,85.):stream(p,10.,30.,38.,.45,3.)+stream(p,15.,45.455,62.,.7,44.)+stream(p,23.,88.235,96.,1.,85.),vec2(1.));}
/** A still picture with distance, moving water, drifting sky and light running along its lines. */
vec3 stop(sampler2D P,sampler2D M,sampler2D Z,vec2 u,vec3 life,vec2 drift,float focus,vec3 far,float w){
 vec2 e=eye*w,q=u;for(int i=0;i<5;i++)q=u+e*(textureLod(Z,q,0.).r-focus);
 vec3 m=textureLod(M,q,0.).rgb;float z=textureLod(Z,q,0.).r,d=1./(.12+z*1.4);
 back=max(1.-smoothstep(far.x*.7,far.x*1.3,z),1.-smoothstep(far.y-.02,far.y+.03,q.y))*(1.-smoothstep(far.z-.12,far.z+.02,q.y));
 vec2 s=q*grain.xy*clamp(d*.55,.5,2.4);float a=n(s*.21*vec2(1.,.62)+vec2(time*.012,-time*.03)),b=n(s*.47-vec2(time*.02,time*.055)),rip=a+b-1.;
 vec2 t=q+vec2(rip*.5,(b-.5)*.8)*m.r*life.x*grain.zw*w;vec3 c;
 if(m.g>.01&&life.y>0.){float p0=fract(time*.032),p1=fract(time*.032+.5);vec2 g=drift*life.y*m.g*w*(.65+.7*n(q*1.7));c=mix(texture(P,t-g*(p0-.5)).rgb,texture(P,t-g*(p1-.5)).rgb,abs(p0*2.-1.));}else c=texture(P,t).rgb;
 if(live>.001){float g=live*(1.-smoothstep(.55,1.,length((q-spot.xy)/spot.zw)));if(g>.001)c=mix(c,film(q),g);}
 c*=1.+m.r*life.x*rip*.7*w;c+=c*m.g*life.y*(n(vec2(q.x*.9+q.y*.55+time*.006,time*.011))-.5)*.55*w;
 float wave=pow(.5+.5*sin(q.x*9.+q.y*13.+n(q*.6)*5.-time*1.9),4.);return c+c*m.b*(life.z*.42*(wave-.12)+flash)*w;
}
void main(){
 vec2 u=vec2(v.x-.5,.5-v.y)*view.xy+view.zw,p=vec2(v.x,1.-v.y);vec3 c=vec3(0.);float open=0.,still=min(1.,w0+w1);
 if(hasF>.5&&w0+w1<.999){c=film(u);open=.42*(1.-smoothstep(.09,.3,dot(c,vec3(.3,.5,.2))))*(1.-smoothstep(.34,.5,p.y));}
 if(w0>.001){c=mix(c,stop(P0,M0,Z0,u,life0,drift0,focus0,far0,w0),w0);open=mix(open,back,w0);}
 if(w1>.001&&hasP1>.5){c=mix(c,stop(P1,M1,Z1,u,life1,drift1,focus1,far1,w1),w1);open=mix(open,back,w1);}
 if(glow>.001){vec2 h=(u-hot.xy)/hot.zw;float g=glow*still*exp(-dot(h,h)*1.5);c+=c*g*.5+vec3(.42,.52,.62)*g*.06;}
 open*=smoothstep(.02,.13,p.y)*(1.-slim*.72*(1.-smoothstep(.3,.42,abs(p.x-.5)))*(1.-smoothstep(.33,.42,p.y)));
 if(open>.004){vec2 q=digits(p*css);c=mix(c*(1.-.5*open*q.y),vec3(.98),open*q.x);}
 vec2 e=(v-.5)*vec2(asp,1.);c*=1.-.10*smoothstep(.45,1.15,length(e));
 c+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))+time*.13))-.5)*.014;o=vec4(c*fade,1.);
}`;
type Stop={p:WebGLTexture;m:WebGLTexture;z:WebGLTexture;deep:Uint8ClampedArray};
export async function createFilm(o:{canvas:HTMLCanvasElement;base:string;version:string;small:boolean;force:boolean;stops:number;progress:(v:number)=>void}){
 const{canvas,small,stops}=o,gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!o.force})!;if(!gl)throw Error('no WebGL2');
 const dbg=gl.getExtension('WEBGL_debug_renderer_info'),name=String(dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'');if(!o.force&&software.test(name))throw Error('software rendering');
 const shader=(type:number,src:string)=>{const s=gl.createShader(type)!;gl.shaderSource(s,src);gl.compileShader(s);return s;},prog=gl.createProgram()!;gl.attachShader(prog,shader(gl.VERTEX_SHADER,VERT));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(prog);
 const url=(f:string)=>`${o.base}film/${f}?v=${o.version}`,spot=new Map<string,WebGLUniformLocation|null>(),at=(n:string)=>{let l=spot.get(n);if(l===undefined)spot.set(n,l=gl.getUniformLocation(prog,n));return l;};
 const texture=(mip:boolean,wrap:number=gl.CLAMP_TO_EDGE)=>{const t=gl.createTexture()!;gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);return t;};
 // Tileable noise for water, sky and light
 const noise=texture(true,gl.REPEAT);{const S=256,out=new Float32Array(S*S);let sd=20261;const r=()=>(sd=sd*16807%2147483647)/2147483647;for(let q=0,c=8,a=1;q<5;q++,c*=2,a*=.52){const g=Float32Array.from({length:c*c},r),st=S/c;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const gx=x/st,gy=y/st,x0=Math.floor(gx),y0=Math.floor(gy),fx=smooth(gx-x0),fy=smooth(gy-y0),x1=(x0+1)%c,y1=(y0+1)%c,m=(p:number,s:number,t:number)=>p+(s-p)*t;out[y*S+x]+=a*m(m(g[y0*c+x0],g[y0*c+x1],fx),m(g[y1*c+x0],g[y1*c+x1],fx),fy);}}
  let lo=1e9,hi=-1e9;for(const q of out){lo=Math.min(lo,q);hi=Math.max(hi,q);}gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,S,S,0,gl.RED,gl.UNSIGNED_BYTE,Uint8Array.from(out,q=>255*(q-lo)/(hi-lo)));gl.generateMipmap(gl.TEXTURE_2D);}
 let tall=false,plain=false;const isTall=()=>!plain&&(canvas.clientWidth||1)/(canvas.clientHeight||1)<1;
 // The digits, as on the homepage: 0 and 1 in red, their halo in green
 const chars=texture(true);{const c=document.createElement('canvas');c.width=136;c.height=68;const x=c.getContext('2d')!;x.fillStyle='#000';x.fillRect(0,0,136,68);x.font='500 40px Consolas,"SF Mono",ui-monospace,monospace';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#0f0';x.shadowBlur=12;x.fillStyle='#f00';for(const n of[0,1])x.fillText(String(n),68*(n+.5),34);gl.bindTexture(gl.TEXTURE_2D,chars);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);}
 const flow=texture(false),blank=texture(false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));let flowFor='';
 const clips:Clips=await(await fetch(url('clips.json'))).json(),flights=stops-1;let alive=true;
 // Upright windows show the tall film; browsers that cannot read it keep the wide one
 plain=!!clips[1]&&(await pick(clips[1],'p')).key!=='p';tall=isTall();
 // Stops: three pictures each, only the ones near the camera stay on the card
 const held=new Map<number,Stop>(),coming=new Set<number>(),files=new Map<string,Promise<Blob>>();
 const file=(n:string,p?:(v:number)=>void)=>{let b=files.get(n);if(!b){b=load(url(n),p).then(d=>new Blob([d as Uint8Array<ArrayBuffer>]));b.catch(()=>files.delete(n));files.set(n,b);}return b;},names=(i:number)=>{const t=tall?'-t':'';return[`${i+1}${t||(small?'-s':'')}.webp`,`${i+1}${t}-map.webp`,`${i+1}${t}-z.webp`];};
 async function still(i:number,p?:(v:number)=>void){
  if(held.has(i)||coming.has(i)||i<0||i>=stops)return;coming.add(i);const mine=tall;
  try{const pics=await Promise.all(names(i).map(async(n,k)=>createImageBitmap(await file(n,k?undefined:p),{premultiplyAlpha:'none',colorSpaceConversion:'none'})));if(!alive||mine!==tall)return;
   const s=new OffscreenCanvas(64,64).getContext('2d',{willReadFrequently:true})!;s.drawImage(pics[2],0,0,64,64);const deep=s.getImageData(0,0,64,64).data;
   const[a,m,z]=pics.map((b,k)=>{const t=texture(!k);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);if(!k)gl.generateMipmap(gl.TEXTURE_2D);b.close();return t;});held.set(i,{p:a,m,z,deep});}
  finally{coming.delete(i);}
 }
 // Flights: the whole file stays in memory, pictures are read from it as the camera moves
 type Ready={track:Track;grid:[number,number,number];data:Uint8Array;direct:boolean;flow:Int8Array};const packs=new Map<number,Ready>();const fetching=new Map<number,Promise<void>>();let reel:Reel|null=null,reelFor=-1;
 const decode=(i:number,r:Ready)=>new Reel(gl,clips[i+1],r.track,r.data,r.direct,r.flow,small?18:r.track.w>1400?20:24);
 const unpack=async(d:Uint8Array,c:number,[w,h]:[number,number,number])=>{const b=new Int8Array(await new Response(new Blob([d as Uint8Array<ArrayBuffer>]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),n=clips[c].n,g=w*h,out=new Int8Array(n*g*2);for(let a=0;a<2;a++)for(let p=0;p<g;p++){let s=0;for(let f=0;f<n;f++){s=(s+b[(a*n+f)*g+p])<<24>>24;out[(f*g+p)*2+a]=s;}}return out;};
 const flight=(i:number,p?:(v:number)=>void):Promise<void>=>{let f=fetching.get(i);if(!f){f=(async()=>{const c=clips[i+1];if(!c)throw Error('no clip '+(i+1));const mine=tall,k=await pick(c,mine?'p':small?'s':'');const grid=mine?c.pflow:c.flow,[data,flow]=await Promise.all([load(url(k.track.name),p),load(url(`clip-${i+1}-${mine?'p':''}flow.bin`)).then(d=>unpack(d,i+1,grid)).catch(()=>new Int8Array(c.n*grid[0]*grid[1]*2))]);if(mine===tall)packs.set(i,{track:k.track,grid,data,direct:k.direct,flow});})();const me=f;f.catch(()=>{if(fetching.get(i)===me)fetching.delete(i);});fetching.set(i,f);}return f;};
 const part=[0,0],say=()=>o.progress(.08+part[0]*.32+part[1]*.6);await Promise.all([still(0,v=>{part[0]=v;say();}),flights>0?flight(0,v=>{part[1]=v;say();}):0]);void still(1);
 // The rest arrives in the background, the flight that is needed next always first
 let round=0;const rest=async()=>{const me=++round;for(let tries=0;alive&&me===round&&tries<flights*3;tries++){const need=[...Array(flights).keys()].filter(i=>!packs.has(i)).sort((a,b)=>(a+1>state.at?a-state.at:8+state.at-a)-(b+1>state.at?b-state.at:8+state.at-b))[0];if(need===undefined)return;await flight(need).catch(()=>new Promise(r=>setTimeout(r,1500)));}};
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('Journey shader: '+gl.getProgramInfoLog(prog));
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.useProgram(prog);['A','B','F','P0','M0','Z0','P1','M1','Z1','N','C'].forEach((n,i)=>gl.uniform1i(at(n),i));
 let cssW=1,cssH=1,scale=1,slow=0,fast=0,last=0;const cap=small?2:1.75,view=[1,1,.5,.5],state={at:0,px:0,py:0,pxTo:0,pyTo:0,hx:0,hy:0,hold:false,flash:0,fade:0,ms:16,frame:0,way:1,wait:false,live:0,rest:0,glow:0,glowTo:0};const hot=[.5,.5,.1,.1];void rest();
 const drop=(s:Stop)=>[s.p,s.m,s.z].forEach(t=>gl.deleteTexture(t));
 function resize(){const t=isTall();if(t!==tall){tall=t;packs.clear();fetching.clear();reel?.close();reel=null;reelFor=-1;flowFor='';held.forEach(drop);held.clear();coming.clear();void rest();}
  cssW=canvas.clientWidth||1;cssH=canvas.clientHeight||1;const r=Math.min(devicePixelRatio||1,cap,Math.sqrt((small?2.2e6:4.2e6)/(cssW*cssH)))*scale;canvas.width=Math.max(2,Math.round(cssW*r));canvas.height=Math.max(2,Math.round(cssH*r));}
 const bind=(unit:number,t:WebGLTexture|null|undefined)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t??blank);};
 const curve=(t:number[],x:number)=>{const p=clamp(x)*(t.length-1),i=Math.min(t.length-2,Math.floor(p));return t[i]+(t[i+1]-t[i])*(p-i);};
 function frame(i:number,t:number){
  const a=cssW/cssH;if(tall){const wide=a>=SLIM;view[0]=(wide?1:a/SLIM)/ROOM;view[1]=(wide?SLIM/a:1)/ROOM;view[2]=.5;view[3]=clamp(RISE[i]+(RISE[Math.min(stops-1,i+1)]-RISE[i])*smooth(t),view[1]/2+.012,1-view[1]/2-.012);return;}
  const wide=a>=RATIO;view[0]=wide?1/ZOOM:a/RATIO/ZOOM;view[1]=wide?RATIO/a/ZOOM:1/ZOOM;const room=Math.max(0,.5-view[0]/2-.018),c=clips[i+1];view[2]=.5+clamp(c?curve(c.look,curve(c.time,t)/(c.n-1))-.5:0,-room,room);view[3]=.5;
 }
 function draw(f:{at:number;time:number;dt:number;speed:number}){
  if(gl.isContextLost())return false;const t0=performance.now(),e=1-Math.exp(-f.dt*4);state.px+=(state.pxTo-state.px)*e;state.py+=(state.pyTo-state.py)*e;state.flash*=Math.exp(-f.dt*2.4);state.fade=Math.min(1,state.fade+f.dt*1.6);if(!state.hold){const b=Math.exp(-f.dt*3);state.hx*=b;state.hy*=b;}
  // The camera waits at a stop until the next flight has arrived, then catches up without a jump
  let to=clamp(f.at,0,stops-1);const now=Math.floor(Math.min(state.at,stops-1-1e-6));if(to>state.at)for(let i=now;i<flights&&i<to;i++)if(!packs.has(i)){to=Math.min(to,i);break;}
  if(to<state.at)for(let i=Math.ceil(state.at)-1;i>=0&&i+1>to;i--)if(!packs.has(i)){to=Math.max(to,i+1);break;}
  state.wait=Math.abs(to-f.at)>.01;const gap=to-state.at,before=state.at;state.at=Math.abs(gap)<.04?to:state.at+Math.sign(gap)*Math.min(Math.abs(gap),Math.max(.02,f.dt*3.2));if(state.at!==before)state.way=Math.sign(state.at-before);
  const i=clamp(Math.floor(state.at),0,Math.max(0,flights-1)),x=state.at-i,u=clamp((x-HOLD)/(1-2*HOLD));let w0=1-smooth(x/HOLD),w1=1-smooth((1-x)/HOLD);
  for(let k=0;k<stops;k++){if(Math.abs(k-state.at)<1.3)void still(k).catch(()=>{});else if(Math.abs(k-state.at)>(small?1.6:2.2)&&held.has(k)){const s=held.get(k)!;held.delete(k);drop(s);}}
  const pack=packs.get(i);if(reelFor!==i&&pack){reel?.close();reel=decode(i,pack);reelFor=i;}
  let a:WebGLTexture|null=null,b:WebGLTexture|null=null,k=0,has=0,lively=0;
  if(reel&&reelFor===i){const on=ALIVE[i+Math.round(x)],near=Math.min(x,1-x)<HOLD*.3;state.rest=on&&near&&gap===0?state.rest+f.dt:0;state.live=clamp(state.live+(state.rest>.5?f.dt*1.1:-f.dt*3.5));
   const swing=on&&state.live>0?smooth(state.live)*on.swing*(.5-.5*Math.cos((state.rest-.5)/on.beat*Math.PI*2)):0,moment=clamp(curve(reel.clip.time,u)+(x<.5?swing:-swing),0,reel.clip.n-1);if(on){const[x,y,w,h]=on.spot,[l,r,t,b]=TALL[i+Math.round(x)];gl.uniform4f(at('spot'),...(tall?[(x-l)/(r-l),t+y*(b-t),w/(r-l),h*(b-t)]:on.spot) as [number,number,number,number]);lively=smooth(state.live);}
   reel.want(moment,f.speed||state.way);const r=reel.around(moment);if(r&&(w0+w1<.001||Math.abs(r.i-moment)<4)){a=r.a;b=r.b;k=r.k;has=1;const key=i+':'+r.i;if(flowFor!==key){flowFor=key;const[w,h]=pack!.grid;gl.bindTexture(gl.TEXTURE_2D,flow);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8_SNORM,w,h,0,gl.RG,gl.BYTE,reel.flow.subarray(r.i*w*h*2,(r.i+1)*w*h*2));}}}
  const s0=held.get(i),s1=held.get(i+1);if(!s0)w0=0;if(!s1)w1=0;if(!has){if(s0&&(x<.5||!s1)){w0=1;w1=0;}else if(s1){w1=1;w0=0;}else return false;}
  frame(i,u);gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(prog);gl.bindVertexArray(vao);
  [a,b,flow,s0?.p,s0?.m,s0?.z,s1?.p,s1?.m,s1?.z,noise,chars].forEach((t,n)=>bind(n,t));
  const sway=[Math.sin(f.time*.23)*.0035,Math.sin(f.time*.31+1)*.0022],room=Math.max(0,(1-1/(tall?ROOM:ZOOM))/2-.002),ex=clamp(-state.px*.011-state.hx+sway[0],-.03,.03),ey=clamp(state.py*.007+state.hy+sway[1],-.022,.022);
  gl.uniform4f(at('view'),view[0],view[1],view[2]+clamp(state.px*.006,-room,room),view[3]-clamp(state.py*.004,-room,room));gl.uniform2f(at('eye'),ex,ey);gl.uniform2f(at('size'),pack?.track.w??1280,pack?.track.h??720);gl.uniform2f(at('css'),cssW,cssH);const wide=127/1024;gl.uniform2f(at('reach'),wide,wide*(tall?SLIM:16/9));gl.uniform4f(at('grain'),...(tall?[7.5,62,.0105,.0034]:[12.46,26,.0075,.0075]) as [number,number,number,number]);gl.uniform4fv(at('hot'),hot);state.glow+=(state.glowTo-state.glow)*(1-Math.exp(-f.dt*5));
  gl.uniform3fv(at('life0'),LIFE[i]);gl.uniform3fv(at('life1'),LIFE[Math.min(7,i+1)]);const go=(k:number)=>{const[x,y]=DRIFT[Math.min(7,k)];return tall?[x*1.5,y*.45]:[x,y];},far=tall?FARTALL:FAR;gl.uniform2fv(at('drift0'),go(i));gl.uniform2fv(at('drift1'),go(i+1));gl.uniform3fv(at('far0'),far[i]);gl.uniform3fv(at('far1'),far[Math.min(7,i+1)]);
  for(const[n,q] of[['k',k],['live',lively],['w0',w0],['w1',w1],['hasF',has],['hasP1',s1?1:0],['time',f.time],['flash',state.flash],['fade',smooth(state.fade)],['focus0',FOCUS[i]],['focus1',FOCUS[Math.min(7,i+1)]],['asp',cssW/cssH],['fine',canvas.width/cssW],['glow',state.glow],['slim',cssW/cssH<.8?1:0]] as [string,number][])gl.uniform1f(at(n),q);
  gl.drawArrays(gl.TRIANGLES,0,3);eyeNow[0]=ex;eyeNow[1]=ey;
  const ms=Math.max(performance.now()-t0,f.dt*1000);state.ms+=(ms-state.ms)*.06;state.frame++;if(!o.force&&state.frame>60&&performance.now()-last>1600){if(state.ms>26&&scale>.5){if(++slow>26){scale=Math.max(.5,scale*.82);resize();slow=0;last=performance.now();}}else slow=0;if(state.ms<14&&scale<1){if(++fast>260){scale=Math.min(1,scale*1.12);resize();fast=0;last=performance.now();}}else fast=0;}
  return true;
 }
 const eyeNow=[0,0];
 return{resize,draw,point(x:number,y:number){state.pxTo=x;state.pyTo=y;},turn(x:number,y:number){state.hold=true;state.hx=clamp(state.hx-x*.035,-.024,.024);state.hy=clamp(state.hy-y*.035,-.016,.016);},release(){state.hold=false;},waiting:()=>state.wait,pulse(_k=-1){state.flash=.9;},
  /** Is this the tall phone film? */
  tall:()=>tall,
  /** Screen position of a point of a stop's picture, as the camera sees it now. */
  project(i:number,[x,y]:Point,near:Point=[x,y]):Point{const d=held.get(i)?.deep,z=d?d[(clamp(Math.floor(near[1]*64),0,63)*64+clamp(Math.floor(near[0]*64),0,63))*4]/255:.6,k=z-FOCUS[i];return[((x-eyeNow[0]*k-view[2])/view[0]+.5)*cssW,((y-eyeNow[1]*k-view[3])/view[1]+.5)*cssH];},
  /** Light on the object behind the tab that is active; null lets it go dark. */
  light(spot:[number,number,number,number]|null){if(spot)spot.forEach((v,k)=>hot[k]=v);state.glowTo=spot?1:0;},
  moving:()=>state.fade<1||state.wait||state.flash>.01||Math.abs(state.glow-state.glowTo)>.01||Math.abs(state.px-state.pxTo)>.003||Math.abs(state.hx)>.0005||!held.has(Math.round(state.at))||!!(reel&&!reel.calm(curve(reel.clip.time,clamp((state.at-reelFor-HOLD)/(1-2*HOLD))))),
  stats:()=>({at:state.at,tall,ms:state.ms,scale,width:canvas.width,height:canvas.height,renderer:name,flights:[...packs.keys()],reel:reel?.state(),wait:state.wait}),
  dispose(){alive=false;reel?.close();reel=null;held.forEach(drop);held.clear();gl.getExtension('WEBGL_lose_context')?.loseContext();}};
}
export type Film=Awaited<ReturnType<typeof createFilm>>;
