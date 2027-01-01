/** Renders the journey: one camera, one world, one mirror pass, bloom and a film finish. */
import {BufferAttribute,BufferGeometry,ClampToEdgeWrapping,HalfFloatType,LinearFilter,LinearMipmapLinearFilter,Matrix4,Mesh,NoBlending,NoColorSpace,NoToneMapping,OrthographicCamera,PerspectiveCamera,RepeatWrapping,RGBAFormat,Scene,ShaderMaterial,Texture,TextureLoader,Vector2,Vector3,WebGLRenderer,WebGLRenderTarget} from 'three';
import type {IUniform} from 'three';
import {downF,lastF,quadV,upF} from './shaders';import {CLOUD,SPACE,route} from './path';import {buildWorld,fetchWorld} from './world';import {clamp,smooth} from './flight';
const software=/swiftshader|llvmpipe|softpipe|software|basic render/i,REPEAT=/^(stone|cliff|moss|slate|granite|water|cloud)/,CORE=['sky','space','cloud','env-corr','env-gal','env-hall'];
export type Spot={x:number;y:number;behind:boolean};
export async function createJourney(o:{canvas:HTMLCanvasElement;base:string;version:string;small:boolean;force:boolean;progress:(v:number)=>void}){
 const{canvas,small}=o,gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!o.force});if(!gl)throw Error('no WebGL2');
 const dbg=gl.getExtension('WEBGL_debug_renderer_info'),name=String(dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'');if(!o.force&&software.test(name))throw Error('software rendering');
 const R=new WebGLRenderer({canvas,context:gl,alpha:false,antialias:false,depth:false,stencil:false});R.autoClear=false;R.toneMapping=NoToneMapping;R.info.autoReset=false;
 const q='?v='+o.version,share=[0,0];const report=()=>o.progress(share[0]*.72+share[1]*.28);
 // Pictures: full size for desktop, half for phones
 const files:[string,string][]=[...CORE,'stone','stone-n','cliff','cliff-n','moss','slate','slate-n','granite','granite-n','water-n','lm-a','lm-h','asst','asst-z','loops'].map(n=>[n,n+(small&&!/^(env|cloud|water|asst|loops)/.test(n)?'-s':'')]),loader=new TextureLoader(),maps=new Map<string,Texture>();let done=0;
 const pictures=Promise.all(files.map(([n,f])=>loader.loadAsync(`${o.base}${f}.webp${q}`).then(t=>{t.colorSpace=NoColorSpace;t.wrapS=REPEAT.test(n)||/^(sky|space|env)/.test(n)?RepeatWrapping:ClampToEdgeWrapping;t.wrapT=REPEAT.test(n)?RepeatWrapping:ClampToEdgeWrapping;t.minFilter=LinearMipmapLinearFilter;t.magFilter=LinearFilter;t.generateMipmaps=true;t.anisotropy=/^(slate|granite|cliff|stone|water)/.test(n)?(small?4:8):1;maps.set(n,t);share[1]=++done/files.length;report();})));
 const[{info,data}]=await Promise.all([fetchWorld(`${o.base}world${small?'-s':''}.bin${q}`,v=>{share[0]=v;report();}),pictures]);
 const u=(value:unknown):IUniform=>({value}),cam=new Vector3(),S0=new Vector3(...info.s0 as [number,number,number]),U=new Vector3(...info.u as [number,number,number]),W=new Vector3(...info.w as [number,number,number]);
 const shared={uCam:u(cam),uTime:u(0),uClip:u(0),uMirror:u(0),uCloud:u(0),uHigh:u(0),uPulse:u(0),tSky:u(maps.get('sky')),tSpace:u(maps.get('space')),tCloud:u(maps.get('cloud')),tIn:u(maps.get('env-corr')),tGal:u(maps.get('env-gal')),tHall:u(maps.get('env-hall')),uS0:u(S0),uU:u(U),uW:u(W)};
 const rt=(mip=false,samples=0,depth=true)=>new WebGLRenderTarget(4,4,{type:HalfFloatType,format:RGBAFormat,depthBuffer:depth,stencilBuffer:false,samples,generateMipmaps:mip,minFilter:mip?LinearMipmapLinearFilter:LinearFilter,magFilter:LinearFilter});
 const main=rt(false,small?2:4),mirror=rt(true),chain=Array.from({length:6},()=>rt(false,0,false)),ups=Array.from({length:5},()=>rt(false,0,false)),map=u(mirror.texture),matrix=u(new Matrix4()),px=u(.001);
 const w=buildWorld({info,data,tex:n=>maps.get(n)!,shared,small,mirror:{map,matrix},px,base:o.base});
 const scene=new Scene(),camera=new PerspectiveCamera(50,1,.1,9000),twin=new PerspectiveCamera(50,1,.1,9000);scene.matrixWorldAutoUpdate=true;scene.add(w.dome,w.below,w.above,w.dust);
 const tri=new BufferGeometry();tri.setAttribute('position',new BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const flat=new OrthographicCamera(-1,1,1,-1,0,1),post=new Scene(),pm=(f:string,uniforms:Record<string,IUniform>)=>new ShaderMaterial({vertexShader:quadV,fragmentShader:f,uniforms,depthTest:false,depthWrite:false,blending:NoBlending}),down=pm(downF,{t:u(null),px:u(new Vector2()),first:u(0)}),up=pm(upF,{t:u(null),b:u(null),px:u(new Vector2()),mixK:u(1)}),last=pm(lastF,{t:u(main.texture),b:u(null),uTime:shared.uTime,uExpo:u(1.5),uFade:u(0),uAsp:u(1),uWarm:u(0)}),quad=new Mesh(tri,down);quad.frustumCulled=false;post.add(quad);
 const pass=(m:ShaderMaterial,t:WebGLRenderTarget|null)=>{quad.material=m;R.setRenderTarget(t);R.render(post,flat);};
 const path=route(info);let cssW=1,cssH=1,scale=1,narrow=false,slow=0,fast=0,still=0;const cap=small?1.5:1.75;let ratio=Math.min(devicePixelRatio||1,cap);
 function size(){const W0=Math.max(2,Math.round(cssW*ratio*scale)),H0=Math.max(2,Math.round(cssH*ratio*scale));R.setPixelRatio(1);R.setSize(Math.round(cssW*ratio),Math.round(cssH*ratio),false);main.setSize(W0,H0);const k=small?.42:.5;mirror.setSize(Math.round(W0*k),Math.round(H0*k));let a=W0,b=H0;chain.forEach((c,i)=>{a=Math.max(2,a>>1);b=Math.max(2,b>>1);c.setSize(a,b);ups[i]?.setSize(a,b);});}
 function resize(){cssW=canvas.clientWidth||1;cssH=canvas.clientHeight||1;narrow=cssW/cssH<1.1;ratio=Math.min(devicePixelRatio||1,cap,Math.sqrt((small?1.5e6:3.4e6)/(cssW*cssH)));size();}
 // What every stop is about: the camera circles it when dragged, labels hang on it
 const P=(x:number,y:number,z:number)=>new Vector3(x,y,z),L=(a:number,b:number,y:number)=>w.C(58+a,b,y),st=(x:number,y:number,z:number)=>P(info.st[0]+x,SPACE+y,info.st[2]+z),tb=info.tablet;
 const subject=[P(0,6,0),P(2,2,-60),P(tb[0],tb[1]+1.6,tb[2]),w.v3(4,.6,1.9),L(20,0,2),P(0,4,-60),st(0,0,0),st(w.core.x,w.core.y,w.core.z)],swing=[.55,.10,.38,.10,.10,.16,.5,.20];
 const onMesh=(m:Mesh,x:number,y:number)=>{m.updateWorldMatrix(true,false);return P(x,y,0).applyMatrix4(m.matrixWorld);};
 w.groups.forEach(g=>g.updateMatrixWorld(true));
 const anchors:Vector3[][]=[[],[],[[-1.3,1.02],[1.3,1.02],[-1.3,-1.02],[1.3,-1.02]].map(([x,y])=>onMesh(w.hot[2][0],x,y)),w.hot[3].map((m,i)=>onMesh(m,[-.1,.1,-.1,0][i],[-.38,.53,-.51,-.58][i])),w.hot[4].map((m,i)=>onMesh(m,0,i<2?-1.52:1.78)),[P(0,19,0),P(6,2,-50),L(22,0,12)],[],w.hot[7].map(m=>onMesh(m,0,-1.2))];
 const state={at:0,yaw:0,pitch:0,yawTo:0,pitchTo:0,px:0,py:0,pxTo:0,pyTo:0,hold:false,pulse:0,fade:0,frame:0,ms:16,draws:0,tris:0},eye=new Vector3(),look=new Vector3(),dir=new Vector3(),side=new Vector3(),off=new Vector3(),UP=new Vector3(0,1,0),v=new Vector3(),bias=new Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1);
 function aim(at:number,time:number,speed:number){
  const k=path.at(at,narrow),near=Math.round(clamp(at,0,7)),hold=smooth(1-Math.abs(at-near)*3.2);eye.copy(k.eye);look.copy(k.look);
  if(hold>0&&(state.yaw||state.pitch)){const c=subject[near],y=state.yaw*swing[near]*hold,p=state.pitch*swing[near]*.5*hold;for(const q of[eye,look]){off.copy(q).sub(c).applyAxisAngle(UP,y);if(q===eye)off.y+=off.length()*p;q.copy(c).add(off);}}
  dir.copy(look).sub(eye).normalize();side.crossVectors(dir,UP).normalize();const room=at>2.4&&at<4.7?.13:at>6.7?.5:at>5.2?2.4:at>1.7?.22:.55;
  eye.addScaledVector(side,(state.px*.9+Math.sin(time*.21)*.16)*room).addScaledVector(UP,(state.py*.5+Math.sin(time*.27+1)*.12)*room);
  let fov=k.fov+Math.min(3,Math.abs(speed)*1.6);const asp=cssW/cssH;if(asp<1.5){const h=2*Math.atan(Math.tan(fov*Math.PI/360)*Math.min(1.5,Math.max(asp,.95)));fov=clamp(2*Math.atan(Math.tan(h/2)*(asp<1?.74:1)/asp)*180/Math.PI,fov,74);}
  camera.fov=fov;camera.aspect=asp;camera.near=at>2.3&&at<5.25?.07:.3;camera.position.copy(eye);camera.up.copy(UP);camera.lookAt(look);camera.updateProjectionMatrix();camera.updateMatrixWorld();px.value=Math.tan(fov*Math.PI/360)/Math.max(300,main.height)*.75;
 }
 const plane=(at:number)=>at>5.6?SPACE+info.hf:at<1.45?0:at<1.95?4*smooth((at-1.45)/.5):at<4.68?4:4*(1-smooth((at-4.68)/.3));
 function draw(f:{at:number;time:number;dt:number;speed:number}){
  const{at,time,dt}=f,t0=performance.now(),e=1-Math.exp(-dt*4);state.at=at;state.px+=(state.pxTo-state.px)*e;state.py+=(state.pyTo-state.py)*e;state.yaw+=(state.yawTo-state.yaw)*(1-Math.exp(-dt*(state.hold?12:3)));state.pitch+=(state.pitchTo-state.pitch)*(1-Math.exp(-dt*(state.hold?12:3)));state.pulse*=Math.exp(-dt*2.2);
  aim(at,time,f.speed);shared.uTime.value=time;shared.uPulse.value=Math.sin(time*1.3)*.5+.5*Math.sin(time*2.9)+state.pulse*3;
  const y=eye.y;shared.uCloud.value=smooth((y-CLOUD[0])/70)*(1-smooth((y-CLOUD[1]+30)/120));shared.uHigh.value=y<400?0:clamp((y-400)/470,.001,1);
  const hi=y>410;w.below.visible=!hi;w.above.visible=y>430;w.mistHigh.visible=y>190;w.mistLow.visible=at<5.35;w.dust.visible=at<5.1;(w.dust.material as ShaderMaterial).uniforms.uPx.value=main.height/70;(w.dust.material as ShaderMaterial).uniforms.uGain.value=at>2.5&&at<4.7?.35:.55;
  w.cabin.visible=at>3.2&&at<5.4;w.cabin.position.y=at<4.5?4:clamp(y-2.02,4,info.top);w.dome.position.copy(eye);w.asst.visible=at>1.6&&at<4;const near=Math.round(at);
  w.crystal.rotation.y=Math.sin(time*.12)*.35;w.hot.forEach((l,i)=>l.forEach((m,k)=>{if(i===3||i===7){const un=(m.material as ShaderMaterial).uniforms,d=clamp((at-(i-.62))*2.6-k*.09);un.uDraw.value=-.05+1.3*smooth(d);}(m.material as ShaderMaterial).uniforms.uHot.value*=Math.exp(-dt*3);}));void near;
  w.play(at>3.35&&at<4.62);w.fadeShows(dt);
  const wantMirror=at<5.25||at>6.3;R.info.reset();
  if(wantMirror){const h=plane(at);cam.set(eye.x,2*h-eye.y,eye.z);twin.position.copy(cam);look.copy(eye).add(dir);twin.up.set(0,1,0);twin.lookAt(look.x,2*h-look.y,look.z);twin.fov=Math.min(96,camera.fov*1.12);twin.aspect=camera.aspect;twin.near=camera.near;twin.updateProjectionMatrix();twin.updateMatrixWorld();(matrix.value as Matrix4).copy(bias).multiply(twin.projectionMatrix).multiply(twin.matrixWorldInverse.copy(twin.matrixWorld).invert());
   shared.uMirror.value=1;shared.uClip.value=h+.015;const hid=[...w.floors,...w.quiet,w.dust];const was=hid.map(m=>m.visible);hid.forEach(m=>{m.visible=false;});w.dome.position.copy(cam);R.setRenderTarget(mirror);R.clear(true,true,false);R.render(scene,twin);hid.forEach((m,i)=>{m.visible=was[i];});shared.uMirror.value=0;w.dome.position.copy(eye);}
  cam.copy(eye);R.setRenderTarget(main);R.clear(true,true,false);R.render(scene,camera);state.draws=R.info.render.calls;state.tris=R.info.render.triangles;
  let src:Texture=main.texture,sw=main.width,sh=main.height;chain.forEach((c,i)=>{down.uniforms.t.value=src;down.uniforms.px.value.set(.5/sw*1.6,.5/sh*1.6);down.uniforms.first.value=i?0:1;pass(down,c);src=c.texture;sw=c.width;sh=c.height;});
  for(let i=chain.length-2;i>=0;i--){up.uniforms.t.value=i===chain.length-2?chain[i+1].texture:ups[i+1].texture;up.uniforms.b.value=chain[i].texture;const s=i===chain.length-2?chain[i+1]:ups[i+1];up.uniforms.px.value.set(1/s.width,1/s.height);up.uniforms.mixK.value=.9;pass(up,ups[i]);}
  state.fade=Math.min(1,state.fade+dt*1.4);last.uniforms.b.value=ups[0].texture;last.uniforms.uExpo.value=at>5.3?2.05-.65*smooth((at-5.3)*2):2.05-.5*smooth((at-2.3)*3)*(1-smooth((at-4.45)*4));last.uniforms.uFade.value=smooth(state.fade);last.uniforms.uAsp.value=camera.aspect;R.setRenderTarget(null);R.setViewport(0,0,canvas.width,canvas.height);pass(last,null);
  const ms=Math.max(performance.now()-t0,dt*1000);state.ms+=(ms-state.ms)*.06;state.frame++;if(!o.force&&state.frame>50&&performance.now()-still>1500){if(state.ms>23&&scale>.5){slow++;if(slow>24){scale=Math.max(.5,scale*.84);size();slow=0;still=performance.now();}}else slow=0;if(state.ms<13&&scale<1){fast++;if(fast>240){scale=Math.min(1,scale*1.1);size();fast=0;still=performance.now();}}else fast=0;}
  return true;
 }
 resize();aim(0,0,0);R.compile(scene,camera);
 return{resize,draw,point(x:number,y:number){state.pxTo=x;state.pyTo=y;},turn(x:number,y:number){state.hold=true;state.yawTo=clamp(state.yawTo-x*2.4,-1,1);state.pitchTo=clamp(state.pitchTo+y*2.4,-.5,1);},release(){state.hold=false;state.yawTo=state.pitchTo=0;},pulse(k=-1){state.pulse=1;const l=w.hot[Math.round(state.at)];(k>=0?[l[k]]:l).forEach(m=>{if(m)(m.material as ShaderMaterial).uniforms.uHot.value=1;});},
  locate(i:number,k:number):Spot{const a=anchors[i]?.[k];if(!a)return{x:cssW/2,y:cssH/2,behind:true};v.copy(a).project(camera);return{x:(v.x*.5+.5)*cssW,y:(.5-v.y*.5)*cssH,behind:v.z>1};},
  moving:()=>state.fade<1||Math.abs(state.yaw-state.yawTo)>.002||Math.abs(state.px-state.pxTo)>.003,stats:()=>({at:state.at,ms:state.ms,scale,draws:state.draws,triangles:state.tris,width:main.width,height:main.height,eye:eye.toArray(),renderer:name}),
  dispose(){w.videos.forEach(x=>{x?.pause();x?.removeAttribute('src');});maps.forEach(t=>t.dispose());[main,mirror,...chain,...ups].forEach(t=>t.dispose());R.dispose();}};
}
export type Journey=Awaited<ReturnType<typeof createJourney>>;
