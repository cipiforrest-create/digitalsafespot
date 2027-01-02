import {passage} from './passage';
import * as T from 'three';
import {optics,skyProbe} from './optics';
import {DIRECT,MIRRORED,loadSculptures,picture,station} from './monuments';
const V=T.Vector3,clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp;
// The flight itself: camera position and target. These control points are the approved camera path; do not edit them.
const spline=points=>new T.CatmullRomCurve3(points.map(a=>new V(...a)));
const path=spline([[-1.1,3.3,12.6],[14,4.8,-14],[26,6.4,-18.5],[4,3.4,-52],[-22,3.6,-57.8],[4,5.2,-92],[24,6.2,-96.5],[8,5,-130],[0,5.8,-135.5]]);
const gaze=spline([[.4,3.1,0],[16,3,-22],[26,2.4,-34],[0,2.8,-56],[-22,3.3,-72],[6,3.2,-96],[24,3.1,-112],[6,3.2,-138],[0,2.9,-154]]);
const islands=[[0,0,0],[26,0,-34],[-22,0,-72],[24,0,-112],[0,0,-154]];
const smooth=x=>T.MathUtils.smoothstep(x,0,1);
const read=(el,key,f)=>el.style.setProperty(key,f);
const sample=new V();
// Pixels drawn for the sculptures per frame. The start is the budget of the scroll story this scene replaced; computers that
// draw it with time to spare get more, slow ones less. That budget holds while the camera moves. Once it stands still the
// sculptures are drawn at up to the full sharpness of the screen, because then a slower frame cannot be seen as a stutter.
// The photo, the water and the digits have their own budget (SCREEN), so they stay crisp on every device.
const PIXELS={rich:2000000,start:1100000,least:620000},SCREEN={rich:3700000,start:2300000,least:1500000};
const fit=(pixels,w,h)=>Math.sqrt(pixels/(w*h));
// Portrait backdrop below this width/height ratio (the picture is 941 x 1672).
const TALL=.77;
const pause=()=>new Promise(r=>setTimeout(r,0));
// Browsers without a usable graphics chip still offer WebGL and draw it on the processor, at a few frames per second.
const SOFTWARE=/swiftshader|llvmpipe|softpipe|software|basic render/i;
export async function createWorld(canvas,art,ui,{signal,strict=true,best=false}={}){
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
 const camera=new T.PerspectiveCamera(45,1,.11,120);camera.layers.enable(DIRECT);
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
 // Lines are always one pixel wide and points are sized for the canvas, so both look heavier in the lighter picture. Their
 // strength follows its sharpness; otherwise the globe would dim every time the flight arrives.
 const fine=[];root.traverse(o=>{const m=o.material;if((o.isPoints||o.isLine)&&!fine.some(f=>f.m===m))fine.push({m,opacity:m.opacity,size:m.size})});
 let fineness=0;
 function hairlines(k){
   if(Math.abs(k-fineness)<.004)return;fineness=k;
   for(const {m,opacity,size} of fine){m.opacity=opacity*(size?1:k);if(size)m.size=size*k}
 }
 const cast=new T.Raycaster();cast.layers.enable(DIRECT);
 const ptr=new T.Vector2();
 let w,h,mobile,low,poses=[],dpr,ceiling,floor,aa=true,tier='start',budget=PIXELS.start,cost=0,display=1,rest=1,restCap=9,still=false,stillSince=0,last=0,fps=[],lastScale=0,average=0,safe=1,mirrored=-1,spent=0,slow=0;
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
 // Exactly the screen's own pixels wherever the budget allows it: any other size is resampled by the browser and looks soft.
 const native=pixels=>Math.min(2,window.devicePixelRatio||1,fit(pixels,w,h));
 function resolution(d){
   dpr=d;budget=d*d*w*h;display=native(SCREEN[tier]);
   // A picture at rest may take about 20 ms: estimated from the measured cost, corrected by what really happens.
   rest=Math.max(d,Math.min(display,restCap,cost?fit(PIXELS.start*20/cost,w,h):display));
   post.resize(w,h,d,display,aa,rest);fps=[];spent=0;lastScale=performance.now()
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
   if(oldWidth!==w||oldHeight!==h)restCap=9;
   turn();
   camera.aspect=w/h;camera.fov=90;
   // The number of pixels stays what this device can hold when the window changes; the sharpness follows from it.
   ceiling=native(PIXELS[tier==='rich'?'rich':'start']);
   floor=Math.min(ceiling,mobile?1.13:Math.min(.84,fit(PIXELS.least,w,h)));
   resolution(T.MathUtils.clamp(fit(budget,w,h),floor,ceiling));poses=stations.map((_,i)=>layout(i));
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
    const now=performance.now();
    if(phase!==mirrored)stillSince=now;
    const calm=now-stillSince>140;if(calm!==still){still=calm;fps=[];spent=0}
    hairlines((still&&rest>dpr*1.04?rest:dpr)/display);
    post.paint(scene,root,camera,mix(mix(.895,mobile?.537:.52,sig),1,travel),value('base'),!stationary||phase!==mirrored||dt>=1,still);
    mirrored=phase;
    if(idx&&Math.abs(u0-idx)<.12)project(idx);
    if(last&&now-last<1000&&now-last>5&&now-lastScale>1350){fps.push(now-last);spent+=now-last}
    // The two pictures are corrected separately, each by its own frame times: during travel fewer pixels first and plain
    // edges only after that; at rest the sharpness, which also grows again while the device keeps up.
    if(!best&&(fps.length>=(still?45:24)||spent>1600&&fps.length>7)){
      spent=0;
      const ms=average=fps.reduce((a,b)=>a+b)/fps.length;
      if(still){
        if(ms>23&&rest>dpr*1.05){restCap=Math.max(dpr,rest*.85);resolution(dpr)}
        else if(ms>40&&dpr>floor+.005)resolution(Math.max(floor,dpr*.8));
        else if(ms>40&&aa){aa=false;resolution(dpr)}
        else if(ms<17.4&&restCap===9&&rest*1.05<display){cost*=.8;resolution(dpr)}
      }
      else if(ms>21&&dpr>floor+.005)resolution(Math.max(floor,dpr*(ms>34?.72:.846)));
      else if(ms>27&&aa){aa=false;resolution(dpr)}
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
   const culled=[];camera.layers.enable(MIRRORED);
   root.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine){culled.push([o,o.frustumCulled]);o.frustumCulled=false}});
   const all=on=>{for(const s of stations)s.root.visible=on;for(const p of passages)p.group.visible=on};
   for(const flow of passages)flow.warm();
   for(const lit of [true,false]){
     all(true);stations[0].root.visible=lit;
     renderer.setRenderTarget(post.world);const wait=renderer.compileAsync(scene,camera);renderer.setRenderTarget(null);await wait;gone();
   }
   await post.compile();gone();
   for(const tex of [...assets.textures,u.land.value,u.noiseMap.value,u.chars.value]){renderer.initTexture(tex);await pause();gone()}
   for(let i=0;i<5;i++){
     all(false);stations[i].root.visible=true;if(i<4)passages[i].group.visible=true;
     aim(camera,i/4);renderer.setRenderTarget(post.mir);renderer.render(scene,camera);renderer.setRenderTarget(null);await pause();gone()
   }
   for(const [o,on] of culled)o.frustumCulled=on;
   camera.layers.disable(MIRRORED);
   all(false);
   if(broken)throw broken
 }
