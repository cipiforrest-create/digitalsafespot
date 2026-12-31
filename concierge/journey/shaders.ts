/** Layer: a picture turned into real geometry. Depth is read per vertex, so the camera can move through it. */
export const layerVertex=/* glsl */`
uniform sampler2D geo;uniform vec4 rect;uniform ivec3 grid;uniform vec2 range;uniform float focal,cell,skirt,lock,time,bob;
uniform vec3 pivot,glide;uniform vec2 spin;
varying vec2 vUv,vCanvas;varying vec3 vP;varying float vOut,vDepth;
void main(){
  ivec2 at=clamp(ivec2(position.xy),ivec2(0),grid.xy-1);
  vec2 hl=texelFetch(geo,ivec2(at.x,grid.z+at.y),0).rg;
  float q=(floor(hl.r*255.+.5)*256.+floor(hl.g*255.+.5))/65535.;
  float z=1./(q*(1./range.x-1./range.y)+1./range.y);vDepth=z;
  vec2 over=position.xy-vec2(at);
  vec2 px=rect.xy+min(vec2(at)*cell,rect.zw)+over*skirt;
  vUv=min(vec2(at)*cell/rect.zw,1.);vCanvas=px/vec2(${1944}.,${1104}.);vOut=length(over);
  vec3 P=vec3((px.x-972.)/focal*z,-(px.y-540.5)/focal*z,-z);
  vec3 d=P-pivot;float cy=cos(spin.x),sy=sin(spin.x),cx=cos(spin.y),sx=sin(spin.y);
  d=vec3(cy*d.x+sy*d.z,d.y,-sy*d.x+cy*d.z);d=vec3(d.x,cx*d.y-sx*d.z,sx*d.y+cx*d.z);
  // Arriving: far things travel the whole way, the ground at our feet only a little, so the picture's edge stays out of view.
  P=pivot+d;P.y+=bob;P-=glide*z/(z+7.);
  vP=P;
  vec4 v=viewMatrix*vec4(P,1.);
  gl_Position=projectionMatrix*mix(v,vec4(P,1.),lock);
}`;
export const layerFragment=/* glsl */`
uniform sampler2D map,mask,noise;uniform float time,back,shown,radial,aspect,water,flow,pulse,flash;
uniform vec2 range,aim,texel,res,drift;uniform float unit;uniform vec3 mist;
varying vec2 vUv,vCanvas;varying vec3 vP;varying float vOut,vDepth;
float N(vec2 p){return textureLod(noise,p,0.).r;}
void main(){
  vec2 uv=vUv;vec3 m=texture2D(mask,vCanvas).rgb;float z=max(-vP.z,.05);
  vec4 c;
  if(back>.5){
    m*=1.-min(vOut,1.);
    // Water: two layers of moving noise in world space, so ripples shrink with distance like real ones.
    vec2 w=vec2(vP.x,z-vP.y*3.)*.23;float a=N(w*vec2(1.,.62)+vec2(time*.012,-time*.03)),b=N(w*vec2(2.7,1.9)-vec2(time*.02,time*.055));
    float far=smoothstep(12.,26.,z);if(far>0.){vec2 h=vCanvas*vec2(9.,30.);a=mix(a,N(h*.4+vec2(time*.008,-time*.012)),far);b=mix(b,N(h-vec2(time*.012,time*.02)),far);}   // far water has no usable distance: keep its ripples on the picture
    float rip=(a+b-1.)*(1.-.45*far);uv+=vec2(rip*.55,(b-.5)*.9)*m.r*water*.0095*clamp(6./z,.25,1.4);
    // Sky, cloud and mist drift: two offset phases cross-faded, so the picture flows without ever sliding away.
    if(m.g>.01&&flow>.001){
      float p0=fract(time*.032),p1=fract(time*.032+.5),k=abs(p0*2.-1.);vec2 v=drift*flow*m.g*(.65+.7*N(vCanvas*1.7));
      c=mix(texture2D(map,uv-v*(p0-.5)),texture2D(map,uv-v*(p1-.5)),k);
    }else c=texture2D(map,uv);
    c.rgb*=1.+m.r*water*rip*.75;
    c.rgb+=c.rgb*m.g*flow*(N(vec2(vCanvas.x*.9+vCanvas.y*.55+time*.006,time*.011))-.5)*.75;
    c.rgb=mix(c.rgb,textureLod(map,uv,6.).rgb*.55,min(1.,vOut*1.6));c.a=1.;
  }else c=texture2D(map,uv);
  // Where the camera looks behind something the picture never showed, use soft haze instead of a stretched smear.
  vec2 px=vCanvas*vec2(1944.,1104.),gx=dFdx(px),gy=dFdy(px);float fz=vDepth,slope=(abs(dFdx(fz))+abs(dFdy(fz)))/(fz*(length(gx)+length(gy)+1e-4));
  float tear=smoothstep(.035,.1,slope)*(1.-smoothstep(.2,.62,abs(gx.x*gy.y-gx.y*gy.x)/(unit*unit)));
  if(tear>.001){if(back>.5)c.rgb=mix(c.rgb,textureLod(map,uv,5.5).rgb,tear);else c.a*=1.-tear;m*=1.-tear;}
  // Energy travels along every lit line, away from the viewer.
  float lz=log(z);float wave=pow(.5+.5*sin(lz*7.-time*2.1+vCanvas.y*3.),5.);
  c.rgb+=c.rgb*m.b*(pulse*wave+flash);
  float keep=1.;
  if(shown<.9995){
    vec2 s=gl_FragCoord.xy/res;float depthK=clamp(log(z/.6)/log(range.y/.6),0.,1.);
    float d=length((s-aim)*vec2(aspect,1.))/(.5*length(vec2(aspect,1.)));
    float order=mix(1.-depthK,clamp(d,0.,1.),radial)+(N(vCanvas*1.4+time*.01)-.5)*.34;
    float t=1.-shown;keep=1.-smoothstep(0.,1.,(t*1.75-order)/.6);
    c.rgb=mix(c.rgb,mist,(1.-keep)*.55*(1.-radial*.6));
  }
  c.a*=keep;if(c.a<.012)discard;gl_FragColor=c;
}`;
export const fogVertex=/* glsl */`varying vec2 v;varying float z;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}`;
export const fogFragment=/* glsl */`uniform sampler2D noise;uniform float time,seed,power;uniform vec3 tint;varying vec2 v;varying float z;
void main(){vec2 d=(v-.5)*2.;float e=smoothstep(1.,.1,length(d*vec2(1.,1.15)));
 float n=texture2D(noise,v*vec2(.55,.3)+vec2(seed+time*.011,seed*.7)).r*.62+texture2D(noise,v*vec2(1.25,.7)+vec2(-time*.017+seed,time*.006)).r*.38;
 gl_FragColor=vec4(tint,power*e*smoothstep(.36,.78,n)*smoothstep(.3,2.4,z));}`;
