/** The journey as one filmed flight: sharp living pictures at the stops, real footage in between, both driven by the scroll. */
import {clamp,smooth} from './flight';import {Reel,load,pick} from './reel';import type {Acts,Clips,Item,Track} from './reel';import {toTall} from './places';import type {Point} from './places';
const software=/swiftshader|llvmpipe|softpipe|software|basic render/i,RATIO=1672/941,ZOOM=1.05;
/** Around a scene the sharp picture travels along with the footage for up to SHARP pictures of the film, until it has moved by this part of the width (phone film, wide film). The names on the objects are followed a little longer. */
const NEAR=32,SHARP=18,MOVED=[[.02,.1],[.002,.011]];
/** Upright phones get their own, taller film: its shape, a little room for the camera, and the height the camera looks at per stop. */
const SLIM=864/1920,ROOM=1.035,RISE=[.446,.49,.492,.5,.485,.487,.458,.487];
/** Where dark bars stand before the open air: there the digits fall behind them. */
const BARS=[0,0,0,1,1,.4,0,0];
/** How much the water, the sky and the lines of light move at each stop. */
const LIFE=[[1,1,1.5],[.9,1,1.6],[.8,1,1.4],[.25,.35,1.5],[.16,.45,1.7],[.42,1,.9],[0,.4,.4],[.12,.35,1.6]],DRIFT=[[.013,.002],[.012,.0015],[.011,.0015],[.009,.001],[.009,.001],[.013,-.003],[-.009,-.0015],[-.009,-.001]],FOCUS=[.62,.3,.6,.6,.35,.2,.6,.5];
const VERT=`#version 300 es
out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FRAG=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;
uniform sampler2D A,B,F,P0,M0,Z0,P1,M1,Z1,N,C,W0,W1,S0,S1,R;uniform vec4 view,grain,spot,hot,keep[20];uniform vec2 edge;uniform vec2 eye,drift0,drift1,size,css,reach,unit;uniform vec3 life0,life1,tint;uniform int keeps;uniform float live,step_,acted,bars,k,w0,w1,hasF,hasP1,time,flash,fade,focus0,focus1,asp,fine,glow,slim,clear;float back;vec2 open2;
float n(vec2 p){return textureLod(N,p,0.).r;}
/** The footage, sharpened a little. No point may leave the range of its neighbours, so bright edges never get dark lines. */
vec3 clip(sampler2D T,vec2 u){vec2 p=1.1/size;vec3 c=textureLod(T,u,0.).rgb,l=textureLod(T,u-vec2(p.x,0.),0.).rgb,r=textureLod(T,u+vec2(p.x,0.),0.).rgb,t=textureLod(T,u-vec2(0.,p.y),0.).rgb,b=textureLod(T,u+vec2(0.,p.y),0.).rgb;return clamp(c+(c-(l+r+t+b)*.25)*.6,min(c,min(min(l,r),min(t,b))),max(c,max(max(l,r),max(t,b))));}
vec3 film(vec2 u){vec2 f=textureLod(F,u,0.).rg*reach;open2=vec2(textureLod(R,u-f*k,0.).r,textureLod(R,u+f*(1.-k),0.).g);return mix(clip(A,u-f*k),clip(B,u+f*(1.-k)),k)*tint;}
float hash(float p){return fract(sin(p*345.12)*714.13);}
/** Falling 0s and 1s, as on the homepage: ink and soft halo of one layer, in CSS pixels from the top left. */
vec2 stream(vec2 p,float size,float space,float speed,float light,float seed){
 float col=floor(p.x/space),a=hash(col+seed),x=(p.x-(col+.2+.6*a)*space)/size;if(abs(x)>.7)return vec2(0.);
 float b=hash(col*1.7+seed+9.),line=size*1.15,y=(p.y-time*speed*(.85+.35*b))/line+a*197.,row=floor(y),len=8.+floor(16.*hash(col*2.3+seed+4.)),period=floor(.8*css.y/line)+len,j=period-1.-mod(row,period);if(j>=len)return vec2(0.);
 float shine=light*(j<.5?1.:.78*(1.-j/len)),kind=step(.5,hash(mod(row,811.)*.73+col*3.1+seed+.37*floor(time*1.8+7.*hash(mod(row,577.)+col))));
 vec2 cell=vec2(.5+x*.5882,.5+(y-row-.5)*.6765),ink=textureLod(C,vec2((clamp(cell.x,.02,.98)+kind)*.5,cell.y),max(0.,log2(40./(size*fine)))).rg;return vec2(ink.r,max(ink.r,ink.g))*(.26+.74*shine);
}
vec2 digits(vec2 p){return min(slim>.5?stream(p,10.,22.,74.,.42,3.)+stream(p,14.,36.,118.,.66,44.)+stream(p,18.,70.,168.,.8,85.):stream(p,10.,24.,78.,.42,3.)+stream(p,14.,40.,124.,.66,44.)+stream(p,19.,78.,176.,.8,85.),vec2(1.));}
/** A still picture with distance, moving water, drifting sky and light running along its lines. It follows the footage around its scene (W).
 The picture is always read at a stated size (level): left to the graphics chip, phones pick the tiny, dark version along every edge of a mask and scatter black specks. */
vec3 stop(sampler2D P,sampler2D M,sampler2D Z,sampler2D W,sampler2D S,sampler2D X,sampler2D Y,vec2 u,vec3 life,vec2 drift,float focus,float w){
 vec2 px=vec2(textureSize(P,0))*unit;float level=max(0.,log2(max(px.x,px.y))-.45);u+=textureLod(W,u,0.).rg;
 vec2 e=eye*w,q=u;for(int i=0;i<5;i++)q=u+e*(textureLod(Z,q,0.).r-focus);
 vec3 m=textureLod(M,q,0.).rgb;float z=textureLod(Z,q,0.).r,d=1./(.12+z*1.4);
 back=textureLod(S,q,0.).r;
 vec2 s=q*grain.xy*clamp(d*.55,.5,2.4);float a=n(s*.21*vec2(1.,.62)+vec2(time*.012,-time*.03)),b=n(s*.47-vec2(time*.02,time*.055)),rip=a+b-1.;
 vec2 t=q+vec2(rip*.5,(b-.5)*.8)*m.r*life.x*grain.zw*w;vec3 c;
 if(m.g>.01&&life.y>0.){float p0=fract(time*.032),p1=fract(time*.032+.5);vec2 g=drift*life.y*m.g*w*(.65+.7*n(q*1.7));c=mix(textureLod(P,t-g*(p0-.5),level).rgb,textureLod(P,t-g*(p1-.5),level).rgb,abs(p0*2.-1.));}else c=textureLod(P,t,level).rgb;
 if(live>.001){vec2 a=(q-spot.xy)/(spot.zw-spot.xy),d=min(a,1.-a)+edge;float g=live*smoothstep(0.,.06,d.x)*smoothstep(0.,.08,d.y)*textureLod(X,a,0.).a;if(g>.001){c=mix(c,mix(clip(X,a),clip(Y,a),step_),g);if(acted>.5){vec2 o=textureLod(R,a,0.).rg;back=mix(back,mix(o.r,o.g,step_),g);}}}
 c*=1.+m.r*life.x*rip*.7*w;c+=c*m.g*life.y*(n(vec2(q.x*.9+q.y*.55+time*.006,time*.011))-.5)*.55*w;
 float wave=pow(.5+.5*sin(q.x*9.+q.y*13.+n(q*.6)*5.-time*1.9),4.);return c+c*m.b*(life.z*.42*(wave-.12)+flash)*w;
}
void main(){
 vec2 u=vec2(v.x-.5,.5-v.y)*view.xy+view.zw,p=vec2(v.x,1.-v.y);vec3 c=vec3(0.);float open=0.,still=min(1.,w0+w1);
 if(hasF>.5&&w0+w1<.999){c=film(u);open=acted>.5?0.:mix(open2.x,open2.y,k);}
 if(w0>.001){c=mix(c,stop(P0,M0,Z0,W0,S0,P1,M1,u,life0,drift0,focus0,w0),w0);open=mix(open,back,w0);}
 if(w1>.001&&hasP1>.5){c=mix(c,stop(P1,M1,Z1,W1,S1,P0,M0,u,life1,drift1,focus1,w1),w1);open=mix(open,back,w1);}
 if(glow>.001){vec2 h=(u-hot.xy)/hot.zw;float g=glow*still*exp(-dot(h,h)*1.5);c+=c*g*.5+vec3(.42,.52,.62)*g*.06;}
 float lum=dot(c,vec3(.3,.5,.2));open*=.56*smoothstep(.02,.1,p.y)*(1.-smoothstep(.34,.6,lum))*mix(1.,smoothstep(.026,.062,lum),bars);
 // Always outside, far behind everything: the digits fall like rain and make room for titles, tabs and buttons
 if(open>.004){vec2 m=p*css;float room=1.;for(int i=0;i<keeps;i++){vec2 d=max(abs(m-keep[i].xy)-keep[i].zw,0.);room*=smoothstep(2.,30.,length(d));}open*=mix(1.,room,clear);}
 if(open>.004){vec2 q=digits(p*css);c=mix(c*(1.-.3*open*q.y),vec3(.86,.92,.98),open*q.x);}
 vec2 e=(v-.5)*vec2(asp,1.);c*=1.-.10*smoothstep(.45,1.15,length(e));
 c+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))+time*.13))-.5)*.014;o=vec4(c*fade,1.);
}`;
/** Two pictures of an object's film, laid into the scene's board with soft edges. */
const TILE=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D A,B;uniform float k;
void main(){vec2 d=min(v,1.-v);o=vec4(mix(textureLod(A,v,0.).rgb,textureLod(B,v,0.).rgb,k),smoothstep(0.,.05,min(d.x,d.y)));}`;
type Path={exact:Float32Array[];soft:Float32Array[]};type Stop={p:WebGLTexture;m:WebGLTexture;z:WebGLTexture;s:WebGLTexture;deep:Uint8ClampedArray};
export async function createFilm(o:{canvas:HTMLCanvasElement;base:string;version:string;small:boolean;force:boolean;stops:number;progress:(v:number)=>void}){
 const{canvas,small,stops}=o,gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!o.force})!;if(!gl)throw Error('no WebGL2');
 const dbg=gl.getExtension('WEBGL_debug_renderer_info'),name=String(dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'');if(!o.force&&software.test(name))throw Error('software rendering');
 const shader=(type:number,src:string)=>{const s=gl.createShader(type)!;gl.shaderSource(s,src);gl.compileShader(s);return s;},prog=gl.createProgram()!;gl.attachShader(prog,shader(gl.VERTEX_SHADER,VERT));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(prog);
 const tile=gl.createProgram()!;gl.attachShader(tile,shader(gl.VERTEX_SHADER,VERT));gl.attachShader(tile,shader(gl.FRAGMENT_SHADER,TILE));gl.linkProgram(tile);const tileAt={A:gl.getUniformLocation(tile,'A'),B:gl.getUniformLocation(tile,'B'),k:gl.getUniformLocation(tile,'k')};
 const url=(f:string)=>`${o.base}film/${f}?v=${o.version}`,spot=new Map<string,WebGLUniformLocation|null>(),at=(n:string)=>{let l=spot.get(n);if(l===undefined)spot.set(n,l=gl.getUniformLocation(prog,n));return l;};
 const texture=(mip:boolean,wrap:number=gl.CLAMP_TO_EDGE)=>{const t=gl.createTexture()!;gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);return t;};
 // Tileable noise for water, sky and light
 const noise=texture(true,gl.REPEAT);{const S=256,out=new Float32Array(S*S);let sd=20261;const r=()=>(sd=sd*16807%2147483647)/2147483647;for(let q=0,c=8,a=1;q<5;q++,c*=2,a*=.52){const g=Float32Array.from({length:c*c},r),st=S/c;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const gx=x/st,gy=y/st,x0=Math.floor(gx),y0=Math.floor(gy),fx=smooth(gx-x0),fy=smooth(gy-y0),x1=(x0+1)%c,y1=(y0+1)%c,m=(p:number,s:number,t:number)=>p+(s-p)*t;out[y*S+x]+=a*m(m(g[y0*c+x0],g[y0*c+x1],fx),m(g[y1*c+x0],g[y1*c+x1],fx),fy);}}
  let lo=1e9,hi=-1e9;for(const q of out){lo=Math.min(lo,q);hi=Math.max(hi,q);}gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,S,S,0,gl.RED,gl.UNSIGNED_BYTE,Uint8Array.from(out,q=>255*(q-lo)/(hi-lo)));gl.generateMipmap(gl.TEXTURE_2D);}
 let tall=false,plain=false;const isTall=()=>!plain&&(canvas.clientWidth||1)/(canvas.clientHeight||1)<1;
 // The digits, as on the homepage: 0 and 1 in red, their halo in green
 const chars=texture(true);{const c=document.createElement('canvas');c.width=136;c.height=68;const x=c.getContext('2d')!;x.fillStyle='#000';x.fillRect(0,0,136,68);x.font='500 40px Consolas,"SF Mono",ui-monospace,monospace';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#0f0';x.shadowBlur=12;x.fillStyle='#f00';for(const n of[0,1])x.fillText(String(n),68*(n+.5),34);gl.bindTexture(gl.TEXTURE_2D,chars);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);}
 const warp=[0,1].map(()=>texture(false)),flat=texture(false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,1,1,0,gl.RG,gl.FLOAT,new Float32Array(2));const flow=texture(false),blank=texture(false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));let flowFor='',rainFor='';const rain=texture(false);let two=new Uint8Array(0);
 /** The open air of two pictures in a row, one in red, one in green. */
 const air=(key:string,d:Uint8Array,[w,h]:[number,number],i:number)=>{if(rainFor===key)return;rainFor=key;const g=w*h,a=i*g,b=Math.min(d.length-g,a+g);if(two.length!==g*2)two=new Uint8Array(g*2);for(let p=0;p<g;p++){two[p*2]=d[a+p];two[p*2+1]=d[b+p];}gl.bindTexture(gl.TEXTURE_2D,rain);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,w,h,0,gl.RG,gl.UNSIGNED_BYTE,two);};
 const[clips,acts]:[Clips,Acts]=await Promise.all([fetch(url('clips.json')).then(r=>r.json()),fetch(url('acts.json')).then(r=>r.ok?r.json():{}).catch(()=>({}))]),flights=stops-1;let alive=true;
 // Upright windows show the tall film; browsers that cannot read it keep the wide one
 plain=!!clips[1]&&(await pick(clips[1],'p')).key!=='p';tall=isTall();
 // Stops: three pictures each, only the ones near the camera stay on the card
 const pace={rush:false,at:0},held=new Map<number,Stop>(),coming=new Set<number>(),files=new Map<string,Promise<Blob>>();
 const file=(n:string,p?:(v:number)=>void)=>{let b=files.get(n);if(!b){b=load(url(n),p).then(d=>new Blob([d as Uint8Array<ArrayBuffer>]));b.catch(()=>files.delete(n));files.set(n,b);}return b;},names=(i:number)=>{const t=tall?'-t':'';return[`${i+1}${t||(small?'-s':'')}.webp`,`${i+1}${t}-map.webp`,`${i+1}${t}-z.webp`,`${i+1}${t}-sky.webp`];};
 async function still(i:number,p?:(v:number)=>void){
  if(held.has(i)||coming.has(i)||i<0||i>=stops)return;coming.add(i);const mine=tall;
  try{const got=await Promise.all(names(i).map((n,k)=>file(n,k?undefined:p)));while(alive&&pace.rush&&Math.abs(i-pace.at)>.5)await new Promise(r=>setTimeout(r,90));   // big pictures go to the card while the camera is calm
   const pics=await Promise.all(got.map(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})));if(!alive||mine!==tall)return;
   const s=new OffscreenCanvas(64,64).getContext('2d',{willReadFrequently:true})!;s.drawImage(pics[2],0,0,64,64);const deep=s.getImageData(0,0,64,64).data;
   const[a,m,z,d]=pics.map((b,k)=>{const t=texture(!k);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);if(!k)gl.generateMipmap(gl.TEXTURE_2D);b.close();return t;});held.set(i,{p:a,m,z,s:d,deep});}
  finally{coming.delete(i);}
 }
 // Flights: the whole file stays in memory, pictures are read from it as the camera moves
 type Ready={track:Track;grid:[number,number,number];data:Uint8Array;direct:boolean;flow:Int8Array;rain:Uint8Array;paths:Path[]};const packs=new Map<number,Ready>();const fetching=new Map<number,Promise<void>>();let reel:Reel|null=null,reelFor=-1,spare:Reel|null=null,spareFor=-1;
 const decode=(i:number,r:Ready)=>new Reel(gl,clips[i+1],r.track,r.data,r.direct,r.flow,small?18:r.track.w>1400?20:24);
 const breathe=()=>new Promise<void>(r=>setTimeout(r)),unzip=async(d:Uint8Array)=>new Response(new Blob([d as Uint8Array<ArrayBuffer>]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 /** Where it is open air in every picture of a film, packed as differences. */
 const sky=async(name:string,[w,h]:[number,number],n:number)=>{const b=new Uint8Array(await unzip(await load(url(name)))),g=w*h;for(let p=g;p<n*g;p++)b[p]=(b[p]+b[p-g])&255;return b;};
 const unpack=async(d:Uint8Array,c:number,[w,h]:[number,number,number])=>{const b=new Int8Array(await unzip(d)),n=clips[c].n,g=w*h,out=new Int8Array(n*g*2);for(let a=0;a<2;a++)for(let p=0;p<g;p++){let s=0;for(let f=0;f<n;f++){s=(s+b[(a*n+f)*g+p])<<24>>24;out[(f*g+p)*2+a]=s;}}return out;};
 /** Where every point of a film picture lies in the sharp picture at the start [0] and at the end [1] of its flight: the film's own movement, added up. */
 const follow=async(flow:Int8Array,c:number,[w,h]:[number,number,number]):Promise<Path[]>=>{
  const n=clips[c].n,g=w*h,kx=1/1024,ky=kx*(tall?SLIM:16/9),move=(f:number,p:number,a:number)=>flow[(f*g+p)*2+a]*(a?ky:kx);
  const read=(F:Float32Array,x:number,y:number,a:number)=>{const X=clamp(x*w-.5,0,w-1.001),Y=clamp(y*h-.5,0,h-1.001),i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,at=(i:number,j:number)=>F[(j*w+i)*2+a];return(at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v;};
  // Evened out for the picture, so straight edges stay straight; the names use the exact one
  const soft=(F:Float32Array)=>{let a=F;for(let pass=0;pass<3;pass++)for(const[s,len] of[[1,w],[w,h]]){const b=new Float32Array(a.length);for(let p=0;p<g;p++){const at=s===1?p%w:Math.floor(p/w),q=p-at*s;for(let c=0;c<2;c++){let t=0;for(let d=-2;d<=2;d++)t+=a[(q+clamp(at+d,0,len-1)*s)*2+c];b[p*2+c]=t/5;}}a=b;}return a;};
  const both:Path[]=[];for(const way of[1,-1]){const out=[new Float32Array(g*2)];for(let k=1;k<=Math.min(NEAR,n-1);k++){if(k%3===0)await breathe();   // in small bites, so nothing stutters while a flight arrives
   const last=out[k-1],D=new Float32Array(g*2),f=way>0?k-1:n-1-k;for(let p=0;p<g;p++){const dx=-way*move(f,p,0),dy=-way*move(f,p,1),x=(p%w+.5)/w+dx,y=(Math.floor(p/w)+.5)/h+dy;D[p*2]=dx+read(last,x,y,0);D[p*2+1]=dy+read(last,x,y,1);}out.push(D);}const even:Float32Array[]=[];for(const[q,F] of out.slice(0,SHARP+2).entries()){if(q%4===0)await breathe();even.push(soft(F));}both.push({exact:out,soft:even});}return both;
 };
 const flight=(i:number,p?:(v:number)=>void):Promise<void>=>{let f=fetching.get(i);if(!f){f=(async()=>{const c=clips[i+1];if(!c)throw Error('no clip '+(i+1));const mine=tall,k=await pick(c,mine?'p':small?'s':'');const grid=mine?c.pflow:c.flow,rg=mine?c.prain:c.rain,[data,flow,rain]=await Promise.all([load(url(k.track.name),p),load(url(`clip-${i+1}-${mine?'p':''}flow.bin`)).then(d=>unpack(d,i+1,grid)).catch(()=>new Int8Array(c.n*grid[0]*grid[1]*2)),sky(`clip-${i+1}-${mine?'p':''}rain.bin`,rg,c.n).catch(()=>new Uint8Array(c.n*rg[0]*rg[1]))]);const paths=await follow(flow,i+1,grid);if(mine===tall)packs.set(i,{track:k.track,grid,data,direct:k.direct,flow,rain,paths});})();const me=f;f.catch(()=>{if(fetching.get(i)===me)fetching.delete(i);});fetching.set(i,f);}return f;};
 // Scenes that go on living while the camera rests: a short film of their own, either one loop or one movement per tab
 type Board={tex:WebGLTexture;fbo:WebGLFramebuffer;w:number;h:number;rect:Item['rect'];list:{item:Item;reel:Reel;at:number;way:number;wait:number;drawn:string}[]};type Act={reel:Reel;board?:Board;rain:Uint8Array|null;at:number;seg:number;aim:number;auto:boolean;wait:number;way:number;sway?:number};const playing=new Map<number,Act>(),calling=new Set<number>();
 const shut=(a:Act)=>{if(a.board){a.board.list.forEach(t=>t.reel.close());gl.deleteFramebuffer(a.board.fbo);gl.deleteTexture(a.board.tex);}else a.reel.close();};
 /** With a mouse, every object of such a scene has its own film and answers the pointer; otherwise one film shows them all. */
 const mouse=matchMedia('(hover:hover) and (pointer:fine)'),goods=new Map<number,Promise<{k:Awaited<ReturnType<typeof pick>>;data:Uint8Array}[]>>();
 const wares=(i:number)=>{let p=goods.get(i);if(!p){p=Promise.all(acts[i].items!.map(async t=>{const k=await pick(t,'');return{k,data:await load(url(k.track.name))};}));p.catch(()=>goods.delete(i));goods.set(i,p);}return p;};
 const lay=(i:number,all:Awaited<ReturnType<typeof wares>>):Board=>{const[l,t,r,b]=acts[i].rect,w=Math.round((r-l)*2160),h=Math.round((b-t)*1215),tex=gl.createTexture()!,fbo=gl.createFramebuffer()!;gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const[k,v] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return{tex,fbo,w,h,rect:acts[i].rect,list:all.map(({k,data},n)=>({item:acts[i].items![n],reel:new Reel(gl,acts[i].items![n],k.track,data,k.direct,new Int8Array(0),14),at:0,way:1,wait:0,drawn:''}))};};
 /** An object drifts quietly; under the pointer it goes through its movement again and again, and comes back to rest when the pointer leaves. */
 function handle(a:Act,dt:number){a.board!.list.forEach((t,n)=>{const{idle,pause}=t.item,end=t.item.n-1,on=!a.auto&&a.aim===n,was=t.at,step=dt*24;if(!t.reel.calm(was))return;
  if(t.at<idle){if(!on)t.at=(t.at+step)%idle;else{t.at+=(t.at<idle/2?-4:4)*step;if(t.at<=0||t.at>=idle){t.at=idle;t.wait=0;}}}
  else if(t.wait>0&&on)t.wait-=dt;
  else if(!on&&t.at-idle<(end-idle)*.28){t.at-=step*1.7;if(t.at<=idle)t.at=0;}
  else{t.at+=step*(on?1:1.7);if(t.at>=end){t.at=on?idle:0;t.wait=pause;}}
  if(t.at!==was&&Math.abs(t.at-was)<20)t.way=Math.sign(t.at-was);});}
 function paint(a:Act,b:Board){let used=false;b.list.forEach(t=>{t.reel.want(t.at,t.way);const p=t.reel.around(t.at);if(!p||Math.abs(p.i-t.at)>6)return;const key=p.i+':'+p.k.toFixed(2);if(key===t.drawn)return;t.drawn=key;
   if(!used){used=true;gl.bindFramebuffer(gl.FRAMEBUFFER,b.fbo);gl.useProgram(tile);gl.bindVertexArray(vao);gl.uniform1i(tileAt.A,0);gl.uniform1i(tileAt.B,1);}
   const[l,tp,r,bt]=t.item.rect,[L,T,R,B]=b.rect,x=Math.round((l-L)/(R-L)*b.w),y=Math.round((tp-T)/(B-T)*b.h);gl.viewport(x,y,Math.round((r-l)/(R-L)*b.w),Math.round((bt-tp)/(B-T)*b.h));bind(0,p.a);bind(1,p.b);gl.uniform1f(tileAt.k,p.k);gl.drawArrays(gl.TRIANGLES,0,3);});
  if(used)gl.bindFramebuffer(gl.FRAMEBUFFER,null);return b.list.every(t=>t.drawn);}
 const scenes=new Map<string,Promise<{k:Awaited<ReturnType<typeof pick>>;data:Uint8Array;rain:Uint8Array|null}>>();
 /** Fetches a scene's own film, once. */
 const scenery=(i:number)=>{const c=acts[i],kind=tall||small?'s':'',key=i+kind;let p=scenes.get(key);if(!p){p=(async()=>{const k=await pick(c,kind),[data,rain]=await Promise.all([load(url(k.track.name)),c.rain?sky(`act-${i+1}-rain.bin`,c.rain,c.n).catch(()=>null):null]);return{k,data,rain};})();p.catch(()=>scenes.delete(key));scenes.set(key,p);}return p;};
 async function act(i:number){const c=acts[i];if(!c||playing.has(i)||calling.has(i))return;calling.add(i);try{if(c.items&&mouse.matches){const all=await wares(i);if(alive&&Math.abs(i-state.at)<1.3){const board=lay(i,all);playing.set(i,{reel:board.list[0].reel,board,rain:null,at:0,seg:0,aim:-1,auto:true,wait:0,way:1});}return;}const{k,data,rain}=await scenery(i);if(alive&&Math.abs(i-state.at)<1.3)playing.set(i,{reel:new Reel(gl,c,k.track,data,k.direct,new Int8Array(0),small?9:12),rain,at:c.segs?.[0]?.[0]??0,seg:0,aim:-1,auto:true,wait:.5,way:1});}catch{/* The sharp picture stays. */}finally{calling.delete(i);}}
 /** Moves a scene's own film on. With tabs: out to the tab, a little sway while it is meant, back to rest, then the next. */
 function perform(i:number,a:Act,dt:number){const c=acts[i],n=c.n;if(!c.segs){a.at=(a.at+dt*24)%n;return;}const[s,h0,h1,e]=c.segs[a.seg],want=a.auto?a.seg:a.aim,fast=a.auto?1.15:want===a.seg?1.9:3.2;
  if(a.wait>0&&a.auto){a.wait-=dt;return;}
  if(a.at<=s&&want!==a.seg){if(want<0)return;a.seg=want;a.at=c.segs[want][0];return;}
  if(!a.auto&&want===a.seg&&a.at>=h0&&a.at<=h1+1){a.sway=(a.sway??0)+dt;a.at=h0+(h1-h0)*(.5-.5*Math.cos(a.sway*2.2));return;}a.sway=0;
  if(want!==a.seg&&a.at<h0){a.at=Math.max(s,a.at-dt*24*fast);return;}
  if(!a.auto&&want===a.seg&&a.at>h1+1){a.at=Math.max(h1,a.at-dt*24*fast);return;}
  a.at+=dt*24*fast;if(a.at>=e){if(a.auto){a.seg=(a.seg+1)%c.segs.length;a.wait=.7;}a.at=c.segs[a.seg][0];}
 }
 const part=[0,0],say=()=>o.progress(.08+part[0]*.32+part[1]*.6);await Promise.all([still(0,v=>{part[0]=v;say();}),flights>0?flight(0,v=>{part[1]=v;say();}):0]);void still(1);
 // The rest arrives in the background, the flight that is needed next always first
 let round=0;const rest=async()=>{const me=++round;for(let tries=0;alive&&me===round&&tries<flights*3;tries++){const need=[...Array(flights).keys()].filter(i=>!packs.has(i)).sort((a,b)=>(a+1>state.at?a-state.at:8+state.at-a)-(b+1>state.at?b-state.at:8+state.at-b))[0];if(need===undefined){   // then the films and pictures of the scenes, so nothing has to be fetched on the way
   for(const i of Object.keys(acts))if(alive&&me===round)await(acts[i].items&&mouse.matches?wares(+i):scenery(+i)).catch(()=>{});for(let i=0;i<stops;i++)if(alive&&me===round)await Promise.all(names(i).map(n=>file(n))).catch(()=>{});return;}await flight(need).catch(()=>new Promise(r=>setTimeout(r,1500)));}};
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('Journey shader: '+gl.getProgramInfoLog(prog));
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.useProgram(prog);['A','B','F','P0','M0','Z0','P1','M1','Z1','N','C','W0','W1','S0','S1','R'].forEach((n,i)=>gl.uniform1i(at(n),i));
 const warped:Float32Array[]=[],path:({list:Float32Array[];j:number;t:number}|null)[]=[null,null],nowAt=[0,1,0],seen=[0,0];let keeps=new Float32Array(0),clear=0;let cssW=1,cssH=1,scale=1,slow=0,fast=0,last=0;const cap=small?2:1.75,view=[1,1,.5,.5],state={at:0,px:0,py:0,pxTo:0,pyTo:0,hx:0,hy:0,hold:false,flash:0,fade:0,ms:16,frame:0,way:1,wait:false,late:false,live:0,glow:0,glowTo:0};const hot=[.5,.5,.1,.1];void rest();
 const drop=(s:Stop)=>[s.p,s.m,s.z,s.s].forEach(t=>gl.deleteTexture(t));
 function resize(){const t=isTall();if(t!==tall){tall=t;packs.clear();fetching.clear();reel?.close();reel=null;reelFor=-1;spare?.close();spare=null;spareFor=-1;flowFor='';rainFor='';held.forEach(drop);held.clear();coming.clear();playing.forEach(shut);playing.clear();void rest();}
  cssW=canvas.clientWidth||1;cssH=canvas.clientHeight||1;const r=Math.min(devicePixelRatio||1,cap,Math.sqrt((small?2.2e6:4.2e6)/(cssW*cssH)))*scale;canvas.width=Math.max(2,Math.round(cssW*r));canvas.height=Math.max(2,Math.round(cssH*r));}
 const bind=(unit:number,t:WebGLTexture|null|undefined)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t??blank);};
 const curve=(t:number[],x:number)=>{const p=clamp(x)*(t.length-1),i=Math.min(t.length-2,Math.floor(p));return t[i]+(t[i+1]-t[i])*(p-i);};
 function frame(i:number,t:number){
  const a=cssW/cssH;if(tall){const wide=a>=SLIM;view[0]=(wide?1:a/SLIM)/ROOM;view[1]=(wide?SLIM/a:1)/ROOM;view[2]=.5;view[3]=clamp(RISE[i]+(RISE[Math.min(stops-1,i+1)]-RISE[i])*smooth(t),view[1]/2+.012,1-view[1]/2-.012);return;}
  const wide=a>=RATIO;view[0]=wide?1/ZOOM:a/RATIO/ZOOM;view[1]=wide?RATIO/a/ZOOM:1/ZOOM;const room=Math.max(0,.5-view[0]/2-.018),c=clips[i+1];view[2]=.5+clamp(c?curve(c.look,curve(c.time,t)/(c.n-1))-.5:0,-room,room);view[3]=.5;
 }
 function draw(f:{at:number;time:number;dt:number;speed:number}){
  if(gl.isContextLost())return false;const t0=performance.now(),e=1-Math.exp(-f.dt*2.6);pace.rush=Math.abs(f.speed)>.04;pace.at=state.at;state.px+=(state.pxTo-state.px)*e;state.py+=(state.pyTo-state.py)*e;state.flash*=Math.exp(-f.dt*2.4);state.fade=Math.min(1,state.fade+f.dt*1.6);if(!state.hold){const b=Math.exp(-f.dt*3);state.hx*=b;state.hy*=b;}
  // The camera waits at a stop until the next flight has arrived, then catches up without a jump
  let to=clamp(f.at,0,stops-1);const now=Math.floor(Math.min(state.at,stops-1-1e-6));if(to>state.at)for(let i=now;i<flights&&i<to;i++)if(!packs.has(i)){to=Math.min(to,i);break;}
  if(to<state.at)for(let i=Math.ceil(state.at)-1;i>=0&&i+1>to;i--)if(!packs.has(i)){to=Math.max(to,i+1);break;}
  state.wait=Math.abs(to-f.at)>.01;const gap=to-state.at,before=state.at;if(state.wait)state.late=true;else if(Math.abs(gap)<.03)state.late=false;state.at=state.late?state.at+Math.sign(gap)*Math.min(Math.abs(gap),Math.max(.01,f.dt*3)):to;if(state.at!==before)state.way=Math.sign(state.at-before);
  const i=clamp(Math.floor(state.at),0,Math.max(0,flights-1)),x=state.at-i,u=x;let w0=x<.002?1:0,w1=x>.998?1:0;path[0]=path[1]=null;
  for(let k=0;k<stops;k++){if(acts[k]){if(Math.abs(k-state.at)<(small?.55:.9))void act(k);else if(Math.abs(k-state.at)>1.2&&playing.has(k)){shut(playing.get(k)!);playing.delete(k);}}if(Math.abs(k-state.at)<1.3)void still(k).catch(()=>{});else if(Math.abs(k-state.at)>(small?1.6:2.2)&&held.has(k)){const s=held.get(k)!;held.delete(k);drop(s);}}
  const pack=packs.get(i);if(reelFor!==i&&pack){const old=reel,was=reelFor;if(spareFor===i&&spare){reel=spare;}else{spare?.close();reel=decode(i,pack);}reelFor=i;spare=old;spareFor=old?was:-1;spare?.trim(4);}
  // The reader of the flight next door stands ready with its first pictures, so nothing waits at a scene
  {const side=x<.3?i-1:x>.55?i+1:-1,next=packs.get(side);if(next&&reelFor===i){if(spareFor!==side){spare?.close();spare=decode(side,next);spareFor=side;}const c=clips[side+1];spare!.want(side<i?c.n-2:0,side<i?-1:1,3);}}
  let a:WebGLTexture|null=null,b:WebGLTexture|null=null,k=0,has=0,lively=0;
  seen[0]=x<.5?0:1e3;seen[1]=x<.5?1e3:0;   // the names also show while the next flight is still on its way
  if(reel&&reelFor===i){const moment=clamp(curve(clips[i+1].time,u),0,reel.clip.n-1);
   reel.want(moment,f.speed||state.way);
   // The sharp picture of a close scene, moved to where the film is
   const base=curve(clips[i+1].time,u);seen[0]=base;seen[1]=reel.clip.n-1-base;[base,reel.clip.n-1-base].forEach((k,s)=>{if(k>NEAR-1||s&&base<NEAR-1)return;const g=pack!.paths[s],j=Math.floor(k),t=k-j;path[s]={list:g.exact,j,t};if(j>SHARP){if(s)w1=0;else w0=0;return;}const a=g.soft[j],b=g.soft[j+1];let D=warped[s];if(!D||D.length!==a.length)D=warped[s]=new Float32Array(a.length);let sum=0;const tallness=tall?1/SLIM:9/16,[full,gone]=MOVED[tall?0:1];for(let p=0;p<D.length;p+=2){D[p]=a[p]+(b[p]-a[p])*t;D[p+1]=a[p+1]+(b[p+1]-a[p+1])*t;sum+=Math.hypot(D[p],D[p+1]*tallness);}
    const w=(1-smooth((sum/(D.length/2)-full)/(gone-full)))*(1-smooth((k-5)/(SHARP-7)));if(s)w1=w;else w0=w;if(w>.001){const[gw,gh]=pack!.grid;gl.bindTexture(gl.TEXTURE_2D,warp[s]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,gw,gh,0,gl.RG,gl.FLOAT,D);}});
   const r=reel.around(moment);if(r&&Math.abs(r.i-moment)<(w0+w1>.5?4:40)){a=r.a;b=r.b;k=r.k;has=1;const key=i+':'+r.i;if(flowFor!==key){flowFor=key;const[w,h]=pack!.grid;gl.bindTexture(gl.TEXTURE_2D,flow);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8_SNORM,w,h,0,gl.RG,gl.BYTE,reel.flow.subarray(r.i*w*h*2,(r.i+1)*w*h*2));}const c=clips[i+1];if(!state.live||!playing.get(Math.round(state.at))?.rain)air(key,pack!.rain,tall?c.prain:c.rain,r.i);}}
  // At rest the scene's own film plays; as soon as the camera leaves she goes back to rest and the flight takes over
  const scene=i+Math.round(x),play=playing.get(scene),near=Math.min(x,1-x)<.0015;let pair:ReturnType<Reel['around']>=null;
  if(play?.board&&near&&gap===0&&f.dt>0){if(state.live===0)play.board.list.forEach(t=>{t.at=0;t.wait=0;});handle(play,Math.min(f.dt,.08));}
  else if(play&&near&&gap===0&&f.dt>0){const own=acts[scene].segs;if(state.live===0&&own)play.at=own[play.seg][0];const was=play.at;if(play.reel.calm(was))perform(scene,play,Math.min(f.dt,.08));if(Math.abs(play.at-was)<40&&play.at!==was)play.way=Math.sign(play.at-was);}   // on a slow device the movement takes longer, it never skips
  if(play&&!near&&state.live===0&&Math.min(x,1-x)<.1){if(play.board)play.board.list.forEach(t=>t.reel.want(0,1,2));else play.reel.want(play.at,play.way,2);}
  if(play?.board&&(near||state.live>0)){if(paint(play,play.board))pair={a:play.board.tex,b:play.board.tex,k:0,i:0};}
  else if(play&&(near||state.live>0)){play.reel.want(play.at,play.way);pair=play.reel.around(play.at);if(pair&&Math.abs(pair.i-play.at)>6)pair=null;}
  state.live=pair?clamp(state.live+(near?f.dt*2.2:-f.dt*(play!.board?4:9))):0;let acted=0;if(pair){lively=smooth(state.live);if(play!.rain){acted=1;air('act'+scene+':'+pair.i,play!.rain,acts[scene].rain!,pair.i);}const[l,t,r,b]=acts[scene].rect,[p,q]=tall?[toTall(scene,[l,t]),toTall(scene,[r,b])]:[[l,t],[r,b]];gl.useProgram(prog);gl.uniform4f(at('spot'),p[0],p[1],q[0],q[1]);gl.uniform2f(at('edge'),play!.board||l<=0&&r>=1?.06:0,play!.board||!tall&&t<=0&&b>=1?.08:0);}
  const s0=held.get(i),s1=held.get(i+1);if(!s0)w0=0;if(!s1)w1=0;if(!has){if(s0&&(x<.5||!s1)){w0=1;w1=0;}else if(s1){w1=1;w0=0;}else return false;}
  frame(i,u);gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(prog);gl.bindVertexArray(vao);
  const other=pair&&scene===i,same=pair&&scene!==i;
  [a,b,flow,same?pair!.a:s0?.p,same?pair!.b:s0?.m,s0?.z,other?pair!.a:s1?.p,other?pair!.b:s1?.m,s1?.z,noise,chars,path[0]&&w0>.001?warp[0]:flat,path[1]&&w1>.001?warp[1]:flat,s0?.s,s1?.s,rain].forEach((t,n)=>bind(n,t));
  const sway=[Math.sin(f.time*.17)*.0022,Math.sin(f.time*.23+1)*.0014],room=Math.max(0,(1-1/(tall?ROOM:ZOOM))/2-.002),ex=clamp(-state.px*.007-state.hx+sway[0],-.03,.03),ey=clamp(state.py*.0045+state.hy+sway[1],-.022,.022);
  gl.uniform4f(at('view'),view[0],view[1],view[2]+clamp(state.px*.0035,-room,room),view[3]-clamp(state.py*.0025,-room,room));gl.uniform2f(at('eye'),ex,ey);gl.uniform2f(at('size'),pack?.track.w??1280,pack?.track.h??720);gl.uniform2f(at('css'),cssW,cssH);const wide=127/1024;gl.uniform2f(at('reach'),wide,wide*(tall?SLIM:16/9));gl.uniform4f(at('grain'),...(tall?[7.5,62,.0105,.0034]:[12.46,26,.0075,.0075]) as [number,number,number,number]);gl.uniform4fv(at('hot'),hot);state.glow+=(state.glowTo-state.glow)*(1-Math.exp(-f.dt*5));
  gl.uniform3fv(at('life0'),LIFE[i]);gl.uniform3fv(at('life1'),LIFE[Math.min(7,i+1)]);const go=(k:number)=>{const[x,y]=DRIFT[Math.min(7,k)];return tall?[x*1.5,y*.45]:[x,y];};gl.uniform2fv(at('drift0'),go(i));gl.uniform2fv(at('drift1'),go(i+1));{const c=clips[i+1],[p,q]=tall&&c?.tint||[[1,1,1],[1,1,1]],a=1-smooth(u/.28),b=1-smooth((1-u)/.28),t=(k:number)=>1+(p[k]-1)*a+(q[k]-1)*b;gl.uniform3f(at('tint'),t(0),t(1),t(2));   // the scenes' own brightness at both ends, the film's in between
  }gl.uniform2f(at('unit'),view[0]/canvas.width,view[1]/canvas.height);gl.uniform1i(at('keeps'),keeps.length/4);if(keeps.length)gl.uniform4fv(at('keep'),keeps);
  for(const[n,q] of[['k',k],['live',lively],['step_',pair?.k??0],['acted',acted],['bars',BARS[i]+(BARS[Math.min(7,i+1)]-BARS[i])*u],['w0',w0],['w1',w1],['hasF',has],['hasP1',s1?1:0],['time',f.time],['flash',state.flash],['fade',smooth(state.fade)],['focus0',FOCUS[i]],['focus1',FOCUS[Math.min(7,i+1)]],['asp',cssW/cssH],['fine',canvas.width/cssW],['glow',state.glow],['clear',clear],['slim',cssW/cssH<.8?1:0]] as [string,number][])gl.uniform1f(at(n),q);
  gl.drawArrays(gl.TRIANGLES,0,3);eyeNow[0]=ex;eyeNow[1]=ey;nowAt[0]=i;nowAt[1]=w0;nowAt[2]=w1;
  const ms=Math.max(performance.now()-t0,f.dt*1000);state.ms+=(ms-state.ms)*.06;state.frame++;if(!o.force&&state.frame>60&&performance.now()-last>1600){if(state.ms>26&&scale>.5){if(++slow>26){scale=Math.max(.5,scale*.82);resize();slow=0;last=performance.now();}}else slow=0;if(state.ms<14&&scale<1){if(++fast>260){scale=Math.min(1,scale*1.12);resize();fast=0;last=performance.now();}}else fast=0;}
  return true;
 }
 const eyeNow=[0,0];
 return{resize,draw,
  /** Which tab a scene's own film is about right now (-1: none). Without such a film: null. */
  /** Do the objects of this scene answer the pointer? */
  handy:(i:number)=>!!playing.get(i)?.board&&state.live>.3,
  acting:(i:number)=>{const a=playing.get(i),c=acts[i];if(!a||!c?.segs||state.live<.5)return null;const[s,h0]=c.segs[a.seg];return a.at>s+(h0-s)*.45?a.seg:-1;},
  /** Point at this tab (-1: put the hand down); null lets the scene carry on by itself. */
  aim(i:number,k:number|null){const a=playing.get(i);if(!a)return;if(k===null){if(!a.auto){a.auto=true;a.wait=.4;}}else{a.auto=false;a.aim=k;}},
  point(x:number,y:number){state.pxTo=x;state.pyTo=y;},turn(x:number,y:number){state.hold=true;state.hx=clamp(state.hx-x*.035,-.024,.024);state.hy=clamp(state.hy-y*.035,-.016,.016);},release(){state.hold=false;},waiting:()=>state.wait,pulse(_k=-1){state.flash=.9;},
  /** Is this the tall phone film? */
  tall:()=>tall,
  /** How well the objects of a scene are followed right now: 1 near the scene, 0 once the film has lost sight of them. */
  seen:(i:number)=>{const[base,left]=seen;const k=i===nowAt[0]?base:left;return 1-smooth((k-NEAR+12)/10);},
  /** Screen position of a point of a scene's picture, as the camera sees it now, or (rest) when it stands exactly at the scene. */
  project(i:number,[x,y]:Point,near:Point=[x,y],rest=false):Point{
   const d=held.get(i)?.deep,z=d?d[(clamp(Math.floor(near[1]*64),0,63)*64+clamp(Math.floor(near[0]*64),0,63))*4]/255:.6,side=i===nowAt[0]?0:1,D=rest?null:path[side],k=(z-FOCUS[i])*(nowAt[side+1]||1);let u=x-eyeNow[0]*k,v=y-eyeNow[1]*k;
   // While the camera passes, the object has moved: follow it from picture to picture, looking a little inside the object, where its own movement is clear
   if(D){const[w,h]=packs.get(nowAt[0])!.grid,X=u,Y=v,ix=(near[0]-x)*.14,iy=(near[1]-y)*.14;let du=0,dv=0;
    const look=(F:Float32Array)=>{const gx=clamp((X-du+ix)*w-.5,0,w-1.001),gy=clamp((Y-dv+iy)*h-.5,0,h-1.001),a=Math.floor(gx),b=Math.floor(gy),s=gx-a,t=gy-b,n=(b*w+a)*2,at=(c:number)=>(F[n+c]*(1-s)+F[n+2+c]*s)*(1-t)+(F[n+w*2+c]*(1-s)+F[n+w*2+2+c]*s)*t;return[at(0),at(1)];};
    for(let n=1;n<=D.j;n++)[du,dv]=look(D.list[n]);if(D.t>0){const[p,q]=look(D.list[D.j+1]);du+=(p-du)*D.t;dv+=(q-dv)*D.t;}u=X-du;v=Y-dv;}
   return[((u-view[2])/view[0]+.5)*cssW,((v-view[3])/view[1]+.5)*cssH];},
  /** Boxes on the screen (middle, half size, in CSS pixels) the digits keep clear of. */
  avoid(boxes:number[],much:number){keeps=new Float32Array(boxes.slice(0,80));clear=much;},
  /** Light on the object behind the tab that is active; null lets it go dark. */
  light(spot:[number,number,number,number]|null){if(spot)spot.forEach((v,k)=>hot[k]=v);state.glowTo=spot?1:0;},
  moving:()=>state.fade<1||state.wait||state.flash>.01||Math.abs(state.glow-state.glowTo)>.01||Math.abs(state.px-state.pxTo)>.003||Math.abs(state.hx)>.0005||!held.has(Math.round(state.at))||!!(reel&&!reel.calm(curve(clips[reelFor+1].time,clamp(state.at-reelFor)))),
  stats:()=>({at:state.at,tall,ms:state.ms,scale,width:canvas.width,height:canvas.height,renderer:name,flights:[...packs.keys()],reel:reel?.state(),wait:state.wait,live:state.live,acts:[...playing].map(([k,a])=>a.board?[k,...a.board.list.map(t=>Math.round(t.at)),a.auto?-1:a.aim]:[k,a.seg,Math.round(a.at)])}),
  dispose(){alive=false;reel?.close();reel=null;spare?.close();spare=null;playing.forEach(shut);playing.clear();held.forEach(drop);held.clear();gl.getExtension('WEBGL_lose_context')?.loseContext();}};
}
export type Film=Awaited<ReturnType<typeof createFilm>>;
