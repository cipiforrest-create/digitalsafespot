/** GLSL for the journey. Every surface shares one light: a bake stored with the geometry, the sky for reflections and one mirror pass for water and floors. */
export const common=`
precision highp float;precision highp sampler2D;
#define PI 3.14159265
uniform vec3 uCam;uniform float uTime,uClip,uMirror,uCloud,uHigh,uPulse;uniform sampler2D tSky,tSpace,tCloud,tIn,tGal,tHall;uniform vec3 uS0,uU,uW;
vec3 bake(vec3 c){return exp2(c*14.-10.);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 storm(vec3 d,float l){float e=degrees(asin(clamp(d.y,-1.,1.)));vec3 c=textureLod(tSky,vec2(atan(d.x,-d.z)/(2.*PI)+.5,clamp((e+7.5)/97.5,.004,.996)),l).rgb;c=lin(c*c);c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.8);return c*1.45*mix(1.,.45,smoothstep(0.,-14.,e));}
vec3 earth(vec3 d,float l){float e=degrees(asin(clamp(d.y,-1.,1.))),u=atan(d.x,-d.z)/(2.*PI)+.5;vec3 c=lin(textureLod(tSpace,vec2(u,clamp((e+26.)/56.,.004,.996)),l).rgb)*.95;
 float dn=smoothstep(-17.,-25.,e);if(dn>0.){vec2 p=d.xz/max(-d.y,.05)*.045;float n=textureLod(tCloud,p*vec2(1.,1.5)+.17,l*.5).b*.5+textureLod(tCloud,p*2.7,l*.5).g*.3+textureLod(tCloud,p*8.3,l*.5).r*.2;c=mix(c,mix(vec3(.004,.016,.045),vec3(.085,.10,.125),pow(smoothstep(.40,1.,n),1.25)),dn);}
 return mix(c,vec3(.0011,.0014,.0028),smoothstep(20.,30.,e));}
float stars(vec3 d){float s=0.;for(int k=0;k<2;k++){float r=k==0?95.:170.;vec3 q=d*r,c=floor(q);float h=h12(c.xy+c.z*17.3);if(h>.985){vec3 o=vec3(h12(c.yz+3.),h12(c.zx+7.),h12(c.xy+11.))*.6+.2;float m=length(fract(q)-o);s+=smoothstep(.11,.0,m)*(h-.985)*(k==0?230.:120.)*(.75+.25*sin(uTime*(1.+h*3.)+h*600.));}}return s;}
/** Cloud tops seen from above, on a curved ground, until the real Earth picture takes over. */
vec3 tops(vec3 d){float s=-d.y-.008;vec3 zen=mix(vec3(.018,.045,.10),vec3(.0016,.0024,.006),smoothstep(-.02,.5,d.y)),glow=vec3(.10,.24,.52)*exp(-abs(d.y+.004)*26.);
 vec3 c=zen+glow;if(s>0.){vec2 p=(d.xz/max(s,.012))*.11+uCam.xz*.0007;float f=exp(-.035/s*.9);float a=texture2D(tCloud,p*.13).b,b=texture2D(tCloud,p*.37+.3).g,e=texture2D(tCloud,p*1.1+.7).r,n=a*.5+b*.34+e*.2;vec2 L=vec2(-.012,-.02);float n2=texture2D(tCloud,(p+L*2.)*.13).b*.5+texture2D(tCloud,(p+L)*.37+.3).g*.34;float lit=clamp(.5+(n-n2-.2*e)*5.,0.,1.);
  vec3 cl=mix(vec3(.018,.036,.07),vec3(.30,.33,.38),lit)*smoothstep(.32,.72,n)+vec3(.01,.02,.042);c=mix(vec3(.07,.15,.30),cl,f);}return c;}
vec3 sky(vec3 d,float l){if(uHigh<=0.)return storm(d,l);vec3 a=uHigh<1.?tops(d):vec3(0.);if(uHigh>.35){vec3 b=earth(d,l);float e=degrees(asin(clamp(d.y,-1.,1.)));if(l<.5&&e>-7.)b+=stars(d)*smoothstep(-7.,4.,e)*vec3(.9,.95,1.);a=mix(a,b,smoothstep(.35,1.,uHigh));}return a;}
vec3 eq(sampler2D t,vec3 d,float l){return bake(textureLod(t,vec2(atan(d.x,-d.z)/(2.*PI)+.5,asin(clamp(d.y,-1.,1.))/PI+.5),l).rgb);}
/** 0 outside, 1 inside the corridor or the gallery. */
float inside(vec3 p,out float g){vec3 q=p-uS0;float a=dot(q,uU),b=abs(dot(q,uW)),y=p.y;g=smoothstep(55.,61.,a);float hw=mix(3.55,17.5,smoothstep(58.,68.,a));return step(3.9,y)*step(y,mix(8.4,15.,g))*smoothstep(-2.,1.5,a)*smoothstep(109.,107.,a)*step(b,hw);}
vec3 env(vec3 p,vec3 d,float r){
#ifdef SPACE
 vec3 c=sky(d,r*6.);
#ifdef HALL
 c=mix(eq(tHall,d,r*5.),c,.12);
#endif
 return c;
#else
 float g,i=inside(p,g);vec3 o=sky(d,1.+r*6.5);if(i>0.)o=mix(o,mix(eq(tIn,d,r*5.),eq(tGal,d,r*5.),g),i);return o;
#endif
}
vec3 air(vec3 c,vec3 p){
#ifdef SPACE
 return c;
#else
 vec3 v=p-uCam;float L=length(v);vec3 d=v/L;float y0=uCam.y,y1=p.y,k=abs(y1-y0)<.5?exp(-min(y0,y1)/30.):30.*(exp(-y0/30.)-exp(-y1/30.))/(y1-y0);
 float f=1.-exp(-L*(.00012+.00085*clamp(k,0.,1.)));vec3 h=normalize(vec3(d.x,max(d.y,.02)+.05,d.z));vec3 a=storm(h,7.5)*.8+vec3(.0022,.0032,.0044);c=mix(c,a,f*.9);
 return mix(c,storm(normalize(vec3(d.x,max(d.y,.09),d.z)),4.5),smoothstep(250.,430.,y1+18.*sin(p.x*.011)+14.*sin(p.z*.013)));
#endif
}
vec3 mist(vec3 c,vec3 d){if(uCloud<=0.)return c;vec2 q=d.xz/(1.+abs(d.y));float n=0.,s=uCam.y*.0021;
 for(int i=0;i<3;i++){float o=float(i)/3.,h=fract(s+o),w=(1.-abs(2.*h-1.))*.667,z=mix(1.25,.34,h);vec2 v=q*z+vec2(o*1.7,o*.9)+uTime*vec2(.0022,-.0013);n+=w*(textureLod(tCloud,v*.55,3.4).b*.56+textureLod(tCloud,v*1.3+.31,3.).g*.29+textureLod(tCloud,v*3.1,2.4).r*.15);}
 float up=smoothstep(-.7,1.,d.y),k=smoothstep(.22,.86,n);vec3 f=mix(vec3(.010,.016,.025),mix(vec3(.050,.064,.084),vec3(.115,.137,.165),up),k);return mix(c,f*mix(1.,.3,smoothstep(400.,720.,uCam.y)),clamp(uCloud*(.80+k*.45),0.,1.));}
#define CLIP if(uMirror>.5&&vP.y<uClip)discard;
#define DONE(c) gl_FragColor=vec4(mist(c,normalize(vP-uCam)),1.);
`;
export const vert=`
varying vec3 vP,vN;
#ifdef LIT
attribute vec3 light;varying vec3 vL;
#endif
#ifdef LM
attribute vec2 uvl;varying vec2 vUv2;
#endif
void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;
#ifdef LIT
 vL=light;
#endif
#ifdef LM
 vUv2=uvl;
#endif
 gl_Position=projectionMatrix*viewMatrix*p;}`;
