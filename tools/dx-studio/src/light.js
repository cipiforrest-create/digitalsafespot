// Shaders. Linear light, area softboxes, one shadowed key, normal detail and filmic output.
const vert=`
precision highp float;
attribute vec3 p;
attribute vec3 anchor;
attribute vec3 n;
attribute vec2 uv;
attribute vec3 tag;
uniform float locked;
uniform highp float pass;
uniform highp vec3 angles,sun;
uniform vec4 viewport;
uniform float extend;
varying vec3 normal,view,position,localN,lightPosition;
varying vec2 tex;
varying float ao,m;
vec3 spin(vec3 p){
 vec3 a=cos(angles),b=sin(angles);
 p.yz=mat2(a.z,b.z,-b.z,a.z)*p.yz;
 p.xz=mat2(a.x,-b.x,b.x,a.x)*p.xz;
 p.yz=mat2(a.y,b.y,-b.y,a.y)*p.yz;
 return p;
}
void main(){
 position=mix(p,anchor,locked);
 localN=n;tex=uv;m=tag.y;ao=tag.x;
 vec3 P;
 if(pass>1.5){
  // The ground only follows the camera pitch.
  float a=cos(angles.y),b=sin(angles.y);
  P=vec3(p.x,a*p.y-b*p.z,b*p.y+a*p.z);normal=vec3(0.,a,b);position=p;
 }else{
  normal=spin(n);P=spin(p+vec3(0.,extend*tag.z*.395,0.));
 }
 vec3 T=normalize(cross(vec3(0.,1.,0.),sun));
 lightPosition=vec3(dot(P,T),dot(P,cross(sun,T)),-dot(P,sun))*.231;
 if(pass>.5&&pass<1.5){gl_Position=vec4(lightPosition,1.);return;}
 view=vec3(0.,0.,17.)-P;
 float w=1.-P.z/17.;
 gl_Position=vec4(P.xy*viewport.xy+viewport.zw*w,-P.z*.16,w);
}`;
const frag=`
precision highp float;
varying vec3 normal,view,position,localN,lightPosition;
varying vec2 tex;
varying float ao,m;
uniform vec3 body,tone;
uniform highp vec3 angles,sun;
uniform float glow,kind,mapped,shadowed,texel,strength;
uniform highp float pass;
uniform sampler2D shadowMap,samples,detail;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float lum(vec3 a){return dot(a,vec3(.2126,.7152,.0722));}
float sq(float x){return x*x;}
float rand(vec2 q){
 vec3 h=fract(q.xyx*vec3(.1291,.1030,.0973));h+=dot(h,h.yzx+31.32);return fract((h.x+h.y)*h.z);
}
vec3 spin(vec3 p){
 vec3 a=cos(angles),b=sin(angles);
 p.yz=mat2(a.z,b.z,-b.z,a.z)*p.yz;
 p.xz=mat2(a.x,-b.x,b.x,a.x)*p.xz;
 p.yz=mat2(a.y,b.y,-b.y,a.y)*p.yz;
 return p;
}
vec3 unspin(vec3 p){
 vec3 a=cos(angles),b=sin(angles);
 p.yz=mat2(a.y,-b.y,b.y,a.y)*p.yz;
 p.xz=mat2(a.x,b.x,-b.x,a.x)*p.xz;
 p.yz=mat2(a.z,-b.z,b.z,a.z)*p.yz;
 return p;
}
vec3 swatch(vec2 cell,vec2 p){
 vec2 q=1.-abs(fract(p*.5)*2.-1.);
 return lin(texture2D(samples,cell*.5+.012+q*.476).rgb);
}
// Shadow depth packed in two bytes, compared before it is filtered.
float hit(vec2 at,float z){
 return step(z,dot(texture2D(shadowMap,at).rg,vec2(1.,1./255.)));
}
float tap(vec2 at,float z){
 vec2 q=at/texel-.5,f=fract(q),b=(floor(q)+.5)*texel;
 vec4 v=vec4(hit(b,z),hit(b+vec2(texel,0.),z),hit(b+vec2(0.,texel),z),hit(b+vec2(texel),z));
 return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);
}
float sunlight(vec3 N,float soft){
 vec3 T=normalize(cross(vec3(0.,1.,0.),sun)),B=cross(sun,T);
 float d=max(dot(N,sun),0.);
 vec3 p=(lightPosition+vec3(dot(N,T),dot(N,B),0.)*.231*(.012+.02*(1.-d)))*.5+.5;
 if(abs(p.x-.5)>.49||abs(p.y-.5)>.49)return 1.;
 float z=p.z-.0011-.0009*(1.-d);
 // Contact shadows stay crisp; distant blockers widen the penumbra.
 float gap=0.,hits=0.;
 for(int i=0;i<5;i++){
  float a=float(i)*2.4;vec2 o=vec2(cos(a),sin(a))*float(i)*.0021*soft;
  float q=dot(texture2D(shadowMap,p.xy+o).rg,vec2(1.,1./255.));
  if(q<z){gap+=z-q;hits+=1.;}
 }
 float r=clamp(hits>0.?gap/hits*.105:0.,.00055,.0062)*soft;
 float turn=6.283*fract(52.983*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
 vec2 e=vec2(cos(turn),sin(turn));float v=tap(p.xy,z);
 for(int i=1;i<13;i++){
  float a=float(i)*2.39996,s=sqrt(float(i)/12.5)*r;
  vec2 o=vec2(cos(a),sin(a))*s;v+=tap(p.xy+vec2(o.x*e.x-o.y*e.y,o.x*e.y+o.y*e.x),z);
 }
 return v/13.;
}
float panel(vec3 r,vec3 d,vec3 side,vec2 w,float s){
 vec3 z=normalize(d),x=normalize(cross(z,side)),y=cross(z,x);
 float v=dot(z,r);
 vec2 q=abs(vec2(dot(x,r),dot(y,r)))/max(.02,v),a=smoothstep(w-vec2(s*.5),w+vec2(s),q);
 vec2 g=w/(w+.55*s);
 return (1.-a.x)*(1.-a.y)*smoothstep(.02,.2,v)*g.x*g.y;
}
vec3 sky,horizon,ground,keyTint;float room,facingCard=0.;
void setting(){
 room=step(4.5,kind)*(1.-step(5.5,kind))+step(6.5,kind);
 float warm=step(.5,kind)*(1.-step(1.5,kind))+step(3.5,kind)*(1.-step(4.5,kind));
 sky=mix(mix(vec3(.135,.165,.215),vec3(.235,.165,.105),warm),vec3(.60,.52,.43),room);
 horizon=mix(mix(vec3(.050,.062,.085),vec3(.098,.060,.034),warm),vec3(.41,.335,.265),room);
 ground=mix(mix(vec3(.020,.022,.026),vec3(.050,.027,.014),warm),vec3(.215,.165,.12),room);
 keyTint=mix(mix(vec3(1.,.97,.93),vec3(1.,.90,.77),warm),vec3(1.,.87,.70),room);
 if(kind>6.5){keyTint=vec3(1.,.935,.86);sky=vec3(.55,.53,.50);horizon=vec3(.38,.345,.305);}
}
vec3 surround(vec3 r,float rough,float seen){
 float s=.03+rough*.82,h=r.y;
 vec3 c=mix(ground,horizon,smoothstep(-.42-rough*.5,.02+rough*.3,h));
 c=mix(c,sky,smoothstep(-.05-rough*.5,.85+rough*.2,h));
 float cam=kind>6.5?1.:-1.;
 float key=panel(r,vec3(.80*cam,.62,.72),vec3(0.,1.,0.),vec2(.30,.72),s);
 float top=panel(r,vec3(.12,1.,.34),vec3(1.,.1,0.),vec2(.34,.95),s);
 float edge=panel(r,vec3(-.96*cam,.32,-.16),vec3(0.,1.,0.),vec2(.19,1.42),s*.78);
 float kick=panel(r,vec3(.98*cam,.14,-.60),vec3(0.,1.,.07),vec2(.12,1.10),s*.68);
 float strip=panel(r,vec3(-.42*cam,.78,.56),vec3(0.,1.,0.),vec2(.09,1.25),s*.65);
 float card=panel(r,vec3(-.52*cam,.02,.93),vec3(.1,.96,0.),vec2(.28,1.22),s);
 float k=mix(1.,.64,room);
 c+=keyTint*(5.5*key*mix(1.,seen,.6)+3.1*top+1.35*strip)*k;
 c+=mix(vec3(.72,.88,1.04),vec3(1.,.84,.66),room)*(3.5*edge+3.9*kick)*k;
 c*=1.-.60*card*(1.-.5*rough);
 if(facingCard>0.)c+=keyTint*facingCard*(.58+.42*smoothstep(-.35,.45,r.y-r.x*.6))*smoothstep(.70,.97,r.z);
 return c;
}
float height(vec2 st,vec3 pick){return dot(texture2D(detail,st).rgb,pick);}
vec3 bump(vec3 N,vec2 st,vec3 pick,float amp){
 vec2 a=dFdx(st),b=dFdy(st);
 float h=height(st,pick),hx=height(st+a,pick)-h,hy=height(st+b,pick)-h;
 vec3 px=dFdx(-view),py=dFdy(-view),u=cross(py,N),v=cross(N,px);
 float det=dot(px,u);
 vec3 g=(det<0.?-1.:1.)*(hx*u+hy*v);
 return normalize(abs(det)*N-amp*g+N*1e-9);
}
vec2 brdf(float nv,float rough){
 vec4 r=rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);
 float a=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;
 return vec2(-1.04,1.04)*a+r.zw;
}
vec3 film(vec3 c){
 c=max(c,vec3(0.));
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 return pow(clamp(c,0.,1.),vec3(1./2.2));
}
// Light that leaves the back of the flacon: a warm wall with a soft pool of light above dark wood.
vec3 behind(vec3 d){
 float pool=exp(-dot(d.xy-vec2(-.12,.10),d.xy-vec2(-.12,.10))*5.5);
 vec3 c=vec3(.125,.066,.030)+vec3(2.3,1.42,.78)*pool;
 c=mix(vec3(.10,.043,.018),c,smoothstep(-.42,-.10,d.y));
 return c+keyTint*2.1*panel(d,vec3(-.84,.25,-.5),vec3(0.,1.,0.),vec2(.12,1.),.12);
}
void main(){
 float mist=rand(gl_FragCoord.xy)-.5;
 if(pass>1.5){
  setting();
  vec2 q=(position.xz-tex)/vec2(ao,m);
  float fade=1.-smoothstep(.30,1.,length(q));
  float shade=(1.-sunlight(vec3(0.,1.,0.),1.6))*fade;
  gl_FragColor=vec4(vec3(.012,.009,.008)*shade*strength,shade*strength+mist*.004*fade);return;
 }
 if(pass>.5){
  if(m>27.5)discard;
  float d=gl_FragCoord.z;
  gl_FragColor=vec4(floor(d*255.)/255.,fract(d*255.),0.,1.);return;
 }
 setting();
 vec3 N=normalize(normal),V=normalize(view),G;
 if(dot(N,V)<0.)N=-N;
 G=N;
 vec3 base=lin(body),second=lin(tone),emit=vec3(0.),cross0=vec3(0.);
 float metal=0.,rough=.5,f0=.04,sheen=0.,coat=0.,coatRough=.05,open=ao,comb=0.,wrap=0.;
 vec2 q=position.xy;float rad=length(q);
 if(m<.5){                                         // anodised or painted alloy
  metal=1.;rough=.34;base=base*.82+.02;
  if(kind>5.5){base=base*1.28+.05;rough=.30;coat=.72;coatRough=.07;}
  else{
   rough+=.04*(height(vec2(tex.x*3.4,tex.y*1.6),vec3(0.,0.,1.))-.5);
   if(kind<.5){
    vec2 cupD=position.yz-vec2(-.80,0.);
    float cupR=length(cupD);
    if(abs(localN.x)>.35&&cupR>.03){
     comb=.26;cross0=spin(vec3(0.,-cupD.y/cupR,cupD.x/cupR));
     base*=.90+.10*rand(vec2(floor(cupR*360.),5.));
    }
   }
  }
 }else if(m<1.5||abs(m-4.)<.45){                    // knitted textile and welt
  base=second*(m>3.5?.42:.94);rough=.94;sheen=.62;wrap=.2;
  vec2 st=kind>1.5?position.xy*1.9:tex*vec2(3.1,2.7);
  if(kind>1.5)base=base*1.6+.028;
  float h=height(st,vec3(0.,1.,0.));
  N=bump(N,st,vec3(0.,1.,0.),.0068);base*=.68+.48*h;
 }else if(m<2.5){                                  // polished steel
  base=mix(vec3(.82,.81,.79),lin(body),.14);metal=1.;rough=kind>1.5&&kind<2.5?.085:.11;
 }else if(m<3.5){base=vec3(.011);rough=.55;}       // shadow gaps and rubber
 else if(m<5.5){                                   // brass and gold plate
  base=vec3(.96,.65,.32);metal=1.;rough=kind>6.5?.25:kind>2.5&&kind<3.5?.10:.13;
  if(kind>2.5&&kind<4.5&&position.z>.6)facingCard=kind<3.5?1.05:.88;
 }else if(m<6.5){                                  // deep gloss enamel
  rough=.36;coat=1.;
  coatRough=kind>.5&&kind<1.5?max(.042,min(.24,length(fwidth(N))*.12)):.035;
 }else if(m<7.5){                                  // opal diffuser
  base=vec3(.82,.79,.72);rough=.38;wrap=.42;
  float core=max(dot(N,V),0.);
  emit=mix(vec3(2.8,1.55,.58),vec3(2.65,2.05,1.25),core)*glow*(.58+.42*core);
 }else if(m<9.5){                                  // moulded polymer
  base=vec3(.021,.0215,.023);rough=.56;
  if(kind>1.5&&kind<2.5&&abs(position.z)<.46&&abs(position.x)<.99&&abs(position.y)<1.24){base=vec3(.062,.064,.068);rough=.8;sheen=.5;}
  N=bump(N,position.xy*3.4+position.zz*2.7,vec3(1.,0.,0.),.0016);
 }else if(m<10.5){base*=kind<.5?.08:.16;metal=kind<.5?.88:.8;rough=kind<.5?.26:.34;}
 else if(m<11.5){base=mix(base,vec3(.12),.35)*.9;metal=1.;rough=.31;}
 else if(m<12.5){                                  // luggage shell: textured polycarbonate
  rough=.33;metal=.44;coat=.48;coatRough=.14;base=base*1.12;
  N=bump(N,position.xy*3.2,vec3(1.,0.,0.),.0006);
 }else if(m<13.5){                                 // sunburst dial
  vec2 c=q;float r=rad;
  bool small=q.y<-.228&&length(q+vec2(0.,.435))<.198;
  if(small){c.y+=.435;r=length(c);}
  vec2 t=c/max(r,.001);
  float a=atan(t.y,t.x),line=rand(vec2(floor(a*(small?150.:620.)),3.));
  metal=1.;rough=.32;coat=.46;coatRough=.045;
  base=pow(base,vec3(.92))*(1.58+.52*(line-.5));
  if(small){float g=.5+.5*cos(r*330.);comb=0.;base*=.62+.34*g;rough=.38;}
  else{comb=1.12;rough=.25;cross0=spin(vec3(-t.y,t.x,0.));}
  open*=1.-.55*smoothstep(.70,.862,rad);
 }else if(m<14.5){                                 // full-grain leather
  base=second;rough=.47;f0=.045;
  if(kind>2.5&&kind<3.5){
   float inside=step(.5,tex.y)*step(.001,tex.x);
   vec2 st=vec2(position.x*1.06,tex.x*8.45);
   float h=height(st*1.2,vec3(1.,0.,0.));
   vec3 hide=swatch(vec2(0.),vec2(position.x*.9+.45,tex.x*7.6+.2));
   base=mix(second*1.18*(.58+hide.r*8.5),vec3(.40,.215,.115)*(.86+hide.r*2.6),inside);
   base*=.64+.50*h;
   N=bump(N,st*1.2,vec3(1.,0.,0.),mix(.0085,.003,inside));
   rough=mix(.48-.09*h,.72,inside);coat=mix(.18,0.,inside);coatRough=.34;
   base*=1.-.34*smoothstep(.41,.465,abs(position.x));
  }
 }else if(m<15.5){                                 // porcelain, enamel, paper
  base=vec3(.80,.745,.645);rough=.30;coat=kind>6.5?.8:0.;coatRough=.12;wrap=.1;
  if(kind>3.5&&kind<4.5){base=vec3(.86,.80,.70);rough=.56;N=bump(N,position.xy*2.3,vec3(0.,0.,1.),.00055);}
 }else if(m<16.5){                                 // oiled walnut
  vec3 w=position;float id=0.;vec2 st;
  if(kind>6.5){
   id=floor((w.x+2.223)/.5605);
   st=vec2((w.x+w.z*.9)*1.02+id*.37,w.y*.40+id*.29+w.z*.13);
   if(abs(localN.y)>.7)st=vec2(w.z*1.05+.3,w.x*.40+w.y*3.);
  }else st=vec2(w.y*1.9+w.z*.7+.4,w.x*.42+w.z*.3+.2);
  vec3 wood=swatch(vec2(0.,1.),st);
  float g=lum(wood);
  base=mix(vec3(.215,.112,.055),mix(vec3(g),wood,kind>6.5?.48:.60)*(kind>6.5?vec3(1.56,1.60,1.64):vec3(1.55,1.62,1.75))*(.94+.08*sin(id*2.7)),mapped);
  if(kind<6.)base*=1.12;
  rough=.48-.52*g;f0=.044;coat=.18;coatRough=.26;
 }else if(m<17.5){                                 // honed marble
  vec2 st=vec2(position.x*.40+.33,position.y*.52+position.z*.45+.31);
  vec3 slab=swatch(vec2(1.),st);
  base=mix(vec3(.72,.70,.66),slab*vec3(1.02,1.,.965),mapped);rough=.24;coat=.35;coatRough=.08;
 }else if(m<18.5){                                 // linen upholstery
  base*=1.04;rough=.94;sheen=.44;wrap=.24;
  vec3 a=abs(localN);
  vec2 st=(a.x>a.y&&a.x>a.z?position.zy:a.y>a.z?position.xz:position.xy)*2.35;
  float h=height(st,vec3(0.,1.,0.)),slub=height(st*vec2(.12,.5)+.2,vec3(0.,0.,1.));
  N=bump(N,st,vec3(0.,1.,0.),.0042);
  base*=(.76+.34*h)*(.92+.16*slub);
  base=mix(base,base*vec3(1.07,.99,.88),smoothstep(.45,.8,slub));
 }else if(m<19.5){                                 // satin framework
  base=second*.9;metal=1.;rough=.27;
  if(kind>3.5&&kind<4.5){base=vec3(.016,.013,.011);metal=0.;rough=.33;coat=.7;coatRough=.10;}
  if(kind>5.5){base=mix(base,vec3(.76),.42);rough=.12;}
 }else if(m<20.5){base=vec3(.62,.015,.009);rough=.28;coat=1.;coatRough=.035;}
 else if(m<22.5){rough=.03;}
 else if(m<23.5){base=vec3(.0095,.010,.0115);rough=.10;coat=.5;coatRough=.04;} // black glass
 else if(m<24.5){                                  // matt lacquer fronts
  rough=.40;f0=.045;base*=.97;coat=.14;coatRough=.28;
 }else if(m<25.5){                                 // boucle
  base=second*1.05;rough=.96;sheen=.88;wrap=.26;
  vec2 st=position.xy*1.25+position.z*.31;
  float h=height(st,vec3(0.,0.,1.));
  N=bump(N,st,vec3(0.,0.,1.),.010);base*=.68+.44*h;
 }else if(m<26.5){base=vec3(.52,.235,.095);rough=.74;sheen=.4;wrap=.2;}
 else if(m<27.5){                                  // brushed steel
  base=vec3(.60,.605,.615);metal=1.;rough=.27;
  if(kind>2.5&&kind<3.5&&position.z<.6){base=vec3(.90,.60,.30);rough=.24;}
  if(kind<6.5&&abs(localN.z)>.7&&kind>2.5){
   vec2 t=q/max(rad,.001);comb=kind>5.5?.55:.40;cross0=spin(vec3(t,0.));
   base*=.86+.14*rand(vec2(floor(rad*520.),7.));
  }else if(kind>6.5){comb=.22;cross0=vec3(0.,1.,0.);}
 }else{                                            // sapphire crystal
  float nv=max(dot(N,V),0.),F=.048+.952*pow(1.-nv,4.8);
  vec3 ar=mix(vec3(1.),vec3(.58,.76,1.08),pow(1.-nv,2.2));
  vec3 c=surround(reflect(-V,N),.015,1.)*F*ar;
  float a=clamp(.012+F*.48,0.,.78);
  c+=vec3(.24,.34,.48)*.012;
  gl_FragColor=vec4(film(c*1.04)*.96,a);return;
 }
 if(kind>5.5&&kind<6.5){if(m>10.5&&m<11.5){base*=.8;rough=.42;}open=mix(open,1.,.28);}
 if(kind<.5&&m>5.5&&m<19.)rough=max(rough,.2);
 float nv=clamp(dot(N,V),.001,1.),nl=dot(N,sun);
 float seen=shadowed>.5?sunlight(G,1.):1.;
 seen*=smoothstep(-.02,.10,dot(G,sun));
 if(room>.5&&kind<6.)seen*=.80+.20*smoothstep(-.25,.25,sin(lightPosition.x*17.+lightPosition.y*4.5+.6));
 open=clamp(open,0.,1.);
 float hollow=pow(open,1.75);
 // Diffuse light: soft surroundings, the shadowed key, a cool or warm bounce and a back light.
 vec3 amb=mix(ground*1.35,mix(horizon,sky,.55)*1.22,.5+.5*N.y);
 amb+=horizon*.35*max(N.z,0.);
 float key=max((nl+wrap)/(1.+wrap),0.);
 vec3 E=amb*mix(vec3(hollow),pow(vec3(hollow),1.-.45*base),.8);
 E+=keyTint*key*seen*mix(1.52,1.20,room);
 float cam=kind>6.5?1.:-1.;
 E+=mix(vec3(.60,.76,1.),vec3(1.,.80,.60),max(room,step(3.5,kind)*(1.-step(4.5,kind))))*max(dot(N,normalize(vec3(-.95*cam,.25,.35)))*.8+.2,0.)*.20*hollow;
 float bent=1.-abs(nv);
 vec3 R=reflect(-V,N);
 vec3 F0=mix(vec3(f0),base,metal);
 vec2 k=brdf(nv,rough);
 vec3 mirror;
 if(comb>0.){
  mirror=vec3(0.);
  for(int i=-3;i<4;i++){
   float w=float(i)/3.;
   mirror+=surround(reflect(-V,normalize(N+cross0*comb*w)),rough*.75,seen)*(1.-.32*w*w);
  }
  mirror/=5.99;
 }else mirror=surround(R,rough,seen);
 float shut=clamp(pow(nv+open,exp2(-12.*rough-1.))-1.+open,0.,1.);
 shut=mix(shut,1.,.12)*smoothstep(-.35,.12,dot(R,G));
 vec3 color=base*(1.-metal*(1.-.62*(kind<.5?.55:1.)*smoothstep(.18,.5,rough)))*E*(1.-k.y*.5)+mirror*(F0*k.x+k.y*(metal>.5?1.:1.-rough*.7))*shut;
 color+=base*sheen*pow(bent,2.6)*(amb*1.6+keyTint*seen*.55)*hollow;
 if(coat>0.){
  float F=(.04+.96*pow(1.-clamp(dot(G,V),0.,1.),5.))*coat;
  color=color*(1.-F)+surround(reflect(-V,m>13.5&&m<14.5?N:G),coatRough,seen)*F*mix(shut,1.,.2);
 }
 vec3 rimTint=mix(vec3(.68,.84,1.),vec3(1.,.86,.68),max(room,step(.5,kind)*(1.-step(1.5,kind))+step(3.5,kind)*(1.-step(4.5,kind))));
 float rimLift=pow(bent,3.2)*(.18+.32*metal)*(1.-.35*room)*hollow;
 color+=rimTint*rimLift*(.35+.65*max(N.y*.5+.5,0.));
 color+=emit;
 if(kind>.5&&kind<1.5&&m<6.75||kind>.5&&kind<1.5&&m>7.5){
  // Bulb and opal disc light the foot, the stem and the tabletop side of the pull cord.
  vec3 P=position,d=vec3(0.,.12,0.)-P;float r2=dot(d,d);
  vec3 Lo=normalize(spin(d));
  float under=smoothstep(.34,-.04,P.y);
  float e=under*max(dot(N,Lo)*.74+.26,0.)/(.28+r2*1.05);
  color+=glow*vec3(2.05,1.15,.48)*e*(base*(1.-metal)*1.12+F0*.58*metal+.025*coat)*mix(1.,hollow,.6);
 }
 if(kind>3.5&&kind<4.5&&m>20.5&&m<22.5){
  // Refract into the flacon, cross the liquid and leave through the opposite wall.
  vec3 o=position,n=normalize(unspin(N)),d=refract(-unspin(V),n,1./1.47);
  vec3 half0=vec3(1.0,.52,.635),c0=vec3(0.,-1.02,0.);
  half0.y=1.50;c0.y=-.02;
  vec3 s=sign(d+1e-5),t3=(s*half0-(o-c0))/(d+s*1e-4);
  float t=max(min(t3.x,min(t3.y,t3.z)),0.);
  vec3 e=o+d*t,en=t3.x<t3.z?vec3(-s.x,0.,0.):vec3(0.,0.,-s.z);
  if(t3.y<min(t3.x,t3.z))en=vec3(0.,-s.y,0.);
  float fluteFade=smoothstep(-1.42,-1.14,e.y)*smoothstep(.54,.36,e.y);
  float flute=sin(44.*atan(e.z/.638,e.x))*.36*fluteFade;
  en=normalize(en+vec3(en.z*flute,0.,en.x*flute));
  vec3 out0=refract(d,en,1.47);
  vec3 seenBack=dot(out0,out0)<.01?behind(spin(reflect(d,en)))*.62:behind(spin(out0));
  // Only the filled part absorbs light. The thick foot and the neck stay clear.
  float a=(.385-o.y)/(d.y+(d.y<0.?-1e-4:1e-4)),b=(-1.34-o.y)/(d.y+(d.y<0.?-1e-4:1e-4));
  float lo=max(min(a,b),0.),hi=min(max(a,b),t),fill=max(hi-lo,0.);
  vec3 absorb=-log(clamp(lin(body)*vec3(1.35,1.18,1.1),vec3(.004),vec3(.93)));
  vec3 glass=seenBack*exp(-absorb*fill*1.05)*vec3(.97,.985,.975);
  glass+=lin(body)*fill*(.028+.095*seen);
  // Dip tube on the central axis.
  float near=-dot(o.xz,d.xz)/max(dot(d.xz,d.xz),1e-4);
  vec3 c=o+d*clamp(near,0.,t);
  float tube=smoothstep(.046,.034,length(c.xz))*step(c.y,.80)*step(-1.33,c.y);
  glass=mix(glass,glass*.62+vec3(.10,.09,.075),tube*.72);
  // The back of the label is visible through the glass.
  if(e.z>.55&&abs(e.x)<.59&&abs(e.y+.405)<.5)glass=mix(glass,vec3(.24,.19,.13)*exp(-absorb*fill*.8),.86*glow);
  float line=exp(-abs(o.y-.385)*62.);
  float F=.045+.955*pow(1.-nv,5.);
  float foot=1.-smoothstep(-1.45,-1.28,o.y);
  glass=mix(glass,glass*.70+vec3(.65,.54,.38)*(.30+.70*pow(abs(n.x),1.8)),foot*.46);
  color=glass*(1.-F)*mix(1.,hollow,.35)+surround(R,.03,seen)*F*1.25+line*vec3(.56,.39,.20);
 }
 if(kind>6.5){
  vec3 P=position;
  // LED profile below the wall units, plus shelf lights inside them.
  if(P.y<.325&&P.y>-.42&&P.z<.13){
   vec3 d=vec3(0.,.305-P.y,-.335-P.z);float r=length(d)+.05;
   float along=smoothstep(-1.12,-.98,P.x)*smoothstep(2.28,2.18,P.x);
   color+=glow*along*vec3(1.52,.94,.46)*max(dot(N,normalize(d))*.86+.14,0.)/(r*2.8+r*r*3.6)*(base*(1.-metal)+.38*F0)*mix(1.,hollow,.5);
  }
  if(P.y>.325&&P.z<-.262&&P.x>-1.07)color+=(.30+.50*glow)*vec3(1.,.70,.42)*base*(1.-metal)*(.45+.55*max(N.z,0.))*smoothstep(.10,.62,open);
  if(P.y<-.39&&P.z<-.02&&P.x>-1.07||P.x<-1.66&&P.z<-.02&&P.y<.63)color+=vec3(.34,.27,.20)*base*(1.-metal)*(.4+.6*max(N.z,0.))*smoothstep(.10,.60,open);
 }
 color*=kind>6.5?.60:room>.5?.56:kind>3.5&&kind<4.5?.80:kind>.5&&kind<1.5?.70:.92;
 vec3 shown=film(color);
 shown=mix(vec3(lum(shown)),shown,kind>6.5?.74:room>.5?.86:.95);
 shown+=mist*.011;
 gl_FragColor=vec4(clamp(shown,0.,1.),1.);
}`;
