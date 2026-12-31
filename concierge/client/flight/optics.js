
import * as T from 'three';
import {DIGIT_CELL,DIGIT_SIZE,digitFont,digitLayers,digitSpacing} from '../digits';
import {MIRRORED} from './monuments';
// Reflections come from one small pre-blended picture (probe.webp), so no canvas compositing runs on the visitor's device.
export function skyProbe(renderer,image){
 const tx=new T.Texture(image);tx.colorSpace=T.SRGBColorSpace;tx.mapping=T.EquirectangularReflectionMapping;tx.needsUpdate=true;
 const gen=new T.PMREMGenerator(renderer),env=gen.fromEquirectangular(tx);gen.dispose();tx.dispose();return env.texture
}
const vert=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
// Everything that is the same for the whole picture is worked out once, not in every pixel. c: width of the photo on screen,
// texture rows per unit below the waterline, noise detail levels of the two finer waves.
const finishVert=`varying vec2 v;varying vec4 c;uniform vec2 dims;uniform float wet,upright,fine;
void main(){v=uv;float depth=(upright>.5?.412:.34)/max(wet,.01),rows=1280.*depth/(dims.y*fine);
 c=vec4(upright>.5?.893:clamp(.84*pow(dims.x/dims.y/1.777,.46),.54,.955),depth,max(0.,log2(rows*4.6)),max(0.,log2(rows*9.6)));
 gl_Position=vec4(position.xy,0.,1.);}`;
