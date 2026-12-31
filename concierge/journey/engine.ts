import {BufferAttribute,BufferGeometry,ClampToEdgeWrapping,Color,DataTexture,HalfFloatType,LinearFilter,LinearMipmapLinearFilter,Mesh,NearestFilter,NoBlending,NormalBlending,AdditiveBlending,NoColorSpace,OrthographicCamera,PerspectiveCamera,PlaneGeometry,Points,RedFormat,RepeatWrapping,Scene,ShaderMaterial,Texture,Uint32BufferAttribute,UnsignedByteType,Vector2,Vector3,Vector4,WebGLRenderer,WebGLRenderTarget} from 'three';
import type {IUniform} from 'three';
import {brightFragment,dustFragment,dustVertex,finalFragment,fogFragment,fogVertex,layerFragment,layerVertex,screenVertex} from './shaders';
import {shots} from './scenes';
import type {V2} from './scenes';

type LayerInfo={id:'bg'|'a'|'b';rect:[number,number,number,number];grid:[number,number];row:number};
export type SceneInfo={fov:number;near:number;far:number;layers:LayerInfo[];pick:string};
export type Manifest=Record<string,SceneInfo>;
export type Frame={at:number;blend:number;time:number;dt:number;speed:number};
const HALF_W=836,HALF_H=470.5,CELL=4,PICK_W=84,PICK_H=48,PICK_CELL=20;
const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a:number,b:number,t:number)=>a+(b-a)*t,smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
const software=/swiftshader|llvmpipe|softpipe|software|basic render/i;
type Uniforms=Record<string,IUniform>;
type Layer={mesh:Mesh<BufferGeometry,ShaderMaterial>;info:LayerInfo;uni:Uniforms;pivot:Vector3};

/** Smooth, tileable noise used by water, sky, mist and dissolves. */
function noiseTexture(){
 const size=256,out=new Float32Array(size*size);let seed=20261;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let o=0,cells=8,amp=1;o<5;o++,cells*=2,amp*=.52){
  const grid=Float32Array.from({length:cells*cells},rnd),step=size/cells;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const gx=x/step,gy=y/step,x0=Math.floor(gx),y0=Math.floor(gy),fx=smooth(gx-x0),fy=smooth(gy-y0),x1=(x0+1)%cells,y1=(y0+1)%cells;
   out[y*size+x]+=amp*mix(mix(grid[y0*cells+x0],grid[y0*cells+x1],fx),mix(grid[y1*cells+x0],grid[y1*cells+x1],fx),fy);
  }
 }
 let lo=Infinity,hi=-Infinity;for(const v of out){lo=Math.min(lo,v);hi=Math.max(hi,v);}
 const t=new DataTexture(Uint8Array.from(out,v=>255*(v-lo)/(hi-lo)),size,size,RedFormat,UnsignedByteType);
 t.wrapS=t.wrapT=RepeatWrapping;t.minFilter=LinearMipmapLinearFilter;t.magFilter=LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
/** Grid of cells for one layer. The background gets one extra ring that runs past the picture, so its edge can never be seen. */
function gridGeometry(w:number,h:number,ring:boolean,step:number){
 const r=ring?1:0,xs:number[]=[],ys:number[]=[];if(ring){xs.push(-1);ys.push(-1);}
 for(let x=0;x<w-1;x+=step)xs.push(x);xs.push(w-1);for(let y=0;y<h-1;y+=step)ys.push(y);ys.push(h-1);if(ring){xs.push(w);ys.push(h);}
 const pos=new Float32Array(xs.length*ys.length*3);let n=0;for(const y of ys)for(const x of xs){pos[n++]=x;pos[n++]=y;n++;}
 const cols=xs.length,idx=new Uint32Array((cols-1)*(ys.length-1)*6);n=0;
 for(let y=0;y<ys.length-1;y++)for(let x=0;x<cols-1;x++){const a=y*cols+x,b=a+1,c=a+cols,d=c+1;idx[n++]=a;idx[n++]=c;idx[n++]=b;idx[n++]=b;idx[n++]=c;idx[n++]=d;}
 const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(pos,3));g.setIndex(new Uint32BufferAttribute(idx,1));g.userData.ring=r;return g;
}

