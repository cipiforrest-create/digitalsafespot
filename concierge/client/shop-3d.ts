import {
 AdditiveBlending, CubicBezierCurve3, Group, Mesh, OrthographicCamera, PlaneGeometry, Raycaster,
 Scene, ShaderMaterial, TextureLoader, TubeGeometry, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
 type Material, type Texture
} from 'three';
import {readMotion,onMotionChange,canAnimate} from './motion-policy';
import {lakeMaterial,studio} from './shop-materials';
import {sculptures} from './shop-sculptures';

export const ISLES=['web','ai','automation','growth','content'] as const;
export type IsleId=typeof ISLES[number];
type Host={
 stage:HTMLElement;frame:HTMLElement;canvas:HTMLCanvasElement;scroller:HTMLElement;
 intro:'full'|'short'|'none';
 onLive():void;onHover(id:IsleId|null):void;onPick(id:IsleId):void;onLost():void;
};
export type Shop3D={setActive(id:string|null):void;select(id:string|null):void;dispose():void};
const clamp=(v:number)=>Math.min(1,Math.max(0,v));
const mix=(a:number,b:number,k:number)=>a+(b-a)*k;

// Art direction in projected coordinates [centre, waterline, radius]. A separate
// mobile blocking keeps all five artefacts on stage, including the front row.
type Layout=[number,number,number][];
const desktop:Layout=[[.412,.519,1.11],[.904,.526,1.1],[.339,.812,1.2],[.524,.873,1.21],[.87,.839,1.18]];
const phone:Layout=[[.17,.572,.79],[.838,.572,.79],[.199,.791,.94],[.51,.93,1.01],[.814,.795,.93]];

function filament(){
 return new ShaderMaterial({
  uniforms:{power:{value:0},pulse:{value:0},reveal:{value:1},shift:{value:new Vector3()}},
  transparent:true,depthWrite:false,blending:AdditiveBlending,
  vertexShader:'uniform vec3 shift;varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+shift*(1.-smoothstep(0.,.55,uv.x)),1.);}',
  fragmentShader:`varying vec2 v;uniform float power,pulse,reveal;
   void main(){
    float d=v.x-pulse;
    float light=.49+.37*power+exp(-d*d*550.);
    float a=1.-smoothstep(reveal,reveal+.04,v.x);
    gl_FragColor=vec4(.9,.96,1.,light*a);
   }`
 });
}

