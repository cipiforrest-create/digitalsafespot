// X Isle: the live 3D scene behind the homepage story. A black lake at night, a glass orb (the concierge) on a rock,
// a marble X that rises out of the water, and service rocks that surface around it, joined by arcs of light.
// The backdrop and the stone textures are generated images (ai-concierge-preview/media/isle-v1); everything else is
// procedural. Every scroll-driven value is a pure function of the story position, so reverse scrolling replays it.
import {ACESFilmicToneMapping,LinearFilter,NeutralToneMapping,AdditiveBlending,AmbientLight,BackSide,BufferAttribute,BufferGeometry,CanvasTexture,Color,CylinderGeometry,DirectionalLight,DoubleSide,EdgesGeometry,ExtrudeGeometry,FogExp2,Group,IcosahedronGeometry,LineBasicMaterial,Matrix4,LineSegments,Mesh,MeshBasicMaterial,MeshPhysicalMaterial,MeshStandardMaterial,MirroredRepeatWrapping,PerspectiveCamera,Plane,PlaneGeometry,PMREMGenerator,PointLight,LineLoop,Points,PointsMaterial,QuadraticBezierCurve3,Quaternion,Raycaster,RepeatWrapping,RingGeometry,Scene,ShaderMaterial,Shape,SphereGeometry,SRGBColorSpace,TextureLoader,TorusGeometry,TubeGeometry,Vector2,Vector3,WebGLRenderer,BoxGeometry,type Material,type Texture} from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {smooth,type StoryPosition} from '../shared/cinema-timeline';
import {drawPanel,PANEL_W,PANEL_H,PHONE_PANEL_W,PHONE_PANEL_H} from './deck-modules';

export type NodePlacement={x:number;y:number;depth:number;side:'left'|'right'|'below'|'above'|'center';w?:number;h?:number};
export type DeckHost={
 canvas:HTMLCanvasElement;screen:HTMLElement;stage:HTMLElement;small:boolean;
 centeredCamera?:boolean;orbAnchorAtBead?:boolean;orbGroundLight?:number;
 panelNames?:string[];
 /** The page writes the act-3 names as text over the panels (phones), so the texture leaves them out. */
 namesInPage?:boolean;
 /** Which service icon each act-3 panel shows (panel order L-top, L-mid, L-bottom, R-bottom, R-mid, R-top); defaults to its own index. */
 panelIcons?:number[];
 /** Stage-pixel anchors for the spatial service links of checkpoint `cp`. */
 place(cp:number,pts:NodePlacement[]):void;
 /** The scene picked a service (hover, tap or click) or released it. */
 hover(cp:number,node:number|null):void;
 /** The visitor clicked the orb: open the real concierge. */
 talk():void;
 fail(reason:string):void;
 dragged?(cp:number):void;
 open?(cp:number,node:number):void;
};
export type DeckStats={phase:string;quality:number;fps:number;active:[number,number]|null;locked:boolean;yaw:number;power:number};
export type Deck={update(p:StoryPosition):void;resize(small:boolean):void;pause(paused:boolean):void;select(cp:number,node:number|null):void;stats():DeckStats;frame():void;dispose():void};

const MEDIA='/ai-concierge-preview/media/isle-v1';
const BG=0x07090c,MOON=0xdfe6f0,WHITE=0xf4f6f9;
const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v));
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
// X outline in film pixels (the same silhouette as the hero mark), normalised around its pivot.
const X_OUTLINE:[number,number][]=[[262,88],[358,83],[425,172],[503,82],[598,90],[460,221],[565,350],[492,349],[422,262],[350,349],[277,349],[392,220]];
const X_PIVOT:[number,number]=[430,220],X_SCALE=1.35/135;
const X_TIPS:[number,number][]=[[1.16,.95],[-1.16,.95],[-1.1,-.94],[1.02,-.94]];
// Central rock: its flat top, and the orb that rests on it.
// The chrome pedestal (Blender, PED_base) stands on the rock; its cradle is .245 high at scale 1.
const PED_S=.84,PED_H=.245*PED_S,TOP=.42,ORB_R=.82,ORB_REST=TOP+PED_H+ORB_R*.97;
// AI satellites around the orb in act 1 (orb space): upper left, upper right, lower right, lower left.
const SATS:[number,number,number,'left'|'right'][]=[[-1.45,.75,.2,'left'],[1.45,.8,.1,'right'],[1.55,-.55,.6,'right'],[-1.5,-.6,.55,'left']];
// Service rocks: angle from the front (degrees), radius, and how high the glass plate floats above the rock.
const MOUNTS:[number,number,number][]=[[-124,4.5,1.55],[-78,5.1,1.3],[-38,4.9,1.05],[38,4.9,1.05],[78,5.1,1.3],[124,4.5,1.55]];
// Act 3 glass panels: two columns of three beside the X (order: left top→bottom 0,1,2; right top→bottom 5,4,3).
const PLATE_W=2.5,PLATE_H=PLATE_W*PANEL_H/PANEL_W;
const PANEL_SLOTS:[number,number][]=[[-1,0],[-1,1],[-1,2],[1,2],[1,1],[1,0]];

type CameraKey={pos:[number,number,number];target:[number,number,number];off:number};
const CAMERA:CameraKey[]=[
 {pos:[0,1.15,13.5],target:[0,1.05,0],off:0},// opening: the empty lake in the fog
 {pos:[0,2.05,8.6],target:[0,1.42,0],off:.05},// act 1: the orb on its rock
 {pos:[0,2.35,10.6],target:[0,1.9,0],off:.07},// act 2: the X
 {pos:[0,4.5,15.8],target:[0,1.65,0],off:.05},// act 3: the service rocks
 {pos:[0,5.4,20.5],target:[0,1.6,0],off:.14},// closing: the isle slides right for the copy
];