/** Stone, cliffs and mountains: pictures of real rock projected from three sides, moss where rain would sit. */
export const rock=common+`
varying vec3 vP,vN,vL;uniform sampler2D tA,tB,tM,tN;uniform float uScale,uTone;
vec4 tri(sampler2D t,vec3 p,vec3 w){return texture2D(t,p.zy)*w.x+texture2D(t,p.xz)*w.y+texture2D(t,p.xy)*w.z;}
void main(){CLIP
#if !defined(FAR)&&!defined(SPACE)&&!defined(XROCK)
 float in0;if(inside(vP+vec3(0.,.12,0.),in0)>.02)discard;
#endif

 vec3 N=normalize(vN),F=normalize(cross(dFdx(vP),dFdy(vP)));if(!(dot(F,F)>.5))F=N;if(dot(F,N)<0.)F=-F;N=normalize(mix(N,F,.55));vec3 V=uCam-vP;float D=length(V);V/=D;
 vec3 w=pow(abs(N),vec3(5.));w/=w.x+w.y+w.z;vec3 q=vP*uScale;vec3 a=lin(tri(tA,q,w).rgb),n=tri(tN,q,w).rgb;
#ifdef FAR
 float far=smoothstep(260.,900.,D);vec3 a2=lin(tri(tA,q*.21,w).rgb);a=mix(a,a2,.35+.4*far);
#else
 a=mix(a,lin(tri(tA,q*.27,w).rgb),.3);
#endif
 vec2 t=(n.rg*2.-1.);float fade=1.-smoothstep(60.,420.,D);N=normalize(N+(vec3(0.,t.y,t.x)*w.x+vec3(t.x,0.,t.y)*w.y+vec3(t.x,t.y,0.)*w.z)*1.1*fade);
 float ro=n.b;vec3 L=bake(vL);L/=1.+L*.42;float lum=dot(L,vec3(.3,.6,.1));
#ifndef BARE
 vec3 g=lin(tri(tM,q*1.3,w).rgb);float nz=texture2D(tCloud,vP.xz*.0062).b*.55+texture2D(tCloud,vP.xz*.047).g*.3+g.g*1.1;float m=smoothstep(.60,1.02,N.y*.78+nz*.42)*smoothstep(.9,3.2,vP.y);g=mix(g,vec3(.030,.036,.016),.5);
#ifdef FAR
 m*=(1.-smoothstep(130.,300.,vP.y+nz*60.))*.75;float sn=smoothstep(.70,1.0,N.y*.8+nz*.4)*smoothstep(230.,420.,vP.y+nz*80.);a=mix(a,vec3(.30,.33,.37),sn*.7);
#endif
 a=mix(a,g*.9,m*.8);ro=mix(ro,.95,m);
#endif
 float wet=1.-smoothstep(.15,1.5+.5*sin(vP.x*.7),vP.y);a*=mix(1.,.42,wet);ro=mix(ro,.16,wet*.85);
 vec3 R=reflect(-V,N);float f=pow(1.-max(dot(N,V),0.),5.);
#ifdef FAR
 vec3 sp=vec3(0.);
#else
 float gl=1.-ro;vec3 sp=env(vP,R,ro)*(.02+f*gl*gl*.55)*clamp(lum*10.,0.,1.)*mix(.5,1.,wet);
#endif

 vec3 c=a*uTone*L*1.12+sp;
#if !defined(XROCK)&&!defined(FAR)&&!defined(SPACE)
 c+=a*uTone*vec3(.020,.026,.034)*(.45+.55*N.y);
#endif
#ifdef XROCK
 c*=1.+.16*uPulse;
#endif
 DONE(air(c,vP))}`;
