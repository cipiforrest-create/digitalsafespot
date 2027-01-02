import {DoubleSide,ShaderMaterial,type Texture} from 'three';

// Studio shaders are display-referred. The mirror uses the same response as the
// main camera so narrow reflected highlights don't need a separate bloom pass.
const vertexShader=`
 #ifdef BASALT
 attribute float openness;
 varying float exposure;
 #endif
 varying vec3 p,n,localNormal;
 void main(){
   #ifdef BASALT
   exposure=openness;
   #endif
   p=position;localNormal=normal;
   n=normalMatrix*normal;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const common=`
 #ifdef BASALT
 varying float exposure;
 #endif
 varying vec3 p,n,localNormal;
 uniform sampler2D transmission;
 uniform float refractScene;
 uniform float time,turn,energy,rotation;
 float hash(vec2 q){
   vec3 a=fract(q.xyx*vec3(.1031,.103,.0973));
   a+=dot(a,a.yzx+33.33);
   return fract((a.x+a.y)*a.z);
 }
 float noise(vec2 q){
   vec2 f=fract(q), i=floor(q);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 float band(float x,float width){return exp(-x*x/(width*width));}
 // Broken directional hairlines on the polished faces. Integrate very fine
 // cuts over the pixel footprint so they don't sparkle as the sculpture turns.
 float scoring(vec2 q){
   float row=floor(q.x);
   float seed=hash(vec2(row,4.));
   float d=abs(fract(q.x)-.18-.63*seed-.2*sin(q.y*4.+seed*72.));
   float w=max(.044,.46*fwidth(q.x));
   float lengthwise=abs(fract(q.y+seed*37.)-.5);
   return (1.-smoothstep(0.,w,d))*(1.-smoothstep(.01,.12+.23*seed,lengthwise))*.095/max(.105,w);
 }
 vec3 silver(float l){return vec3(l*.987,l,l*1.019);}
 float strip(float d,float w){float aa=max(.0001,fwidth(d)*.5);return 1.-smoothstep(w-aa,w+aa,abs(d));}
 // A curved studio reflector flanked by dark flags and slender vertical light cards.
 float studioLight(vec3 R){
   float s=R.x+.13*R.y;
   float t=R.y-.17*R.x;
   float l=.055+.25*smoothstep(-.25,.86,t);
   l+=.53*band(t-.53,.21)+.34*band(t+.55,.13);
   l*=1.-.8*band(s-.38,.22);
   l+=.72*band(s+.49,.105)+.85*band(s-.7,.041);
   return l+.65*band(t+.21,.019)+.5*band(t-.81,.06);
 }
`;

export function studio(transmission:Texture){
 const uniforms={time:{value:0},turn:{value:0},energy:{value:0},rotation:{value:0},transmission:{value:transmission},refractScene:{value:0}};
 const finish=(body:string,glass=false)=>new ShaderMaterial({uniforms,vertexShader,
  side:DoubleSide,transparent:glass,depthWrite:!glass,
  fragmentShader:common+'void main(){vec3 N=normalize(n);vec3 L=normalize(localNormal);'+body+'}'});
 const brushed=finish(`
   float y=abs(p.y);
   // Match the grain to the two chevrons at their miter joint.
   float seam=p.x+.814*y-.59;
   float arm=seam<0.?-1.:1.;
   float across=p.x*.775-arm*y*.631;
   float along=p.x*arm*.631+y*.775;
   float phase=along+arm*turn*.56+sign(p.y)*arm*.14;
   float rim=abs(L.z);
   float l;
   if(rim>.995){
    // Black chrome reflects a dark studio. A pair of long softboxes skim
    // the rolled edges, leaving the centre of each arm nearly black.
    float u=across*arm;
    float card=phase-2.22+u*.74;
    float roll=u+.44-.027*sin(phase*2.1)-.052*sin(turn);
    float grain=(noise(vec2(across*115.,along*2.2))-.5)*.034;
    grain+=(hash(gl_FragCoord.xy)-.5)*.012;
    l=.026+.064*band(u-.29,.21)+.055*band(card,.74);
    l+=.14*band(card,.23)*(.26+.74*smoothstep(-.22,.45,u));
    l+=(.24*band(roll,.077)+.42*band(roll,.016))*band(phase-1.89,1.16);
    l+=.32*band(u-.445,.054)*band(phase-2.56,.81);
    l+=.12*band(phase-3.39,.13)+grain*(.49+l*2.);
    // The worn centre catches the backlight, leaving deep black at the tips.
    float centre=band(length(p.xy-vec2(.08,.13)),.92);
    vec2 tool=vec2(across,along);
    float cuts=scoring(tool*vec2(13.,.53))+.61*scoring(vec2(along+.19*across,across)*vec2(16.,1.24));
    cuts+=.59*scoring(vec2(p.x-.6*p.y,p.y)*vec2(22.,2.7));
    float scuff=noise(p.xy*38.)*.62+noise(p.xy*83.)*.38;
    l+=centre*(.044+.23*scuff*scuff)+cuts*(.086+.31*centre+.21*l)*(.17+1.56*scuff);
    l+=.29*band(u+.453,.117)*band(along-.62,.69);
    l*=1.-.7*band(p.y+2.45,.115);
    // Thin burnished edge at the meeting of the face and the bevel.
    float edge=min(2.42-y,min(.59+.814*y-abs(p.x),abs(p.x)+.59-.814*y));
    l+=strip(edge,.008)*.38;
    l+=strip(p.y,.006)*.34;
    float joint=1.-smoothstep(.67,.76,y);
    l+=joint*(.88*strip(seam,.013)+.25*band(seam,.04)+.08*band(seam,.15));
    l+=.085*energy*band(along-3.65*energy,.17);
   }else{
    // A narrower specular lobe catches the studio cards on the diamond-cut
    // chamfer. The deep sidewalls remain dark at the inside corners.
    vec3 R=reflect(normalize(vec3(.048*p.x,.058*p.y,-1.)),N);
    float sweep=p.x*.58+p.y*.97+turn*1.45+R.x*1.1;
    float grain=(noise(vec2(p.z*210.,along*3.))-.5)*.049;
    if(rim>.1){
     float b=abs(p.z)-.515;
     l=.082+.51*studioLight(R)+.29*band(sin(sweep*1.6),.55);
     l+=.44*band(sin(sweep*1.6+.05),.16)+.39*strip(b-.109,.009)+.27*strip(b,.007);
     l+=abs(L.y)*.12;
    }else{
     float ao=smoothstep(0.,.67,y);
     float sideLight=p.y+.44*p.z+.68*turn;
     float gradient=.26*band(sideLight-1.93,.57)+.33*band(sideLight+1.75,.59);
     l=(.038+.24*studioLight(R)+gradient+.32*band(sweep+1.8,.16))*(.4+.6*ao);
     if(L.y>.98)l+=.15+.39*band(abs(p.x+turn)-1.75,.36);
     l+=grain+.16*strip(abs(p.z)-.51,.01);
    }
    l*=1.-.46*band(p.y+2.54,.14);
   }
   gl_FragColor=vec4(mix(vec3(.87,.95,1.1),vec3(1.),smoothstep(.1,.95,l))*l,1.);
 `);
 const alloy=finish(`
   vec3 R=reflect(normalize(vec3(p.xy*.16,-1.)),N);
   float l=studioLight(R)+.28*pow(max(0.,1.-abs(N.z)),4.);
   l+=.025*sin(p.y*410.)+.035*noise(p.xy*235.);
   gl_FragColor=vec4(silver(l),1.);
 `);
 const shell=finish(`
   vec3 R=reflect(vec3(0.,0.,-1.),N);
   float l=.016+.18*studioLight(R);
   float canopy=smoothstep(.56,.59,R.y-R.x*.17)*(1.-smoothstep(.33,.67,abs(R.x-.29)));
   l+=canopy*(.91-.33*abs(R.x))+.67*band(R.x+.78,.062);
   l+=.66*band(R.x-.58,.15)*band(R.y+.43,.47)+.34*band(R.y+.76,.18);
   l+=.37*band(N.z,.12);
   gl_FragColor=vec4(silver(l),1.);
 `);
 const interior=finish(`
   if(gl_FrontFacing)discard;
   gl_FragColor=vec4(silver(.012+.075*band(N.z,.38)),1.);
 `);
 const bearing=finish(`
   float a=atan(p.z,p.x);
   float l=.065+.51*pow(abs(cos(a+.53)),6.)+.37*band(sin(a-.7),.14);
   gl_FragColor=vec4(silver(l+.32*band(length(p.xz)-.054,.004)),1.);
 `);
 const crystalSource=`
   vec3 I=normalize(vec3(p.xy*.25,-1.));
   vec3 R=reflect(I,N);
   float fresnel=pow(1.-clamp(abs(dot(I,N)),0.,1.),3.);
   float s=p.x*.86+p.y*.39+N.x*.35+turn*.085;
   float light=studioLight(R);
   float card=.22*band(s-.265,.085)+.38*band(s+.29,.016);
   // Concentrate a soft highlight where a rounded glass edge turns across
   // a few screen pixels. The flat panes stay clear at the same exposure.
   float bevel=smoothstep(.095,.48,length(fwidth(L)));
   float rim=pow(1.-abs(N.z),.65);
   float stripLight=band(R.x+.64,.085)+.77*band(R.x-.82,.032);
   float l=.028+.21*light+card+.22*fresnel+bevel*(.53+.31*light);
   l+=stripLight*.44+.22*band(R.y-.73,.11)+.15*rim;
   float a=(.19+.17*light+.49*rim+card*.47+bevel*.44+stripLight*.37)*(gl_FrontFacing?1.:.47);
   // A thick optical wall reflects a second image at its inside surface.
   // Use the two nearest planes so the cut follows all twelve cube edges.
   #ifdef CUBE
    vec3 d=.199-abs(p);
    float edge=max(min(d.x,d.y),min(max(d.x,d.y),d.z));
    float wall=1.-smoothstep(.023,.038,edge);
    float caustic=band(edge-.033,.0045)+.76*band(edge-.012,.005);
    float gleam=band(p.y+.31*p.x+.46*p.z-.135,.103);
    l=l*.64+wall*(.13+.45*gleam+.23*light)+caustic*.38;
    a+=.36*wall+.29*caustic;
   #endif
   #ifdef PRISM
    // Distance along a hexagonal facet, in the shaft's local coordinates.
    float facet=dot(vec2(L.z,-L.x),p.xz);
    float flank=smoothstep(.031,.071,abs(facet));
    float streak=band(facet-.052,.009)+.53*band(facet+.064,.005);
    float diagonal=band(p.y+facet*3.1+L.x*.25,.126);
    l+=.47*streak+.45*diagonal*flank+.29*band(abs(p.y)-.49,.014);
    a+=.37*streak+.32*flank;
   #endif
   vec3 transmitted=vec3(0.);
   if(refractScene>.5&&gl_FrontFacing){
    vec2 uv=gl_FragCoord.xy/vec2(textureSize(transmission,0))*0.5;
    vec3 bent=refract(I,N,1./1.52);
    vec2 offset=bent.xy*vec2(.023,.038);
    transmitted=texture2D(transmission,clamp(uv+offset,vec2(.001),vec2(.999))).rgb;
    l+=.12*band(s+.34,.043)+.27*fresnel;
    gl_FragColor=vec4(mix(transmitted*vec3(.54,.56,.6),silver(l),min(.97,a)),.47+.46*min(1.,rim+bevel));
   }else gl_FragColor=vec4(silver(l),min(.91,a));
 `;
 const crystal=finish(crystalSource,true);
 const cubeGlass=finish(crystalSource,true),prismGlass=finish(crystalSource,true);
 cubeGlass.defines.CUBE=1;prismGlass.defines.PRISM=1;
 const basalt=finish(`
   vec2 q=vec2(atan(p.z,p.x)+.68*p.y,p.y-.23*length(p.xz));
   float broad=noise(q*11.);
   float mid=noise(q*41.);
   float fine=noise(q*132.);
   float seam=noise(q*vec2(6.,8.)+mid*.29+fine*.085)-.49;
   float light=max(0.,dot(N,normalize(vec3(-.73,.65,.18))));
   float facet=max(0.,dot(N,normalize(vec3(.78,.52,.28))));
   float stone=.42*broad+.34*mid+.24*fine;
   float l=.045+stone*stone*(.25+light*.97+facet*.42);
   l+=.13*band(seam-.064,.025)*(.4+light)+.08*(hash(gl_FragCoord.xy)-.5);
   l+=.135*band(p.y+.043,.038)*(.4+mid);
   l*=1.-.86*band(seam,.039);
   l*=.16+.84*smoothstep(-.36,-.058,p.y);
   l*=.04+.96*smoothstep(.12,.8,exposure);
   gl_FragColor=vec4(silver(l),1.);
 `);
 // Shadow at the bottom of each split is baked into the sculpted ledges.
 basalt.defines.BASALT=1;
 // The plinth and the smaller shelves have different contact footprints.
 const top=(hero:boolean)=>finish(`
   float r=length(p.xz);
   float l=.057+.26*band(p.x-.12,.21)+.17*band(p.x+.62,.12);
   l+=.23*band(r-.986,.011)+.039*(noise(p.xz*115.)-.5)+.026*(noise(p.xz*26.)-.5);
   float vein=noise(p.xz*3.3+noise(p.xz*19.)*.12+noise(p.xz*71.)*.028)-.51;
   l*=1.-.76*band(vein,.013)*smoothstep(.61,.98,r);
   l+=.14*band(vein-.018,.008)*smoothstep(.53,.99,r);
   ${hero?`
   vec2 feet=mat2(cos(rotation),sin(rotation),-sin(rotation),cos(rotation))*p.xz;
   float d=length(max(abs(vec2(abs(feet.x)-.57,feet.y))-vec2(.198,.155),0.));
   l+=.44*band(abs(feet.x)-.582,.12)*smoothstep(.03,.28,feet.y);
   l+=.54*band(abs(feet.x)-.736,.028)*smoothstep(.1,.33,feet.y);
   l*=.19+.81*smoothstep(.0,.11,d);
   `:`
   l+=.34*band(p.x-.55,.09)+.28*band(p.x+.31,.043);
   l*=.32+.68*smoothstep(.16,.86,r);
   `}
   gl_FragColor=vec4(silver(l),1.);
 `);
 return {brushed,alloy,shell,interior,bearing,crystal,cubeGlass,prismGlass,
  glass:[crystal,cubeGlass,prismGlass],basalt,obsidian:top(false),plinth:top(true),uniforms};
}

export function lakeMaterial(lake:Texture,mirror:Texture){
 return new ShaderMaterial({depthWrite:false,depthTest:false,
  uniforms:{lake:{value:lake},mirror:{value:mirror},time:{value:0},drift:{value:0},focus:{value:0},aspect:{value:1}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:common+`
   uniform sampler2D lake,mirror;
   uniform float drift,focus,aspect;
   varying vec2 v;
   void main(){
    float y=v.y-.55;
    vec2 uv=vec2(.5+(v.x-.5)*min(.98,aspect*.56)+drift,.418+y*(y>0.?1.21:.74));
    float water=1.-smoothstep(.49,.55,v.y);
    vec3 col=texture2D(lake,uv).rgb;
    if(water>0.){
     // Horizontal capillary waves superposed on a longer, slow swell. The
     // farther ripples subtend less screen space at the shoreline.
     float depth=smoothstep(0.,.54,-y);
     vec2 q=vec2(v.x*aspect*17.,log(1.+max(0.,-y)*4.)*174.);
     float a=noise(q+vec2(time*.47,time*.81))-.5;
     float b=noise(q*2.53-vec2(time*.39,time*.97))-.5;
     float c=noise(q*vec2(.53,.41)+vec2(0.,time*.45))-.5;
     vec2 wave=vec2(.008*a+.003*b,.03*a+.021*b+.016*c)*(.31+depth)*water;
     vec4 refl=texture2D(mirror,v+wave);
     vec4 blur=texture2D(mirror,v-wave*.81);
     refl=mix(refl,blur,.32+depth*.15);
     float glimmer=max(0.,a*.89+b*.48+c*.27);
     // Let the reflection dissolve into the lake before it reaches the
     // foreground exhibits. Compress bright glass and ring highlights.
     float fresnel=mix(.28,.085,depth)+.045*glimmer;
     vec3 base=texture2D(lake,uv+wave*.33).rgb;
     // Preserve a continuous dark waterline under each stone.
     vec3 lakeColor=base*(.46-.29*refl.a)+vec3(.012+.018*a);
     lakeColor+=fresnel*refl.rgb/(1.+1.18*refl.rgb)+.061*glimmer*glimmer;
     col=mix(col,lakeColor,water);
    }
    col+=vec3(.066,.07,.078)*band(v.y-.55,.064);
    gl_FragColor=vec4(col*(1.-focus*.36),1.);
   }`});
}
