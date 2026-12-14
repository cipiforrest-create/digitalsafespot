// Silver Studio, scroll-driven: an outdated clinic page floats in a dark studio, a silver-blue light passes across
// it and hundreds of tiles turn over to reveal the redesigned page, then the steel X behind it lights up and the
// camera moves in. Scroll position is the only clock for the transformation, so scrolling back reverses it.
// Models and studio light come from tools/blender/render-silver-studio.py; the two pages are illustrative designs.
import {AdditiveBlending,BufferGeometry,CanvasTexture,CircleGeometry,Color,DynamicDrawUsage,EquirectangularReflectionMapping,Group,
 InstancedBufferAttribute,InstancedMesh,Mesh,MeshBasicMaterial,MeshPhysicalMaterial,MeshStandardMaterial,NoToneMapping,
 Object3D,PerspectiveCamera,PlaneGeometry,PointLight,Points,PointsMaterial,BufferAttribute,RingGeometry,Scene,ShaderMaterial,
 SRGBColorSpace,TextureLoader,Vector2,Vector3,WebGLRenderer,type Material,type Texture} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {readMotion,onMotionChange} from './motion-policy';

const MEDIA='/ai-concierge-preview/media/studio-v1/';
// Scroll beats (0..1 of the pinned section): intro, light sweep, assembled, close-up.
export const BEATS=[0,.16,.7,.86] as const;
const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=(e0:number,e1:number,v:number)=>{const t=clamp((v-e0)/(e1-e0));return t*t*(3-2*t);};
const easeIO=(t:number)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
// Deterministic per-tile randomness, so a reload or a reversal shows the same choreography.
const hash=(n:number)=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};

/** Where the sweep is for a scroll position: 0 before the light enters, 1 once every tile has turned. */
export const sweepAt=(p:number)=>clamp((p-BEATS[1])/(BEATS[2]-BEATS[1]));
/** Which of the four captions belongs to a scroll position. */
export const beatAt=(p:number)=>p>=BEATS[3]?3:p>=BEATS[2]?2:p>=BEATS[1]?1:0;

export type Studio3D={dispose():void};

