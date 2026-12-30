
import * as T from 'three';
// Reflections come from one small pre-blended picture (probe.webp), so no canvas compositing runs on the visitor's device.
export function skyProbe(renderer,image){
 const tx=new T.Texture(image);tx.colorSpace=T.SRGBColorSpace;tx.mapping=T.EquirectangularReflectionMapping;tx.needsUpdate=true;
 const gen=new T.PMREMGenerator(renderer),env=gen.fromEquirectangular(tx);gen.dispose();tx.dispose();return env.texture
}
const vert=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const frag=`
varying vec2 v;
uniform sampler2D world,mir,land,noiseMap,chars;
uniform vec2 dims,pan;
uniform float time,wet,rain,travel,glass,portrait,signal,upright;
float hash(float p){return fract(sin(p*345.12)*714.13);}
float N(vec2 p){return texture2D(noiseMap,p).r;}
vec3 tone(vec3 x){return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(.46));}
vec2 numbers(vec2 uv){
 float px=clamp(dims.y*.024,18.,25.);
 float space=portrait>.5?31.:clamp(dims.x*.034,33.,76.);
 float col=floor(uv.x*dims.x/space);
 float h=hash(col+12.);
 float xc=(uv.x*dims.x-(col+.17+.66*h)*space)/px;
 float sy=uv.y*dims.y/(px*1.04)+time*(1.1+2.1*hash(col+1.))+h*71.;
 float life=mod(sy,22.);
 float ink=step(.5,hash(col*3.+floor(sy)));
 vec2 cs=vec2(xc*.5+.25+ink*.5,fract(sy));
 float fade=smoothstep(.3,10.,life)*(1.-smoothstep(12.,13.,life));
 float mask=smoothstep(wet+.006,wet+.115,uv.y)*(1.-smoothstep(.84,.961,uv.y));
 float safe=1.-.967*smoothstep(.691,.75,uv.y)*(1.-smoothstep(portrait>.5?.315:.264,portrait>.5?.436:.421,abs(uv.x-.5)));
 safe*=1.-glass*(1.-smoothstep(.134,.273,length(vec2((uv.x-.5)*dims.x/dims.y,uv.y-.576))));
 float val=step(abs(xc),.49)*(.65+.35*h)*mask*safe*fade;
 float glyph=texture2D(chars,cs).r;
 return vec2(smoothstep(.08,.69,glyph)*val,textureLod(chars,cs,3.3).r*val);
}
void main(){
 float t=time*.055;
 // Pan only the distant terrain. Water and all five stations use the real camera.
 vec2 st=v;
 float under=max(0.,wet-v.y);
 float sky=(v.y-wet)/max(.2,1.-wet);
 float aspect=dims.x/dims.y;
 // Set together with the picture itself, so the crop never changes before the matching backdrop is on the GPU.
 bool tall=upright>.5;
 float span=tall?.893:clamp(.84*pow(aspect/1.777,.46),.54,.955);
 st.x=(v.x-.5)*span+.5+pan.x*(1.-span)-.028*signal;
 st.y=.346+(sky>0.?sky*.64:-under*.34/max(wet,.01));
 if(tall){
    st.x+=pan.x*.124+.013;
    st.y=.417+(sky>0.?sky*.58:-under*.412/max(wet,.01));
 }
 st.x=1.-abs(mod(st.x,2.)-1.);
 float ripple=N(vec2(v.x*.31,st.y*5.-t*.31));
 float fold=N(vec2(v.x*.73+t*.065,st.y*23.+t*.52));
 float wave=(ripple-.5)*.68+(fold-.5)*.35;
 float corrugation=N(vec2(v.x*.84-t*.039,st.y*48.-t*1.04));
 vec2 wob=vec2(wave*.033+(corrugation-.5)*.008,(fold-.5)*.006)*smoothstep(0.,.26,under);
 st+=wob*.33;
 st.x+=sin(t+st.y*5.)*.005*smoothstep(.38,.78,st.y);
 vec3 base=texture2D(land,clamp(st,.001,.999)).rgb;
 base=mix(base,vec3(dot(base,vec3(.23,.66,.11))),.27)*vec3(.9,1.,1.09);
 base*=1.065-.302*smoothstep(0.,.32,under);
 float haze=exp(-abs(v.y-wet-.047)*13.);
 float mist=N(vec2(st.x*.47-t*.054,st.y*.81+t*.03))*.6+N(vec2(st.x*.89-t*.065,st.y*2.6))*.4;
 base+=vec3(.84,.91,1.)*(mist*mist*.29+.058)*haze;
 // Additional thin volumetric bands from the opening in the storm.
 float ray=st.x+.265*st.y;
 float rays=N(vec2(ray*1.23+t*.035,.24))*.8+N(vec2(ray*.6,.3+t*.012))*.2;
 base+=vec3(.8,.91,1.)*pow(rays,3.)*.148*smoothstep(.26,.47,st.y)*exp(-9.*abs(ray-.576));
 if(rain>.001){
    vec2 digits=numbers(v);
    base=mix(base*(1.-.57*rain*digits.y),vec3(1.),rain*digits.x);
 }
 vec4 a=texture2D(world,v);
 if(under>0.){
    vec2 uv=v+wob*1.25+vec2(0.,.0014*wave);
    vec4 ref=texture2D(mir,uv);
    ref=mix(ref,.5*(texture2D(mir,uv+vec2(.003,.0005))+texture2D(mir,uv-vec2(.003,.0005))),.45);
    vec3 col=tone(max(ref.rgb,vec3(0.))*.82);
    float amount=clamp(.87-.8*under+wave*.48,.24,.95)*smoothstep(0.,.035,under);
    base=base*(1.-amount*min(1.,ref.a))+amount*col;
    base+=vec3(.09,.12,.16)*max(0.,wave+.03)*smoothstep(.01,.26,under);
 }
 vec3 glow=textureLod(world,v,2.2).rgb*.14+textureLod(world,v,3.9).rgb*.085+textureLod(world,v,5.15).rgb*.066;
 glow=max(glow-vec3(.059),vec3(0.));
 // Tone map the straight colour before re-applying coverage. Retain the glass transmission.
 float cover=clamp(a.a,.065,1.);
 vec3 object=tone(max((a.rgb+glow*.074)/cover,vec3(0.)))*cover;
 vec3 rgb=base*(1.-clamp(a.a,0.,1.))+object;
 // Thin backlit lake mist crosses the foot of the islands.
 float bankHeight=mix(portrait>.5?.196:.258,portrait>.5?.123:.144,signal);
 float vapor=pow(max(.0,mist-.23),1.35)*exp(-abs(bankHeight-under)*28.);
 rgb=mix(rgb,vec3(.68,.756,.848),vapor*.69);
 rgb+=min(vec3(.43),pow(glow,vec3(.73))*.316)*vec3(.78,.91,1.);
 rgb*=1.-.23*pow(length((v-.5)*vec2(1.32,1.18)),2.);
 rgb+=.015*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))))-.5);
 gl_FragColor=vec4(rgb,1.);
}`;
export function optics(renderer){
 const floating=renderer.extensions.has('EXT_color_buffer_float');
 const world=new T.WebGLRenderTarget(1,1,{type:floating?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 const aa=renderer.getContext();
 const formats=aa.getInternalformatParameter(aa.RENDERBUFFER,floating?aa.RGBA16F:aa.RGBA8,aa.SAMPLES);
 const msaa=Array.from(formats).filter(n=>n<=4).pop()||0;
 const mir=new T.WebGLRenderTarget(1,1,{type:world.texture.type});
 const cv=document.createElement('canvas');cv.width=128;cv.height=64;
 const c=cv.getContext('2d');c.fillStyle='black';c.fillRect(0,0,128,64);c.font='bold 51px monospace';c.textAlign='center';c.fillStyle=c.strokeStyle='white';c.lineWidth=1.65;
 for(let i=0;i<2;i++){c.strokeText(String(i),32+64*i,50);c.fillText(String(i),32+64*i,50)}
 // Seeded, so the water and mist look the same on every visit and in the still pictures rendered from this scene.
 const bytes=new Uint8Array(256*256);let seed=9173;for(let i=0;i<bytes.length;i++){seed=seed*16807%2147483647;bytes[i]=seed>>>9}
 const noiseMap=new T.DataTexture(bytes,256,256,T.RedFormat);noiseMap.wrapS=noiseMap.wrapT=T.RepeatWrapping;noiseMap.magFilter=T.LinearFilter;noiseMap.minFilter=T.LinearMipmapLinearFilter;noiseMap.generateMipmaps=true;noiseMap.needsUpdate=true;
 const uni={};for(const [name,value] of Object.entries({world:world.texture,mir:mir.texture,land:null,upright:0,noiseMap,chars:new T.CanvasTexture(cv),dims:new T.Vector2(),pan:new T.Vector2(),time:0,wet:.44,rain:0,travel:0,glass:0,portrait:0,signal:0}))uni[name]={value};
 const post=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2),mirrorCam=new T.PerspectiveCamera();
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:uni,vertexShader:vert,fragmentShader:frag,depthTest:false,depthWrite:false}));quad.frustumCulled=false;post.add(quad);
 // WebGL clears its presented framebuffer when the backing size is written,
 // even for some same-size writes. Never do that after the final render.
 // Keep the visible canvas stable when adapting the internal render targets.
 let tick=0,pending=null;
 function applySize(){
   if(!pending)return;
   const {w,h,scale,display,smooth}=pending;
   pending=null;
   const W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));
   const dw=Math.max(1,Math.round(w*display)),dh=Math.max(1,Math.round(h*display));
   if(renderer.domElement.width!==dw||renderer.domElement.height!==dh){
     renderer.setSize(dw,dh,false);
   }
   // Thin light paths shimmer without multisampling. It is on until the frame time shows it is too heavy (world.js).
   const samples=smooth?msaa:0;
   if(world.samples!==samples){world.dispose();world.samples=samples}
   world.setSize(W,H);
   mir.setSize(Math.max(1,Math.ceil(W*.53)),Math.max(1,Math.ceil(H*.53)));
   uni.dims.value.set(w,h);tick=0
 }
 function dispose(){
    world.dispose();mir.dispose();noiseMap.dispose();uni.chars.value.dispose();
    quad.geometry.dispose();quad.material.dispose()
 }
 return {uni,dispose,world,mir,post,cam,resize(w,h,scale,display=scale,smooth=true){
    if(w>0&&h>0)pending={w,h,scale,display,smooth}
 },
 paint(scene,root,camera,k,base,update){
   applySize();
   if(++tick%2||update){
    mirrorCam.copy(camera);const m=mirrorCam.projectionMatrix.elements;
    // Shorten the reflected field below the waterline to retain both tips in portrait.
    m[5]*=k;m[9]=m[9]*k+(1.-k)*(1.-2.*base);
    mirrorCam.projectionMatrixInverse.copy(mirrorCam.projectionMatrix).invert();
    try{
      root.scale.y=-1;renderer.setRenderTarget(mir);renderer.render(scene,mirrorCam)
    }finally{root.scale.y=1}
   }
   renderer.setRenderTarget(world);renderer.render(scene,camera);
   renderer.setRenderTarget(null);renderer.render(post,cam);
 }}
}
