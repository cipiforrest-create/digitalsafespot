/** Loads the baked world and turns it into meshes that share one set of uniforms. */
import {BufferAttribute,BufferGeometry,CustomBlending,DoubleSide,DynamicDrawUsage,Group,InstancedBufferAttribute,InstancedBufferGeometry,LinearFilter,LinearMipmapLinearFilter,Mesh,NoBlending,OneFactor,OneMinusSrcAlphaFactor,PlaneGeometry,Points,RepeatWrapping,ClampToEdgeWrapping,ShaderMaterial,SphereGeometry,Texture,Vector3,Vector4,Color,VideoTexture,Matrix4,FrontSide,AdditiveBlending,BoxGeometry,CylinderGeometry} from 'three';
import type {IUniform} from 'three';
import * as S from './shaders';import {SPACE,CLOUD} from './path';import type {Layout} from './path';import {art} from './draw';
type Info={name:string;mat:string;n:number;i:number;lo:number[];s:number[];p:number[];nr:number;ix:number;c?:number;uv?:number[]};
export type World=Layout&{top:number;cl:number;meshes:Info[]};
export type Uniforms=Record<string,IUniform>;
const INT16=(b:ArrayBuffer,o:number,n:number)=>new Uint16Array(b,o,n);
/** Streams a gzip file and reports progress while it arrives. */
export async function fetchWorld(url:string,progress:(v:number)=>void){
 const r=await fetch(url);if(!r.ok||!r.body)throw Error('world '+r.status);const total=Number(r.headers.get('content-length'))||4e6;let got=0;
 const count=new TransformStream<Uint8Array<ArrayBuffer>,Uint8Array<ArrayBuffer>>({transform(c,k){got+=c.length;progress(Math.min(1,got/total));k.enqueue(c);}});
 const b=await new Response(r.body.pipeThrough(count).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),h=new DataView(b).getUint32(0,true);
 return{info:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h))) as World,data:b.slice(4+h)};
}
function geometry(m:Info,b:ArrayBuffer){
 const g=new BufferGeometry(),P=new Float32Array(m.n*3),N=new Int8Array(m.n*4),nr=new Int8Array(b,m.nr,m.n*3);
 for(let a=0;a<3;a++){const q=INT16(b,m.p[a],m.n),k=m.s[a]/65535,o=m.lo[a];let v=0;for(let i=0;i<m.n;i++){v=(v+q[i])&65535;P[i*3+a]=o+v*k;N[i*4+a]=nr[a*m.n+i];}}
 g.setAttribute('position',new BufferAttribute(P,3));g.setAttribute('normal',new BufferAttribute(N,4,true));
 if(m.c!==undefined){const q=new Uint8Array(b,m.c,m.n*3),C=new Uint8Array(m.n*4);for(let a=0;a<3;a++){let v=0;for(let i=0;i<m.n;i++){v=(v+q[a*m.n+i])&255;C[i*4+a]=v;}}g.setAttribute('light',new BufferAttribute(C,4,true));}
 if(m.uv){const U=new Uint16Array(m.n*2);for(let a=0;a<2;a++){const q=INT16(b,m.uv[a],m.n);let v=0;for(let i=0;i<m.n;i++){v=(v+q[i])&65535;U[i*2+a]=v;}}g.setAttribute('uvl',new BufferAttribute(U,2,true));}
 const d=new Int32Array(b,m.ix,m.i),I=m.n>65535?new Uint32Array(m.i):new Uint16Array(m.i);let v=0;for(let i=0;i<m.i;i++){v+=d[i];I[i]=v;}g.setIndex(new BufferAttribute(I,1));g.computeBoundingSphere();g.computeBoundingBox();return g;
}
/** A path as a flat strip; the vertex shader turns it to the eye. */
export function strip(paths:{w:number;p:number[][];from?:number}[]){
 const pos:number[]=[],a0:number[]=[],a1:number[]=[],k:number[]=[],s:number[]=[],ix:number[]=[];
 for(const{w,p,from=0} of paths){let d=from;for(let i=0;i<p.length;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)];if(i)d+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2]);const n=pos.length/3;for(const e of[-1,1]){pos.push(...p[i]);a0.push(...a);a1.push(...b);k.push(e,w);s.push(d);}if(i<p.length-1)ix.push(n,n+1,n+2,n+2,n+1,n+3);}}
 const g=new BufferGeometry(),f=(n:string,v:number[],c:number)=>g.setAttribute(n,new BufferAttribute(new Float32Array(v),c));f('position',pos,3);f('a0',a0,3);f('a1',a1,3);f('k',k,2);f('s',s,1);g.setIndex(ix);g.computeBoundingSphere();return g;
}
const bez=(a:number[],b:number[],c:number[],d:number[],n=18)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return a.map((_v,k)=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k]);});
export const SITES=['watch','villa','moda','parfem'];
export function buildWorld(o:{info:World;data:ArrayBuffer;tex:(n:string,repeat?:boolean)=>Texture;shared:Uniforms;small:boolean;mirror:{map:IUniform;matrix:IUniform};px:IUniform;base:string}){
 const{info,data,tex,shared,small,mirror,px}=o,below=new Group(),above=new Group(),floors:Mesh[]=[],quiet:Mesh[]=[],groups=[below,above];above.position.set(info.st[0],SPACE,info.st[2]);
 const made=new Map<string,ShaderMaterial>(),all:ShaderMaterial[]=[];
 const mat=(key:string,vertexShader:string,fragmentShader:string,uni:Uniforms,defines:Record<string,string|number>={},extra:object={})=>{let m=made.get(key);if(!m){m=new ShaderMaterial({vertexShader,fragmentShader,uniforms:{...shared,...uni},defines,blending:NoBlending,...extra});made.set(key,m);all.push(m);}return m;};
 const u=(value:unknown):IUniform=>({value}),soft={transparent:true,depthWrite:false,blending:CustomBlending,blendSrc:OneFactor,blendDst:OneMinusSrcAlphaFactor},add={transparent:true,depthWrite:false,blending:AdditiveBlending};
 const lightmap=(n:string)=>{const t=tex(n);t.flipY=true;return t;},three=(r:number,g:number,b:number)=>new Vector3(r,g,b);
 const stone=(key:string,a:string,scale:number,tone:number,def:Record<string,number>)=>mat(key,S.vert,S.rock,{tA:u(tex(a,true)),tN:u(tex(a+'-n',true)),tM:u(tex('moss',true)),uScale:u(scale),uTone:u(tone)},{LIT:1,...def});
 const built=(key:string,c:Vector3,rough:number,metal:number,def:Record<string,number>,more:Uniforms={})=>mat(key,S.vert,S.wall,{uCol:u(c),uRough:u(rough),uMetal:u(metal),...more},def);
 const material=(m:string):[ShaderMaterial,'solid'|'floor'|'glass']=>{const[k,lm]=m.split(':'),hall=lm==='lm-h',sp:Record<string,number>=hall?{SPACE:1,HALL:1}:{};
  switch(k){
   case'x':return[stone(k,'stone',.34,.3,{BARE:1,XROCK:1}),'solid'];case'rock':return[stone(k,'cliff',.16,3.1,{}),'solid'];case'far':return[stone(k,'cliff',.021,3.0,{FAR:1}),'solid'];
   case'slate':case'granite':{const map={tR:mirror.map,uRM:mirror.matrix};return[built(m,k==='slate'?three(.075,.08,.086):three(.06,.064,.07),k==='slate'?.62:.42,0,{LM:1,TEX:1,FLOOR:1,...sp},{tL:u(lightmap(lm)),tA:u(tex(k,true)),tN:u(tex(k+'-n',true)),uScale:u(k==='slate'?.36:.3),...map}),'floor'];}
   case'roof':return[built(m,three(.40,.42,.44),.36,.85,{LM:1,...sp},{tL:u(lightmap(lm))}),'solid'];case'soffit':return[built(m,three(.15,.155,.16),.42,.35,{LM:1,...sp},{tL:u(lightmap(lm))}),'solid'];
   case'wall':case'plinth':case'soil':return[built(m,k==='wall'?three(.11,.115,.12):k==='plinth'?three(.10,.103,.108):three(.02,.017,.012),k==='plinth'?.3:.7,k==='plinth'?.3:0,{LM:1,...sp},{tL:u(lightmap(lm))}),'solid'];
   case'metal':return[built(k,three(.085,.09,.096),.34,.7,{LIT:1}),'solid'];case'frame':return[built(k,three(.52,.49,.46),.3,.88,{LIT:1,SPACE:1}),'solid'];
   case'back':return[mat(k,S.vert,S.lamp,{uCol:u(three(.008,.010,.014))},{SPACE:1}),'solid'];case'solar':case'mirror':return[mat(k,S.vert,S.cells,{uMirrorGlass:u(k==='mirror'?1:0)},{SPACE:1}),'solid'];
   case'lamp':return[mat(k,S.vert,S.lamp,{uCol:u(three(5.2,4.7,4.0))},{},{side:DoubleSide}),'solid'];case'pillar':return[mat(k,S.vert,S.lamp,{uCol:u(three(2.9,3.2,3.5))}),'solid'];
   default:return[mat('glass',S.vert,S.glass,{uAlpha:u(.035),uRef:u(.7)},{},{...soft,side:DoubleSide}),'glass'];}
 };
 let gx:BufferGeometry|undefined;
 for(const m of info.meshes){const g=geometry(m,data),sp=m.name.startsWith('s-')||m.name.startsWith('hall')||['frame','solar','mirror','back'].includes(m.mat);const stuff=material(m.mat),kind=stuff[1];let mt=stuff[0];
  if(m.name==='s-lamp')mt=mat('s-lamp',S.vert,S.lamp,{uCol:u(three(5.6,4.6,3.3))},{SPACE:1},{side:DoubleSide});if(m.name==='s-glass')mt=mat('s-glass',S.vert,S.glass,{uAlpha:u(.02),uRef:u(.5)},{SPACE:1,HALL:1},{...soft,side:DoubleSide});
  if(m.mat==='x')gx=g;const mesh=new Mesh(g,mt);mesh.name=m.name;mesh.matrixAutoUpdate=false;(sp?above:below).add(mesh);if(kind==='floor')floors.push(mesh);if(kind==='glass'){quiet.push(mesh);mesh.renderOrder=20;}}
 const addTo=(g:Group,x:BufferGeometry,m:ShaderMaterial,order=0)=>{const k=new Mesh(x,m);k.renderOrder=order;g.add(k);return k;};
 // Water
 const lake=addTo(below,new PlaneGeometry(9000,9000).rotateX(-Math.PI/2) as BufferGeometry,mat('lake',S.vert,S.lake,{tR:mirror.map,uRM:mirror.matrix,tW:u(tex('water-n',true))}),-5);floors.push(lake);
 // The line of light: one length counter from the foot of the stone to the crystal in space
 const len=(p:number[][])=>p.reduce((d,q,i)=>i?d+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1],q[2]-p[i-1][2]):0,0);
 const ground=[...info.line,...[80,110,145,185,225,265,305,345,385,425,470].map(y=>[info.lift[0],y,info.lift[2]])],hf=info.hf+.07,lineU=(w:number,gain:number,flow:number)=>({uWidth:u(w),uPx:px,uCol:u(three(.90,.96,1)),uGain:u(gain),uFlow:u(flow),uShow:u(1e6)});
 const rise=[...[-560,-510,-460,-410,-360,-310,-260,-210,-165,-120,-85,-60,-40,-22].map(y=>[0,y,0]),[0,-9,0],[0,-6.6,0],[0,hf+.3,-.6],[0,hf,-1.6],[0,hf,-6],[0,hf,-12.6],[0,hf+.5,-14.6],[0,hf+.6,-17],[0,hf+.9,-18],[0,-2.4,-18]];
 const light=mat('line',S.lineV,S.lineF,lineU(.055,4.2,1),{},{...soft,side:DoubleSide}),light2=mat('line2',S.lineV,S.lineF,lineU(.07,3.4,1),{SPACE:1},{...soft,side:DoubleSide});
 addTo(below,strip([{w:1,p:ground}]),light,12);addTo(above,strip([{w:1,p:rise,from:len(ground)}]),light2,12);
 const veins=mat('veins',S.lineV,S.lineF,lineU(.085,7.5,.0),{},{...soft,side:DoubleSide}),halo=mat('halo',S.lineV,S.lineF,lineU(.62,.34,.0),{HALO:1},{...soft,side:DoubleSide,blending:AdditiveBlending});const vg=strip(info.veins.map(v=>({w:v.w,p:v.p})));addTo(below,vg,halo,11);addTo(below,vg,veins,12);
 // Places inside the building
 const C=(a:number,b:number,y:number)=>new Vector3(info.s0[0]+info.u[0]*a+info.w[0]*b,4+y,info.s0[2]+info.u[2]*a+info.w[2]*b),pane=(w:number,h:number)=>new PlaneGeometry(w,h) as BufferGeometry;
 const d3=[.822,.57],v3=(D:number,x:number,y:number)=>C(16.9+d3[0]*D-d3[1]*x,-2.7+d3[1]*D+d3[0]*x,y),yaw=(from:Vector3,to:Vector3)=>Math.atan2(to.x-from.x,to.z-from.z);
 const eye3=C(16.9,-2.7,1.8),hot:Mesh[][]=Array.from({length:8},()=>[]);
 const asst=addTo(below,new PlaneGeometry(2.5,2.5*894/1024,small?120:220,small?104:192) as BufferGeometry,mat('asst',S.asstV,S.asstF,{tA:u(tex('asst')),tZ:u(tex('asst-z'))},{},{...soft,depthWrite:true,side:DoubleSide}),14);asst.position.copy(v3(3.6,-.5,1.73));asst.rotation.y=yaw(asst.position,eye3);
 const screen=(key:string,tA:Texture,w:number,h:number,more:Uniforms={},def:Record<string,number>={},back=1)=>mat('pane-'+key,S.paneV,S.paneF,{tA:u(tA),tP:u(null),uCrop:u(new Vector4(0,0,1,1)),uLive:u(0),uBack:u(back),uGain:u(1.1),uAsp:u(w/h),uHot:u(0),uDraw:u(1.2),...more},def,{...soft,side:DoubleSide});
 ([['wave',4.9,.20,2.42,1.0,.76],['flow',4.45,1.02,2.62,1.06,1.06],['globe',4.9,1.86,2.14,1.04,1.02],['chart',4.3,2.36,1.92,1.04,1.16]] as [string,number,number,number,number,number][]).forEach(([n,D,x,y,w,h],i)=>{const m=addTo(below,pane(w,h),screen(n,art(n,Math.round(440*w/h),440,small?1:1.5),w,h),15+i);m.position.copy(v3(D,x,y));m.rotation.y=yaw(m.position,eye3)-.30+.06*i;hot[3].push(m);});
 const tb=new Vector3(...info.tablet as [number,number,number]),tablet=addTo(below,pane(3.4,2.125),screen('tablet',art('tablet',1024,640,small?1:1.5),3.4,2.125),15);tablet.position.set(tb.x,tb.y+2.2,tb.z+.02);tablet.rotation.set(-.14,-.2443,0,'YXZ');hot[2].push(tablet);
 // Four shows: the real pages, running
 const poster=tex('loops'),videos:(HTMLVideoElement|null)[]=[null,null,null,null],shows=info.cases.map(([x,y,z,s],i)=>{const t=.6632*s,n=[-info.u[0]*Math.cos(t)+info.w[0]*s*Math.sin(Math.abs(t)),-info.u[2]*Math.cos(t)+info.w[2]*s*Math.sin(Math.abs(t))],w=3.78,h=2.62,m=addTo(below,pane(w,h),screen('show'+i,poster,w,h,{tP:u(poster),uCrop:u(new Vector4(i%2?.5:0,i<2?.5:0,.5,.5)),uGain:u(1.5)},{VIDEO:1}),15);m.position.set(x,y+2.24,z);m.rotation.y=Math.atan2(n[0],n[1]);hot[4].push(m);return m;});
 const play=(on:boolean)=>shows.forEach((m,i)=>{let v=videos[i];if(on&&!v){v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.preload='auto';v.src=o.base+SITES[i]+(v.canPlayType('video/webm; codecs="vp9"')?'.webm':'.mp4');videos[i]=v;const t=new VideoTexture(v),un=(m.material as ShaderMaterial).uniforms;t.minFilter=LinearFilter;t.generateMipmaps=false;t.colorSpace='';v.addEventListener('playing',()=>{un.tA.value=t;},{once:true});}
  if(!v)return;if(on){if(v.paused)v.play().catch(()=>{});}else if(!v.paused)v.pause();});
 const fadeShows=(dt:number)=>shows.forEach((m,i)=>{const un=(m.material as ShaderMaterial).uniforms,v=videos[i];if(un.tA.value!==poster&&v&&v.readyState>=2)un.uLive.value=Math.min(1,un.uLive.value+dt*1.6);});
 // Trees in the gallery
 {const leaf=new PlaneGeometry(.125,.04) as BufferGeometry,g=new InstancedBufferGeometry();g.index=leaf.index;g.setAttribute('position',leaf.getAttribute('position'));g.setAttribute('uv',leaf.getAttribute('uv'));let sd=77;const r=()=>(sd=sd*16807%2147483647)/2147483647,n=small?700:2300,A:number[]=[],B:number[]=[];
  for(const[x,y,z] of info.plants)for(let i=0;i<n;i++){const c=Math.floor(r()*7),a=c*2.4,q=.25+.5*r(),R=.62+.12*Math.sin(c*5.),h=1.75+.95*((c*.37)%1),th=r()*6.283,ph=Math.acos(2*r()-1),s=Math.cbrt(r())*.55;A.push(x+Math.cos(a)*R*q*1.3+Math.sin(ph)*Math.cos(th)*s,y+h+Math.cos(ph)*s*.72,z+Math.sin(a)*R*q*1.3+Math.sin(ph)*Math.sin(th)*s,.6+r()*.9);B.push(r()*6.283,(r()-.5)*1.9,r());}
  g.setAttribute('a',new InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('b',new InstancedBufferAttribute(new Float32Array(B),3));g.instanceCount=A.length/4;const m=new Mesh(g,mat('leaf',`attribute vec4 a;attribute vec3 b;uniform float uTime;varying vec2 vQ;varying vec3 vP;varying float vR;void main(){vec3 q=position*a.w;float c=cos(b.y),s=sin(b.y);q=vec3(q.x,q.y*c,q.y*s);c=cos(b.x);s=sin(b.x);q=vec3(q.x*c-q.z*s,q.y,q.x*s+q.z*c);q.y+=sin(uTime*.6+b.x*3.)*.006;vP=a.xyz+q;vQ=uv*2.-1.;vR=b.z;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,S.common+`varying vec2 vQ;varying vec3 vP;varying float vR;void main(){CLIP if(vQ.y*vQ.y>(1.-vQ.x*vQ.x)*(1.-vQ.x*.35)*.9)discard;float k=.22+.78*smoothstep(5.4,7.5,vP.y);vec3 c=mix(vec3(.007,.011,.006),vec3(.021,.029,.013),vR*vR)*k*(.8+.5*smoothstep(-.2,.2,vQ.y));c+=vec3(.05,.055,.05)*pow(vR,9.)*k;DONE(air(c,vP))}`,{},{},{side:DoubleSide}));m.frustumCulled=false;below.add(m);
  const wood=mat('wood',S.vert,S.lamp,{uCol:u(three(.022,.017,.012))});for(const[x,y,z] of info.plants)for(let i=0;i<4;i++){const t=new Mesh(new CylinderGeometry(.018,.05,2.1,5),wood);t.position.set(x+Math.cos(i*1.57)*.12,y+1.,z+Math.sin(i*1.57)*.12);t.rotation.set(Math.sin(i*1.57)*.16,0,-Math.cos(i*1.57)*.16);below.add(t);}}
 // The lift cabin travels with the visitor
 const cabin=new Group();below.add(cabin);{const R=2.15,yaw0=Math.atan2(info.u[0],info.u[2]),pt=(k:number,y:number)=>[Math.sin(yaw0+k*Math.PI/3)*R,y,Math.cos(yaw0+k*Math.PI/3)*R],rail=mat('cab',S.vert,S.lamp,{uCol:u(three(.02,.023,.027))}),gl=mat('cabg',S.vert,S.glass,{uAlpha:u(.02),uRef:u(.22)},{},{...soft,side:DoubleSide});
  for(let k=0;k<6;k++){const a=pt(k,0),b=pt(k+1,0),post=new Mesh(new BoxGeometry(.026,3.4,.026),rail);post.position.set(a[0],1.7,a[2]);cabin.add(post);const q=new Mesh(new PlaneGeometry(R,3.4),gl);q.position.set((a[0]+b[0])/2,1.7,(a[2]+b[2])/2);q.rotation.y=Math.atan2(q.position.x,q.position.z);q.renderOrder=21;cabin.add(q);quiet.push(q);
   for(const y of[1.02,3.4,0]){const h=new Mesh(new BoxGeometry(R,.028,y===1.02?.05:.05),rail);h.position.set(q.position.x,y,q.position.z);h.rotation.y=q.rotation.y;cabin.add(h);}}
  const fl=new Mesh(new CylinderGeometry(R,R,.1,6,1),rail);fl.rotation.y=yaw0;fl.position.y=-.06;cabin.add(fl);const ring=strip([{w:1,p:Array.from({length:7},(_,k)=>{const p=pt(k,.03);return[p[0]*.93,p[1],p[2]*.93];})}]),rm=new Mesh(ring,light);rm.renderOrder=13;rm.frustumCulled=false;cabin.add(rm);}
 cabin.position.set(info.lift[0],4,info.lift[2]);
 // The crystal and its six modules
 const core=new Vector3(...info.core as [number,number,number]),crystal=new Group();crystal.position.copy(core);above.add(crystal);
 {const n=8,ringR=3.75,P:number[]=[],I:number[]=[],top=5.1,bot=-4.9,rg=(r:number,y:number,o2:number)=>Array.from({length:n},(_,k)=>{const a=(k+o2)/n*Math.PI*2;return[Math.cos(a)*r,y,Math.sin(a)*r];}),A=rg(1.55,3.05,.5),M=rg(ringR,.1,0),B=rg(1.5,-2.95,.5),tri=(a:number[],b:number[],c:number[])=>{P.push(...a,...b,...c);};
  for(let k=0;k<n;k++){const j=(k+1)%n,h=(k+n-1)%n;tri([0,top,0],A[k],A[h]);tri(A[h],A[k],M[k]);tri(A[k],M[j],M[k]);tri([0,bot,0],B[h],B[k]);tri(B[h],M[k],B[k]);tri(B[k],M[k],M[j]);}
  for(let i=0;i<P.length/3;i++)I.push(i);const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();
  for(const[side,sd,ord] of[[1,1,13],[0,.55,11]] as const){const m=new Mesh(g,mat('gem'+side,S.vert,S.gem,{uSide:u(sd)},{SPACE:1,HALL:1},{...soft,side:side?FrontSide:1}));m.renderOrder=ord;crystal.add(m);}
  const edges:{w:number;p:number[][]}[]=[];for(let k=0;k<n;k++){const j=(k+1)%n;edges.push({w:1,p:[[0,top,0],A[k],M[k],B[k],[0,bot,0]]},{w:1,p:[M[k],M[j]]},{w:.7,p:[A[k],M[j],B[k]]});}
  const e=new Mesh(strip(edges),mat('edge',S.lineV,S.lineF,{...lineU(.013,.85,0),uPx:px},{SPACE:1},{...soft,side:DoubleSide}));e.renderOrder=14;crystal.add(e);
  const inner=new Group();inner.scale.setScalar(.31);inner.position.y=-2.25;crystal.add(inner);if(gx)inner.add(new Mesh(gx,mat('x2',S.vert,S.rock,{tA:u(tex('stone',true)),tN:u(tex('stone-n',true)),tM:u(tex('moss',true)),uScale:u(1.05),uTone:u(.42)},{LIT:1,BARE:1,XROCK:1,SPACE:1,HALL:1})));
  const v=new Mesh(vg,mat('veins2',S.lineV,S.lineF,lineU(.03,6.5,0),{SPACE:1},{...soft,side:DoubleSide})),v2=new Mesh(vg,mat('halo2',S.lineV,S.lineF,lineU(.2,.3,0),{SPACE:1,HALO:1},{...soft,side:DoubleSide,blending:AdditiveBlending}));v2.renderOrder=11;v.renderOrder=12;inner.add(v,v2);}
 const cables:{w:number;p:number[][];from:number}[]=[],order=['brain','site','search','chart','people','auto'],shell=mat('shell',S.vert,S.glass,{uAlpha:u(.04),uRef:u(.3)},{SPACE:1,HALL:1},{...soft,side:DoubleSide}),gold=mat('gold',S.vert,S.lamp,{uCol:u(three(.30,.17,.06))},{SPACE:1});
 info.mods.forEach(([x,y,z],i)=>{const s=Math.sign(x),w=4.1,h=2.55,g=new Group();g.position.set(x,y,z);g.rotation.y=-s*.24;above.add(g);const m=new Mesh(pane(w-.25,h-.25),screen('mod'+i,art(order[i],Math.round(400*w/h),400,small?1:1.5),w,h,{},{SPACE:1,HALL:1},0));m.renderOrder=16;g.add(m);hot[7].push(m);
  const b=new Mesh(new BoxGeometry(w,h,.62),shell);b.renderOrder=17;g.add(b);const e=w/2,t=h/2,f=.31,bx=[[-e,-t],[e,-t],[e,t],[-e,t],[-e,-t]],ed=new Mesh(strip([{w:1,p:bx.map(p=>[p[0],p[1],f])},{w:1,p:bx.map(p=>[p[0],p[1],-f])},...bx.slice(0,4).map(p=>({w:1,p:[[p[0],p[1],f],[p[0],p[1],-f]]}))]),made.get('edge')!);ed.renderOrder=18;g.add(ed);
  const a=[x-s*2.06,y,z+s*0-.02+.5*.24],c=[s*(3.1-Math.abs(y-1.3)*.28),1.35+(y-1.3)*.42,-18];const p=bez(a,[a[0]-s*1.5,a[1],a[2]],[c[0]+s*1.3,c[1]+(y-1.3)*.1,c[2]],c);cables.push({w:1,p,from:i*23});const k=new Mesh(new CylinderGeometry(.13,.13,.34,12).rotateZ(Math.PI/2),gold);k.position.set(a[0]-s*.1,a[1],a[2]);above.add(k);});
 addTo(above,strip(cables),mat('cable',S.lineV,S.lineF,lineU(.035,1.7,1.),{SPACE:1},{...soft,side:DoubleSide}),15);
 // Mist over the water, cloud round the lift shaft
 const puffs=(P:number[][],gain:number)=>{const q=new PlaneGeometry(2,2),g=new InstancedBufferGeometry();g.index=q.index;g.setAttribute('position',q.getAttribute('position'));g.setAttribute('a',new InstancedBufferAttribute(new Float32Array(P.flat()),4));g.setAttribute('r',new InstancedBufferAttribute(new Float32Array(P.map((_,i)=>(i*.618)%1)),1));g.instanceCount=P.length;const m=new Mesh(g,mat('puff'+gain,S.puffV,S.puffF,{uGain:u(gain)},{},soft));m.frustumCulled=false;m.renderOrder=10;below.add(m);return m;};
 let sd=5;const r=()=>(sd=sd*16807%2147483647)/2147483647,low:number[][]=[[-34,4,-88,26],[-46,6,-60,30],[30,3,-70,22],[48,5,-52,26],[60,7,-90,34],[-20,3,-96,18],[-70,8,-110,38],[44,3,-150,20],[62,5,-176,26],[30,3,-186,18],[84,16,-250,34],[100,30,-220,46],[-58,18,-170,40],[-16,3,-22,16],[24,2.5,-34,15],[-30,3,14,20],[38,3,8,22],[90,12,-20,44],[120,26,-110,60],[74,5,-34,30],[-112,10,-58,46],[-36,5,-236,30],[-84,9,-276,46],[176,14,-150,40]],high:number[][]=[];
 for(let i=0;i<(small?10:22);i++){const a=r()*6.283,d=150+r()*420;low.push([Math.cos(a)*d+10,14+r()*60,Math.sin(a)*d-90,60+r()*80]);}
 for(let i=0;i<(small?22:44);i++){const a=r()*6.283,d=18+r()*120;high.push([info.lift[0]-20+Math.cos(a)*d,CLOUD[0]-60+r()*(CLOUD[1]-CLOUD[0]+110),info.lift[2]-10+Math.sin(a)*d,40+r()*70]);}
 // Soft sprites show a hard edge where they cut into rock, so none sits on the two cliffs
 const clear=([x,,z,s]:number[])=>[[-70,-10,-178,-94],[30,152,-293,-184]].every(([a,b,c,d])=>x+s*.72<a||x-s*.72>b||z+s*.72<c||z-s*.72>d);
 const mistLow=puffs(low.filter(clear),.62),mistHigh=puffs(high,.8);quiet.push(mistLow,mistHigh);
 const dust=(()=>{const n=small?150:340,g=new BufferGeometry(),p=new Float32Array(n*3),q=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=r()*14;p[i*3+1]=r()*8;p[i*3+2]=r()*14;q[i]=r();}g.setAttribute('position',new BufferAttribute(p,3));g.setAttribute('r',new BufferAttribute(q,1));const m=new Points(g,new ShaderMaterial({vertexShader:S.dustV,fragmentShader:S.dustF,uniforms:{uPx:u(9),uCam:shared.uCam,uTime:shared.uTime,uGain:u(.5)},...add}));m.frustumCulled=false;m.renderOrder=30;return m;})();
 const dome=new Mesh(new SphereGeometry(40,24,16),mat('dome','varying vec3 vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',S.dome,{},{},{side:1,depthTest:false,depthWrite:false}));dome.renderOrder=-100;dome.frustumCulled=false;
 void ClampToEdgeWrapping;void RepeatWrapping;void LinearMipmapLinearFilter;void DynamicDrawUsage;void Color;void Matrix4;
 return{below,above,groups,floors,quiet,dome,dust,cabin,crystal,asst,hot,play,fadeShows,mistLow,mistHigh,materials:all,C,v3,core,videos,veins,light};
}