// Also used by the local poster renderer, so fallback and live materials cannot drift.
export async function createLake(canvas:HTMLCanvasElement,coreOnly=false){
 const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const texture=await new TextureLoader().loadAsync('/ai-concierge-preview/media/shop-silver/lake.webp').catch(e=>{renderer.dispose();throw e;});
 const scene=new Scene(),camera=new OrthographicCamera(-9,9,5,-5,.1,160);
 const mirror=new WebGLRenderTarget(1,1);
 const transmission=new WebGLRenderTarget(1,1);
 const water=lakeMaterial(texture,mirror.texture);
 const backdrop=new Mesh(new PlaneGeometry(2,2),water);
 backdrop.frustumCulled=false;backdrop.renderOrder=-100;scene.add(backdrop);
 const world=new Group();scene.add(world);
 const metal=studio(transmission.texture),factory=sculptures(metal,texture.image);
 const {x,star}=factory.monogram(),base=factory.plinth(true);
 const core=new Group();core.add(x,base.group);world.add(core);
 base.group.scale.set(3.52,1.48,3.52);
 x.position.y=2.54;
 const islands=(coreOnly?[]:ISLES).map((id,i)=>{
  const slab=factory.plinth(false,i+1),artifact=factory.object(id),root=new Group();
  root.add(slab.group,artifact.group);world.add(root);
  const thread=new Mesh(new TubeGeometry(),filament());world.add(thread);
  const beacon=factory.glint(world,0,0,0,.3);
  return {id,i,slab,artifact,root,thread,beacon,h:0,size:1,curve:new CubicBezierCurve3()};
 });
 let coreSize=1,width=0,height=0,span=0,mobile=false;
 const tilt=.108,depth=Math.sin(tilt),up=Math.cos(tilt);
 const aim=new Vector3();
 function resize(w:number,h:number,ratio:number){
  width=w;height=h;span=w/h*10;mobile=w/h<1.18&&!coreOnly;
  camera.left=-span/2;camera.right=span/2;
  renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
  mirror.setSize(Math.max(1,Math.round(w*ratio*.69)),Math.max(1,Math.round(h*ratio*.69)));
  transmission.setSize(Math.max(1,Math.round(w*ratio*.5)),Math.max(1,Math.round(h*ratio*.5)));
  water.uniforms.aspect.value=w/h;
  function place(obj:Group,u:number,v:number,scale:number,thickness:number){
   obj.scale.setScalar(scale);
   obj.position.set((u-.5)*span,scale*thickness,((v-.5)*10-1.09)/depth);
  }
  if(coreOnly)place(core,.5,.755,.91,.457);
  else if(mobile)place(core,.5,.47,Math.min(.78,span*.104),.457);
  else place(core,.657,.673,Math.min(1.02,span*.052),.457);
  coreSize=core.scale.x;
  const start=new Vector3(0,2.54,0).multiplyScalar(core.scale.x).add(core.position);
  for(const s of islands){
   const [u,v,r]=(mobile?phone:desktop)[s.i];
   const size=r*(mobile?Math.min(1.2,span*.145):Math.min(1.25,span*.053));
   place(s.root,u,v,size,.272);
   s.size=size;
   const end=s.root.position.clone();
   const delta=end.clone().sub(start);
   const a=start.clone().addScaledVector(delta,.33),b=end.clone().addScaledVector(delta,-.27);
   a.y-=.85;b.y=Math.max(.14,b.y-.65);
   s.curve=new CubicBezierCurve3(start.clone(),a,b,end);
   s.thread.geometry.dispose();s.thread.geometry=new TubeGeometry(s.curve,80,.013,5,false);
  }
  aim.set(0,1.09/up,0);
 }
 const target=new Vector3(),view=new Vector3();
 function draw(t:number,dt:number,px:number,py:number,progress:number,active:string|null,selected:string|null,intro:number,spin=0){
  const k=1-Math.exp(-dt*5.8);
  const chosen=islands.find(s=>s.id===selected);
  const focus=water.uniforms.focus;
  focus.value=mix(focus.value,chosen?1:0,k);
  const f=focus.value;
  core.scale.setScalar(coreSize*Math.max(.001,1-f));
  core.position.y=core.scale.x*.457;
  core.visible=f<.995;
  target.set(0,1.09/up,0);
  if(chosen){
   target.x=chosen.root.position.x-(mobile?0:span*.155/2.65);
   target.y=chosen.size*.94-(mobile?.68:0);
   target.z=chosen.root.position.z;
  }
  aim.lerp(target,k);
  view.copy(aim);view.x+=px*.078;view.y+=py*.045;
  camera.position.set(view.x+px*.95,view.y+depth*52,view.z+up*52);
  camera.lookAt(view);camera.zoom=1+.062*progress+f*(mobile?1.18:1.65);
  camera.updateProjectionMatrix();
  x.rotation.y=-.404+px*.12+.058*Math.sin(t*.59)+.245*progress-.13*(1-intro)+spin;
  metal.uniforms.rotation.value=x.rotation.y;
  metal.uniforms.turn.value=px*.53+.2*Math.sin(t*.76)+progress*.61+spin;
  metal.uniforms.time.value=t;metal.uniforms.energy.value=intro+progress;
  star.scale.setScalar(.69+.12*Math.cos(t*1.34)+progress*.34);
  for(const s of islands){
   const on=s.id===(selected||active);
   s.h=mix(s.h,on?1:0,k);
   const h=s.h;
   s.root.scale.setScalar(s.size*Math.max(.001,1-f+(on?Math.min(f,h):0)));
   s.root.position.y=s.root.scale.x*.272;
   s.root.visible=on||f<.995;
   s.thread.visible=f<.48;
   s.artifact.group.position.y=s.id==='content'?.024+.04*h+.018*Math.sin(t*1.18+s.i):.005;
   s.artifact.animate(t,h);
   s.slab.spark.scale.setScalar(.32+h*.27);
   s.slab.rim.scale.setScalar(1+.035*h);
   const u=s.thread.material.uniforms;
   u.shift.value.copy(star.position).applyQuaternion(x.quaternion).multiplyScalar(core.scale.x);
   u.power.value=h+progress*.43;u.reveal.value=clamp(intro*1.42-s.i*.09)*(1-clamp(f*2.2));
   const pulse=((t*(on?.53:.18)+s.i*.237)%1.45);
   u.pulse.value=pulse;
   s.beacon.visible=f<.48&&pulse<Math.min(1,u.reveal.value);
   if(s.beacon.visible){
    const v=clamp(pulse/.55);
    s.curve.getPointAt(pulse,s.beacon.position).addScaledVector(u.shift.value,1-v*v*(3-2*v));
    s.beacon.scale.setScalar(.29+.51*h);
   }
  }
  water.uniforms.time.value=t;water.uniforms.drift.value=px*.008;
  // Render the inverted geometry to a small transparent target, then refract
  // its premultiplied reflection through the ripples in the background pass.
  backdrop.visible=false;world.scale.y=-1;
  renderer.setRenderTarget(mirror);renderer.setClearColor(0,0);renderer.render(scene,camera);
  backdrop.visible=true;world.scale.y=1;
  // A half-resolution opaque pass supplies what the lens sees through glass.
  // Skip it on the standalone X and in the phone overview.
  const refract=!coreOnly&&(!mobile||f>.1);
  if(refract){
   for(const material of metal.glass)material.visible=false;
   renderer.setRenderTarget(transmission);renderer.render(scene,camera);
   for(const material of metal.glass)material.visible=true;
   metal.uniforms.refractScene.value=1;
  }
  renderer.setRenderTarget(null);renderer.render(scene,camera);
  metal.uniforms.refractScene.value=0;
 }
 const ray=new Raycaster(),roots=islands.map(s=>s.root);
 function pick(pointer:Vector2){
  ray.setFromCamera(pointer,camera);
  let obj=ray.intersectObjects(roots.filter(root=>root.visible),true)[0]?.object;
  while(obj&&obj.parent!==world&&obj.parent)obj=obj.parent;
  return islands.find(s=>s.root===obj)?.id??null;
 }
 function dispose(){
  const materials=new Set<Material>();
  scene.traverse(o=>{
   const mesh=o as Mesh;
   mesh.geometry?.dispose();
   if(mesh.material)materials.add(mesh.material as Material);
  });
  for(const mat of materials){(mat as Material&{map?:Texture}).map?.dispose();mat.dispose();}
  texture.dispose();mirror.dispose();transmission.dispose();renderer.dispose();
 }
 return {draw,resize,pick,dispose,pixels:()=>width*height*renderer.getPixelRatio()**2};
}