export async function mountStudio3D(section:HTMLElement,signal:AbortSignal):Promise<Studio3D|null>{
 const scroller=section.querySelector<HTMLElement>('[data-studio-scroll]'),stage=section.querySelector<HTMLElement>('[data-studio-stage]');
 const canvas=section.querySelector<HTMLCanvasElement>('[data-studio-canvas]');
 if(!scroller||!stage||!canvas)return null;
 const phone=matchMedia('(max-width:720px)').matches,fine=matchMedia('(pointer:fine)').matches;
 let renderer:WebGLRenderer;
 try{renderer=new WebGLRenderer({canvas,antialias:!phone,powerPreference:'high-performance'});}catch{return null;}
 renderer.setPixelRatio(Math.min(devicePixelRatio,phone?1.5:1.75));
 renderer.outputColorSpace=SRGBColorSpace;renderer.toneMapping=NoToneMapping;

 const loader=new TextureLoader();
 const tex=(name:string,color=true)=>loader.loadAsync(MEDIA+name).then(t=>{if(color)t.colorSpace=SRGBColorSpace;t.anisotropy=8;return t;});
 const size=phone?960:1600;
 let assets:[Texture,Texture,Texture,Texture,Texture,Awaited<ReturnType<GLTFLoader['loadAsync']>>];
 try{
  assets=await Promise.all([tex(`page-before-${size}.webp`),tex(`page-after-${size}.webp`),tex('studio-env.webp'),tex('studio-brushed.webp',false),
   tex(`studio-backdrop-${phone?960:1920}.webp`),new GLTFLoader().loadAsync(MEDIA+'studio.glb')]);
 }catch{renderer.dispose();return null;}
 if(signal.aborted){renderer.dispose();return null;}
 const [texBefore,texAfter,env,brushed,backdrop,gltf]=assets;
 for(const t of [texBefore,texAfter])t.flipY=false;

 const scene=new Scene();
 env.mapping=EquirectangularReflectionMapping;scene.environment=env;
 scene.background=backdrop;
 const camera=new PerspectiveCamera(30,1,.1,80);

 // ---- the page: one instanced tile per cell, old page on the front, new page on the back ----
 const COLS=phone?16:32,ROWS=phone?9:18,W=8,H=W*9/16,tw=W/COLS,th=H/ROWS,N=COLS*ROWS;
 const parts:Record<string,BufferGeometry>={};
 gltf.scene.getObjectByName('STUDIO_tile')?.traverse(o=>{const m=o as Mesh;if(m.isMesh)parts[(m.material as Material).name]=m.geometry;});
 const faceGeo=(name:string,mirror:boolean)=>{
  const g=parts[name].clone();g.rotateX(Math.PI/2);
  // UVs from position (top-left origin, textures load with flipY off): neighbouring tiles join into one page.
  const pos=g.attributes.position,uv=new Float32Array(pos.count*2);
  for(let i=0;i<pos.count;i++){uv[i*2]=mirror?.5-pos.getX(i):pos.getX(i)+.5;uv[i*2+1]=.5-pos.getY(i);}
  g.setAttribute('uv',new BufferAttribute(uv,2));
  for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  return g;
 };
 if(!parts.face_front||!parts.face_back||!parts.edge){renderer.dispose();return null;}
 const tileGeo=mergeGeometries([faceGeo('face_front',false),faceGeo('face_back',true),faceGeo('edge',false)],true);
 tileGeo.scale(tw,th,tw*1.35);
 const cells=new Float32Array(N*2);
 for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){cells[(j*COLS+i)*2]=i;cells[(j*COLS+i)*2+1]=j;}
 tileGeo.setAttribute('aCell',new InstancedBufferAttribute(cells,2));
 const beam={value:-99},beamOn={value:0};
 const pageMat=(map:Texture)=>{
  const m=new MeshBasicMaterial({map,color:new Color(.9,.9,.9),toneMapped:false});
  m.onBeforeCompile=s=>{
   s.uniforms.uGrid={value:new Vector2(COLS,ROWS)};s.uniforms.uBeam=beam;s.uniforms.uBeamOn=beamOn;
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aCell;uniform vec2 uGrid;varying float vWX;')
    .replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=(aCell+vMapUv)/uGrid;')
    .replace('#include <project_vertex>','#include <project_vertex>\nvWX=(modelMatrix*instanceMatrix*vec4(transformed,1.)).x;');
   // The light blade brightens what it passes over, a little ahead and behind.
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uBeam,uBeamOn;varying float vWX;')
    .replace('#include <color_fragment>','#include <color_fragment>\nfloat bg=exp(-pow((vWX-uBeam)*2.6,2.))*uBeamOn;diffuseColor.rgb+=vec3(.5,.78,1.)*bg*.55;');
  };
  return m;
 };
 const edgeMat=new MeshStandardMaterial({color:0xc9ced6,metalness:.92,roughness:.24,envMapIntensity:1.1});
 // The page's own tile sides: silver while the light turns them, dark at rest so the flat page shows no seams.
 const sideMat=edgeMat.clone();
 const tiles=new InstancedMesh(tileGeo,[pageMat(texBefore),pageMat(texAfter),sideMat],N);
 tiles.instanceMatrix.setUsage(DynamicDrawUsage);
 tiles.frustumCulled=false;
 const page=new Group();page.add(tiles);scene.add(page);
 const base:Vector3[]=[],seed:number[][]=[],delay:number[]=[];
 for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){
  base.push(new Vector3(-W/2+tw*(i+.5),H/2-th*(j+.5),0));
  const n=j*COLS+i;seed.push([hash(n),hash(n+.37),hash(n+.71),hash(n+.93)]);
  // The wave runs left to right with a slight bow (centre rows first) and some jitter, like light on glass.
  delay.push(clamp(i/(COLS-1)*.86+Math.abs(j/(ROWS-1)-.5)*.1+hash(n+.5)*.04));
 }
 tiles.setColorAt(0,new Color(1,1,1));

 // ---- silver tiles that break off at the wave front ----
 const DEBRIS=phone?28:72;
 const debris=new InstancedMesh(tileGeo,[edgeMat,edgeMat,edgeMat],DEBRIS);debris.frustumCulled=false;
 debris.instanceMatrix.setUsage(DynamicDrawUsage);page.add(debris);

 // ---- the steel X behind the page ----
 const xNode=gltf.scene.getObjectByName('STUDIO_x') as Mesh|undefined;
 const steel=new MeshPhysicalMaterial({color:0xd4d8de,metalness:1,roughness:.3,roughnessMap:brushed,envMapIntensity:.3,clearcoat:.4,clearcoatRoughness:.2});
 const xMesh=new Mesh(xNode?xNode.geometry.clone().rotateX(Math.PI/2):new PlaneGeometry(1,1),steel);
 xMesh.scale.setScalar(1.55);xMesh.position.set(0,.15,-2.6);scene.add(xMesh);
 const rim=new PointLight(0x8fc4ff,0,3.4,1.6); // reaches the X, not the page in front of itrim.position.set(0,1.2,-4.6);scene.add(rim);

 // ---- floor, glowing ring ----
 const fade=document.createElement('canvas');fade.width=fade.height=128;
 const fc=fade.getContext('2d')!,gr=fc.createRadialGradient(64,64,0,64,64,64);
 gr.addColorStop(0,'#fff');gr.addColorStop(.55,'#888');gr.addColorStop(1,'#000');fc.fillStyle=gr;fc.fillRect(0,0,128,128);
 const floor=new Mesh(new CircleGeometry(11,64),new MeshStandardMaterial({color:0x0b0d11,metalness:.85,roughness:.32,transparent:true,alphaMap:new CanvasTexture(fade),envMapIntensity:.6}));
 const FLOOR=-H/2-1.15;floor.rotation.x=-Math.PI/2;floor.position.y=FLOOR;scene.add(floor);
 const ringMat=new MeshBasicMaterial({color:new Color(.55,.8,1.25),transparent:true,opacity:.3,blending:AdditiveBlending,depthWrite:false,toneMapped:false});
 const ring=new Mesh(new RingGeometry(4.6,4.66,160),ringMat);ring.rotation.x=-Math.PI/2;ring.position.y=FLOOR+.01;scene.add(ring);

 // ---- the light blade ----
 const bladeMat=new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:{uOn:beamOn,uWide:{value:0}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uOn,uWide;varying vec2 vUv;void main(){float x=abs(vUv.x-.5)*2.,y=abs(vUv.y-.5)*2.;'
   +'float core=exp(-x*x*(uWide>.5?6.:900.));float v=smoothstep(1.,.55,y);'
   +'gl_FragColor=vec4(vec3(.62,.86,1.)*(uWide>.5?.32:2.4)*core*v*uOn,1.);}'});
 const blade=new Mesh(new PlaneGeometry(.9,H*1.5),bladeMat);
 const haloMat=bladeMat.clone();haloMat.uniforms={uOn:beamOn,uWide:{value:1}};
 const halo=new Mesh(new PlaneGeometry(3.2,H*1.4),haloMat);
 const beamLight=new PointLight(0xbfe2ff,0,7,1.4);
 scene.add(blade,halo,beamLight);

 // ---- dust in the light ----
 const DUST=phone?240:620,dp=new Float32Array(DUST*3);
 for(let k=0;k<DUST;k++){dp[k*3]=(hash(k)-.5)*22;dp[k*3+1]=(hash(k+.3)-.5)*11;dp[k*3+2]=-1.2-hash(k+.6)*9;} // all behind the page, so no speck lands on its text
 const dust=new Points(new BufferGeometry().setAttribute('position',new BufferAttribute(dp,3)),
  new PointsMaterial({color:0xcfe3ff,size:.03,transparent:true,opacity:.5,depthWrite:false,toneMapped:false}));
 scene.add(dust);

 // ---- post: a restrained bloom for the blade and the ring (desktop only) ----
 let composer:EffectComposer|null=null;
 if(!phone){composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
  composer.addPass(new UnrealBloomPass(new Vector2(256,256),.42,.4,.97));composer.addPass(new OutputPass());}

 // ---- layout ----
 let vw=1,vh=1;
 function resize(){
  vw=stage!.clientWidth||innerWidth;vh=stage!.clientHeight||innerHeight;
  renderer.setSize(vw,vh,false);composer?.setSize(vw,vh);camera.aspect=vw/vh;camera.updateProjectionMatrix();
  // Cover the stage with the backdrop without stretching it.
  const ia=16/9,a=vw/vh;backdrop.repeat.set(a<ia?a/ia:1,a<ia?1:ia/a);backdrop.offset.set((1-backdrop.repeat.x)/2,(1-backdrop.repeat.y)/2);
  draw();
 }
 // Distance at which a box w x h fills the view (vertical fov 30 deg).
 const fit=(w:number,h:number)=>{const t=Math.tan(15*Math.PI/180);return Math.max(h/(2*t),w/(2*t*camera.aspect));};

 // ---- state ----
 let target=0,shown=0,raf=0,last=0,visible=false,stopped=false,time=0;
 const pointer=new Vector2(),tilt=new Vector2();
 const o=new Object3D(),col=new Color(),beats=[...section.querySelectorAll<HTMLElement>('[data-beat]')];
 const motion=()=>{const s=readMotion();return !s.reduced&&!s.paused;};
 function measure(){const r=scroller!.getBoundingClientRect();target=clamp(-r.top/Math.max(1,r.height-innerHeight));}

 function draw(){
  const p=shown,s=sweepAt(p),span=.16;
  // Tiles: each turns half a revolution while the light crosses it, lifting off the page and settling back.
  for(let n=0;n<N;n++){
   const [r0,r1,r2,r3]=seed[n],b=base[n];
   const k=clamp((s-delay[n]*(1-span))/span),e=easeIO(k),lift=Math.sin(Math.PI*e),fly=r3<.08?2.6:1;
   o.position.set(b.x+lift*((r0-.5)*.18+(fly>1?.9:0)),b.y+lift*(r1-.5)*.22,lift*(.28+r2*.5)*fly);
   o.rotation.set(lift*(r1-.5)*.7,Math.PI*e,lift*(r0-.5)*.35);o.scale.setScalar(1);o.updateMatrix();
   tiles.setMatrixAt(n,o.matrix);
   const shade=.55+.45*Math.abs(Math.cos(Math.PI*e));tiles.setColorAt(n,col.setScalar(shade));
  }
  tiles.instanceMatrix.needsUpdate=true;if(tiles.instanceColor)tiles.instanceColor.needsUpdate=true;
  // Debris: born at the wave front, thrown right and toward the camera, gone before the next tiles land.
  const front=-W/2+clamp((s-span/2)/(1-span))*W;
  for(let d=0;d<DEBRIS;d++){
   const t0=(d+.5)/DEBRIS*(1-span)+span/2,life=(s-t0)/.2,show=life>0&&life<1&&s>0&&s<1?Math.sin(Math.PI*life):0;
   const yx=(hash(d+9)-.5)*H*.95;
   o.position.set(-W/2+clamp((t0-span/2)/(1-span))*W+life*(1.2+hash(d+3)*2.4),yx+life*(hash(d+4)-.5)*1.6,.3+life*(1.2+hash(d+5)*3));
   o.rotation.set(life*6*(hash(d+6)-.5),life*5,life*4*(hash(d+7)-.5));o.scale.setScalar(show*(.7+hash(d+8)*.9));o.updateMatrix();
   debris.setMatrixAt(d,o.matrix);
  }
  debris.instanceMatrix.needsUpdate=true;
  // The light blade sits on the turning column.
  const on=s>0&&s<1?smooth(0,.05,s)*smooth(1,.95,s):0;
  beam.value=front;beamOn.value=on;
  blade.position.set(front,0,.55);halo.position.set(front,0,.5);beamLight.position.set(front,0,1.4);beamLight.intensity=on*40;
  // The page: angled and adrift at first, square to the camera for the sweep and after.
  const settle=smooth(0,.3,p);
  page.rotation.set(lerp(.06,0,settle),lerp(-.42,0,settle),lerp(.02,0,settle));
  page.position.set(lerp(.6,0,settle),.25+Math.sin(time*.7)*.05*(1-smooth(.7,.86,p)),0);
  // The X wakes as the new page assembles.
  const wake=smooth(.55,.86,p);
  steel.envMapIntensity=.3+wake*1.9;rim.intensity=wake*45;const turning=smooth(0,.04,s)*smooth(1,.94,s);
  sideMat.color.setScalar(.12+.68*turning);sideMat.envMapIntensity=.15+.95*turning;
  xMesh.rotation.set(0,Math.sin(time*.25)*.12+(1-settle)*.25,0);
  ringMat.opacity=.18+wake*.55+on*.15;ring.scale.setScalar(1+Math.sin(time*.6)*.01);
  dust.rotation.y=time*.015;
  // Camera: wide and to the side, then square on, then in close on the finished page.
  const wide=phone?fit(W*1.3,H*1.6):fit(W*1.75,H*2.1),close=phone?fit(W*1.04,H*1.2):fit(W*1.22,H*1.55),dolly=easeIO(smooth(BEATS[3],1,p));
  const dist=lerp(lerp(wide*1.08,wide,settle),close,dolly);
  camera.position.set(lerp(2.4,0,settle)+tilt.x*.5*(1-dolly*.6),lerp(.9,.35,settle)-tilt.y*.3+lerp(0,-.1,dolly),dist);
  camera.lookAt(0,lerp(.1,.25,settle)+dolly*.12,0);
  if(composer)composer.render();else renderer.render(scene,camera);
  // Captions and progress follow the same position.
  const beat=beatAt(p);beats.forEach((el,i)=>el.toggleAttribute('data-active',i===beat));
  stage!.style.setProperty('--studio-p',p.toFixed(4));stage!.dataset.studioBeat=String(beat);
 }

 function loop(now:number){
  raf=0;if(stopped||!visible||document.hidden)return;
  const dt=last?Math.min(.05,(now-last)/1000):.016;last=now;
  const live=motion();
  if(live)time+=dt;
  shown=live?shown+(target-shown)*(1-Math.exp(-dt*7)):target;
  if(fine&&live)tilt.lerp(pointer,1-Math.exp(-dt*3));
  draw();
  // Keep running while easing toward the scroll position or while the idle motion is on.
  if(live||Math.abs(target-shown)>1e-4)raf=requestAnimationFrame(loop);else last=0;
 }
 const wake=()=>{if(!raf&&!stopped&&visible&&!document.hidden)raf=requestAnimationFrame(loop);};

 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible){measure();wake();}},{rootMargin:'100px'});io.observe(scroller);
 addEventListener('scroll',()=>{measure();wake();},{passive:true,signal});
 addEventListener('resize',()=>{resize();measure();},{signal});
 if(fine)stage.addEventListener('pointermove',e=>{const r=stage!.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1);wake();},{signal,passive:true});
 onMotionChange(()=>{last=0;wake();},signal);
 resize();measure();shown=target;draw();
 section.classList.add('is-3d');stage.dataset.ready='1';wake();
 // Read by the browser test (concierge/tests/silver-studio.spec.ts).
 (stage as HTMLElement&{studio?:unknown}).studio={stats:()=>({p:shown,beat:beatAt(shown),sweep:sweepAt(shown)})};

 const dispose=()=>{
  if(stopped)return;stopped=true;cancelAnimationFrame(raf);io.disconnect();
  scene.traverse(n=>{const m=n as Mesh;m.geometry?.dispose?.();const mats=m.material;(Array.isArray(mats)?mats:mats?[mats]:[]).forEach(x=>(x as Material).dispose());});
  for(const t of [texBefore,texAfter,env,brushed,backdrop])t.dispose();
  composer?.dispose();renderer.dispose();
 };
 signal.addEventListener('abort',dispose,{once:true});
 return {dispose};
}