/** Architecture with a light map; floors also carry the mirror. */
export const wall=common+`
varying vec3 vP,vN;
#ifdef LM
varying vec2 vUv2;uniform sampler2D tL;
#else
varying vec3 vL;
#endif
uniform vec3 uCol;uniform float uRough,uMetal;
#ifdef TEX
uniform sampler2D tA,tN;uniform float uScale;
#endif
#ifdef FLOOR
uniform sampler2D tR;uniform mat4 uRM;
#endif
void main(){CLIP
 vec3 N=normalize(vN),V=uCam-vP;float D=length(V);V/=D;if(dot(N,V)<0.)N=-N;
#ifdef LM
 vec3 L=bake(texture2D(tL,vUv2).rgb);
#else
 vec3 L=bake(vL);
#endif
 vec3 a=uCol;float ro=uRough;
#ifdef TEX
 vec3 w=step(vec3(.6),abs(N));vec2 q=(w.y>.5?vP.xz:w.x>.5?vP.zy:vP.xy)*uScale;vec3 t=texture2D(tN,q).rgb;a*=lin(texture2D(tA,q).rgb)*6.5;float pud=texture2D(tCloud,vP.xz*.045).b;ro=mix(t.b*uRough,uRough*.25,smoothstep(.5,.68,pud)*step(.6,N.y));if(w.y>.5)N=normalize(N+vec3(t.r*2.-1.,0.,t.g*2.-1.)*(.05+ro*.5)/(1.+D*.06));
#endif
 float nv=max(dot(N,V),0.),f=pow(1.-nv,5.);vec3 R=reflect(-V,N);
#ifdef FLOOR
 vec4 rq=uRM*vec4(vP+R*26.,1.);vec2 ru=rq.xy/rq.w;vec3 e=vec3(0.);float lod=ro*6.5;
 for(int k=0;k<4;k++){float s=float(k)-1.5;e+=textureLod(tR,ru+vec2(s*.0016,s*.013)*ro*3.,lod).rgb;}e*=.25;
 float F=.035+.9*f*(1.-ro*.55);vec3 c=a*L+e*mix(F,1.,.05)*1.35;
#else
 vec3 e=env(vP,R,ro);float lm=dot(L,vec3(.33));e*=clamp(lm*5.+.16,0.,1.);vec3 F=mix(vec3(.04),uCol,uMetal);F+=(1.-F)*f*(1.-ro*.7);vec3 c=a*(1.-uMetal*.82)*L+e*F;
#endif
 DONE(air(c,vP))}`;
