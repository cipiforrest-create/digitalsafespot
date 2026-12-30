import {passage} from './passage';
import * as T from 'three';
import {optics,skyProbe} from './optics';
import {loadSculptures,picture,station} from './monuments';
const V=T.Vector3,clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp;
// The flight itself: camera position and target. These control points are the approved camera path; do not edit them.
const spline=points=>new T.CatmullRomCurve3(points.map(a=>new V(...a)));
const path=spline([[-1.1,3.3,12.6],[14,4.8,-14],[26,6.4,-18.5],[4,3.4,-52],[-22,3.6,-57.8],[4,5.2,-92],[24,6.2,-96.5],[8,5,-130],[0,5.8,-135.5]]);
const gaze=spline([[.4,3.1,0],[16,3,-22],[26,2.4,-34],[0,2.8,-56],[-22,3.3,-72],[6,3.2,-96],[24,3.1,-112],[6,3.2,-138],[0,2.9,-154]]);
const islands=[[0,0,0],[26,0,-34],[-22,0,-72],[24,0,-112],[0,0,-154]];
const smooth=x=>T.MathUtils.smoothstep(x,0,1);
const read=(el,key,f)=>el.style.setProperty(key,f);
const sample=new V();
// Portrait backdrop below this width/height ratio (the picture is 941 x 1672).
const TALL=.77;
const pause=()=>new Promise(r=>setTimeout(r,0));
// Browsers without a usable graphics chip still offer WebGL and draw it on the processor, at a few frames per second.
const SOFTWARE=/swiftshader|llvmpipe|softpipe|software|basic render/i;
export async function createWorld(canvas,art,ui,{signal,strict=true}={}){
 const gone=()=>{if(signal?.aborted)throw new DOMException('Flight closed','AbortError')};
 const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false,failIfMajorPerformanceCaveat:strict});
 if(strict){
   const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');
   const name=String(gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER));
   if(SOFTWARE.test(name)){renderer.dispose();renderer.forceContextLoss();throw Error('software rendering ('+name+')')}
 }
 // A program that does not compile must end in the still pictures, never in a black sculpture.
 let broken=null;
 renderer.debug.onShaderError=(gl,program,vs,fs)=>{broken=Error('Flight shader: '+(gl.getProgramInfoLog(program)||'')+(gl.getShaderInfoLog(vs)||'')+(gl.getShaderInfoLog(fs)||''))};
 renderer.setClearColor(0x000000,0);renderer.autoClear=true;
 const camera=new T.PerspectiveCamera(45,1,.11,120);
 const scene=new T.Scene();
 const root=new T.Group();scene.add(root);
 // Only the backdrop for this screen shape is downloaded; the other one follows if the device is turned.
 const isTall=()=>canvas.clientWidth/Math.max(1,canvas.clientHeight)<TALL;
 const backdrops={};
 const backdrop=tall=>backdrops[tall?'portrait':'sanctuary']||(backdrops[tall?'portrait':'sanctuary']=picture(art[tall?'portrait':'sanctuary']));
 let assets,probe,first;
 const wasTall=isTall();
 try{[assets,probe,first]=await Promise.all([loadSculptures(art),picture(art.probe),backdrop(wasTall)]);gone();await pause();gone()}
 catch(error){renderer.dispose();renderer.forceContextLoss();throw error}
 scene.environment=skyProbe(renderer,probe.image);
 const post=optics(renderer),u=post.uni;
 u.land.value=first;u.upright.value=wasTall?1:0;
 scene.fog=new T.FogExp2(0x576675,.006);
 scene.add(new T.HemisphereLight(0xe3efff,0x1c2637,.7))
 for(const [x,y,z,color,intensity] of [[-4,8,-6,0xf3f8ff,4.2],[6,3,-1,0xcbe1ff,2.05],[-4,4,5,0xdbeaff,.81]]){
   const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)
 }
 const stations=[];
 for(const [i,v] of islands.entries()){stations.push(station(i,root,assets,v));await pause()}
 gone();
 // Temporal visibility through the lake mist. Keep the shared camera moving even at a boundary.
 for(const r of stations){
   r.fade={value:1};
   const materialCache=new Map();
   r.root.traverse(o=>{
     if(!o.material)return;
     const old=o.material;
     if(!materialCache.has(old)){
       const m=old.clone();
       m.customProgramCacheKey=()=>old.customProgramCacheKey()+'.atmosphere';
       m.onBeforeCompile=(shader,context)=>{
         old.onBeforeCompile(shader,context);
         shader.uniforms.coverageDX=r.fade;
         shader.fragmentShader='uniform float coverageDX;\n'+shader.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,val=>val+' if(coverageDX<.9999 && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838)))) > coverageDX)discard;');
       };
       materialCache.set(old,m)
     }
     o.material=materialCache.get(old)
   });
 }
 const passages=[];
 for(let i=0;i<4;i++){passages.push(passage(root,i,islands[i],islands[i+1],gaze,assets));await pause()}
 gone();
 const cast=new T.Raycaster(),ptr=new T.Vector2();
 let w,h,mobile,low,poses=[],dpr,ceiling,cap=9,aa=true,restSince=0,last=0,fps=[],lastScale=0,average=0,safe=1,mirrored=-1,spent=0,slow=0;
 const el=ui.stage,turns=stations.map(()=>[0,0,0,0]);
 function aim(cam,t){
   const cp=path.getPoint(t),to=gaze.getPoint(t);
   const unit=cp.clone().sub(to).normalize();
   const back=mobile?Math.max(0,1.1-w/h)*8.2:0;
   cam.position.copy(cp).addScaledVector(unit,back);
   cam.lookAt(to);cam.updateMatrixWorld();return to
 }
 function layout(i){
   const cam=new T.PerspectiveCamera(90,w/h,.11,120);aim(cam,i/4);
   const p=new V(...islands[i]),s=stations[i],hero=i===0;
   if(!hero){
     s.main.scale.set(mobile?(i===2?.653:.607):.82,mobile?.658:.734,mobile?.593:.83);
     s.ripple.scale.setScalar(mobile?(i===2?.711:.65):.95);
   }
   const top=[6.95,5.44,5.58,6.04,6.53][i];
   const hi=new V(0,top,hero?-.76:0).add(p).project(cam);
   const lo=p.clone().project(cam);
   const xMid=p.clone().add(new V(0,3,0)).project(cam);
   const cx=hero&&!mobile?.706:.5;
   const limit=hero?(mobile?.915:.432):(mobile?(i===4?.559:.538):.407);
   const radius=hero?4.17:(i===4?2.21:2.28);
   const extent=new V(radius,2,0).add(p).project(cam).x-new V(-radius,2,0).add(p).project(cam).x;
   // A phone's collapsing browser bar covers the end of the tall canvas; keep the first sculpture above the controls.
   let base=hero?(mobile?Math.min(.736,safe*.79):.668):(i===2?(mobile?.631:.675):(mobile?.662:.73));
   const maxH=hero?(mobile?Math.min(.39,base-(ui.copyBottom()/h+.024)):.497):
    base-(mobile?(i===4?.319:.287):(low?.218:.289));
   const zoom=2*Math.min(Math.max(.23,maxH)/(hi.y-lo.y),limit/extent);
   if(!hero&&mobile)base=Math.min(base,(i===4?.471:.455)+(hi.y-lo.y)*zoom*.25);
   const lens={zoom,dx:xMid.x*zoom-(2*cx-1),dy:lo.y*zoom-(1-base*2),base:1-base,water:hero?(mobile?.616:.525):(i===2?.53:.438)};
   cam.zoom=zoom;cam.updateProjectionMatrix();
   const m=cam.projectionMatrix.elements;
   m[8]=lens.dx;m[9]=lens.dy;
   cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
   // Solve a point on the horizontal lake, then solve the projected face of its glass tablet.
   const at=(x,y)=>new V(2*x-1,1-2*y,.25).unproject(cam).sub(cam.position).normalize();
   const ground=(x,y)=>{
     const ray=at(x,y);
     return cam.position.clone().addScaledVector(ray,-cam.position.y/Math.min(-.035,ray.y)).sub(p)
   }
   for(const a of s.pins){
      const n=a.j%(i===4?3:2),side=a.sign;
      const outer=n===0;
      const DX=mobile?(i===4?[.318,.35,.341][n]:[.338,.36][n]):(i===4?[.38,.304,.234][n]:[.344,.247][n]);
      const xx=.5+side*DX,yy=(mobile?(i===4?[.805,.661,.517][n]:[.75,.601][n]):(i===4?[.782,.668,.563][n]:[.775,.603][n]));
      let spot=ground(xx,yy);
      if(i===2){
         spot=ground(xx,base+(outer?.061:-.061));
         const ray=at(.5+side*(mobile?.354:.247),mobile?(outer?.566:.371):(outer?.621:.363));
         a.origin.copy(cam.position).addScaledVector(ray,(p.z+(outer?1.4:-1.8)-cam.position.z)/ray.z).sub(p);
         a.node.scale.setScalar(mobile?1.3:1.22);
      }
      if(spot.z< -11.5){
        const ray=at(xx,yy);
        spot=cam.position.clone().addScaledVector(ray,(p.z-11.5-cam.position.z)/ray.z).sub(p);spot.y=0
      }
      const scale=clamp((cam.position.z-p.z-spot.z)/(cam.position.z-p.z),.66,1.54)*(mobile?(i===2?.57:i===1?.654:.629):.96);
      a.tile.position.copy(spot);a.tile.scale.setScalar(scale);
      if(i===4||i===3)a.body.rotation.y=-side*.13;
      const target=i===2?a.origin.clone():spot.clone().addScaledVector(a.pin.position,scale);
      a.conduit.connect(new V(0,s.center,0),target,i===1?2:i===2?side*(outer?-.68:.68):-.99);
   }
   return lens
 }
 function resolution(d){
   dpr=d;post.resize(w,h,d,ceiling,aa);fps=[];spent=0;lastScale=performance.now()
 }
 function turn(){
   const tall=w/h<TALL,want=tall?1:0;
   if(u.upright.value===want)return;
   backdrop(tall).then(tex=>{if(w/h<TALL!==tall||signal?.aborted)return;renderer.initTexture(tex);u.land.value=tex;u.upright.value=want;ui.changed?.()}).catch(()=>{delete backdrops[tall?'portrait':'sanctuary']})
 }
 function resize(){
   if(canvas.clientWidth<1||canvas.clientHeight<1)return;
   const oldWidth=w,oldHeight=h;
   w=canvas.clientWidth;h=canvas.clientHeight;mobile=w/h<=1.1;low=h<=550||w<=800;safe=ui.safe?.()??1;
   if(oldWidth!==w||oldHeight!==h){cap=9;aa=w*h<3200000}
   turn();
   camera.aspect=w/h;camera.fov=90;
   ceiling=Math.min(2,Math.max(1.25,window.devicePixelRatio),Math.sqrt(2420000/(w*h)));
   // Phones start a little softer and sharpen once the visitor stops, instead of starting too heavy and dropping.
   resolution(oldWidth===w&&dpr?Math.min(ceiling,dpr):mobile?Math.min(ceiling,1.6):ceiling);poses=stations.map((_,i)=>layout(i));
   u.portrait.value=mobile?1:0;
   read(el,'--cx',mobile?'50%':'70.6%');read(el,'--cy',mobile?'87.8%':'84.3%')
 }
 function project(i){
  // Sizes are measured by the page on resize and font load; reading them here would force layout on every frame.
  const list=ui.pins(i),bounds=[],pad=mobile?8:16;
  const center=stations[i].turn;
  sample.set(0,0,0);center.localToWorld(sample).project(camera);
  const guard=w*(sample.x+1)/2;
  const region=mobile?w*.192:Math.min(w*.175,h*.205);
  for(const [j,a] of stations[i].pins.entries()){
    const pin=list[j];if(!pin)continue;
    a.link.getWorldPosition(sample).project(camera);
    const {W,H}=pin;
    let x=(sample.x+1)*w*.5-W*.5,y=(1-sample.y)*h*.5-H*.5;
    if(i===2){if(mobile)y+=a.j%2===0?H*.5+19:-H*.5-23;else x+=a.sign*(W*.5+22)}
    if(i===1)y+=H*.53+(mobile?17:Math.min(.048*h,46));
    if(i===3||i===4)y+=H*(mobile?.434:.286);
    x=clamp(x,a.sign<0?pad:guard+region, a.sign<0?Math.max(pad,guard-region-W):w-pad-W);
    x=clamp(x,pad,w-pad-W);
    const minY=mobile?(i===2?.247:.307)*h:low?.189*h:.25*h;
    const maxY=Math.min(h*(i===2?mobile?.714:.776:.873),h-(h<=550&&!mobile?84:54))-H;
    y=clamp(y,minY,maxY);
    for(let b of bounds)if(x<b.x+b.W+5&&x+W+5>b.x&&y+H+7>b.y&&y<b.y+b.H+7)y=b.y-H-7;
    bounds.push({x,y,W,H});
    pin.el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
  }
 }
 const mouse=new T.Vector2(),mTarget=new T.Vector2();
 function draw({phase,idx,time,dt,burst,stationary}){
    if(broken)throw broken;
    if(!poses.length||renderer.getContext().isContextLost())return false;
    const u0=phase*4,i=Math.min(3,Math.floor(u0)),q=u0-i;
    const value=k=>mix(poses[i][k],poses[i+1][k],smooth(q));
    const to=aim(camera,phase);
    mouse.lerp(mTarget,1-Math.exp(-dt*4));
    camera.position.x+=mouse.x*.35;camera.position.y+=mouse.y*.17;
    to.x+=mouse.x*.092;to.y+=mouse.y*.032;camera.lookAt(to);
    const travel=smooth(Math.min(q,1-q)*3.6);
    camera.zoom=value('zoom')*(1-travel*(mobile?.425:.234));camera.updateProjectionMatrix();camera.updateMatrixWorld();
    const m=camera.projectionMatrix.elements;m[8]=value('dx');m[9]=value('dy');
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    // Move the background horizon with camera pitch over water. Track the vanishing point
    // of the horizontal XZ plane, including the film offset, without modifying either spline.
    const vanishing=sample.subVectors(to,camera.position);
    vanishing.y=0;vanishing.normalize().multiplyScalar(10000).add(camera.position).project(camera);
    const horizon=clamp(.152+vanishing.y*.32,.212,.442);
    m[9]+=travel*(vanishing.y-horizon);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const sig=1-smooth(phase*5.7);
    u.time.value=time;u.signal.value=sig;u.rain.value=smooth((phase-.028)*5.8);
    u.pan.value.set(.12*camera.position.x/26+.05*mouse.x+.21*(camera.position.x-to.x)/13,0);
    u.wet.value=mix(1-value('water')+.011*mouse.y,.493+.5*horizon,travel);
    assets.clock.value=time;
    u.travel.value=travel;
    u.glass.value=1-smooth(Math.abs(u0-2)*5.9);
    for(const flow of passages)flow(i,q,time);
    for(let j=0;j<5;j++){
       const r=stations[j];const dist=Math.abs(j-u0);
       r.root.visible=dist<.94&&camera.position.z-islands[j][2]>-8;
       if(r.root.visible){
        r.fade.value=1-smooth((dist-.52)/.42);
        const v=turns[j];v[0]=mix(v[0],v[2],1-Math.exp(-dt*12));v[1]=mix(v[1],v[3],1-Math.exp(-dt*12));
        r.animate(time,burst,v[0],v[1])
       }
    }
    // At rest the reflection is redrawn on every second frame; after any camera move it always belongs to this frame.
    post.paint(scene,root,camera,mix(mix(.895,mobile?.537:.52,sig),1,travel),value('base'),!stationary||phase!==mirrored||dt>=1);
    mirrored=phase;
    if(idx&&Math.abs(u0-idx)<.12)project(idx);
    const now=performance.now();
    if(last&&now-last<1000&&now-last>5&&now-lastScale>1350){fps.push(now-last);spent+=now-last}
    // Internal sharpness follows the measured frame time, but only while the visitor rests at a station. During travel it
    // changes only when the flight would otherwise run below 30 frames per second. A level that proved too heavy is not
    // tried again until the window changes, so the picture never alternates between two sharpness levels.
    if(!stationary)restSince=0;else restSince||=now;
    if(fps.length>=45||spent>2600&&fps.length>7){
      spent=0;
      const ms=average=fps.reduce((a,b)=>a+b)/fps.length,floor=mobile?1.13:.84,rest=restSince&&now-restSince>420;
      if(ms>21&&aa&&(rest||ms>34)&&(!mobile||dpr<1.4)){aa=false;resolution(dpr)}
      else if(ms>21&&dpr>floor+.005&&(rest||ms>34)){cap=dpr*.97;resolution(Math.max(floor,dpr*(ms>34?.72:.846)))}
      else if(ms<17.4&&rest&&dpr*1.08<=Math.min(ceiling,cap))resolution(Math.min(ceiling,dpr*1.08));
      // Below about 11 frames per second even at the lightest setting, the still pictures are the better experience.
      if(strict&&ms>90&&!aa&&dpr<=floor+.01&&++slow>1)throw Error('too slow for live 3D ('+Math.round(ms)+' ms per frame)');
      fps=[];
    }
    last=now;return true
 }
 // Three restores its GL state before the next animation frame. Recreate the
 // GPU-only reflection probe from the already decoded source photographs.
 function restore(){
   scene.environment?.dispose();
   scene.environment=skyProbe(renderer,probe.image);
   last=0;fps=[];lastScale=performance.now()
 }
 function hit(x,y,i){
    ptr.set(x/w*2-1,1-y/h*2);
    cast.setFromCamera(ptr,camera);
    let target=cast.intersectObjects(stations[i].active,true)[0]?.object;
    while(target){if(target.userData.service!==undefined)return target.userData.service;target=target.parent}
    return null
 }
 // Everything a later station needs (programs, textures, buffers) reaches the GPU before the canvas is first shown.
 // The first island carries two point lights, so every lit material has two programs: with and without it.
 async function prepare(){
   resize();
   const culled=[];
   root.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine){culled.push([o,o.frustumCulled]);o.frustumCulled=false}});
   const all=on=>{for(const s of stations)s.root.visible=on;for(const p of passages)p.group.visible=on};
   for(const flow of passages)flow.warm();
   for(const lit of [true,false]){
     all(true);stations[0].root.visible=lit;
     renderer.setRenderTarget(post.world);const wait=renderer.compileAsync(scene,camera);renderer.setRenderTarget(null);await wait;gone();
   }
   const wait=renderer.compileAsync(post.post,post.cam);await wait;gone();
   for(const tex of [...assets.textures,u.land.value,u.noiseMap.value,u.chars.value]){renderer.initTexture(tex);await pause();gone()}
   for(let i=0;i<5;i++){
     all(false);stations[i].root.visible=true;if(i<4)passages[i].group.visible=true;
     aim(camera,i/4);renderer.setRenderTarget(post.mir);renderer.render(scene,camera);renderer.setRenderTarget(null);await pause();gone()
   }
   for(const [o,on] of culled)o.frustumCulled=on;
   all(false);
   if(broken)throw broken
 }
 try{await prepare()}catch(error){dispose();throw error}
 function dispose(){
   const geometry=new Set(),mats=new Set();
   root.traverse(o=>{
      if(o.geometry)geometry.add(o.geometry);
      if(o.material)mats.add(o.material);
      if(o.isInstancedMesh)o.dispose();
   });
   for(const g of geometry)g.dispose();
   for(const m of mats)m.dispose();
   for(const texture of assets.textures)texture.dispose();
   for(const tex of Object.values(backdrops))tex.then(t=>t.dispose(),()=>{});
   probe.dispose();scene.environment?.dispose();
   post.dispose();root.clear();renderer.dispose();renderer.forceContextLoss();
 }
 return {resize,restore,draw,stats:()=>({scale:dpr,smooth:aa,ceiling,ms:average,calls:renderer.info.render.calls,programs:renderer.info.programs.length,textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries}),hit,dispose,point(x,y){mTarget.set(x,y)},rotate(i,dx,dy){const r=turns[i];r[2]+=dx*.011;r[3]=clamp(r[3]+dy*.004,-.165,.165)}}
}