export async function mountShop3D(host:Host,signal:AbortSignal):Promise<Shop3D|null>{
 const {canvas,stage,frame,scroller}=host;
 const lake=await createLake(canvas);
 if(signal.aborted){lake.dispose();return null;}
 let rect=frame.getBoundingClientRect(),progress=0,scroll=0,quality=1;
 let active:string|null=null,selected:string|null=null;
 let visible=false,disposed=false,raf=0,last=0,t=0,slow=0;
 const pointer=new Vector2(),smooth=new Vector2();
 let dragStart:number|null=null,spin=0,angle=0,dragged=false;
 const duration=host.intro==='full'?1.85:host.intro==='short'?.76:0;
 let motion=canAnimate(readMotion());
 function measure(){
  rect=frame.getBoundingClientRect();
  const box=scroller.getBoundingClientRect();
  progress=clamp(-box.top/Math.max(1,box.height));
 }
 function resize(){
  measure();
  const {width,height}=rect;
  if(width&&height)lake.resize(width,height,Math.min(devicePixelRatio||1,2,Math.sqrt(2250000/(width*height)))*quality);
  wake();
 }
 function loop(now:number){
  raf=0;
  if(!visible||disposed||document.hidden)return;
  const dt=last?Math.min((now-last)/1000,.09):.016;
  last=now;
  if(motion)t+=dt;
  smooth.lerp(pointer,1-Math.exp(-dt*4));
  scroll=mix(scroll,progress,1-Math.exp(-dt*6));
  angle=mix(angle,spin,1-Math.exp(-dt*(dragStart===null?4:13)));
  lake.draw(t,motion?dt:10,motion?smooth.x:0,motion?smooth.y:0,motion?scroll:0,active,selected,motion&&duration?clamp(t/duration):1,motion?angle:0);
  if(motion){
   if(dt>.038)slow++;else slow=Math.max(0,slow-1);
   if(slow>36&&quality>.72){quality*=.84;slow=0;resize();}
   wake();
  }
 }
 function wake(){if(!raf&&visible&&!disposed&&!document.hidden)raf=requestAnimationFrame(loop);}
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;if(visible){measure();wake();}});
 io.observe(frame);
 const ro=new ResizeObserver(resize);ro.observe(frame);
 addEventListener('scroll',()=>{if(visible){measure();if(motion)wake();}},{signal,passive:true});
 onMotionChange(()=>{motion=canAnimate(readMotion());last=0;wake();},signal);
 const cursor=new Vector2();
 const locate=(e:MouseEvent)=>cursor.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
 canvas.addEventListener('pointerdown',e=>{
  dragged=false;
  if(motion&&!selected&&e.isPrimary&&e.button===0)dragStart=e.clientX;
 },{signal});
 const release=()=>{dragStart=null;spin=0;};
 window.addEventListener('pointerup',release,{signal});
 window.addEventListener('pointercancel',release,{signal});
 window.addEventListener('blur',release,{signal});
 canvas.addEventListener('pointermove',e=>{
  if(dragStart!==null&&e.isPrimary){
   const distance=e.clientX-dragStart;
   if(Math.abs(distance)>6)dragged=true;
   if(dragged){spin=1.45*Math.tanh(distance*4/rect.width);canvas.style.cursor='grabbing';return;}
  }
  if(e.pointerType!=='mouse')return;
  pointer.copy(locate(e));
  const hit=lake.pick(pointer);
  if(hit!==active)host.onHover(hit);
  canvas.style.cursor=hit?'pointer':selected?'zoom-out':motion?'grab':'';
 },{signal,passive:true});
 canvas.addEventListener('pointerleave',()=>{pointer.set(0,0);host.onHover(null);},{signal});
 canvas.addEventListener('click',e=>{if(dragged)return;const id=lake.pick(locate(e))||selected;if(id)host.onPick(id as IsleId);},{signal});
 canvas.addEventListener('webglcontextlost',()=>host.onLost(),{signal});
 function dispose(){
  if(disposed)return;
  disposed=true;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();lake.dispose();
 }
 signal.addEventListener('abort',dispose,{once:true});
 resize();
 lake.draw(0,0,0,0,0,null,null,duration?0:1);host.onLive();
 (stage as HTMLElement&{shop3d?:unknown}).shop3d={stats:()=>({progress:scroll,active,selected,quality,pixels:lake.pixels()})};
 return {setActive(id){active=id;wake();},select(id){selected=id;wake();},dispose};
}