export const lake=common+`
varying vec3 vP,vN;uniform sampler2D tR,tW;uniform mat4 uRM;
void main(){vec3 V=uCam-vP;float D=length(V);V/=D;vec2 p=vP.xz;float k=1./(1.+D*.011);
 vec2 n=(texture2D(tW,p*.052+uTime*vec2(.006,.011)).rg-.5)*1.1+(texture2D(tW,p*.19+uTime*vec2(-.013,.019)).rg-.5)*.75+(texture2D(tW,p*.011+uTime*vec2(.0016,-.002)).rg-.5)*.8;
 float calm=.35+.65*smoothstep(.36,.62,texture2D(tCloud,p*.0045+.2).b);n*=calm*k*.17;vec3 N=normalize(vec3(n.x,1.,n.y)),R=reflect(-V,N);R.y=max(R.y,.004);
 vec4 q=uRM*vec4(vP+R*60.,1.);vec2 u=q.xy/q.w;vec3 e=(textureLod(tR,u,.4).rgb*2.+textureLod(tR,u+vec2(0.,.011*calm),1.2).rgb+textureLod(tR,u-vec2(0.,.008*calm),1.2).rgb)*.25;
 float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);vec3 deep=vec3(.0016,.0042,.0058);vec3 c=mix(deep,e*.94,clamp(F*1.06+.03,0.,1.));
 DONE(air(c,vP))}`;
/** Glass: mostly what it mirrors, a little of its own tint. */
export const glass=common+`
varying vec3 vP,vN;uniform float uAlpha,uRef;
void main(){CLIP
 vec3 N=normalize(vN),V=normalize(uCam-vP);if(dot(N,V)<0.)N=-N;float f=pow(1.-max(dot(N,V),0.),4.);vec3 e=env(vP,reflect(-V,N),.02);e/=1.+e*.25;float a=clamp(uAlpha+f*.5,0.,.85);
 gl_FragColor=vec4(mist(e*(.05+f*.6)*uRef+vec3(.0008,.0014,.0018),-V)*(1.-uCloud),a*uRef*(1.-uCloud));}`;
export const lamp=common+`
varying vec3 vP,vN;uniform vec3 uCol;void main(){CLIP float D=length(uCam-vP);DONE(air(uCol,mix(uCam,vP,.55)))}`;
/** Solar cells and mirror glass on the station. */
export const cells=common+`
varying vec3 vP,vN;uniform float uMirrorGlass;
void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);if(dot(N,V)<0.)N=-N;vec3 R=reflect(-V,N);vec2 p=mat2(.7071,.7071,-.7071,.7071)*vP.xy;
 vec2 g=abs(fract(p*.62)-.5),w=fwidth(p*.62)+1e-4;float ln=max(smoothstep(.47-w.x,.49,g.x),smoothstep(.47-w.y,.49,g.y))*clamp(1.6-4.*max(w.x,w.y),0.,1.);
 float f=pow(1.-max(dot(N,V),0.),5.);vec3 sun=normalize(vec3(-.55,-.10,-.83));vec3 a=sky(reflect(-V,N),1.5),b=mix(vec3(.006,.012,.045),vec3(.05,.06,.085),ln*.8)*.55+a*(.06+f*.6);
 vec3 m=a*.85+vec3(.004,.008,.014);gl_FragColor=vec4(mist(mix(b,m,uMirrorGlass)+vec3(.9,.55,.28)*pow(max(dot(reflect(-V,N),sun),0.),90.)*1.6,-V),1.);}`;