export const dustVertex=/* glsl */`uniform float time,size;attribute float seed;varying float a;void main(){vec3 p=position;p+=vec3(sin(time*.13+seed*40.),sin(time*.1+seed*70.)*.7,cos(time*.09+seed*20.))*.35;
 vec4 q=viewMatrix*vec4(p,1.);a=(.35+.65*sin(time*(.5+seed)+seed*90.))*smoothstep(.2,1.4,-q.z);gl_PointSize=min(size*(.5+seed)/-q.z,size*.7);gl_Position=projectionMatrix*q;}`;
export const dustFragment=/* glsl */`uniform vec3 tint;uniform float power;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(tint,max(0.,a)*power*smoothstep(.5,.05,d));}`;
export const screenVertex=/* glsl */`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const brightFragment=/* glsl */`varying vec2 v;uniform sampler2D map;uniform vec2 texel;void main(){vec3 c=.25*(texture2D(map,v+texel).rgb+texture2D(map,v-texel).rgb+texture2D(map,v+texel*vec2(1.,-1.)).rgb+texture2D(map,v+texel*vec2(-1.,1.)).rgb);
 float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.62,1.05,l),1.);}`;
export const finalFragment=/* glsl */`varying vec2 v;uniform sampler2D map,glow,noise;uniform float time,speed,veil,aspect,dim;uniform vec2 aim;uniform vec3 mist;
void main(){
  vec2 d=v-aim;vec3 c=vec3(0.);
  // Speed: the frame stretches away from the point we are flying to.
  if(speed>.002){float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<8;i++){float k=(float(i)+j)/8.;c+=texture2D(map,v-d*speed*k).rgb;}c/=8.;}
  else c=texture2D(map,v).rgb;
  vec3 g=textureLod(glow,v,1.).rgb*.2+textureLod(glow,v,2.6).rgb*.22+textureLod(glow,v,4.2).rgb*.2;c=min(c,vec3(1.6));c+=g*(1.-.35*c);
  if(veil>.002){float r=length(d*vec2(aspect,1.));float a=atan(d.y,d.x*aspect);
    float flat_=textureLod(noise,d*.9*(1.1-veil*.5)+time*.012,0.).r,rays=textureLod(noise,vec2(a*.318+sin(r*2.)*.05,r*.35-time*.09),1.5).r;
    float n=mix(flat_,rays,.42*smoothstep(.18,.8,r))*1.1;
    c=mix(c,mist*(.55+.75*n),veil*smoothstep(.32,.95,n));}
  vec2 e=(v-.5)*vec2(1.25,1.1);c*=1.-.32*dot(e,e)*(1.-.7*smoothstep(.55,1.,min(c.r,min(c.g,c.b))));   // the vignette leaves lamps alone
  c+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))+time*.13))-.5)*.016;
  gl_FragColor=vec4(c*dim,1.);
}`;