class Place{
 scene=new Scene();layers:Layer[]=[];state:'idle'|'loading'|'ready'='idle';shared:Uniforms;focal:number;private pick:Uint8Array;private blobs=new Map<string,Promise<Blob>>();private textures:Texture[]=[];private built=false;
 constructor(readonly index:number,readonly info:SceneInfo,private readonly env:{base:string;small:boolean;noise:Texture;renderer:WebGLRenderer;step:number}){
  this.focal=HALF_H/Math.tan(info.fov*Math.PI/360);this.pick=Uint8Array.from(atob(info.pick),c=>c.charCodeAt(0));
  const s=shots[index];
  this.shared={geo:{value:null},mask:{value:null},noise:{value:env.noise},range:{value:new Vector2(info.near,info.far)},focal:{value:this.focal},cell:{value:CELL},time:{value:0},shown:{value:1},radial:{value:s.radial},aspect:{value:1.7},water:{value:s.water},flow:{value:s.flow},drift:{value:new Vector2(...s.drift)},pulse:{value:s.pulse},flash:{value:0},aim:{value:new Vector2(.5,.5)},res:{value:new Vector2(1,1)},unit:{value:1},glide:{value:new Vector3()},texel:{value:new Vector2()},mist:{value:new Vector3(...s.mist)}};
 }
 /** Depth of the picture at a pixel, in scene units. */
 depth([x,y]:V2){const c=clamp(Math.floor(x/PICK_CELL),0,PICK_W-1),r=clamp(Math.floor(y/PICK_CELL),0,PICK_H-1);return this.info.near*Math.exp(this.pick[r*PICK_W+c]/255*Math.log(this.info.far/this.info.near));}
 point(p:V2,out=new Vector3(),z=this.depth(p)){return out.set((p[0]-HALF_W)/this.focal*z,-(p[1]-HALF_H)/this.focal*z,-z);}
 private file(name:string){let b=this.blobs.get(name);if(!b){b=fetch(this.env.base+name).then(r=>{if(!r.ok)throw Error(`Journey ${name}: ${r.status}`);return r.blob();});b.catch(()=>this.blobs.delete(name));this.blobs.set(name,b);}return b;}
 private names(){const m=this.env.small?'-m':'',n=this.index+1;return{geo:`${n}-geo.webp`,mask:`${n}-mask.webp`,layers:this.info.layers.map(l=>`${n}-${l.id}${m}.webp`)};}
 /** Download only. Decoding and upload happen when the camera comes near. */
 async fetch(){const n=this.names();await Promise.all([n.geo,n.mask,...n.layers].map(f=>this.file(f)));}
 private async texture(name:string,kind:'geo'|'mask'|'colour'){
  const bitmap=await createImageBitmap(await this.file(name),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),t=new Texture(bitmap);
  t.colorSpace=NoColorSpace;t.flipY=false;t.premultiplyAlpha=false;t.wrapS=t.wrapT=ClampToEdgeWrapping;
  if(kind==='geo'){t.magFilter=t.minFilter=NearestFilter;t.generateMipmaps=false;}else{t.magFilter=LinearFilter;t.minFilter=kind==='colour'?LinearMipmapLinearFilter:LinearFilter;t.generateMipmaps=kind==='colour';if(kind==='colour')t.anisotropy=4;}
  t.needsUpdate=true;t.onUpdate=()=>{bitmap.close();t.onUpdate=null;};return t;
 }
 async load(){
  if(this.state!=='idle')return;this.state='loading';
  try{
   const n=this.names(),[geo,mask,...maps]=await Promise.all([this.texture(n.geo,'geo'),this.texture(n.mask,'mask'),...n.layers.map(f=>this.texture(f,'colour'))]);
   if(this.gone()){[geo,mask,...maps].forEach(t=>t.dispose());return;}
   this.textures=[geo,mask,...maps];
   if(!this.built)this.build();
   this.shared.geo.value=geo;this.shared.mask.value=mask;this.layers.forEach((l,i)=>{l.uni.map.value=maps[i];});
   for(const t of this.textures){this.env.renderer.initTexture(t);await new Promise(r=>requestAnimationFrame(r));if(this.gone())return;}
   this.state='ready';
  }catch(e){if(!this.gone())this.state='idle';throw e;}
 }
 private gone(){return this.state==='idle';}
 release(){if(this.state!=='ready')return;this.state='idle';this.textures.forEach(t=>t.dispose());this.textures=[];}
 private build(){
  this.built=true;const s=shots[this.index],u=this.shared;
  for(const [order,info] of this.info.layers.entries()){
   const back=info.id==='bg',[x0,y0,x1,y1]=info.rect,pivot=this.point(info.id==='b'?[HALF_W,HALF_H]:s.focus);if(info.id==='b')pivot.set(0,0,-12);
   const uni:Uniforms={...u,map:{value:null},rect:{value:new Vector4(x0,y0,x1-x0,y1-y0)},grid:{value:[info.grid[0],info.grid[1],info.row]},skirt:{value:back?900:0},lock:{value:info.id==='a'?s.a?.lock??0:0},bob:{value:0},spin:{value:new Vector2()},pivot:{value:pivot},back:{value:back?1:0}};
   const mat=new ShaderMaterial({uniforms:uni,vertexShader:layerVertex,fragmentShader:layerFragment,transparent:true,depthWrite:true,depthTest:true,blending:NormalBlending,side:2});
   const mesh=new Mesh(gridGeometry(info.grid[0],info.grid[1],back,back?this.env.step:this.env.step>1?2:1),mat);
   // Layers are painted back to front; mist sits between them.
   mesh.frustumCulled=false;mesh.renderOrder=order*10;this.scene.add(mesh);this.layers.push({mesh,info,uni,pivot});
  }
  s.fog.forEach((f,i)=>{const p=this.point(f.at,new Vector3(),f.z),m=new Mesh(new PlaneGeometry(f.size[0]*2,f.size[1]*2),new ShaderMaterial({uniforms:{noise:u.noise,time:u.time,seed:{value:i*.37+this.index*.21},power:{value:0},tint:{value:new Color(.72,.8,.9)}},vertexShader:fogVertex,fragmentShader:fogFragment,transparent:true,depthWrite:false}));
   m.position.copy(p);m.renderOrder=f.z<10?25:5;m.frustumCulled=false;m.userData.power=f.power;this.scene.add(m);});
  const n=Math.round(s.dust.count*(this.env.small?.5:1)),pos=new Float32Array(n*3),seed=new Float32Array(n);let r=this.index*977+31;const rnd=()=>(r=r*16807%2147483647)/2147483647;
  for(let i=0;i<n;i++){const z=1.2+rnd()*rnd()*22;pos[i*3]=(rnd()-.5)*z*1.7;pos[i*3+1]=(rnd()-.45)*z;pos[i*3+2]=-z;seed[i]=rnd();}
  const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(pos,3));g.setAttribute('seed',new BufferAttribute(seed,1));
  const dust=new Points(g,new ShaderMaterial({uniforms:{time:u.time,size:{value:14},power:{value:s.dust.power},tint:{value:new Color(s.dust.tint).convertLinearToSRGB()}},vertexShader:dustVertex,fragmentShader:dustFragment,transparent:true,depthWrite:false,blending:AdditiveBlending}));
  dust.frustumCulled=false;dust.renderOrder=40;dust.userData.power=s.dust.power;this.scene.add(dust);
 }
 /** Per-frame state shared by all of this place's materials. */
 update(time:number,shown:number,yaw:number,pitch:number,burst:number,size:Vector2,ratio:number){
  const s=shots[this.index],u=this.shared;u.time.value=time;u.shown.value=shown;u.flash.value=burst;(u.res.value as Vector2).copy(size);u.aspect.value=size.x/Math.max(1,size.y);
  for(const l of this.layers){const m=l.info.id==='bg'?null:s[l.info.id];if(!m)continue;const o=l.info.id==='b'?1.7:0;l.uni.bob.value=this.bob(l.info.id,time);
   (l.uni.spin.value as Vector2).set(m.turn*(yaw+(m.bob?.22*Math.sin(time*.31+o):0)),m.turn*(pitch*.6+(m.bob?.1*Math.sin(time*.43+o):0)));}
  for(const c of this.scene.children){const p=c.userData.power as number|undefined;if(p===undefined)continue;const m=(c as Mesh<BufferGeometry,ShaderMaterial>).material;m.uniforms.power.value=p*shown*shown;c.visible=shown>.02;if(m.uniforms.size)m.uniforms.size.value=15*ratio;}
 }
 bob(id:string,time:number){const m=id==='bg'?null:shots[this.index][id as 'a'|'b'];return m?m.bob*Math.sin(time*.7+(id==='b'?1.7:0)):0;}
 dispose(){this.state='idle';this.textures.forEach(t=>t.dispose());for(const c of this.scene.children){const m=c as Mesh<BufferGeometry,ShaderMaterial>;m.geometry.dispose();m.material.dispose();}}
}