// ---- procedural helpers ----
function hash(x:number,y:number,z:number){const h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h);}
function noise(x:number,y:number,z:number){
 const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf);
 const l=(a:number,b:number,t:number)=>a+(b-a)*t,c=(dx:number,dy:number,dz:number)=>hash(xi+dx,yi+dy,zi+dz);
 return l(l(l(c(0,0,0),c(1,0,0),u),l(c(0,1,0),c(1,1,0),u),v),l(l(c(0,0,1),c(1,0,1),u),l(c(0,1,1),c(1,1,1),u),v),w)*2-1;
}
function fbm(x:number,y:number,z:number){let a=0,f=1,s=.5;for(let i=0;i<4;i++){a+=noise(x*f,y*f,z*f)*s;f*=2.1;s*=.5;}return a;}
// A craggy rock: a displaced sphere with a flat, slightly uneven top at local y = .45 (objects stand there) and a
// rough body that sinks below the waterline.
function rockGeometry(seed:number,detail:number,flat=.45):BufferGeometry{
 const g=new IcosahedronGeometry(1,detail),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+.36*fbm(x*1.5+seed,y*1.5-seed,z*1.5+seed*.7)+.12*fbm(x*5+seed,y*5,z*5)+.04*fbm(x*13,y*13+seed,z*13);
  let ny=y*r;if(ny>flat)ny=flat+(ny-flat)*.08+.02*fbm(x*4+seed,0,z*4);
  p.setXYZ(i,x*r,ny,z*r);
 }
 g.computeVertexNormals();return g;
}
function glowTexture(){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d')!;
 const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.22,'rgba(255,255,255,.42)');g.addColorStop(.55,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(255,255,255,0)');
 x.fillStyle=g;x.fillRect(0,0,256,256);return new CanvasTexture(c);
}
// Studio reflections in monochrome: a soft dome, a bright moon panel behind and a dim fill in front, so the marble
// and the glass read as polished without picking up any colour.
function environment(renderer:WebGLRenderer,lake?:Texture):Texture{
 const room=new Scene(),panel=(w:number,h:number,v:number)=>new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({color:new Color(v,v*1.04,v*1.1),side:DoubleSide}));
 // With the 360° lake panorama loaded, the orb, the marble and the rocks reflect the real lake and moon; until then a
 // soft gradient dome stands in.
 if(lake)room.add(new Mesh(new SphereGeometry(30,64,32),new MeshBasicMaterial({map:lake,side:BackSide,color:new Color(1.7,1.75,1.85)})));
 else room.add(new Mesh(new SphereGeometry(30,32,24),new ShaderMaterial({side:BackSide,
  vertexShader:`varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 vP;void main(){float h=vP.y;vec3 c=mix(vec3(.01,.012,.016),vec3(.16,.17,.2),smoothstep(-.1,.4,h));c=mix(c,vec3(.75,.78,.84),smoothstep(.55,1.,h));gl_FragColor=vec4(c,1.);}`})));
 const moon=panel(10,5,7);moon.position.set(0,7,-12);moon.lookAt(0,0,0);room.add(moon);
 const rim=panel(18,1,4);rim.position.set(0,3,-14);room.add(rim);
 const left=panel(1.2,8,1.6);left.position.set(-10,3,0);left.rotation.y=Math.PI/2;room.add(left);
 const right=panel(1.2,8,1.4);right.position.set(10,3,-2);right.rotation.y=-Math.PI/2;room.add(right);
 const fill=panel(14,4,1.1);fill.position.set(0,2.5,12);room.add(fill);
 const pmrem=new PMREMGenerator(renderer),texture=pmrem.fromScene(room,.03).texture;pmrem.dispose();
 room.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();(o.material as Material).dispose();}});
 return texture;
}
const WATER_VERTEX=`uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 vWorld;
 void main(){vUv=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
// Black water: the mirrored scene, broken by a slow ripple, darkened by a fresnel term, fading out with distance so
// the backdrop's own lake takes over at the horizon. `uMirror` is 0 where there is no reflection pass (phones).
const WATER_FRAGMENT=`uniform sampler2D tDiffuse;uniform float uTime;uniform float uMirror;uniform vec3 uTint;varying vec4 vUv;varying vec3 vWorld;
 void main(){
  vec2 w=vWorld.xz;
  vec2 d=vec2(sin(w.x*1.9+uTime*.55)+sin(w.y*2.7-uTime*.42)+.5*sin((w.x+w.y)*5.3+uTime*.9),cos(w.y*2.1+uTime*.47)+sin(w.x*2.9+uTime*.33)+.5*cos((w.x-w.y)*4.7-uTime*.8))*.0055;
  vec3 refl=uMirror>0.?texture2DProj(tDiffuse,vec4(vUv.xy+d*vUv.w,vUv.zw)).rgb:vec3(0.);
  vec3 view=normalize(cameraPosition-vWorld);float fres=.25+.75*pow(1.-max(view.y,0.),3.);
  vec3 col=uTint+refl*fres*.82;
  float dist=length(w);float a=1.-smoothstep(10.,25.,dist);
  gl_FragColor=vec4(col,a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;

export function createDeck(host:DeckHost,signal:AbortSignal):Deck|null{
 let renderer:WebGLRenderer;
 try{renderer=new WebGLRenderer({canvas:host.canvas,antialias:host.small,alpha:true,powerPreference:'high-performance'});}catch{return null;}
 renderer.setClearColor(BG,0);renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.outputColorSpace=SRGBColorSpace;renderer.localClippingEnabled=true;
 const disposables:{dispose():void}[]=[];
 const keep=<T extends {dispose():void}>(x:T)=>{disposables.push(x);return x;};
 const small0=host.small,mirror=!small0;
 let economy=false;
 const scene=new Scene();scene.fog=new FogExp2(BG,.03);
 let env=environment(renderer);scene.environment=env;disposables.push({dispose:()=>env.dispose()});
 const camera=new PerspectiveCamera(32,1,.1,200);scene.add(camera);
 const ambient=new AmbientLight(0xc8d0dc,.18);scene.add(ambient);
 const moon=new DirectionalLight(MOON,2.4);moon.position.set(1.5,9,-14);scene.add(moon);
 const fill=new DirectionalLight(0xc0c8d4,.85);fill.position.set(-5,4,10);scene.add(fill);
 const orbLight=new PointLight(WHITE,0,6,1.7);scene.add(orbLight);
 const ground=host.orbGroundLight??1,glow=keep(glowTexture());

 // ---- textures ----
 const loader=new TextureLoader(),texture=(file:string,mirrored:boolean,repeat:number)=>{
  const t=keep(loader.load(`${MEDIA}/${file}`));t.colorSpace=SRGBColorSpace;t.wrapS=t.wrapT=mirrored?MirroredRepeatWrapping:RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=4;return t;
 };
 loader.load(`${MEDIA}/lake-360.webp`,t=>{if(stopped){t.dispose();return;}t.colorSpace=SRGBColorSpace;const next=environment(renderer,t);t.dispose();env.dispose();env=next;scene.environment=env;wake();});
 const rockMap=texture('rock-1024.webp',true,2),marbleMap=texture('marble-1024.webp',true,.3);
 // Keep the mirror line of the repeated marble off the face of the X.
 marbleMap.offset.set(.55,.55);

 // ---- backdrop: the generated lake plate, fixed to the camera and slid so its horizon meets the 3D horizon ----
 // Two plates: a wide one for desktops and a tall one for phones, each with its horizon row (share from the top).
 const BACK_D=90,IMG_ASPECT=small0?941/1672:16/9,IMG_HORIZON=small0?.44:.565;
 const backMat=keep(new ShaderMaterial({uniforms:{map:{value:null as Texture|null},uFade:{value:0}},depthWrite:false,transparent:true,fog:false,
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D map;uniform float uFade;varying vec2 vUv;
   void main(){vec3 c=texture2D(map,vUv).rgb;
    gl_FragColor=vec4(c*.92,uFade);
    #include <colorspace_fragment>
   }`}));
 const backdrop=new Mesh(keep(new PlaneGeometry(1,1)),backMat);backdrop.renderOrder=-10;backdrop.frustumCulled=false;camera.add(backdrop);
 loader.load(`${MEDIA}/${small0?'backdrop-phone':'backdrop-2048'}.webp`,t=>{if(stopped){t.dispose();return;}keep(t);t.colorSpace=SRGBColorSpace;backMat.uniforms.map.value=t;backReady=true;wake();});
 let backReady=false,backFade=0;

 // ---- water ----
 const waterShader={uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},uTime:{value:0},uMirror:{value:mirror?1:0},uTint:{value:new Color(.006,.008,.011)}},vertexShader:WATER_VERTEX,fragmentShader:WATER_FRAGMENT};
 const waterGeometry=keep(new PlaneGeometry(64,64));
 let water:Mesh,waterUniforms:Record<string,{value:unknown}>;
 if(mirror){
  const r=new Reflector(waterGeometry,{textureWidth:512,textureHeight:512,clipBias:.003,multisample:0,shader:waterShader});
  // The backdrop belongs to the real camera only; keep it out of the mirrored pass.
  const before=r.onBeforeRender.bind(r);r.onBeforeRender=(...args:Parameters<typeof r.onBeforeRender>)=>{if(economy)return;backdrop.visible=false;before(...args);backdrop.visible=true;};
  water=r;waterUniforms=(r.material as ShaderMaterial).uniforms;disposables.push({dispose:()=>r.dispose()});
 }else{
  const m=keep(new ShaderMaterial({uniforms:{...waterShader.uniforms,tDiffuse:{value:null},textureMatrix:{value:new Matrix4()}},vertexShader:WATER_VERTEX,fragmentShader:WATER_FRAGMENT}));
  water=new Mesh(waterGeometry,m);waterUniforms=m.uniforms;
 }
 (water.material as ShaderMaterial).transparent=true;(water.material as ShaderMaterial).depthWrite=false;
 water.rotation.x=-Math.PI/2;water.renderOrder=-5;scene.add(water);
 // Moonlight path on the water, shimmering.
 const pathMat=keep(new ShaderMaterial({uniforms:{uTime:{value:0},uAlpha:{value:.0}},transparent:true,depthWrite:false,blending:AdditiveBlending,fog:false,
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uTime;uniform float uAlpha;varying vec2 vUv;
   void main(){float x=(vUv.x-.5)*2.;float core=exp(-x*x*9.);float ripple=.55+.45*sin(vUv.y*170.+uTime*1.6+sin(vUv.x*31.+uTime)*2.);
    float a=core*ripple*smoothstep(0.,.25,vUv.y)*smoothstep(1.,.55,vUv.y)*uAlpha;gl_FragColor=vec4(vec3(.85,.9,.98)*a,a);}`}));
 const path=new Mesh(keep(new PlaneGeometry(3.4,34)),pathMat);path.rotation.x=-Math.PI/2;path.position.set(0,.01,-12);scene.add(path);

 // ---- the isle ----
 const rig=new Group();scene.add(rig);
 const rockMat=keep(new MeshStandardMaterial({map:rockMap,color:0x8e949c,roughness:.58,metalness:.12,bumpMap:rockMap,bumpScale:3,envMapIntensity:.55}));
 const detail=small0?4:5;
 const centre=new Mesh(keep(rockGeometry(3.1,detail)),rockMat);rig.add(centre);
 const rippleGeometry=keep(new RingGeometry(.96,1,96));
 const ripple=(opacity:number)=>{const m=keep(new MeshBasicMaterial({color:WHITE,transparent:true,opacity,blending:AdditiveBlending,depthWrite:false,fog:false}));const r=new Mesh(rippleGeometry,m);r.rotation.x=-Math.PI/2;r.position.y=.012;return r;};
 const centreRipples=[ripple(0),ripple(0)];centreRipples.forEach(r=>rig.add(r));

 // ---- the marble X ----
 const xShape=new Shape();X_OUTLINE.forEach(([u,v],i)=>{const x=(u-X_PIVOT[0])*X_SCALE,y=-(v-X_PIVOT[1])*X_SCALE;if(i)xShape.lineTo(x,y);else xShape.moveTo(x,y);});xShape.closePath();
 const xGeometry:BufferGeometry=keep(new ExtrudeGeometry(xShape,{depth:.8,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2}));xGeometry.translate(0,0,-.4);
 const xClip=new Plane(new Vector3(0,1,0),-(TOP-.02));
 const xMat=keep(new MeshPhysicalMaterial({map:marbleMap,color:0xb4b9c0,roughness:.5,metalness:.05,clearcoat:.3,clearcoatRoughness:.45,envMapIntensity:.95,side:DoubleSide,emissive:new Color(0xffffff),emissiveMap:marbleMap,emissiveIntensity:.08,clippingPlanes:[xClip]}));
 const xPivot=new Group(),xMesh=new Mesh(xGeometry,xMat);xPivot.add(xMesh);xPivot.visible=false;rig.add(xPivot);
 const X_HALF=(350-82)*X_SCALE/2,X_REST=TOP+X_HALF+.02,X_START=TOP-X_HALF*2.1;
 // Fractured X (Blender: HERO_xs_* shards around a light core, HERO_x_core) — filled in when isle.glb arrives.
 const xCoreMat=keep(new MeshBasicMaterial({color:WHITE,toneMapped:false,clippingPlanes:[xClip],fog:false}));
 const xEdgeMat=keep(new LineBasicMaterial({color:WHITE,transparent:true,opacity:.3,blending:AdditiveBlending,depthWrite:false,clippingPlanes:[xClip],fog:false}));
 const xShards:{mesh:Mesh;dir:Vector3;spin:number}[]=[];let xCore:Mesh|null=null;
 // Light tether from the orb into the heart of the X (acts 2 and 3).
 const tetherUniforms={uTime:{value:0},uAlpha:{value:0}};
 const tetherMat=keep(new ShaderMaterial({uniforms:tetherUniforms,transparent:true,depthWrite:false,blending:AdditiveBlending,
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uTime;uniform float uAlpha;varying vec2 vUv;void main(){float pulse=pow(.5+.5*sin(vUv.y*40.+uTime*6.),8.);float a=(.55+.45*pulse)*uAlpha*smoothstep(0.,.06,vUv.y)*smoothstep(1.,.94,vUv.y);gl_FragColor=vec4(vec3(2.2,2.25,2.3)*a,a);}`}));
 const tether=new Mesh(keep(new CylinderGeometry(.007,.007,1,8,1,true)),tetherMat);tether.visible=false;scene.add(tether);
 const tetherGlowMat=keep(new MeshBasicMaterial({color:WHITE,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false}));
 tether.add(new Mesh(keep(new CylinderGeometry(.035,.035,1,10,1,true)),tetherGlowMat));
 // A wide orbit of light around the X, with bright nodes riding it (acts 2 and 3).
 const ellipse=new Group();rig.add(ellipse);ellipse.visible=false;
 const ellipseLineMat=keep(new LineBasicMaterial({color:WHITE,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false}));
 const ellipseMat=keep(new PointsMaterial({color:WHITE,map:glow,size:.06,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false}));
 {const n=small0?260:520,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pos[i*3]=Math.cos(a);pos[i*3+1]=0;pos[i*3+2]=Math.sin(a);}
  const g=keep(new BufferGeometry());g.setAttribute('position',new BufferAttribute(pos,3));ellipse.add(new Points(g,ellipseMat));ellipse.add(new LineLoop(g,ellipseLineMat));}
 const ellipseNodeMat=keep(new MeshBasicMaterial({color:WHITE,map:glow,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false}));
 const ellipseNodes=[0,1,2,3,4,5,6,7].map(()=>{const m=new Mesh(keep(new PlaneGeometry(.16,.16)),ellipseNodeMat);rig.add(m);return m;});
 // Two tall light portals at the edges of the lake (act 3).
 const portalUniforms={uTime:{value:0},uAlpha:{value:0}};
 const portalMat=keep(new ShaderMaterial({uniforms:portalUniforms,transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide,
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uTime;uniform float uAlpha;varying vec2 vUv;void main(){float edge=pow(1.-abs(vUv.x*2.-1.),.5);float rim=smoothstep(.93,1.,abs(vUv.x*2.-1.));
   float streak=.6+.4*sin(vUv.x*90.+uTime*.8)*sin(vUv.x*37.-uTime*.5);float fall=smoothstep(0.,.12,vUv.y)*(.35+.65*vUv.y);
   float a=(rim*1.4+edge*.34*streak+.08)*fall*uAlpha;gl_FragColor=vec4(vec3(.9,.94,1.)*a,a);}`}));
 const portals=[-1,1].map(sd=>{const m=new Mesh(keep(new PlaneGeometry(3.6,10)),portalMat);m.position.set(sd*11.2,4.6,-6);m.rotation.y=-sd*.5;m.visible=false;scene.add(m);return m;});
 const xGlowMat=keep(new MeshBasicMaterial({color:WHITE,map:glow,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false}));
 const xGlow=new Mesh(keep(new PlaneGeometry(5.2,5.2)),xGlowMat);xGlow.position.set(0,X_REST,-.9);rig.add(xGlow);

 // ---- the orb (the concierge) ----
 const orb=new Group();rig.add(orb);
 const orbUniforms={uTime:{value:0},uAlpha:{value:0},uPulse:{value:0},uTilt:{value:new Vector2()}};
 const shellMat=keep(new ShaderMaterial({uniforms:orbUniforms,transparent:true,depthWrite:false,blending:AdditiveBlending,
  vertexShader:`varying vec3 vN;varying vec3 vV;varying vec3 vP;
   void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vP=position;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float uAlpha;uniform float uPulse;varying vec3 vN;varying vec3 vV;varying vec3 vP;
   void main(){vec3 n=normalize(vN);float f=pow(1.-abs(dot(n,normalize(vV))),2.6);
    float spec=pow(max(dot(n,normalize(vec3(-.45,.6,.65))),0.),40.)*1.4;float lower=smoothstep(-.2,-1.,vP.y/.82)*.35;
    float a=(f*1.05+.035+spec+lower*f)*uAlpha*(1.+uPulse*.5);gl_FragColor=vec4(vec3(.9,.94,1.)*a,a);}`}));
 // Glass body: a solid lens ball. Each pixel looks through the sphere and samples the backdrop plate along the bent ray,
 // so the lake shows inverted and compressed inside it, the way a real crystal ball does.
 const glassUniforms={uBack:backMat.uniforms.map,uBackSize:{value:new Vector2(1,1)},uBackY:{value:0},uBackD:{value:BACK_D},uFade:{value:0},uAlpha:orbUniforms.uAlpha};
 const glassMat=keep(new ShaderMaterial({uniforms:glassUniforms,transparent:true,depthWrite:false,
  vertexShader:`varying vec3 vN;varying vec3 vP;
   void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vP=mv.xyz;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D uBack;uniform vec2 uBackSize;uniform float uBackY;uniform float uBackD;uniform float uFade;uniform float uAlpha;
   varying vec3 vN;varying vec3 vP;
   vec3 look(vec3 d){d.z=min(d.z,-.05);vec2 h=d.xy*(uBackD/-d.z);vec2 uv=vec2(h.x/uBackSize.x+.5,(h.y-uBackY)/uBackSize.y+.5);return texture2D(uBack,clamp(uv,.002,.998)).rgb;}
   void main(){vec3 n=normalize(vN),v=normalize(vP);float edge=1.-abs(dot(n,-v));
    vec3 d=normalize(v-n*1.15);
    vec3 c=look(d)*.7+look(normalize(v-n*1.22))*.3;
    c=c*.78*uFade+vec3(.02,.022,.028);
    c*=1.-.35*pow(edge,3.);c+=vec3(.75,.8,.9)*pow(edge,4.)*.45*uFade;
    float a=uAlpha*(.9-.25*edge);gl_FragColor=vec4(c,clamp(a,0.,1.));
    #include <colorspace_fragment>
   }`}));
 const glassBody=new Mesh(keep(new SphereGeometry(ORB_R*.995,64,40)),glassMat);glassBody.renderOrder=1;orb.add(glassBody);
 const shell=new Mesh(keep(new SphereGeometry(ORB_R,64,40)),shellMat);shell.renderOrder=2;orb.add(shell);
 // Light ribbons inside the glass: dense points along a few flowing sheets, brightest on their centre lines.
 const ribbons=new Group();orb.add(ribbons);
 {
  const sheets=3,across=small0?40:64,along=small0?120:200,n=sheets*across*along,pos=new Float32Array(n*3),info=new Float32Array(n*2);let k=0;
  for(let s=0;s<sheets;s++)for(let i=0;i<across;i++)for(let j=0;j<along;j++){
   pos[k*3]=j/(along-1)*2-1;pos[k*3+1]=s;pos[k*3+2]=i/(across-1)*2-1;info[k*2]=hash(i,j,s);info[k*2+1]=s;k++;
  }
  const g=keep(new BufferGeometry());g.setAttribute('position',new BufferAttribute(pos,3));g.setAttribute('aInfo',new BufferAttribute(info,2));
  const m=keep(new ShaderMaterial({uniforms:orbUniforms,transparent:true,depthWrite:false,blending:AdditiveBlending,
   vertexShader:`uniform float uTime;uniform float uPulse;attribute vec2 aInfo;varying float vA;
    void main(){float s=aInfo.y;float u=position.x,w=position.z;
     float phase=uTime*(.55+s*.12)+s*2.1;
     float y=.34*sin(u*2.3+phase)*cos(w*.9+s)+(s-1.)*.16+.05*sin(u*7.+phase*1.7)*uPulse;
     vec3 p=vec3(u*.78,y,w*.18*(1.+.4*sin(u*3.+phase)));
     float c=cos(s*1.05),sn=sin(s*1.05);p.xz=mat2(c,-sn,sn,c)*p.xz;
     float r=length(p);vA=smoothstep(.8,.6,r)*exp(-w*w*9.)*(.45+.55*aInfo.x)*.6;
     vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(1.2+1.6*aInfo.x)*(8./-mv.z);}`,
   fragmentShader:`uniform float uAlpha;varying float vA;
    void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,0.,length(d))*vA*uAlpha;gl_FragColor=vec4(vec3(.92,.95,1.)*a,a);}`}));
  ribbons.add(new Points(g,m));
 }
 ribbons.renderOrder=3;
 // Sparks inside the orb.
 {
  const n=small0?160:320,pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){const r=Math.cbrt(hash(i,1,2))*ORB_R*.85,a=hash(i,3,4)*Math.PI*2,b=Math.acos(hash(i,5,6)*2-1);pos[i*3]=r*Math.sin(b)*Math.cos(a);pos[i*3+1]=r*Math.cos(b);pos[i*3+2]=r*Math.sin(b)*Math.sin(a);}
  const g=keep(new BufferGeometry());g.setAttribute('position',new BufferAttribute(pos,3));
  ribbons.add(new Points(g,keep(new PointsMaterial({color:WHITE,size:.018,transparent:true,opacity:.7,blending:AdditiveBlending,depthWrite:false,fog:false}))));
 }
 // A constellation inside the glass: points near the inner surface joined to their nearest neighbours.
 const net=new Group();orb.add(net);net.renderOrder=3;
 const netPts:Vector3[]=[];{const n=small0?46:72;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996;const d=ORB_R*(.62+.3*hash(i,7,1));netPts.push(new Vector3(Math.cos(a)*r*d,y*d,Math.sin(a)*r*d));}}
 const netLinePos:number[]=[];netPts.forEach((pt,i)=>{netPts.map((q,j)=>[pt.distanceTo(q),j] as [number,number]).filter(([d,j])=>j>i&&d<ORB_R*.62).sort((a,b)=>a[0]-b[0]).slice(0,2).forEach(([,j])=>{netLinePos.push(pt.x,pt.y,pt.z,netPts[j].x,netPts[j].y,netPts[j].z);});});
 const netLineGeometry=keep(new BufferGeometry());netLineGeometry.setAttribute('position',new BufferAttribute(new Float32Array(netLinePos),3));
 const netLineMat=keep(new LineBasicMaterial({color:WHITE,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false}));
 const netLines=new LineSegments(netLineGeometry,netLineMat);netLines.renderOrder=3;net.add(netLines);
 const netNodeGeometry=keep(new BufferGeometry());netNodeGeometry.setFromPoints(netPts);
 const netNodeMat=keep(new PointsMaterial({color:WHITE,map:glow,size:.11,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false}));
 const netNodes=new Points(netNodeGeometry,netNodeMat);netNodes.renderOrder=3;net.add(netNodes);
 // Two orbit rings of fine particles around the glass, each with a bright runner. Particles behind the sphere are
 // dimmed in the shader, as if seen through the glass.
 const orbitUniforms={uAlpha:{value:0}};
 const orbitMat=keep(new ShaderMaterial({uniforms:orbitUniforms,transparent:true,depthWrite:false,blending:AdditiveBlending,
  vertexShader:`attribute float aSeed;varying float vA;
   void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);
    float behind=step(mv.z,c.z-.02);vA=(.55+.45*aSeed)*(1.-.7*behind);gl_Position=projectionMatrix*mv;gl_PointSize=(2.2+3.6*aSeed)*(9./-mv.z);}`,
  fragmentShader:`uniform float uAlpha;varying float vA;void main(){float a=smoothstep(.5,0.,length(gl_PointCoord-.5))*vA*uAlpha;gl_FragColor=vec4(vec3(.94,.96,1.)*a,a);}`}));
 const orbits=[[1.38,1.32,.24],[1.55,1.42,-.3]].map(([radius,tiltX,tiltZ],k)=>{
  const n=small0?160:300,pos=new Float32Array(n*3),seed=new Float32Array(n);
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,j=(hash(i,k,9)-.5)*.03;pos[i*3]=Math.cos(a)*ORB_R*radius*(1+j);pos[i*3+1]=(hash(i,k,4)-.5)*.02;pos[i*3+2]=Math.sin(a)*ORB_R*radius*(1+j);seed[i]=Math.pow(hash(i,k,5),3);}
  const g=keep(new BufferGeometry());g.setAttribute('position',new BufferAttribute(pos,3));g.setAttribute('aSeed',new BufferAttribute(seed,1));
  const ring=new Points(g,orbitMat);ring.renderOrder=3;const pivot=new Group();pivot.rotation.set(tiltX,0,tiltZ);pivot.add(ring);orb.add(pivot);
  const runnerMat=keep(new MeshBasicMaterial({color:WHITE,map:glow,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false}));
  const runner=new Mesh(keep(new PlaneGeometry(.34,.34)),runnerMat);runner.renderOrder=4;pivot.add(runner);
  return {ring,pivot,runner,runnerMat,radius:ORB_R*radius,speed:k?-.42:.3};
 });
 const orbHaloMat=keep(new MeshBasicMaterial({color:WHITE,map:glow,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false}));
 const orbHalo=new Mesh(keep(new PlaneGeometry(4.2,4.2)),orbHaloMat);scene.add(orbHalo);
 const poolMat=keep(new MeshBasicMaterial({color:WHITE,map:glow,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false}));
 const pool=new Mesh(keep(new PlaneGeometry(2.6,2.6)),poolMat);pool.rotation.x=-Math.PI/2;pool.position.y=TOP+.015;rig.add(pool);
 const pickMat=keep(new MeshBasicMaterial({colorWrite:false,depthWrite:false}));
 const pickOrb=new Mesh(keep(new SphereGeometry(ORB_R*1.05,16,12)),pickMat);orb.add(pickOrb);
 // Satellites: small glass beads that come out of the orb at the act 1 checkpoint (the AI services).
 const beadGeometry=keep(new SphereGeometry(.15,32,20)),beadCoreGeometry=keep(new PlaneGeometry(.2,.2)),beadRingGeometry=keep(new TorusGeometry(.26,.004,6,64)),beadPick=keep(new SphereGeometry(.34,10,8));
 const sats=SATS.map(([x,y,z])=>{
  const g=new Group(),body=new Mesh(beadGeometry,glassMat);body.renderOrder=1;g.add(body);const bead=new Mesh(beadGeometry,shellMat);bead.renderOrder=2;g.add(bead);
  const core=new Mesh(beadCoreGeometry,keep(new MeshBasicMaterial({color:WHITE,map:glow,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false})));core.renderOrder=3;g.add(core);
  const ringMat=keep(new MeshBasicMaterial({color:WHITE,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false})),ring=new Mesh(beadRingGeometry,ringMat);g.add(ring);
  const haloMat=keep(new MeshBasicMaterial({color:WHITE,map:glow,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false})),halo=new Mesh(keep(new PlaneGeometry(1.1,1.1)),haloMat);g.add(halo);
  const pick=new Mesh(beadPick,pickMat);g.add(pick);g.visible=false;orb.add(g);
  return {group:g,ring,ringMat,haloMat,halo,core,pick,rest:new Vector3(x,y,z),level:0};
 });
 // Beam from the orb to whatever is selected.
 // The beam is drawn over the scene: it always leaves the orb in front of the X and lands on the X's visible face.
 const beamMat=keep(new MeshBasicMaterial({color:WHITE,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,depthTest:false,fog:false}));
 const beam=new Mesh(keep(new CylinderGeometry(.006,.014,1,8,1,true)),beamMat);beam.visible=false;scene.add(beam);
 const beamGlowMat=keep(new MeshBasicMaterial({color:WHITE,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,depthTest:false,fog:false}));
 const beamGlow=new Mesh(keep(new CylinderGeometry(.03,.06,1,12,1,true)),beamGlowMat);beam.add(beamGlow);
 const hitMat=keep(new MeshBasicMaterial({color:WHITE,map:glow,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false}));
 const hit=new Mesh(keep(new PlaneGeometry(.9,.9)),hitMat);hit.visible=false;scene.add(hit);

 // ---- service rocks with glass plates (act 3) ----
 // Phones get the taller panel (icon over name) and a layout fitted to the screen (see layoutPanels).
 const PH=small0?PLATE_W*PHONE_PANEL_H/PHONE_PANEL_W:PLATE_H;
 const plateGeometry=keep(new PlaneGeometry(PLATE_W,PH)),plateEdges=keep(new EdgesGeometry(new BoxGeometry(PLATE_W+.04,PH+.04,.03))),platePick=keep(new BoxGeometry(PLATE_W+.1,PH+.1,.1));
 const arcMats:ShaderMaterial[]=[];
 const panelFont=getComputedStyle(document.body).fontFamily||'system-ui, sans-serif';
 const panelNames=host.namesInPage?[]:host.panelNames??[...host.stage.querySelectorAll('[data-world-nodes="2"] strong')].map(n=>(n.textContent||'').trim());
 // Arc of light from the heart of the X to the inner edge of its panel.
 function arcGeometry(slot:Vector3,side:number,row:number,scale:number){
  const top=slot.clone().setX(slot.x-side*PLATE_W*.5*scale),from=new Vector3(side*.35,1.05+row*.1,.25),mid=from.clone().lerp(top,.5).setY(Math.max(from.y,top.y)+(small0?.25:.55));
  return new TubeGeometry(new QuadraticBezierCurve3(from,mid,top),48,small0?.016:.012,6,false);
 }
 const isles=MOUNTS.map(([deg,radius,lift],i)=>{
  const a=deg*Math.PI/180,base=new Vector3(Math.sin(a)*radius,0,Math.cos(a)*radius),size=.95+hash(i,7,1)*.35;
  const rock=new Mesh(keep(rockGeometry(11+i*3.7,small0?2:3)),rockMat);rock.scale.set(size*1.05,.85*size,size*.9);rig.add(rock);
  const plate=new Group();rig.add(plate);
  const canvas=document.createElement('canvas');canvas.width=small0?PHONE_PANEL_W:PANEL_W;canvas.height=small0?PHONE_PANEL_H:PANEL_H;const context=canvas.getContext('2d')!;
  // Phones: the panel texture is drawn at 1.5× its layout size and sampled without mipmaps, so the names stay sharp.
  if(small0){canvas.width*=1.5;canvas.height*=1.5;context.scale(1.5,1.5);}
  const [side,row]=PANEL_SLOTS[i],slot=new Vector3(side*4.35,3.55-row*1.02,.9);
  const tex=keep(new CanvasTexture(canvas));tex.colorSpace=SRGBColorSpace;if(small0){tex.generateMipmaps=false;tex.minFilter=LinearFilter;}
  const faceMat=keep(new MeshBasicMaterial({map:tex,transparent:true,opacity:0,toneMapped:false,depthWrite:false,fog:false,side:DoubleSide}));
  const face=new Mesh(plateGeometry,faceMat);plate.add(face);
  const edgeMat=keep(new LineBasicMaterial({color:WHITE,transparent:true,opacity:0,fog:false})),edge=new LineSegments(plateEdges,edgeMat);plate.add(edge);
  const haloMat=keep(new MeshBasicMaterial({color:WHITE,map:glow,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false})),halo=new Mesh(keep(new PlaneGeometry(3,2.2)),haloMat);halo.position.z=-.05;plate.add(halo);
  const pick=new Mesh(platePick,pickMat);plate.add(pick);
  // Phones: the panels are drawn over the rocks in front of them.
  if(small0){faceMat.depthTest=edgeMat.depthTest=false;face.renderOrder=edge.renderOrder=5;}
  const rings=[ripple(0),ripple(0)];rings.forEach(r=>{r.position.x=base.x;r.position.z=base.z;rig.add(r);});
  // Arc of light from the heart of the X to the inner edge of its panel.
  const panelScale=1;
  const arcMat=keep(new ShaderMaterial({uniforms:{uDraw:{value:0},uTime:{value:0},uOn:{value:0}},transparent:true,depthWrite:false,blending:AdditiveBlending,fog:false,
   vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float uDraw;uniform float uTime;uniform float uOn;varying vec2 vUv;
    void main(){float t=vUv.x;if(t>uDraw)discard;float head=smoothstep(uDraw-.12,uDraw,t)*(1.-step(.999,uDraw));
     float pulse=pow(.5+.5*sin(t*18.-uTime*(3.+uOn*4.)),6.);float ends=smoothstep(0.,.06,t)*smoothstep(1.,.92,t);
     float a=ends*(.32+.4*uOn+pulse*(.3+.7*uOn)+head*.8);gl_FragColor=vec4(vec3(.92,.95,1.)*a,a);}`}));
  arcMats.push(arcMat);
  const arc=new Mesh(arcGeometry(slot,side,row,panelScale),arcMat);rig.add(arc);
  return {rock,plate,face,faceMat,edgeMat,haloMat,pick,rings,arc,arcMat,context,tex,base,size,lift,slot,side,row,panelScale,level:0,clock:i*1.7,showing:'icon' as 'icon'|'live'};
 });
 disposables.push({dispose:()=>isles.forEach(isle=>isle.arc.geometry.dispose())});

 const drawPanels=()=>isles.forEach((isle,i)=>{drawPanel(isle.context,host.panelIcons?.[i]??i,panelNames[i]||'',isle.level,isle.clock,panelFont,small0);isle.tex.needsUpdate=true;});
 drawPanels();document.fonts?.ready.then(()=>{if(!stopped){drawPanels();wake();}});
 // ---- the chrome pedestal under the orb (act 1) and the shaft of light that falls on it ----
 const chromeMat=keep(new MeshPhysicalMaterial({color:new Color(0xdfe4ea).multiplyScalar(ground),metalness:1,roughness:lerp(.56,.09,ground),clearcoat:ground,clearcoatRoughness:lerp(.42,.05,ground),envMapIntensity:1.15*ground}));
 const pedGlowMat=keep(new MeshBasicMaterial({color:WHITE,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,fog:false}));
 const ped=new Group(),pedBase=new Mesh(keep(new CylinderGeometry(1.1,1.12,.245,64)) as BufferGeometry,chromeMat),pedGlow=new Mesh(keep(new BufferGeometry()),pedGlowMat);
 pedBase.geometry.translate(0,.1225,0);ped.add(pedBase,pedGlow);ped.scale.setScalar(PED_S);rig.add(ped);
 const shaftUniforms={uAlpha:{value:0},uTime:{value:0}};
 const shaftMat=keep(new ShaderMaterial({uniforms:shaftUniforms,transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide,
  vertexShader:`varying vec2 vUv;varying float vF;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vF=abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float uAlpha;uniform float uTime;varying vec2 vUv;varying float vF;
   void main(){float streak=.55+.45*sin(vUv.x*150.+uTime*.6)*sin(vUv.x*61.-uTime*.35);float fall=pow(1.-vUv.y,1.6)*smoothstep(0.,.08,vUv.y);
    float a=fall*pow(vF,1.6)*streak*uAlpha*.22;gl_FragColor=vec4(vec3(.92,.95,1.)*a,a);}`}));
 const shaft=new Mesh(keep(new CylinderGeometry(1.25,.72,7,48,1,true)),shaftMat);shaft.geometry.translate(0,3.5,0);shaft.renderOrder=2;scene.add(shaft);
 // Sculpted basalt from Blender (ai-concierge-preview/media/isle-v1/rocks.glb): one plinth and three islands, in the
 // same local units as rockGeometry (radius about 1, flat top at .45), so they replace the procedural rocks in place
 // as soon as the file arrives.
 new GLTFLoader().load(`${MEDIA}/isle.glb`,gltf=>{
  if(stopped)return;const found:Record<string,BufferGeometry>={};
  gltf.scene.traverse(o=>{if(o instanceof Mesh){const key=(o.parent&&o.parent!==gltf.scene?o.parent.name:o.name).replace(/\.\d+$/,'');found[key]=keep(o.geometry as BufferGeometry);}});
  const plinth=found.ROCK_plinth,islands=['ROCK_island_1','ROCK_island_2','ROCK_island_3'].map(n=>found[n]).filter(Boolean);
  if(plinth){const old=centre.geometry;centre.geometry=plinth;old.dispose();}
  if(islands.length)isles.forEach((isle,i)=>{const old=isle.rock.geometry;isle.rock.geometry=islands[i%islands.length];old.dispose();});
  // The bevelled marble X and the chrome pedestal with its light rings, modelled in Blender.
  if(found.HERO_x){const old=xMesh.geometry;xMesh.geometry=found.HERO_x;old.dispose();}
  // Shards replace the solid X on screen; the solid X stays as the invisible pick and beam target.
  const shardKeys=Object.keys(found).filter(k=>/^HERO_xs_\d+$/.test(k)).sort();
  if(shardKeys.length&&found.HERO_x_core){
   shardKeys.forEach((k,i)=>{const g=found[k];g.computeBoundingSphere();const ctr=g.boundingSphere!.center;
    const m=new Mesh(g,xMat);xPivot.add(m);m.add(new LineSegments(keep(new EdgesGeometry(g,28)),xEdgeMat));xShards.push({mesh:m,dir:new Vector3(ctr.x,ctr.y,0).normalize(),spin:(i%2?1:-1)*(.25+.1*i)});});
   xCore=new Mesh(found.HERO_x_core,xCoreMat);xPivot.add(xCore);xMesh.visible=false;
  }
  if(found.PED_base){const old=pedBase.geometry;pedBase.geometry=found.PED_base;old.dispose();}
  if(found.PED_glow){const old=pedGlow.geometry;pedGlow.geometry=found.PED_glow;old.dispose();}
  wake();
 },undefined,()=>{/* The procedural rocks stay. */});
 // ---- atmosphere ----
 // Fog banks: the supplied fog images (luminance as alpha), two planes each, at different depths and drift speeds.
 const fogMaps=[1,2,3].map(n=>{const t=keep(loader.load(`${MEDIA}/fog-${n}.webp`,()=>{fogReady++;wake();}));return t;});let fogReady=0;
 const fogs=[0,1,2,3,4,5].map(i=>{
  const m=keep(new MeshBasicMaterial({color:0xb8c0ca,alphaMap:fogMaps[i%3],transparent:true,opacity:0,depthWrite:false,fog:false}));
  const mesh=new Mesh(keep(new PlaneGeometry(24,8)),m);mesh.position.set((hash(i,2,3)-.5)*10,.7+hash(i,4,5)*1.4,-5-i*3.3);mesh.visible=false;scene.add(mesh);
  return {mesh,mat:m,speed:(hash(i,6,7)-.5)*.25,x:mesh.position.x,base:.19+hash(i,8,9)*.12};
 });

 const dustCount=small0?160:340,dust=new Float32Array(dustCount*3);
 for(let i=0;i<dustCount;i++){dust[i*3]=(hash(i,1,1)-.5)*22;dust[i*3+1]=.2+hash(i,2,2)*6;dust[i*3+2]=(hash(i,3,3)-.5)*16;}
 const dustGeometry=keep(new BufferGeometry());dustGeometry.setAttribute('position',new BufferAttribute(dust,3));
 const dustMat=keep(new PointsMaterial({color:WHITE,size:.022,transparent:true,opacity:.35,blending:AdditiveBlending,depthWrite:false,sizeAttenuation:true,fog:false}));
 const dustPoints=new Points(dustGeometry,dustMat);scene.add(dustPoints);

 // HDR light sources: above the bloom threshold, so they glow like the key visuals.
 netNodeMat.color.setScalar(2.4);pedGlowMat.color.setScalar(1.15);ellipseNodeMat.color.setScalar(1.9);tetherGlowMat.color.setScalar(1.5);
 orbits.forEach(o=>o.runnerMat.color.setScalar(2.4));hitMat.color.setScalar(2.2);
 // ---- bloom (desktop): only light brighter than the threshold glows — cracks, rings, nodes, beams, the orb's network ----
 const composer=small0?null:new EffectComposer(renderer);
 const bloom=composer?new UnrealBloomPass(new Vector2(256,256),.85,.28,1.7):null;
 if(composer&&bloom){composer.addPass(new RenderPass(scene,camera));composer.addPass(keep(bloom));composer.addPass(keep(new OutputPass()));keep(composer);
  // The bloom chain does not keep alpha, so the canvas is opaque while it runs (the story has no page layer behind it).
  renderer.setClearColor(BG,1);
  // Tone mapping now runs once over everything (the lake plate included): Neutral keeps everything below the highlights
  // as it was and only rolls off the bright light, where ACES would lift the whole night scene.
  renderer.toneMapping=NeutralToneMapping;renderer.toneMappingExposure=1.15;}
 // ---- state ----
 let story:StoryPosition|null=null,small=host.small,paused=false,stopped=false,raf=0,lastNow=0,time=0,width=1,height=1;
 let quality=0,qualityLimit=small0?2.5:1.5,slow=0,fps=60;
 let pointerBox:DOMRect|null=null,hoverEvent:PointerEvent|null=null;
 const pointer=new Vector2(0,0),ndc=new Vector2(2,2);let pointerInside=false;
 let hover:[number,number]|null=null,locked:[number,number]|null=null,domActive:[number,number]|null=null,orbHover=false;
 let talkPulse=0,isleYaw=0,xYaw=0,xPitch=0,dragging=false,dragX=0,dragY=0,dragMoved=0,downAt:[number,number]|null=null,beamLevel=0,lockMix=0,xFocusMix=0;
 const inverseRig=new Matrix4(),beamPoint=new Vector3(),look=new Vector3(),tilt=new Vector2(),zero2=new Vector2();
 const stageBox={left:0,top:0,width:1,height:1};
 const lastPlaced:string[]=['','',''];
 const tmpQ=new Quaternion(),raycaster=new Raycaster(),tmp=new Vector3(),tmp2=new Vector3(),tmp3=new Vector3(),up=new Vector3(0,1,0);

 const active=()=>locked??hover??domActive;
 // Bound shaded pixels on high-DPI monitors. Resize targets only when their dimensions change.
 function sizeBuffers(){
  quality=Math.min(devicePixelRatio||1,qualityLimit,Math.sqrt((small?1000000:1100000)/(width*height)));
  renderer.setDrawingBufferSize(width,height,quality);
  composer?.setSize(Math.round(width*quality),Math.round(height*quality));
  if(mirror&&!economy)(water as Reflector).getRenderTarget().setSize(Math.round(width*quality*.4),Math.round(height*quality*.4));
 }
 function resize(nextSmall:boolean){
  const s=host.screen.getBoundingClientRect(),g=host.stage===host.screen?s:host.stage.getBoundingClientRect();
  if(pointerBox)pointerBox=host.canvas.getBoundingClientRect();
  if(quality&&width===s.width&&height===s.height&&small===nextSmall&&stageBox.left===s.left-g.left&&stageBox.top===s.top-g.top)return;
  small=nextSmall;stageBox.left=s.left-g.left;stageBox.top=s.top-g.top;stageBox.width=s.width;stageBox.height=s.height;
  width=Math.max(1,s.width);height=Math.max(1,s.height);
  sizeBuffers();camera.aspect=width/height;lastPlaced.fill('');layoutPanels();
 }
 function project(v:Vector3,side:NodePlacement['side']):NodePlacement{
  tmp2.copy(v).project(camera);
  return {x:stageBox.left+(tmp2.x*.5+.5)*stageBox.width,y:stageBox.top+(-tmp2.y*.5+.5)*stageBox.height,depth:0,side};
 }
 function placeNodes(cp:number,pts:NodePlacement[]){
  const key=pts.map(p=>`${Math.round(p.x)},${Math.round(p.y)},${p.side}`).join(';');
  if(key===lastPlaced[cp])return;lastPlaced[cp]=key;host.place(cp,pts);
 }
 // World-space anchor of a service node: where its label sits and where the orb's beam lands.
 // Where the beam lands: on the X it hits the face turned toward the camera, just inside the tip.
 function beamTarget(cp:number,i:number,out:Vector3){
  if(cp!==1)return anchor(cp,i,out);
  tmp3.copy(camera.position);xMesh.worldToLocal(tmp3);const face=tmp3.z>=0?.44:-.44;
  return out.set(X_TIPS[i][0]*.82,X_TIPS[i][1]*.82,face).applyMatrix4(xMesh.matrixWorld);
 }
 function anchor(cp:number,i:number,out:Vector3){
  if(cp===0)return sats[i].group.getWorldPosition(out);
  if(cp===1)return out.set(X_TIPS[i][0]*1.15,X_TIPS[i][1]*1.15,0).applyMatrix4(xPivot.matrixWorld);
  return isles[i].plate.getWorldPosition(out);
 }
 const setRipple=(r:Mesh,progress:number,radius:number,lag:number)=>{
  const t=clamp(progress*1.15-lag);(r.material as MeshBasicMaterial).opacity=Math.sin(Math.PI*t)*.32;r.scale.setScalar(radius*(.6+t*1.6));
 };

 // The scroll-driven camera, without pointer sway: also used to fit the phone panels to the act 3 view.
 function pose(c:number,mix:number,closing:number,aspect:number,pos:Vector3,target:Vector3){
  let from=CAMERA[0],to=CAMERA[1];
  if(c===1){from=CAMERA[1];to=CAMERA[2];}else if(c===2){from=CAMERA[2];to=CAMERA[3];}
  const narrow=clamp((1.45-aspect)/.9),reach=1+narrow*.75;// phones: pull back so the whole isle fits the band
  const k=(i:0|1|2)=>lerp(lerp(from.pos[i],to.pos[i],mix),CAMERA[4].pos[i],closing);
  const t=(i:0|1|2)=>lerp(lerp(from.target[i],to.target[i],mix),CAMERA[4].target[i],closing);
  target.set(t(0),t(1),t(2));pos.set(k(0)*reach,target.y+(k(1)-target.y)*reach,k(2)*reach);
  return lerp(lerp(from.off,to.off,mix),CAMERA[4].off,closing);// sideways view offset (desktop)
 }
 // Phones: two columns of three panels on either side of the X, sized and placed in screen space for the act 3
 // view, so the names stay readable on any phone. Re-run on resize; the arcs follow their panels.
 const layoutCam=new PerspectiveCamera(32,1,.1,200);
 function layoutPanels(){
  if(!small0)return;
  layoutCam.aspect=width/height;layoutCam.updateProjectionMatrix();
  pose(2,1,0,layoutCam.aspect,layoutCam.position,tmp);layoutCam.lookAt(tmp);layoutCam.updateMatrixWorld();
  const gap=Math.max(.3*width,100),margin=8,rowGap=7,ratio=PHONE_PANEL_H/PHONE_PANEL_W;
  // usable band: under the drag hint and above the dark fade at the bottom of the stage
  const bandTop=Math.max(height*.1,46),bandBottom=height*.86;
  let w=Math.min(150,(width-gap-margin*2)/2);const fit=(bandBottom-bandTop-rowGap*2)/3/ratio;if(w>fit)w=fit;
  const h=w*ratio;
  tmp2.set(0,X_REST,0).project(layoutCam);const xMid=(-tmp2.y*.5+.5)*height;
  const top=clamp(xMid-(h*3+rowGap*2)/2,bandTop,bandBottom-(h*3+rowGap*2));
  const zPlane=4.3,// in front of the nearest rocks
  ray=new Vector3(),hit=(px:number,py:number,out:Vector3)=>{
   ray.set(px/width*2-1,-(py/height)*2+1,.5).unproject(layoutCam).sub(layoutCam.position).normalize();
   return out.copy(layoutCam.position).addScaledVector(ray,(zPlane-layoutCam.position.z)/ray.z);
  };
  const l=new Vector3(),r=new Vector3();
  isles.forEach(isle=>{
   const cx=isle.side<0?margin+w/2:width-margin-w/2,cy=top+h/2+isle.row*(h+rowGap);
   hit(cx,cy,isle.slot);hit(cx-w/2,cy,l);hit(cx+w/2,cy,r);isle.panelScale=l.distanceTo(r)/PLATE_W;
   isle.arc.geometry.dispose();isle.arc.geometry=arcGeometry(isle.slot,isle.side,isle.row,isle.panelScale);
  });
 }

 function frame(now:number){
  const elapsed=lastNow?(now-lastNow)/1000:1/60,dt=clamp(elapsed,0,.05);lastNow=now;time+=dt;
  const p=story;if(!p)return;
  // Ignore isolated shader compilation stalls. Sustained misses also need a cheaper
  // render path on 1x displays, where reducing the device pixel ratio alone did nothing.
  fps=lerp(fps,1/Math.max(elapsed,.001),.05);
  slow=elapsed>.025?slow+1:Math.max(0,slow-1);
  if(slow>=12){
   slow=0;economy=true;waterUniforms.uMirror.value=0;
   if(bloom)bloom.enabled=false;
   // Phones often run at 30 fps to save battery; below 1.5 their dense screens show the scene as visible blocks.
   const floor=small?Math.min(devicePixelRatio||1,1.5):.75;
   if(quality>floor+.01){qualityLimit=Math.max(floor,quality*.8);sizeBuffers();}
  }
  if(hoverEvent){refreshHover(hoverEvent.target);hoverEvent=null;}

  // ---- scroll-driven values ----
  const c=p.clip,run=p.hold?1:p.progress;
  const emerge=c>0?1:smooth(run/.6),orbOn=c>0?1:smooth((run-.35)/.6);
  const rise=c>1?1:c===1?smooth((run-.1)/.85):0,deploy=c===2?run:0,closing=p.converge;
  const grow=c>1?1:c===1?smooth(run/.6):0;// the centre rock widens into the X's plinth

  // ---- camera ----
  const mix=smooth(run);
  const viewOff=pose(c,mix,closing,camera.aspect,camera.position,look);
  tilt.lerp(pointerInside&&!small?pointer:zero2,1-Math.exp(-dt*10));
  camera.position.x+=tilt.x*.3;camera.position.y-=tilt.y*.15;
  lockMix=lerp(lockMix,locked&&locked[0]===2?1:0,1-Math.exp(-dt*5));
  if(lockMix>.001&&locked){isles[locked[1]].plate.getWorldPosition(tmp);look.lerp(tmp,lockMix*.4);camera.position.lerp(tmp,lockMix*.14);}
  camera.lookAt(look);
  const off=small||host.centeredCamera?0:viewOff;
  camera.setViewOffset(width,height,-off*width,0,width,height);
  camera.updateMatrixWorld();

  // ---- backdrop: cover the view and put the plate's horizon on the true horizon ----
  const halfH=Math.tan(camera.fov*Math.PI/360)*BACK_D,viewH=halfH*2*1.18,viewW=viewH*Math.max(camera.aspect,1e-3)*1.1;
  tmp.set(0,0,-1).applyQuaternion(camera.quaternion).setY(0).normalize().multiplyScalar(1e4).add(camera.position);
  tmp.applyMatrix4(camera.matrixWorldInverse);const horizonY=tmp.y/-tmp.z*BACK_D;
  // Cover the whole view while the plate's horizon sits on the true horizon: tall enough above and below it.
  const bh=Math.max(viewH,viewW/IMG_ASPECT,(halfH*1.1-horizonY)/IMG_HORIZON,(halfH*1.1+horizonY)/(1-IMG_HORIZON)),bw=bh*IMG_ASPECT;
  backdrop.scale.set(bw,bh,1);backdrop.position.set(0,horizonY-(.5-IMG_HORIZON)*bh,-BACK_D);
  backFade=lerp(backFade,backReady?1:0,1-Math.exp(-dt*3));backMat.uniforms.uFade.value=backFade;
  glassUniforms.uBackSize.value.set(bw,bh);glassUniforms.uBackY.value=backdrop.position.y;glassUniforms.uFade.value=backFade;

  // ---- water, moon, fog ----
  waterUniforms.uTime.value=time;pathMat.uniforms.uTime.value=time;pathMat.uniforms.uAlpha.value=(.35+.15*emerge)*lerp(ground,1,grow);
  moon.intensity=1.2+1.2*emerge;ambient.intensity=.12+.08*emerge;
  fogs.forEach((f,i)=>{f.mesh.position.x=f.x+Math.sin(time*.04+i)*2+time*f.speed%8;f.mesh.quaternion.copy(camera.quaternion);f.mesh.visible=fogReady===3;f.mat.opacity=f.base*(1.15-.55*deploy)*(1-.5*closing);});
  dustPoints.rotation.y=time*.01;

  // ---- centre rock, rising out of the water in act 1 and widening into a plinth in act 2 ----
  const sx=lerp(1.25,2.5,grow),sy=lerp(.85,1.05,grow),sz=lerp(1.05,1.95,grow);
  const surface=lerp(-1.4,TOP,emerge);
  centre.scale.set(sx,sy,sz);centre.position.y=surface-.45*sy;
  setRipple(centreRipples[0],c===0&&!p.hold?run/.7:c===1&&!p.hold?run:1,1.6+grow*1.4,0);
  setRipple(centreRipples[1],c===0&&!p.hold?run/.7:c===1&&!p.hold?run:1,1.6+grow*1.4,.3);
  // Return to the nearest front-facing pose after dragging, including across chapters.
  if(!dragging){
   const decay=Math.exp(-dt*4);
   xYaw=Math.atan2(Math.sin(xYaw),Math.cos(xYaw))*decay;
   xPitch*=decay;isleYaw*=decay;
  }
  rig.rotation.y=isleYaw+Math.sin(time*.17)*.025;

  // ---- the orb: forms on its rock in act 1, lifts above the X in act 2 ----
  const lift=c===0?0:c===1?smooth(run/.8):1;
  const orbY=lerp(ORB_REST+(surface-TOP),c===2?lerp(3.9,4.35,smooth(run)):3.9,lift),orbScale=lerp(1,.44,lift)*(.55+.45*orbOn);
  const orbZ=c===0?0:c===1?lerp(0,.9,lift):lerp(.9,-.55,smooth(run));
  orb.position.set(0,orbY+Math.sin(time*1.05)*.035*lift+Math.sin(time*.8)*.012,orbZ);orb.scale.setScalar(orbScale);
  talkPulse=Math.max(0,talkPulse-dt*1.5);
  orbUniforms.uTime.value=time;orbUniforms.uAlpha.value=orbOn*(orbHover?1.25:1);orbUniforms.uPulse.value=Math.max(talkPulse,orbHover?.4:0);
  // The ribbons lean toward the cursor, so the orb seems to pay attention.
  const a=active();

  ribbons.rotation.set(-tilt.y*.35,tilt.x*.5+time*.05,0);
  net.rotation.set(-tilt.y*.25,time*.07+tilt.x*.35,0);netLineMat.opacity=orbOn*(.22+.2*talkPulse+(orbHover?.1:0));netNodeMat.opacity=orbOn*(.85+.15*Math.sin(time*2.2));
  orbitUniforms.uAlpha.value=orbOn*(1-.45*lift);
  orbits.forEach(o=>{o.ring.rotation.y=time*o.speed*.35;const a=time*o.speed*2.2;o.runner.position.set(Math.cos(a)*o.radius,0,Math.sin(a)*o.radius);
   o.runner.quaternion.copy(o.pivot.getWorldQuaternion(tmpQ)).invert().multiply(camera.quaternion);
   o.runner.getWorldPosition(tmp3);tmp2.copy(tmp3).applyMatrix4(camera.matrixWorldInverse);orb.getWorldPosition(tmp3).applyMatrix4(camera.matrixWorldInverse);
   o.runnerMat.opacity=orbOn*(1-.45*lift)*(tmp2.z<tmp3.z?.25:.95);});
  orb.getWorldPosition(orbHalo.position);orbHalo.quaternion.copy(camera.quaternion);orbHalo.scale.setScalar(orbScale*(1+talkPulse*.4));
  orbHaloMat.opacity=orbOn*(.15+.15*talkPulse+(orbHover?.08:0));
  // The pedestal rises with the rock in act 1 and sinks back into it as act 2 begins.
  const sink=c===0?0:c===1?smooth(run/.28):1;
  ped.visible=sink<.999;ped.position.y=surface-(PED_H+.06)*sink;ped.rotation.y=time*.05;
  // Kept low: the light under the orb read as a white blow-out on desktop.
  pedGlowMat.opacity=ground*orbOn*(1-sink)*(.16+.05*Math.sin(time*1.6)+.2*talkPulse+(orbHover?.08:0));
  shaft.position.set(orb.position.x,orb.position.y+ORB_R*orbScale*.6,orb.position.z);shaft.visible=orbOn>.01&&lift<.99;
  shaftUniforms.uTime.value=time;shaftUniforms.uAlpha.value=orbOn*(1-lift)*(.65+.45*talkPulse);
  pool.position.y=TOP+.015+PED_H*(1-sink);poolMat.opacity=ground*orbOn*(1-lift)*.06;pool.scale.setScalar((1+grow*.6)*(sink<1?.8:1));
  orbLight.position.copy(orbHalo.position).y-=.2;orbLight.intensity=lerp(ground,1,lift)*orbOn*(.7+talkPulse*1.4)*(1-lift*.55);
  // Satellites leave the orb as the checkpoint arrives and return as it releases.
  const launch=c===0&&p.hold?(p.phase.endsWith('_ARRIVAL')?smooth(p.local):p.phase.endsWith('_RELEASE')?1-smooth(p.local):1):0;
  sats.forEach((s,i)=>{
   s.group.visible=launch>.01;if(!s.group.visible)return;
   s.level=lerp(s.level,a?.[0]===0&&a[1]===i?1:0,1-Math.exp(-dt*9));
   s.group.position.copy(s.rest).multiplyScalar(launch);s.group.position.y+=Math.sin(time*1.2+i*1.9)*.05*launch;
   s.group.scale.setScalar((.4+.6*launch)*(1+s.level*.35));
   s.ring.rotation.set(Math.PI/2-.28,0,time*.6+i);s.ringMat.opacity=(.18+.55*s.level)*launch;
   s.halo.quaternion.copy(rig.quaternion).invert().multiply(camera.quaternion);s.haloMat.opacity=(.1+.4*s.level)*launch;
   s.core.quaternion.copy(s.halo.quaternion);(s.core.material as MeshBasicMaterial).opacity=(.55+.45*s.level)*launch*(.85+.15*Math.sin(time*2.4+i*1.3));
  });

  // ---- the X: rises out of the stone and settles with a slow turn ----
  xPivot.visible=rise>0;
  const settle=c===1&&!p.hold?1-smooth(run):0;
  xPivot.position.y=lerp(X_START,X_REST,rise)+(rise>=1?Math.sin(time*.8)*.025:0);
  xPivot.scale.setScalar(c===2?lerp(1,small0?1:1.14,smooth(deploy/.6)):1);
  xPivot.rotation.set(xPitch,xYaw+settle*Math.PI*.42+(rise>=1?Math.sin(time*.3)*.12:0),0);
  xClip.constant=-(TOP-.02);
  // While the X rises the stone opens in light, so the cut through the rock reads as a gateway, not as debris.
  const gate=c===1&&!p.hold?Math.sin(Math.PI*clamp((run-.05)/.9)):0;
  if(gate>0){poolMat.opacity=Math.max(poolMat.opacity,gate);pool.scale.setScalar(1.6+gate*1.2);}
  xGlowMat.opacity=rise*(.1+.04*Math.sin(time*.7))+gate*.45;xGlow.position.y=xPivot.position.y;
  xMat.emissiveIntensity=.12+.08*rise+gate*.25+(a?.[0]===1&&c===1&&p.hold?.08:0);
  // The shards gather as the X rises; afterwards they breathe apart a little, more on hover, and the core shows
  // through the cracks.
  const xFocus=a&&(a[0]===1||a[0]===2)&&p.hold?1:0;xFocusMix=lerp(xFocusMix,xFocus,1-Math.exp(-dt*5));
  const assemble=c===1&&!p.hold?1-smooth((run-.05)/.75):0;
  xShards.forEach((sh,i)=>{const breathe=(.012+.03*xFocusMix+.05*talkPulse)*(.6+.4*Math.sin(time*1.3+i*1.7));
   sh.mesh.position.copy(sh.dir).multiplyScalar(assemble*1.1+breathe);sh.mesh.rotation.set(0,0,sh.spin*assemble);});
  xCoreMat.color.setScalar(2.6+1.4*xFocusMix+1.6*gate+.3*Math.sin(time*2.1)+1.6*talkPulse);
  // tether: orb → the notch at the top of the X
  const tetherOn=c>=1?smooth((rise-.55)/.4)*lift:0;tether.visible=tetherOn>.01;
  if(tether.visible){orb.getWorldPosition(tmp);tmp2.set(-.05,.5,0).applyMatrix4(xPivot.matrixWorld);
   tmp.y-=ORB_R*orbScale*.92;const len=tmp.distanceTo(tmp2);tether.position.copy(tmp).lerp(tmp2,.5);tether.quaternion.setFromUnitVectors(up,tmp3.copy(tmp).sub(tmp2).normalize());tether.scale.set(1,len,1);
   tetherUniforms.uTime.value=time;tetherUniforms.uAlpha.value=tetherOn*(.8+.2*xFocusMix);tetherGlowMat.opacity=tetherOn*.08;}
  // orbit ring: tight around the X in act 2, wide around the whole system in act 3
  const ringOn=c>=1?smooth((rise-.3)/.6):0;ellipse.visible=ringOn>.01;
  const wide=c===2?smooth(deploy/.8):0,rx=lerp(3.3,6.9,wide),rz=lerp(1.5,3.4,wide);
  ellipse.scale.set(rx,1,rz);ellipse.position.y=lerp(1.25,.75,wide);ellipse.rotation.set(.04,time*.02,0);ellipseMat.opacity=ringOn*.6;ellipseLineMat.opacity=ringOn*.42;ellipseMat.size=small?.08:.06;
  ellipseNodes.forEach((nd,i)=>{nd.visible=ellipse.visible;const ang=i/8*Math.PI*2+time*.12;nd.position.set(Math.cos(ang)*rx,ellipse.position.y,Math.sin(ang)*rz);nd.quaternion.copy(rig.quaternion).invert().multiply(camera.quaternion);nd.scale.setScalar(.8+.3*Math.sin(time*2+i));});
  ellipseNodeMat.opacity=ringOn*.9;
  const portalOn=c===2?smooth((deploy-.2)/.6):0;portals.forEach(m=>{m.visible=portalOn>.01;});portalUniforms.uTime.value=time;portalUniforms.uAlpha.value=portalOn*(1-.4*closing);

  // ---- service rocks ----
  rig.updateMatrix();
  const toCam=tmp3.copy(camera.position).applyMatrix4(inverseRig.copy(rig.matrix).invert());
  isles.forEach((isle,i)=>{
   const out=c===2?smooth((deploy-i*.07)/.55):0,on=a?.[0]===2&&a[1]===i&&c===2&&p.hold?1:0;
   isle.level=lerp(isle.level,on,1-Math.exp(-dt*8));
   const visible=out>.001;isle.rock.visible=isle.plate.visible=isle.arc.visible=visible;
   setRipple(isle.rings[0],c===2?deploy*1.4-i*.1:0,isle.size*1.3,0);setRipple(isle.rings[1],c===2?deploy*1.4-i*.1:0,isle.size*1.3,.3);
   if(!visible)return;
   const rockTop=lerp(-1.2,.32,out);isle.rock.position.set(isle.base.x,rockTop-.45*isle.rock.scale.y,isle.base.z);
   const plateOut=smooth((out-.35)/.65);
   // Panels fly out of the X to their column slot and hang there, turned to the camera.
   isle.plate.position.set(0,1.6,.3).lerp(isle.slot,plateOut);isle.plate.position.y+=Math.sin(time*.9+i*1.3)*(small0?.015:.035);isle.plate.position.z+=isle.level*(small0?.12:.35);
   isle.plate.scale.setScalar(isle.panelScale*(.25+.75*plateOut)*(1+isle.level*.06));
   if(small0)isle.plate.quaternion.copy(rig.quaternion).invert().multiply(camera.quaternion);// phones: square to the screen
   else isle.plate.rotation.set(-.05,Math.atan2(toCam.x-isle.plate.position.x,toCam.z-isle.plate.position.z)*.6,0);
   isle.faceMat.opacity=plateOut*(out<.9?.75+.25*Math.sin(time*30+i):1);isle.edgeMat.opacity=plateOut*(.45+.55*isle.level);isle.haloMat.opacity=plateOut*(.12+.4*isle.level);
   isle.arcMat.uniforms.uDraw.value=smooth((out-.2)/.8);isle.arcMat.uniforms.uTime.value=time;isle.arcMat.uniforms.uOn.value=isle.level;
   // The selected plate plays its miniature; the rest show their icon.
   if(isle.level>.05){isle.clock+=dt;drawPanel(isle.context,host.panelIcons?.[i]??i,panelNames[i]||'',isle.level,isle.clock,panelFont,small0);isle.tex.needsUpdate=true;isle.showing='live';}
   else if(isle.showing==='live'){drawPanel(isle.context,host.panelIcons?.[i]??i,panelNames[i]||'',0,0,panelFont,small0);isle.tex.needsUpdate=true;isle.showing='icon';}
  });

  // ---- beam from the orb to the selected service ----
  rig.updateMatrixWorld(true);
  orb.getWorldPosition(tmp);
  const target=a&&p.hold&&a[0]===c&&a[0]!==0?beamTarget(a[0],a[1],beamPoint):null;
  // Leave the orb from its surface on the side facing the target, not from its centre.
  if(target)tmp.addScaledVector(tmp3.copy(target).sub(tmp).normalize(),ORB_R*orbScale*.92);
  beamLevel=lerp(beamLevel,target?1:0,1-Math.exp(-dt*(target?10:6)));
  if(target&&beamLevel>.01){
   const length=tmp.distanceTo(target);beam.visible=hit.visible=true;
   beam.position.copy(tmp).lerp(target,.5);beam.quaternion.setFromUnitVectors(up,tmp2.copy(target).sub(tmp).normalize());beam.scale.set(1,length,1);
   beam.renderOrder=beamGlow.renderOrder=hit.renderOrder=10;beamMat.opacity=beamLevel*(.6+.15*Math.sin(time*20));beamGlowMat.opacity=beamLevel*(.1+.04*Math.sin(time*7));hit.position.copy(target);hit.quaternion.copy(camera.quaternion);hit.scale.setScalar(.8+.12*Math.sin(time*8));hitMat.opacity=beamLevel*.7;
  }else{beam.visible=hit.visible=false;}

  // ---- labels ----
  if(p.hold){
   if(c===0){
    // Labels sit above the upper satellites and below the lower ones, clear of the bead and its ring, so the four
    // boxes stay in the gap between the hero copy and the concierge panel instead of covering the beads.
    tmp3.setFromMatrixColumn(camera.matrixWorld,1);
    placeNodes(0,sats.map((s,i)=>{const upper=SATS[i][1]>0,side=upper?'above':'below',at=anchor(0,i,tmp),n=project(at,side),ry=n.y;
     const edge=project(at.addScaledVector(tmp3,.3*s.group.getWorldScale(tmp2).x),side).y,gap=Math.abs(edge-ry)+10;
     if(!host.orbAnchorAtBead)n.y=ry+(upper?-gap:gap);return n;}));
   }
   else if(c===1)placeNodes(1,X_TIPS.map((_,i)=>{const n=project(anchor(1,i,tmp),'right');n.side=n.x<stageBox.left+stageBox.width*(.5+off)?'left':'right';return n;}));
   else{
    // The panel carries the name; its link becomes a transparent hit area of the panel's size, for clicks and keyboard focus.
    tmp3.setFromMatrixColumn(camera.matrixWorld,0);
    placeNodes(2,isles.map((isle,i)=>{const at=anchor(2,i,tmp),n=project(at,'center'),k=isle.plate.getWorldScale(tmp2).x;
     const l=project(at.clone().addScaledVector(tmp3,-PLATE_W*.5*k),'center'),r=project(at.clone().addScaledVector(tmp3,PLATE_W*.5*k),'center');
     n.w=Math.round(Math.abs(r.x-l.x));n.h=Math.round(n.w*PH/PLATE_W);return n;}));
   }
  }
  if(composer&&!small)composer.render();else renderer.render(scene,camera);
 }
 function loop(now:number){raf=0;if(stopped||paused)return;frame(now);raf=requestAnimationFrame(loop);}
 function wake(){if(!raf&&!paused&&!stopped&&!document.hidden)raf=requestAnimationFrame(loop);}

 // ---- pointer ----
 const interactive=(target:EventTarget|null)=>target instanceof Element&&!!target.closest('a,button,input,textarea,select,[role=button]');
 function setPointer(e:PointerEvent){
  // The deck can load under a cursor already on the stage (no pointerenter yet), so measure on first use.
  if(!pointerBox)measurePointer();
  const r=pointerBox;if(!r||!r.width||!r.height)return;
  pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ndc.copy(pointer);
  pointerInside=Math.abs(pointer.x)<=1&&Math.abs(pointer.y)<=1;
 }
 function pick():{kind:'orb'|'sat'|'x'|'isle';index:number}|null{
  const p=story;if(!p||!pointerInside)return null;
  raycaster.setFromCamera(ndc,camera);
  const c=p.clip,ready=p.hold;
  if(c===0&&ready){for(let i=0;i<sats.length;i++)if(sats[i].group.visible&&raycaster.intersectObject(sats[i].pick,false).length)return {kind:'sat',index:i};}
  if(raycaster.intersectObject(pickOrb,false).length&&(c>0||ready))return {kind:'orb',index:0};
  if(c===2&&ready){for(let i=0;i<isles.length;i++)if(raycaster.intersectObject(isles[i].pick,false).length||raycaster.intersectObject(isles[i].rock,false).length)return {kind:'isle',index:i};}
  if(c===1&&ready){
   const x=raycaster.intersectObject(xMesh,false)[0];
   if(x){const local=xPivot.worldToLocal(x.point.clone());let best=0,d=Infinity;X_TIPS.forEach(([u,v],i)=>{const q=(local.x-u)**2+(local.y-v)**2;if(q<d){d=q;best=i;}});return {kind:'x',index:best};}
  }
  return null;
 }
 const cpOf=(kind:'sat'|'x'|'isle')=>kind==='sat'?0:kind==='x'?1:2;
 function setHover(next:[number,number]|null){
  if(next?.[0]===hover?.[0]&&next?.[1]===hover?.[1])return;
  const previous=hover;hover=next;
  if(previous&&!(locked&&locked[0]===previous[0]&&locked[1]===previous[1]))host.hover(previous[0],null);
  if(next)host.hover(next[0],next[1]);else if(locked)host.hover(locked[0],locked[1]);
 }
 function refreshHover(target:EventTarget|null){
  if(interactive(target)||dragging){orbHover=false;setHover(null);host.stage.style.removeProperty('cursor');return;}
  const found=pick();orbHover=found?.kind==='orb';
  // A locked service stays selected until it is clicked again; hovering others does not steal it.
  setHover(locked||!found||found.kind==='orb'?null:[cpOf(found.kind),found.index]);
  if(found)host.stage.style.cursor='pointer';else host.stage.style.removeProperty('cursor');
 }
 function onMove(e:PointerEvent){
  if(paused||stopped||!e.isPrimary)return;
  setPointer(e);
  if(dragging&&story?.hold){
   const dx=e.clientX-dragX,dy=e.clientY-dragY;dragX=e.clientX;dragY=e.clientY;dragMoved+=Math.abs(dx)+Math.abs(dy);
   if(story.checkpoint===1){xYaw+=dx*.008;xPitch=clamp(xPitch+dy*.004,-.4,.4);}
   else isleYaw=clamp(isleYaw+dx*.004,-.55,.55);
   if(dragMoved>12)host.dragged?.(story.checkpoint);
   return;
  }
  if(e.pointerType==='mouse'){hoverEvent=e;wake();}
 }
 function onDown(e:PointerEvent){
  if(paused||stopped||!e.isPrimary||interactive(e.target)||(e.pointerType==='mouse'&&e.button!==0))return;
  measurePointer();hoverEvent=null;dragMoved=0;setPointer(e);downAt=[e.clientX,e.clientY];
  if(story&&story.hold){dragging=true;dragX=e.clientX;dragY=e.clientY;dragMoved=0;}
 }
 function onUp(e:PointerEvent){
  if(!e.isPrimary||paused||stopped)return;
  const tap=dragMoved<8&&downAt&&Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])<8;dragging=false;downAt=null;
  if(!tap||interactive(e.target))return;
  setPointer(e);const found=pick();
  if(!found){if(locked){const was=locked;locked=null;host.hover(was[0],null);}return;}
  if(found.kind==='orb'){talkPulse=1;host.talk();return;}
  const next:[number,number]=[cpOf(found.kind),found.index];
  const same=locked&&locked[0]===next[0]&&locked[1]===next[1];
  // Act 3: the first click opens the panel's live preview, a second click on it opens the service page.
  if(same&&next[0]===2&&host.open){host.open(2,next[1]);return;}
  if(locked&&!same)host.hover(locked[0],null);
  locked=same?null:next;host.hover(next[0],same?null:next[1]);
  if(same&&e.pointerType!=='mouse')hover=null;
 }
 function measurePointer(){if(!paused&&!stopped)pointerBox=host.canvas.getBoundingClientRect();}
 host.stage.addEventListener('pointerenter',measurePointer,{signal,passive:true});
 // The stage stays pinned throughout the interactive checkpoints. Only the
 // approach can move it under a stationary pointer before the first hold.
 window.addEventListener('scroll',()=>{if(pointerInside&&story?.clip===0&&!story.hold)measurePointer();},{signal,passive:true});
 host.stage.addEventListener('pointermove',onMove,{signal,passive:true});
 host.stage.addEventListener('pointerdown',onDown,{signal,passive:true});
 window.addEventListener('pointerup',onUp,{signal,passive:true});
 window.addEventListener('pointercancel',()=>{dragging=false;downAt=null;},{signal,passive:true});
 host.stage.addEventListener('pointerleave',()=>{hoverEvent=null;pointerInside=false;orbHover=false;if(!dragging)setHover(null);host.stage.style.removeProperty('cursor');},{signal,passive:true});
 host.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stopped=true;cancelAnimationFrame(raf);host.fail('context-lost');},{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;lastNow=0;}else wake();},{signal});

 resize(small);
 return {
  update(p){
   // Leaving a checkpoint releases whatever was selected there.
   if(story&&(story.checkpoint!==p.checkpoint)){dragging=false;downAt=null;hoverEvent=null;orbHover=false;if(locked){host.hover(locked[0],null);locked=null;}if(hover){host.hover(hover[0],null);hover=null;}}
   story=p;wake();
  },
  resize,
  pause(next){paused=next;if(paused){dragging=false;downAt=null;hoverEvent=null;pointerInside=false;orbHover=false;setHover(null);cancelAnimationFrame(raf);raf=0;lastNow=0;}else wake();},
  select(cp,node){domActive=node===null?null:[cp,node];},
  stats(){const a=active();return {phase:story?.phase??'',quality,fps:Math.round(fps),active:a?[a[0],a[1]]:null,locked:!!locked,yaw:story?.checkpoint===1?xYaw:isleYaw,power:moon.intensity};},
  frame(){frame(performance.now());},
  dispose(){
   stopped=true;cancelAnimationFrame(raf);host.stage.style.removeProperty('cursor');
   disposables.forEach(d=>d.dispose());renderer.dispose();
  },
 };
}