// The digits of the page background (client/digits.ts), one layer per call: the same font, sizes, speeds, spacing and trails.
const layers=mobile=>digitLayers(mobile).map((l,i)=>`stream(p,${[l.size,digitSpacing(mobile,l.share),l.speed,l.light,i*41+3].map(n=>n.toFixed(3)).join(',')})`).join('+');
// Full-screen pass, so its cost decides how smooth the flight is: every texture that only one part of the picture needs is
// read inside that part's branch, with an explicit level of detail (implicit ones would force both branches to run).
const frag=`
varying vec2 v;varying vec4 c;
uniform sampler2D world,mir,land,noiseMap,chars,halo;
uniform vec2 dims,pan;
uniform float time,wet,rain,travel,glass,portrait,signal,upright,fine;
float hash(float p){return fract(sin(p*345.12)*714.13);}
float N(vec2 p){return textureLod(noiseMap,p,0.).r;}
vec3 tone(vec3 x){return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(.46));}
// p: CSS pixels from the top left corner. Returns the digit's ink and its soft halo.
vec2 stream(vec2 p,float size,float space,float speed,float light,float seed){
 float col=floor(p.x/space),a=hash(col+seed);
 float x=(p.x-(col+.2+.6*a)*space)/size;
 if(abs(x)>.7)return vec2(0.);
 float b=hash(col*1.7+seed+9.),step1=size*1.15;
 float y=(p.y-time*speed*(.85+.35*b))/step1+a*197.,row=floor(y);
 float len=8.+floor(16.*hash(col*2.3+seed+4.)),period=floor(.8*dims.y/step1)+len;
 // The head leads the stream downward; the trail fades upward behind it.
 float j=period-1.-mod(row,period);
 if(j>=len)return vec2(0.);
 float shine=light*(j<.5?1.:.78*(1.-j/len));
 float kind=step(.5,hash(mod(row,811.)*.73+col*3.1+seed+.37*floor(time*1.8+7.*hash(mod(row,577.)+col))));
 vec2 cell=vec2(.5+x*${(DIGIT_SIZE/DIGIT_CELL).toFixed(4)},.5-(y-row-.5)*${(DIGIT_SIZE/DIGIT_CELL*1.15).toFixed(4)});
 vec2 ink=textureLod(chars,vec2((clamp(cell.x,.02,.98)+kind)*.5,cell.y),max(0.,log2(${DIGIT_SIZE.toFixed(1)}/(size*fine)))).rg;
 return vec2(ink.r,max(ink.r,ink.g))*(.26+.74*shine);
}
vec2 numbers(vec2 uv){
 float mask=smoothstep(wet+.006,wet+.115,uv.y)*(1.-smoothstep(.84,.961,uv.y));
 float safe=1.-.967*smoothstep(.691,.75,uv.y)*(1.-smoothstep(portrait>.5?.315:.264,portrait>.5?.436:.421,abs(uv.x-.5)));
 safe*=1.-glass*(1.-smoothstep(.134,.273,length(vec2((uv.x-.5)*dims.x/dims.y,uv.y-.576))));
 float val=mask*safe;
 if(val<.004)return vec2(0.);
 vec2 p=vec2(uv.x,1.-uv.y)*dims;
 vec2 ink=portrait>.5?${layers(true)}:${layers(false)};
 return min(ink,vec2(1.))*val;
}
void main(){
 float t=time*.055;
 // Pan only the distant terrain. Water and all five stations use the real camera.
 vec2 st=v;
 float under=max(0.,wet-v.y);
 float sky=(v.y-wet)/max(.2,1.-wet);
 // Set together with the picture itself, so the crop never changes before the matching backdrop is on the GPU.
 bool tall=upright>.5;
 float span=c.x,depth=c.y;
 st.x=(v.x-.5)*span+.5+pan.x*(1.-span)-.028*signal;
 st.y=.346+(sky>0.?sky*.64:-under*depth);
 if(tall){
    st.x+=pan.x*.124+.013;
    st.y=.417+(sky>0.?sky*.58:-under*depth);
 }
 st.x=1.-abs(mod(st.x,2.)-1.);
 vec2 wob=vec2(0.);float wave=0.;
 if(under>0.){
    float ripple=N(vec2(v.x*.31,st.y*5.-t*.31));
    float fold=textureLod(noiseMap,vec2(v.x*.73+t*.065,st.y*23.+t*.52),c.z).r;
    float corrugation=textureLod(noiseMap,vec2(v.x*.84-t*.039,st.y*48.-t*1.04),c.w).r;
    wave=(ripple-.5)*.68+(fold-.5)*.35;
    wob=vec2(wave*.033+(corrugation-.5)*.008,(fold-.5)*.006)*smoothstep(0.,.26,under);
    st+=wob*.33;
 }
 st.x+=sin(t+st.y*5.)*.005*smoothstep(.38,.78,st.y);
 vec3 base=texture2D(land,clamp(st,.001,.999)).rgb;
 vec4 a=texture2D(world,v);
 vec3 glow=texture2D(halo,v).rgb;
 float shown=1.-min(a.a,1.);
 base=mix(base,vec3(dot(base,vec3(.23,.66,.11))),.27)*vec3(.9,1.,1.09);
 base*=1.065-.302*smoothstep(0.,.32,under);
 // Mist only lies near the horizon and at the foot of the islands; thin light bands only cross the sky.
 float haze=exp(-abs(v.y-wet-.047)*13.);
 float bankHeight=mix(portrait>.5?.196:.258,portrait>.5?.123:.144,signal);
 float bank=under>0.?exp(-abs(bankHeight-under)*28.):0.;
 float mist=0.;
 if(max(haze,bank)>.008){
    mist=N(vec2(st.x*.47-t*.054,st.y*.81+t*.03))*.6+N(vec2(st.x*.89-t*.065,st.y*2.6))*.4;
    base+=vec3(.84,.91,1.)*(mist*mist*.29+.058)*haze;
 }
 if(st.y>.26&&shown>.01){
    float ray=st.x+.265*st.y;
    float rays=N(vec2(ray*1.23+t*.035,.24))*.8+N(vec2(ray*.6,.3+t*.012))*.2;
    base+=vec3(.8,.91,1.)*rays*rays*rays*.148*smoothstep(.26,.47,st.y)*exp(-9.*abs(ray-.576));
 }
 if(rain>.001&&v.y>wet&&shown>.01){
    vec2 digits=numbers(v);
    base=mix(base*(1.-.5*rain*digits.y),vec3(.98),rain*digits.x);
 }
 if(under>0.){
    vec2 uv=v+wob*1.25+vec2(0.,.0014*wave);
    vec4 ref=.5*(textureLod(mir,uv+vec2(.0016,.0003),0.)+textureLod(mir,uv-vec2(.0016,.0003),0.));
    if(ref.a>.002){
       vec3 col=tone(max(ref.rgb,vec3(0.))*.82);
       float amount=clamp(.87-.8*under+wave*.48,.24,.95)*smoothstep(0.,.035,under);
       base=base*(1.-amount*min(1.,ref.a))+amount*col;
    }
    base+=vec3(.09,.12,.16)*max(0.,wave+.03)*smoothstep(.01,.26,under);
 }
 // Tone map the straight colour before re-applying coverage. Retain the glass transmission.
 vec3 rgb=base*shown;
 if(a.a>.002||glow.b>.0){
    float cover=clamp(a.a,.065,1.);
    rgb+=tone(max((a.rgb+glow*.074)/cover,vec3(0.)))*cover;
 }
 // Thin backlit lake mist crosses the foot of the islands.
 if(bank>.008){
    float vapor=pow(max(.0,mist-.23),1.35)*bank;
    rgb=mix(rgb,vec3(.68,.756,.848),vapor*.69);
 }
 if(glow.b>.0)rgb+=min(vec3(.43),pow(glow,vec3(.73))*.316)*vec3(.78,.91,1.);
 vec2 edge=(v-.5)*vec2(1.32,1.18);
 rgb*=1.-.23*dot(edge,edge);
 rgb+=.015*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))))-.5);
 gl_FragColor=vec4(rgb,1.);
}`;
// The light around bright edges. The scene is averaged into a picture of a quarter of its size, whose smaller copies give
// the three widths; their sum is kept at an eighth, so the full-screen pass reads one texture instead of three.
const shrink=`varying vec2 v;uniform sampler2D world;uniform vec2 texel;
void main(){gl_FragColor=.25*(texture2D(world,v+texel*vec2(1.,1.))+texture2D(world,v+texel*vec2(-1.,1.))+texture2D(world,v+texel*vec2(1.,-1.))+texture2D(world,v-texel));}`;
const gather=`varying vec2 v;uniform sampler2D soft;
void main(){vec3 glow=textureLod(soft,v,.2).rgb*.14+textureLod(soft,v,1.9).rgb*.085+textureLod(soft,v,3.15).rgb*.066;gl_FragColor=vec4(max(glow-vec3(.059),vec3(0.)),1.);}`;
function digitTexture(){
 // Red: the digit. Green: its glow. Drawn like the sprites of the page background.
 const cv=document.createElement('canvas');cv.width=DIGIT_CELL*2;cv.height=DIGIT_CELL;const c=cv.getContext('2d');
 c.fillStyle='black';c.fillRect(0,0,cv.width,cv.height);c.font=digitFont(DIGIT_SIZE);c.textAlign='center';c.textBaseline='middle';
 for(let i=0;i<2;i++){
   c.shadowColor='#0f0';c.shadowBlur=12;c.fillStyle='#ff0000';
   c.fillText(String(i),DIGIT_CELL*(i+.5),DIGIT_CELL/2);
 }
 return new T.CanvasTexture(cv)
}
export function optics(renderer){
 const floating=renderer.extensions.has('EXT_color_buffer_float');
 // Two pictures of the scene: one that is always quick enough for travel, one as sharp as the device allows for the stations.
 // Both exist from the start, so going from one to the other never allocates anything in the middle of a movement.
 const world=new T.WebGLRenderTarget(1,1,{type:floating?T.HalfFloatType:T.UnsignedByteType}),still=new T.WebGLRenderTarget(1,1,{type:world.texture.type});
 const soft=new T.WebGLRenderTarget(1,1,{type:world.texture.type,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 const halo=new T.WebGLRenderTarget(1,1,{type:world.texture.type,depthBuffer:false});
 const aa=renderer.getContext();
 const formats=aa.getInternalformatParameter(aa.RENDERBUFFER,floating?aa.RGBA16F:aa.RGBA8,aa.SAMPLES);
 const msaa=Array.from(formats).filter(n=>n<=4).pop()||0;
 const mir=new T.WebGLRenderTarget(1,1,{type:world.texture.type});
 // Seeded, so the water and mist look the same on every visit and in the still pictures rendered from this scene.
 const bytes=new Uint8Array(256*256);let seed=9173;for(let i=0;i<bytes.length;i++){seed=seed*16807%2147483647;bytes[i]=seed>>>9}
 const noiseMap=new T.DataTexture(bytes,256,256,T.RedFormat);noiseMap.wrapS=noiseMap.wrapT=T.RepeatWrapping;noiseMap.magFilter=T.LinearFilter;noiseMap.minFilter=T.LinearMipmapLinearFilter;noiseMap.generateMipmaps=true;noiseMap.needsUpdate=true;
 const uni={};for(const [name,value] of Object.entries({world:world.texture,mir:mir.texture,land:null,upright:0,noiseMap,halo:halo.texture,chars:digitTexture(),fine:1,dims:new T.Vector2(),pan:new T.Vector2(),time:0,wet:.44,rain:0,travel:0,glass:0,portrait:0,signal:0}))uni[name]={value};
 const post=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2),mirrorCam=new T.PerspectiveCamera();
 const pass=(uniforms,fragmentShader,vertexShader=vert)=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false,blending:T.NoBlending});
 const texel=new T.Vector2(),finish=pass(uni,frag,finishVert),small=pass({world:uni.world,texel:{value:texel}},shrink),wide=pass({soft:{value:soft.texture}},gather);
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),finish);quad.frustumCulled=false;post.add(quad);
 // Reflected objects are seen through moving water: half the sharpness is enough.
 const MIRROR=.5;
 // WebGL clears its presented framebuffer when the backing size is written,
 // even for some same-size writes. Never do that after the final render.
 // Keep the visible canvas stable when adapting the internal render targets.
 let tick=0,pending=null,sharp=false;
 function applySize(){
   if(!pending)return;
   const {w,h,scale,display,smooth,rest}=pending;
   pending=null;
   const W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));
   const dw=Math.max(1,Math.round(w*display)),dh=Math.max(1,Math.round(h*display));
   if(renderer.domElement.width!==dw||renderer.domElement.height!==dh){
     renderer.setSize(dw,dh,false);
   }
   // Thin light paths break up without multisampling, so it is the last thing a slow device gives up (world.js).
   const samples=smooth?msaa:0;
   for(const t of [world,still])if(t.samples!==samples){t.dispose();t.samples=samples}
   world.setSize(W,H);sharp=rest>scale*1.04;
   still.setSize(sharp?Math.round(w*rest):1,sharp?Math.round(h*rest):1);
   mir.setSize(Math.max(1,Math.ceil(W*MIRROR)),Math.max(1,Math.ceil(H*MIRROR)));
   soft.setSize(Math.max(1,W>>2),Math.max(1,H>>2));halo.setSize(Math.max(1,W>>3),Math.max(1,H>>3));
   uni.dims.value.set(w,h);uni.fine.value=display;tick=0
 }
 function dispose(){
    world.dispose();still.dispose();mir.dispose();soft.dispose();halo.dispose();noiseMap.dispose();uni.chars.value.dispose();
    quad.geometry.dispose();for(const m of [finish,small,wide])m.dispose()
 }
 // Compiles the three full-screen programs before the first visible frame.
 async function compile(){for(const m of [small,wide,finish]){quad.material=m;await renderer.compileAsync(post,cam)}}
 return {uni,dispose,compile,world,mir,post,cam,resize(w,h,scale,display=scale,smooth=true,rest=scale){
    if(w>0&&h>0)pending={w,h,scale,display,smooth,rest}
 },
 paint(scene,root,camera,k,base,update,resting=false){
   applySize();
   if(++tick%2||update){
    mirrorCam.copy(camera);mirrorCam.layers.set(0);mirrorCam.layers.enable(MIRRORED);const m=mirrorCam.projectionMatrix.elements;
    // Shorten the reflected field below the waterline to retain both tips in portrait.
    m[5]*=k;m[9]=m[9]*k+(1.-k)*(1.-2.*base);
    mirrorCam.projectionMatrixInverse.copy(mirrorCam.projectionMatrix).invert();
    try{
      root.scale.y=-1;renderer.setRenderTarget(mir);renderer.render(scene,mirrorCam)
    }finally{root.scale.y=1}
   }
   const view=resting&&sharp?still:world;uni.world.value=view.texture;texel.set(1/view.width,1/view.height);
   renderer.setRenderTarget(view);renderer.render(scene,camera);
   quad.material=small;renderer.setRenderTarget(soft);renderer.render(post,cam);
   quad.material=wide;renderer.setRenderTarget(halo);renderer.render(post,cam);
   quad.material=finish;renderer.setRenderTarget(null);renderer.render(post,cam);
 }}
}