export const dome=common+`
varying vec3 vP;void main(){vec3 d=normalize(vP-uCam);gl_FragColor=vec4(mist(sky(d,0.),d),1.);}`;
/** Lines of light: flat strips turned to the eye, never thinner than a pixel and a half. */
export const lineV=`
attribute vec3 a0,a1;attribute vec2 k;attribute float s;uniform float uWidth,uPx;varying float vS,vK,vT;varying vec3 vP;
void main(){vec4 p=modelMatrix*vec4(position,1.);vec3 t=normalize(mat3(modelMatrix)*(a1-a0)+1e-5),v=cameraPosition-p.xyz;float d=length(v);float w=max(uWidth*k.y,uPx*d);vT=uWidth*k.y/w;vP=p.xyz+normalize(cross(t,v))*k.x*w;vS=s;vK=k.x;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
export const lineF=common+`
varying float vS,vK,vT;varying vec3 vP;uniform vec3 uCol;uniform float uFlow,uGain,uShow;
void main(){CLIP if(vS>uShow)discard;
#ifdef HALO
 float e=max(1.-abs(vK),0.);e*=sqrt(e);
#else
 float e=1.-smoothstep(.35,1.,abs(vK));
#endif
 float p=fract(vS*.011-uTime*.16*uFlow);float q=exp(-p*26.)*3.2+exp(-fract(vS*.037-uTime*.31*uFlow+.4)*40.)*.5;vec3 c=uCol*(uGain*(1.+.10*sin(vS*.7+uTime*2.1))+q*uFlow)*mix(vT,1.,.22);
#ifndef SPACE
 c=air(c,mix(uCam,vP,.5));
#endif
 float fd=e*(1.-uCloud*.8);gl_FragColor=vec4(c*fd,fd);}`;
/** The assistant: a picture given real depth, drawn as light. */
export const asstV=`
uniform sampler2D tZ;varying vec2 vUv2;varying vec3 vP;void main(){vUv2=uv;float z=(textureLod(tZ,uv,0.).r-.5)*.64;vec3 q=position;q.z-=z*2.05;vec4 p=modelMatrix*vec4(q,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
export const asstF=common+`
varying vec2 vUv2;varying vec3 vP;uniform sampler2D tA;
void main(){CLIP vec4 t=texture2D(tA,vUv2);vec3 c=lin(t.rgb);float y=vUv2.y,foot=smoothstep(.0,.30,y+(texture2D(tCloud,vUv2*vec2(3.,1.2)+vec2(0.,-uTime*.05)).g-.5)*.22);
 float sweep=exp(-abs(fract(uTime*.11)*1.5-.25-y)*26.);c=c*1.35*vec3(.93,1.,1.06)+vec3(.55,.75,1.)*(sweep*.16*t.a+pow(dot(c,vec3(.4)),1.5)*.35);c*=.97+.03*sin(y*420.+uTime*3.);
 float a=t.a*foot*.97;if(a<.02)discard;gl_FragColor=vec4(c*a,a);}`;
/** Screens: picture or drawing inside a pane of glass. */
export const paneV=`varying vec2 vUv2;varying vec3 vP,vN;void main(){vUv2=uv;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`;
export const paneF=common+`
varying vec2 vUv2;varying vec3 vP,vN;uniform sampler2D tA,tP;uniform vec4 uCrop;uniform float uLive,uBack,uGain,uAsp,uHot,uDraw;
void main(){CLIP vec3 N=normalize(vN),V=normalize(uCam-vP);float side=dot(N,V);if(side<0.)N=-N;vec2 u=vUv2;if(side<0.&&uBack>.5)u.x=1.-u.x;
 vec2 b=min(u,1.-u)*vec2(uAsp,1.);float ed=min(b.x,b.y),rim=1.-smoothstep(.0,.009,ed);float f=pow(1.-abs(side),4.);vec3 e=env(vP,reflect(-V,N),.03);e/=1.+e*.9;
#ifdef VIDEO
 vec2 q=(u-.5)*vec2(1.045,1.075)+.5;float in_=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);vec3 c=lin(mix(texture2D(tP,uCrop.xy+q*uCrop.zw).rgb,texture2D(tA,q).rgb,uLive))*uGain*in_;float a=mix(.35,.97,in_);
#else
 vec4 t=texture2D(tA,u);float draw=smoothstep(uDraw+.02,uDraw-.02,u.x);vec3 c=lin(t.rgb)*t.a*uGain*draw;float a=clamp(t.a*.85*draw+.10,0.,1.);
#endif
 c+=vec3(.8,.92,1.)*rim*(.26+uHot*1.6)+e*(.05+f*.5)+vec3(.35,.5,.65)*uHot*.05*(1.-smoothstep(0.,.2,ed));a=max(a,rim*.7);gl_FragColor=vec4(c*(1.-uCloud),a*(1.-uCloud));}`;
/** Crystal round the stone. */
export const gem=common+`
varying vec3 vP,vN;uniform float uSide;
void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);if(dot(N,V)<0.)N=-N;float nv=max(dot(N,V),0.),f=pow(1.-nv,3.);vec3 r=refract(-V,N,.72),c=env(vP,reflect(-V,N),.0)*(.10+f*.9)+env(vP,r,.05)*vec3(.16,.19,.23)*uSide;
 vec3 sp=vec3(pow(max(dot(reflect(-V,N),normalize(vec3(.3,.8,.5))),0.),40.));gl_FragColor=vec4(c+sp*.7,clamp(.10+f*.55,0.,.8)*uSide);}`;
export const puffV=`attribute vec4 a;attribute float r;varying vec2 vU;varying vec3 vP;varying float vR;void main(){vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vU=position.xy;vR=r;vP=a.xyz+(R*position.x+U*position.y*mix(.42,.8,fract(r*7.)))*a.w;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
export const puffF=common+`
varying vec2 vU;varying vec3 vP;varying float vR;uniform float uGain;
void main(){CLIP float d=length(uCam-vP),l=length(vU),m=exp(-l*l*3.4)*smoothstep(1.,.7,l);vec2 q=vU*vec2(.16,.11)+vR*3.7;float n=textureLod(tCloud,q+uTime*vec2(.0024,.0009),4.6).b*.72+textureLod(tCloud,q*1.7-uTime*vec2(.0031,.0),4.4).g*.28;
 float a=m*smoothstep(.30,.92,n)*uGain*smoothstep(6.,45.,d)*smoothstep(-1.,9.,vP.y);vec3 v=normalize(vP-uCam);vec3 c=storm(normalize(vec3(v.x,.12,v.z)),7.)*1.25+vec3(.006,.009,.012);gl_FragColor=vec4(c*a,a);}`;
export const dustV=`attribute float r;uniform float uPx;uniform vec3 uCam;uniform float uTime;varying float vA;void main(){vec3 q=position+vec3(sin(uTime*.11+r*40.),sin(uTime*.07+r*70.),cos(uTime*.09+r*55.))*.6;vec3 b=vec3(14.,8.,14.);vec3 p=mod(q-uCam,b)-b*.5+uCam;vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;vA=smoothstep(.4,1.6,d)*smoothstep(7.,3.,d)*(.3+.7*fract(r*13.));gl_Position=projectionMatrix*v;gl_PointSize=clamp(uPx*(1.+fract(r*29.)*1.8)/d,1.,7.);}`;
export const dustF=`precision highp float;varying float vA;uniform float uGain;void main(){float m=smoothstep(.5,.0,length(gl_PointCoord-.5));gl_FragColor=vec4(vec3(.75,.85,1.)*m*vA*uGain,0.);}`;
export const quadV=`varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export const downF=`precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float first;
vec3 g(vec2 o){vec3 c=texture2D(t,v+o*px).rgb;if(!(c.r+c.g+c.b<1e5))c=vec3(0.);c=clamp(c,vec3(0.),vec3(24.));if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.55,2.2,l)/(1.+l*.045);}return c;}
void main(){gl_FragColor=vec4((g(vec2(0.))*4.+g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.125,1.);}`;
export const upF=`precision highp float;varying vec2 v;uniform sampler2D t,b;uniform vec2 px;uniform float mixK;
vec3 g(vec2 o){return texture2D(t,v+o*px).rgb;}void main(){vec3 c=(g(vec2(-1.,0.))+g(vec2(1.,0.))+g(vec2(0.,1.))+g(vec2(0.,-1.)))*.125*1.+(g(vec2(-.5,-.5))+g(vec2(.5,-.5))+g(vec2(-.5,.5))+g(vec2(.5,.5)))*.125;gl_FragColor=vec4(texture2D(b,v).rgb+c*mixK,1.);}`;
export const lastF=`precision highp float;varying vec2 v;uniform sampler2D t,b;uniform float uTime,uExpo,uFade,uAsp,uWarm;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 tone(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 p=(v-.5)*vec2(uAsp,1.);vec3 c=max(texture2D(t,v).rgb,vec3(0.))+texture2D(b,v).rgb*.075;c*=uExpo*mix(1.,.62,smoothstep(.45,1.15,length(p)));c=tone(c);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.06);c=pow(c,vec3(1./2.2));c+=(h(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.014;gl_FragColor=vec4(c*uFade,1.);}`;