// Draws the heaviest part of the flight a few times before anything is shown and waits for the graphics chip each time, so
 // the first visible frame already has the quality this device can hold. Waiting for dropped frames would show them first.
 async function calibrate(){
   const gl=renderer.getContext(),px=new Uint8Array(4),times=[];
   for(let n=0;n<5;n++){
     const from=performance.now();
     draw({phase:.36+n*.002,idx:1,time:1.4,dt:.016,burst:0,stationary:false});gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
     if(n>1)times.push(performance.now()-from);
     await pause();gone()
   }
   // The still pictures are rendered without a graphics chip, at the best level whatever it takes.
   cost=best?1:times.sort((a,b)=>a-b)[1];
   // Aim for about 12 ms: the rest of a 60 Hz frame belongs to the page. Fewer pixels first, plain edges only after that.
   tier=cost<6?'rich':cost<20?'start':'least';
   budget=cost<6?PIXELS.rich:cost<12?PIXELS.start:Math.max(PIXELS.least,PIXELS.start*12/cost);
   aa=cost<26;
   last=0;mirrored=-1;resize()
 }
 try{await prepare();gone();await calibrate()}catch(error){dispose();throw error}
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
 return {resize,restore,draw,sharp:()=>still,stats:()=>({cost,scale:dpr,rest,display,smooth:aa,ceiling,ms:average,calls:renderer.info.render.calls,programs:renderer.info.programs.length,textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries}),hit,dispose,point(x,y){mTarget.set(x,y)},rotate(i,dx,dy){const r=turns[i];r[2]+=dx*.011;r[3]=clamp(r[3]+dy*.004,-.165,.165)}}
}