export type Journey=Awaited<ReturnType<typeof createJourney>>;
export async function createJourney({canvas,base,manifest,small,force=false,progress}:{canvas:HTMLCanvasElement;base:string;manifest:Manifest;small:boolean;force?:boolean;progress?:(v:number)=>void}){
 const renderer=new WebGLRenderer({canvas,antialias:false,alpha:false,stencil:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!force});
 const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info'),name=String(gl.getParameter(dbg?dbg.UNMASKED_RENDERER_WEBGL:gl.RENDERER));
 if(!force&&software.test(name)){renderer.dispose();renderer.forceContextLoss();throw Error('software rendering');}
 renderer.setClearColor(0x04070b,1);renderer.autoClear=false;
 let broken:Error|null=null;renderer.debug.onShaderError=(g,p,v,f)=>{broken=Error('Journey shader: '+(g.getProgramInfoLog(p)||'')+(g.getShaderInfoLog(v)||'')+(g.getShaderInfoLog(f)||''));};
 const float=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float'),type=float?HalfFloatType:UnsignedByteType;
 const frame=new WebGLRenderTarget(4,4,{type,minFilter:LinearFilter,magFilter:LinearFilter}),glow=new WebGLRenderTarget(4,4,{type,depthBuffer:false,generateMipmaps:true,minFilter:LinearMipmapLinearFilter,magFilter:LinearFilter});
 const noise=noiseTexture(),env={base,small,noise,renderer,step:small?2:1};
 const places=shots.map((_,i)=>new Place(i,manifest[String(i+1)],env));
 const cam=new PerspectiveCamera(50,1,.08,140),flat=new OrthographicCamera(-1,1,1,-1,0,2),screen=new Scene(),quad=new Mesh(new PlaneGeometry(2,2));quad.frustumCulled=false;screen.add(quad);
 const pass=(uniforms:Uniforms,fragmentShader:string)=>new ShaderMaterial({uniforms,vertexShader:screenVertex,fragmentShader,depthTest:false,depthWrite:false,blending:NoBlending});
 const bright=pass({map:{value:frame.texture},texel:{value:new Vector2()}},brightFragment);
 const last=pass({map:{value:frame.texture},glow:{value:glow.texture},noise:{value:noise},time:{value:0},speed:{value:0},veil:{value:0},aspect:{value:1},dim:{value:1},aim:{value:new Vector2(.5,.5)},mist:{value:new Vector3()}},finalFragment);
 let width=1,height=1,ratio=1,scale=0,budget=small?1.15e6:2.2e6,slow=0,fast=0,meter=16,alive=true,lastAt=0;
 const size=new Vector2(),pointer=new Vector2(),pointerTo=new Vector2(),turn=new Vector2(),turnTo=new Vector2(),aim=new Vector2(.5,.5),forward=new Vector3(),target=new Vector3(),tmp=new Vector3();let burst=0;const glide=new Vector3();
 function apply(){const w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio));renderer.setSize(w,h,false);frame.setSize(w,h);glow.setSize(Math.max(1,w>>2),Math.max(1,h>>2));size.set(w,h);(bright.uniforms.texel.value as Vector2).set(1/w,1/h);last.uniforms.aspect.value=w/h;}
 function resize(){width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight);const dpr=Math.min(window.devicePixelRatio||1,2);ratio=Math.max(.5,Math.min(dpr,Math.sqrt(budget/(width*height))));scale=Math.max(width/(1672*.955),height/(941*.955));apply();}
 /** Places the camera for one picture. `u` runs from -0.66 (arriving) through 0 (at rest) to 0.66 (leaving). */
 function pose(i:number,u:number,rest:boolean){
  const p=places[i],s=shots[i],arriving=u<0,q=arriving?Math.pow(clamp(-u/.66),1.3):Math.pow(clamp(u/.66),1.65);
  cam.position.set(0,0,arriving?0:-u*.7);forward.set(0,0,-1);let away=0;
  glide.set(0,0,0);if(arriving){glide.set(...s.enter.off).multiplyScalar(q*1.6);p.point(s.enter.look,target);away=q*.35;}
  else{p.point(s.leave.to,tmp);cam.position.addScaledVector(tmp,s.leave.reach*q);cam.position.x+=s.leave.off[0]*q;cam.position.y+=s.leave.off[1]*q;p.point(s.leave.look,target);away=smooth(q*1.25);}
  tmp.copy(target).sub(cam.position).normalize();forward.lerp(tmp,away).normalize();
  // Pointer and drag move the camera around the subject, not the picture under it.
  const calm=1-away,yaw=turn.x*.11*calm,z=10;cam.position.x+=(pointer.x*.36+Math.sin(yaw)*z)*calm;cam.position.y+=(pointer.y*.17-turn.y*.5)*calm;
  forward.x-=(pointer.x*.036+Math.sin(yaw))*calm;forward.y-=(pointer.y*.017-turn.y*.05)*calm;
  cam.up.set(0,1,0);cam.lookAt(tmp.copy(cam.position).add(forward));
  cam.aspect=width/height;cam.fov=2*Math.atan(height/(2*scale*p.focal))*180/Math.PI;cam.zoom=1+(arriving?q*.16:0);cam.near=.08;cam.updateProjectionMatrix();
  const room=Math.max(0,(1672*.985-width/scale)/2),fx=clamp((arriving?mix(s.pan[1],s.pan[0],smooth((-u-.06)/.5)):mix(s.pan[1],s.pan[2],smooth((u-.06)/.5)))-HALF_W,-room,room),narrow=room>60?1:0;
  cam.projectionMatrix.elements[8]=narrow*fx*scale*2/width*(1-away)*cam.zoom;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld();
  if(!rest){p.point(s.leave.to,tmp).project(cam);aim.set(clamp(tmp.x*.5+.5,-.2,1.2),clamp(tmp.y*.5+.5,-.2,1.2));}
 }
 const toScreen=(v:Vector3)=>{v.project(cam);return{x:(v.x*.5+.5)*width,y:(-v.y*.5+.5)*height};};
 function paint(i:number,u:number,shown:number,f:Frame,rest:boolean){pose(i,u,rest);const p=places[i];p.update(f.time,shown,turn.x,turn.y,burst,size,ratio);(p.shared.aim.value as Vector2).copy(aim);(p.shared.glide.value as Vector3).copy(glide);p.shared.unit.value=1/(scale*ratio*cam.zoom);renderer.clearDepth();renderer.render(p.scene,cam);}
 function nearest(i:number){for(let d=0;d<places.length;d++)for(const k of[i-d,i+d])if(places[k]?.state==='ready')return k;return -1;}
 function adapt(dt:number,moving:boolean){
  if(force||dt<=0||dt>.5)return;meter=mix(meter,dt*1000,.08);if(performance.now()-lastAt<1400)return;
  if(meter>27){slow++;fast=0;}else if(meter<15&&!moving){fast++;slow=0;}else{slow=Math.max(0,slow-1);}
  if(slow>22&&budget>3.4e5){budget*=.72;slow=0;lastAt=performance.now();resize();}else if(fast>240&&budget<(small?1.6e6:3.2e6)){budget*=1.18;fast=0;lastAt=performance.now();resize();}
 }
 /** Keeps the current picture and its neighbours on the GPU, and frees the rest. */
 function stream(at:number,failed:(e:unknown)=>void){for(const p of places){const d=Math.abs(p.index-at);if(d<1.18&&p.state==='idle')p.load().catch(failed);else if(d>(small?1.5:2.2))p.release();}}
 // First picture, then shader warm-up. The page stays usable on its poster meanwhile.
 let got=0;const first=places[0];progress?.(.05);
 await Promise.all([first.fetch()].map(p=>p.then(()=>{got++;progress?.(.05+got*.6);})));await first.load();progress?.(.85);resize();
 await renderer.compileAsync(first.scene,cam);for(const m of[bright,last]){quad.material=m;await renderer.compileAsync(screen,flat);}progress?.(1);
 void(async()=>{for(const p of places.slice(1)){if(!alive)return;try{await p.fetch();}catch{/* Retried when the camera comes near. */}}})();
 return{
  resize,stream,places,
  ready:(i:number)=>places[i]?.state==='ready',
  point(x:number,y:number){pointerTo.set(x,y);},
  turn(dx:number,dy:number){turnTo.x=clamp(turnTo.x+dx,-1,1);turnTo.y=clamp(turnTo.y+dy,-1,1);},
  release(){turnTo.set(0,0);},
  pulse(){burst=1;},
  /** Screen position of a picture's pixel, following the layer it belongs to. */
  locate(i:number,at:V2,layer:'bg'|'a'|'b',time:number,u:number){pose(i,u,true);const v=places[i].point(at);const z=-v.z;v.y+=places[i].bob(layer,time);v.addScaledVector(glide,-z/(z+7));return toScreen(v);},
  draw(f:Frame){
   if(broken)throw broken;if(renderer.getContext().isContextLost())return false;
   const k=1-Math.exp(-f.dt*4);pointer.lerp(pointerTo,k);turn.lerp(turnTo,1-Math.exp(-f.dt*5));burst=Math.max(0,burst-f.dt*.8);
   const i=clamp(Math.floor(f.at),0,places.length-1),o=f.at-i,next=Math.min(i+1,places.length-1);let t=next===i?0:smooth((o-.33)/.34);
   const a=places[i].state==='ready',b=places[next].state==='ready';renderer.setRenderTarget(frame);renderer.clear();aim.set(.5,.5);
   let veil=next===i?0:Math.pow(Math.sin(Math.PI*clamp((o-.2)/.6)),1.6)*shots[i].veil;
   if(a||b){
    if(!b)t=Math.min(t,.0);if(!a)t=1;
    if(!b&&o>.4)veil=Math.max(veil,smooth((o-.4)/.2)*.95);if(!a&&o<.6)veil=Math.max(veil,smooth((.6-o)/.2)*.95);
    if(t>.0005&&next!==i){pose(i,Math.min(o,.66),false);const keep=aim.clone();paint(next,o-1,1,f,true);aim.copy(keep);}
    if(t<.9995)paint(i,Math.min(o,.66),1-t,f,false);
   }else{const n=nearest(i);veil=1;if(n>=0)paint(n,0,1,f,true);}
   quad.material=bright;renderer.setRenderTarget(glow);renderer.render(screen,flat);
   const u=last.uniforms;u.time.value=f.time;u.speed.value=clamp(Math.abs(f.speed)*.055,0,.075)*(next===i?0:smooth(o*4)*smooth((1-o)*4));u.veil.value=veil;(u.aim.value as Vector2).copy(t<.98&&o>.02?aim:aim.set(.5,.5));(u.mist.value as Vector3).set(...shots[i].mist);
   quad.material=last;renderer.setRenderTarget(null);renderer.render(screen,flat);adapt(f.dt,Math.abs(f.speed)>.02);return true;
  },
  moving:()=>burst>0||pointer.distanceTo(pointerTo)>.002||turn.distanceTo(turnTo)>.002,
  stats:()=>({ratio:+ratio.toFixed(2),ms:+meter.toFixed(1),gpu:name,textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries,states:places.map(p=>p.state)}),
  dispose(){alive=false;for(const p of places)p.dispose();frame.dispose();glow.dispose();noise.dispose();bright.dispose();last.dispose();quad.geometry.dispose();renderer.dispose();renderer.forceContextLoss();},
 };
}
