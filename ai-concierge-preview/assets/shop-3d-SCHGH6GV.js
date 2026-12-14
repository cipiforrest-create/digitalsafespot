import{Aa as Ne,Ca as re,D as Ie,Ea as se,Fa as ke,Ga as te,I as he,Ia as le,K as F,O as xe,R as W,Ta as _e,U as Ae,X as we,Xa as De,Z as Me,c as Pe,ca as Ee,cb as Oe,da as Ge,e as me,ea as Se,eb as He,fa as ae,la as ze,na as ve,ra as qe,sa as be,ua as X,va as Le,wa as Fe,xa as Re,za as Be}from"./chunk-HHSFG7YR.js";import{a as Ce,c as Te,d as Ve}from"./chunk-BGSPNZ5R.js";import"./chunk-WOT6VMZA.js";var Ye=`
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
 }`,We=`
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
`;function je(l){let f={time:{value:0},turn:{value:0},energy:{value:0},rotation:{value:0},transmission:{value:l},refractScene:{value:0}},i=(c,e=!1)=>new le({uniforms:f,vertexShader:Ye,side:Pe,transparent:e,depthWrite:!e,fragmentShader:We+"void main(){vec3 N=normalize(n);vec3 L=normalize(localNormal);"+c+"}"}),T=i(`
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
 `),k=i(`
   vec3 R=reflect(normalize(vec3(p.xy*.16,-1.)),N);
   float l=studioLight(R)+.28*pow(max(0.,1.-abs(N.z)),4.);
   l+=.025*sin(p.y*410.)+.035*noise(p.xy*235.);
   gl_FragColor=vec4(silver(l),1.);
 `),v=i(`
   vec3 R=reflect(vec3(0.,0.,-1.),N);
   float l=.016+.18*studioLight(R);
   float canopy=smoothstep(.56,.59,R.y-R.x*.17)*(1.-smoothstep(.33,.67,abs(R.x-.29)));
   l+=canopy*(.91-.33*abs(R.x))+.67*band(R.x+.78,.062);
   l+=.66*band(R.x-.58,.15)*band(R.y+.43,.47)+.34*band(R.y+.76,.18);
   l+=.37*band(N.z,.12);
   gl_FragColor=vec4(silver(l),1.);
 `),p=i(`
   if(gl_FrontFacing)discard;
   gl_FragColor=vec4(silver(.012+.075*band(N.z,.38)),1.);
 `),d=i(`
   float a=atan(p.z,p.x);
   float l=.065+.51*pow(abs(cos(a+.53)),6.)+.37*band(sin(a-.7),.14);
   gl_FragColor=vec4(silver(l+.32*band(length(p.xz)-.054,.004)),1.);
 `),R=`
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
 `,u=i(R,!0),S=i(R,!0),g=i(R,!0);S.defines.CUBE=1,g.defines.PRISM=1;let C=i(`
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
 `);C.defines.BASALT=1;let n=c=>i(`
   float r=length(p.xz);
   float l=.057+.26*band(p.x-.12,.21)+.17*band(p.x+.62,.12);
   l+=.23*band(r-.986,.011)+.039*(noise(p.xz*115.)-.5)+.026*(noise(p.xz*26.)-.5);
   float vein=noise(p.xz*3.3+noise(p.xz*19.)*.12+noise(p.xz*71.)*.028)-.51;
   l*=1.-.76*band(vein,.013)*smoothstep(.61,.98,r);
   l+=.14*band(vein-.018,.008)*smoothstep(.53,.99,r);
   ${c?`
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
 `);return{brushed:T,alloy:k,shell:v,interior:p,bearing:d,crystal:u,cubeGlass:S,prismGlass:g,glass:[u,S,g],basalt:C,obsidian:n(!1),plinth:n(!0),uniforms:f}}function Ue(l,f){return new le({depthWrite:!1,depthTest:!1,uniforms:{lake:{value:l},mirror:{value:f},time:{value:0},drift:{value:0},focus:{value:0},aspect:{value:1}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}",fragmentShader:We+`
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
   }`})}var ie=new F;function j(l,f,i,T,k,v){let p=2*Math.PI*k/4,d=Math.max(v-2*k,0),R=Math.PI/4;ie.copy(f),ie[T]=0,ie.normalize();let u=.5*p/(p+d),S=1-ie.angleTo(l)/R;return Math.sign(ie[i])===1?S*u:d/(p+d)+u+u*(1-S)}var oe=class l extends be{constructor(f=1,i=1,T=1,k=2,v=.1){let p=k*2+1;if(v=Math.min(f/2,i/2,T/2,v),super(1,1,1,p,p,p),this.type="RoundedBoxGeometry",this.parameters={width:f,height:i,depth:T,segments:k,radius:v},p===1)return;let d=this.toNonIndexed();this.index=null,this.attributes.position=d.attributes.position,this.attributes.normal=d.attributes.normal,this.attributes.uv=d.attributes.uv;let R=new F,u=new F,S=new F(f,i,T).divideScalar(2).subScalar(v),g=this.attributes.position.array,C=this.attributes.normal.array,n=this.attributes.uv.array,c=g.length/6,e=new F,m=.5/p;for(let o=0,t=0;o<g.length;o+=3,t+=2)switch(R.fromArray(g,o),u.copy(R),u.x-=Math.sign(u.x)*m,u.y-=Math.sign(u.y)*m,u.z-=Math.sign(u.z)*m,u.normalize(),g[o+0]=S.x*Math.sign(R.x)+u.x*v,g[o+1]=S.y*Math.sign(R.y)+u.y*v,g[o+2]=S.z*Math.sign(R.z)+u.z*v,C[o+0]=u.x,C[o+1]=u.y,C[o+2]=u.z,Math.floor(o/c)){case 0:e.set(1,0,0),n[t+0]=j(e,u,"z","y",v,T),n[t+1]=1-j(e,u,"y","z",v,i);break;case 1:e.set(-1,0,0),n[t+0]=1-j(e,u,"z","y",v,T),n[t+1]=1-j(e,u,"y","z",v,i);break;case 2:e.set(0,1,0),n[t+0]=1-j(e,u,"x","z",v,f),n[t+1]=j(e,u,"z","x",v,T);break;case 3:e.set(0,-1,0),n[t+0]=1-j(e,u,"x","z",v,f),n[t+1]=1-j(e,u,"z","x",v,T);break;case 4:e.set(0,0,1),n[t+0]=1-j(e,u,"x","y",v,f),n[t+1]=1-j(e,u,"y","x",v,i);break;case 5:e.set(0,0,-1),n[t+0]=j(e,u,"x","y",v,f),n[t+1]=1-j(e,u,"y","x",v,i);break}}static fromJSON(f){return new l(f.width,f.height,f.depth,f.segments,f.radius)}};var ce=Math.PI*2,ne=l=>{let f=Math.sin(l*78.233+2.4)*43758.5453;return f-Math.floor(f)};function Xe(l,f){let i=document.createElement("canvas");return i.width=i.height=l,f(i.getContext("2d")),new qe(i)}function $e(l,f){let i=new Se({color:16055295}),T=new ze({color:15988991,transparent:!0,opacity:.39,depthWrite:!1}),k=Xe(128,n=>{let c=n.createRadialGradient(64,64,0,64,64,64);for(let[e,m]of[[0,1],[.06,.93],[.18,.42],[.45,.115],[1,0]])c.addColorStop(e,"rgba(221,235,255,"+m+")");n.fillStyle=c,n.fillRect(0,0,128,128)}),v=new Ee({map:k,blending:me,transparent:!0,depthWrite:!1});function p(n,c,e,m,o){let t=new Ge(v);return t.position.set(c,e,m),t.scale.setScalar(o),n.add(t),t}function d(n,c,e,m=0,o=0,t=0,a=!1){let s=new ae(c,e);return s.position.set(m,o,t),n.add(s),a&&s.add(new ve(new Le(c,26),T)),s}function R(n,c,e,m,o=i){let t=d(n,new ke(c,e,8,100),o,0,m);return t.rotation.x=Math.PI/2,t}function u(){let n=new W,c=new Be;c.moveTo(-2.56,2.42);for(let[o,t]of[[-1.38,2.42],[0,.725],[1.38,2.42],[2.56,2.42],[.59,0],[2.56,-2.42],[1.38,-2.42],[0,-.725],[-1.38,-2.42],[-2.56,-2.42],[-.59,0]])c.lineTo(o,t);c.closePath();let e=new Ne(c,{depth:1.03,bevelThickness:.115,bevelSize:.12,bevelSegments:1});e.translate(0,0,-.515),d(n,e,l.brushed),p(n,0,.55,-.69,4.36),p(n,.06,-.68,-.7,2.69);let m=p(n,.581,0,.638,1.04);return p(n,.58,0,.639,.85).scale.set(1.68,.047,1),p(n,-2.53,2.426,.635,.32),p(n,1.42,2.422,.638,.36),{x:n,star:m}}function S(n=!1,c=0){let e=new W,m=[],o=[],t=n?39:23,a=10,s=t*a,h=H=>ne(H+c*2181),z=(n?[.991,1,.995,.985,.964,.943,.932,.91]:[.99,1,.986,.937,.846,.739,.626,.49]).map((H,P)=>Array.from({length:s},(_,G)=>{let B=Math.floor(G/a),N=G%a/a,$=D=>(D%=t,(D+.54*(h(D)-.5)+P*.102*(h(D+91)-.5)+.137*(h(D+301*P)-.5))/t),V=ce*($(B)*(1-N)+$(B+1)*N),b=1-Math.pow(Math.abs(2*N-1),3),x=Math.min(1,P*.65),r=(.044+.135*h(B+14))*x,w=(h(G+811*P)-.5)*.057,I=.043*Math.sin(12*V+P*.47)+.023*Math.sin(31*V-P*.37)+w,A=H+x*(I*(n?.45:1)+.046*(h(B+85)-.5))-(N===0?r:.012*(1-b)),U=[.009,.041,.082,.134,.192,.241,.295,.343][P]+x*(w*.61+.036*Math.sin(13*V)+.02*Math.sin(43*V)+.037*Math.sin(7*V+c));return{point:[Math.cos(V)*A,-U,Math.sin(V)*A],open:N===0?.035:.63+.37*b}}));z.slice(1).forEach((H,P)=>H.forEach((_,G)=>{let B=(G+1)%s,N=z[P];for(let $ of[N[G],N[B],_,_,N[B],H[B]])m.push(...$.point),o.push($.open)}));let L=new Me;L.setAttribute("position",new we(m,3)),L.computeVertexNormals(),L.setAttribute("openness",new we(o,1)),d(e,L,l.basalt),d(e,new X(1,.992,.035,144),n?l.plinth:l.obsidian,0,-.015),R(e,.994,n?.005:.009,0,l.alloy);let q=R(e,n?.999:.924,n?.002:.004,.005),E=p(e,.55,.025,.73,n?.002:.32);return n||p(e,-.64,.025,.65,.27),{group:e,rim:q,spark:E}}function g(n){let c=Xe(512,e=>{let m=e.createLinearGradient(0,20,480,422);for(let[o,t]of[[0,144],[.19,62],[.54,15],[.85,50],[1,97]])m.addColorStop(o,`rgba(${t},${t+2},${t+5},.76)`);if(e.fillStyle=m,e.beginPath(),e.roundRect(0,0,512,512,19),e.fill(),e.clip(),e.strokeStyle="#f0f6ff",e.lineWidth=3,e.fillStyle="white",n==="web"||n==="mobile"){if(n==="mobile")e.fillStyle="#05070a",e.beginPath(),e.roundRect(172,9,168,16,8),e.fill();else{e.fillStyle="#ffffff89",e.fillRect(0,0,512,72),e.fillStyle="#101216";for(let a=0;a<3;a++)e.beginPath(),e.arc(32+a*32,36,11,0,ce),e.fill()}e.fillStyle="#ffffffce",e.fillRect(35,94,123,8);for(let a=0;a<3;a++)e.fillRect(302+a*64,94,46,6);let t=e.createLinearGradient(0,122,0,317);t.addColorStop(0,"#ffffff0a"),t.addColorStop(1,"#ffffff87"),e.fillStyle=t,e.strokeStyle="#ffffff73",e.beginPath(),e.roundRect(34,127,444,171,13),e.fill(),e.stroke(),e.strokeStyle="white",e.beginPath(),e.moveTo(34,247),e.bezierCurveTo(200,100,250,372,478,164),e.stroke(),e.fillStyle="#ffffff49";for(let a=0;a<3;a++)e.beginPath(),e.roundRect(34+a*155,319,133,95,12),e.fill(),e.stroke();e.fillStyle="#ffffffbd",e.fillRect(34,440,356,8),e.fillRect(34,465,221,8)}else if(n==="content"){let o=e.createLinearGradient(85,285,440,200);["#fff","#686b72","#fff","#a7aebb","#fff"].forEach((t,a)=>o.addColorStop(a/4,t)),e.font="405px Georgia",e.fillStyle=o,e.textAlign="center",e.fillText("A",256,392,437)}else if(n==="wave")for(let o=0;o<110;o++){let t=9+Math.pow(Math.sin(o*.14),8)*85+ne(o)*36;e.fillRect(o*4.7,256-t,2.6,t*2)}else if(n==="print"){let o=f.naturalWidth,t=f.naturalHeight;e.globalAlpha=.89,e.drawImage(f,o*.29,0,o*.34,t,0,0,512,512)}else e.beginPath(),e.moveTo(184,166),e.lineTo(373,256),e.lineTo(184,346),e.fill()});return c.colorSpace=Ie,new Se({map:c,transparent:!0,depthWrite:!1,toneMapped:!1})}function C(n){let c=new W,e=[];if(n==="web"){let o=g("web"),t=g("mobile");for(let a=0;a<5;a++){let s=new W;c.add(s),e.push(s);let h=a>=3,y=a===4?.286:h?.569:.797,z=a===4?.641:h?1.014:.691;d(s,new oe(y,z,.071,3,.034),h?l.alloy:l.crystal);let L=h?.045:.018;d(s,new re(y-L,z-L),h?t:o,0,0,.037).renderOrder=3+a,p(s,-y*.46,z*.493,.041,h?.118:.17).renderOrder=9,h&&(s.position.set(a===4?.289:.619,z/2+.021,a===4?.415:.069),s.rotation.set(-.11,-.39,.08))}}else if(n==="content"){let o=[g("wave"),g("play"),g("print"),g("content")];for(let t=0;t<4;t++){let a=new W;c.add(a),e.push(a);let s=.684,h=.938+t*.107;a.position.set((t-1.5)*.349,.161-t*.036,(t-1.5)*.21),d(a,new oe(s,h,.051,2,.018),l.crystal,0,h/2),d(a,new re(s-.025,h-.025),o[t],0,h/2,.027).renderOrder=3+t,p(a,-s/2,h,.038,.166).renderOrder=8}}else if(n==="ai"){let o=new W;e.push(o),c.add(o),o.position.y=.835,o.rotation.z=.29;let t=d(o,new se(.642,56,32),l.crystal);t.renderOrder=-1,d(o,new se(.639,48,24),l.interior);let a=Array.from({length:76},(y,z)=>{let L=ce*ne(z),q=.623*Math.sqrt(ne(z+110));return new F(Math.cos(L)*q,ne(z+54)*.61-.305,Math.sin(L)*q)}),s=[];a.forEach((y,z)=>{for(let L of a.slice(z+1))y.distanceTo(L)<.285&&s.push(y,L);p(o,y.x,y.y,y.z,.065+.238*ne(z)**4).renderOrder=2});let h=new ve(new Me().setFromPoints(s),new ze({color:16777215,opacity:.22,transparent:!0,depthWrite:!1}));h.renderOrder=1,o.add(h);for(let y of[-1,1]){let z=d(o,new se(.694,80,28,0,ce,0,.993),l.shell);z.scale.y=y;let L=d(o,new se(.694,80,12,0,ce,1.09,.257),l.shell);L.scale.y=y;for(let q of[.993,1.09,1.347])R(o,.694*Math.sin(q),.006,.694*Math.cos(q)*y,l.alloy)}d(c,new X(.21,.316,.092,64),l.alloy,0,.052),d(c,new ke(.76,.039,12,80,Math.PI),l.alloy,0,.866).rotation.z=Math.PI}else if(n==="automation")for(let o=0;o<4;o++){let t=(o-1.5)*.405,a=.237+o*.369,s=d(c,new oe(.398,.398,.398,3,.022),l.cubeGlass,t,a,0);s.add(new ve(new Le(new be(.39,.39,.39)),T)),e.push(s),p(s,.193,.193,.193,.178);let h=[[0,o?-.369:-.258],[0,-.113],[.007,-.057],[.03,-.021],[.072,-.003],[.126,0],[o===3?.19:.405,0]],y=new Fe(h.map(([z,L])=>new F(t+z,a+L,0)));d(c,new te(y,32,.035,12),l.alloy),d(c,new te(y,32,.016,8),i,0,.003,.041),d(c,new X(.057,.057,.045,24),l.alloy,t,a-.203),d(c,new X(.056,.056,.04,24),l.alloy,t+.203,a).rotation.z=Math.PI/2,o<3&&(d(c,new X(.068,.068,.136,32),l.alloy,t+.405,a).rotation.x=Math.PI/2,d(c,new X(.057,.062,.016,32),l.bearing,t+.405,a,.074).rotation.x=Math.PI/2,p(c,t+.405,a+.046,.051,.153))}else{for(let o=0;o<6;o++){let t=new W;e.push(t),c.add(t),t.position.set((o-2.5)*.282,0,0);let a=d(t,new X(.144,.144,1,6),l.prismGlass,0,.5,0,!0);a.rotation.y=.29;let s=d(t,new X(.111,.144,.035,6),l.crystal,0,1.017,0,!0);s.rotation.y=.29,d(t,new X(.138,.145,.038,6),l.alloy,0,.022).rotation.y=.29,p(t,.048,.05,.145,.22),p(t,.048,.017,.211,.15).scale.set(.108,.094,1),p(t,-.075,1.031,.046,.142)}c.rotation.y=-.36}function m(o,t){e.forEach((a,s)=>{n==="web"&&s<3&&(a.position.set(-.618+s*.191-(2-s)*.03*t,1.064-s*.241+Math.sin(s+o)*.028*t,(s-1)*(.235+.082*t)),a.rotation.set(-.14,-.39+.068*s+.06*t,-.19+.046*s)),n==="ai"&&a.rotation.set(-.065,o*.23+t*1.42,.24+.045*t+.05*Math.sin(o),"ZXY"),n==="automation"&&a.rotation.set(s===2?.06:.139,.55+t*(s%2?1:-1)*Math.PI/2,s===2?.71:0),n==="growth"&&(a.scale.y=(.32+.197*s)*(1+t*(.138+.043*Math.sin(o*3+s)))),n==="content"&&(a.rotation.y=-.86+.055*s+.076*t,a.rotation.z=.167-.06*s+.028*t*(1-s),a.position.x=(s-1.5)*(.347+.056*t))})}return{group:c,animate:m}}return{monogram:u,plinth:S,object:C,glint:p}}var Je=["web","ai","automation","growth","content"],fe=l=>Math.min(1,Math.max(0,l)),ge=(l,f,i)=>l+(f-l)*i,Qe=[[.412,.519,1.11],[.904,.526,1.1],[.339,.812,1.2],[.524,.873,1.21],[.87,.839,1.18]],Ze=[[.17,.572,.79],[.838,.572,.79],[.199,.791,.94],[.51,.93,1.01],[.814,.795,.93]];function Ke(){return new le({uniforms:{power:{value:0},pulse:{value:0},reveal:{value:1},shift:{value:new F}},transparent:!0,depthWrite:!1,blending:me,vertexShader:"uniform vec3 shift;varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+shift*(1.-smoothstep(0.,.55,uv.x)),1.);}",fragmentShader:`varying vec2 v;uniform float power,pulse,reveal;
   void main(){
    float d=v.x-pulse;
    float light=.49+.37*power+exp(-d*d*550.);
    float a=1.-smoothstep(reveal,reveal+.04,v.x);
    gl_FragColor=vec4(.9,.96,1.,light*a);
   }`})}async function et(l,f=!1){let i=new He({canvas:l,antialias:!0,alpha:!1,powerPreference:"high-performance"}),T=await new _e().loadAsync("/ai-concierge-preview/media/shop-silver/lake.webp").catch(b=>{throw i.dispose(),b}),k=new Ae,v=new De(-9,9,5,-5,.1,160),p=new xe(1,1),d=new xe(1,1),R=Ue(T,p.texture),u=new ae(new re(2,2),R);u.frustumCulled=!1,u.renderOrder=-100,k.add(u);let S=new W;k.add(S);let g=je(d.texture),C=$e(g,T.image),{x:n,star:c}=C.monogram(),e=C.plinth(!0),m=new W;m.add(n,e.group),S.add(m),e.group.scale.set(3.52,1.48,3.52),n.position.y=2.54;let o=(f?[]:Je).map((b,x)=>{let r=C.plinth(!1,x+1),w=C.object(b),I=new W;I.add(r.group,w.group),S.add(I);let A=new ae(new te,Ke());S.add(A);let U=C.glint(S,0,0,0,.3);return{id:b,i:x,slab:r,artifact:w,root:I,thread:A,beacon:U,h:0,size:1,curve:new Re}}),t=1,a=0,s=0,h=0,y=!1,z=.108,L=Math.sin(z),q=Math.cos(z),E=new F;function H(b,x,r){a=b,s=x,h=b/x*10,y=b/x<1.18&&!f,v.left=-h/2,v.right=h/2,i.setPixelRatio(r),i.setSize(b,x,!1),p.setSize(Math.max(1,Math.round(b*r*.69)),Math.max(1,Math.round(x*r*.69))),d.setSize(Math.max(1,Math.round(b*r*.5)),Math.max(1,Math.round(x*r*.5))),R.uniforms.aspect.value=b/x;function w(A,U,D,Q,J){A.scale.setScalar(Q),A.position.set((U-.5)*h,Q*J,((D-.5)*10-1.09)/L)}f?w(m,.5,.755,.91,.457):y?w(m,.5,.47,Math.min(.78,h*.104),.457):w(m,.657,.673,Math.min(1.02,h*.052),.457),t=m.scale.x;let I=new F(0,2.54,0).multiplyScalar(m.scale.x).add(m.position);for(let A of o){let[U,D,Q]=(y?Ze:Qe)[A.i],J=Q*(y?Math.min(1.2,h*.145):Math.min(1.25,h*.053));w(A.root,U,D,J,.272),A.size=J;let Y=A.root.position.clone(),K=Y.clone().sub(I),O=I.clone().addScaledVector(K,.33),de=Y.clone().addScaledVector(K,-.27);O.y-=.85,de.y=Math.max(.14,de.y-.65),A.curve=new Re(I.clone(),O,de,Y),A.thread.geometry.dispose(),A.thread.geometry=new te(A.curve,80,.013,5,!1)}E.set(0,1.09/q,0)}let P=new F,_=new F;function G(b,x,r,w,I,A,U,D,Q=0){let J=1-Math.exp(-x*5.8),Y=o.find(M=>M.id===U),K=R.uniforms.focus;K.value=ge(K.value,Y?1:0,J);let O=K.value;m.scale.setScalar(t*Math.max(.001,1-O)),m.position.y=m.scale.x*.457,m.visible=O<.995,P.set(0,1.09/q,0),Y&&(P.x=Y.root.position.x-(y?0:h*.155/2.65),P.y=Y.size*.94-(y?.68:0),P.z=Y.root.position.z),E.lerp(P,J),_.copy(E),_.x+=r*.078,_.y+=w*.045,v.position.set(_.x+r*.95,_.y+L*52,_.z+q*52),v.lookAt(_),v.zoom=1+.062*I+O*(y?1.18:1.65),v.updateProjectionMatrix(),n.rotation.y=-.404+r*.12+.058*Math.sin(b*.59)+.245*I-.13*(1-D)+Q,g.uniforms.rotation.value=n.rotation.y,g.uniforms.turn.value=r*.53+.2*Math.sin(b*.76)+I*.61+Q,g.uniforms.time.value=b,g.uniforms.energy.value=D+I,c.scale.setScalar(.69+.12*Math.cos(b*1.34)+I*.34);for(let M of o){let ue=M.id===(U||A);M.h=ge(M.h,ue?1:0,J);let Z=M.h;M.root.scale.setScalar(M.size*Math.max(.001,1-O+(ue?Math.min(O,Z):0))),M.root.position.y=M.root.scale.x*.272,M.root.visible=ue||O<.995,M.thread.visible=O<.48,M.artifact.group.position.y=M.id==="content"?.024+.04*Z+.018*Math.sin(b*1.18+M.i):.005,M.artifact.animate(b,Z),M.slab.spark.scale.setScalar(.32+Z*.27),M.slab.rim.scale.setScalar(1+.035*Z);let ee=M.thread.material.uniforms;ee.shift.value.copy(c.position).applyQuaternion(n.quaternion).multiplyScalar(m.scale.x),ee.power.value=Z+I*.43,ee.reveal.value=fe(D*1.42-M.i*.09)*(1-fe(O*2.2));let pe=(b*(ue?.53:.18)+M.i*.237)%1.45;if(ee.pulse.value=pe,M.beacon.visible=O<.48&&pe<Math.min(1,ee.reveal.value),M.beacon.visible){let ye=fe(pe/.55);M.curve.getPointAt(pe,M.beacon.position).addScaledVector(ee.shift.value,1-ye*ye*(3-2*ye)),M.beacon.scale.setScalar(.29+.51*Z)}}if(R.uniforms.time.value=b,R.uniforms.drift.value=r*.008,u.visible=!1,S.scale.y=-1,i.setRenderTarget(p),i.setClearColor(0,0),i.render(k,v),u.visible=!0,S.scale.y=1,!f&&(!y||O>.1)){for(let M of g.glass)M.visible=!1;i.setRenderTarget(d),i.render(k,v);for(let M of g.glass)M.visible=!0;g.uniforms.refractScene.value=1}i.setRenderTarget(null),i.render(k,v),g.uniforms.refractScene.value=0}let B=new Oe,N=o.map(b=>b.root);function $(b){B.setFromCamera(b,v);let x=B.intersectObjects(N.filter(r=>r.visible),!0)[0]?.object;for(;x&&x.parent!==S&&x.parent;)x=x.parent;return o.find(r=>r.root===x)?.id??null}function V(){let b=new Set;k.traverse(x=>{let r=x;r.geometry?.dispose(),r.material&&b.add(r.material)});for(let x of b)x.map?.dispose(),x.dispose();T.dispose(),p.dispose(),d.dispose(),i.dispose()}return{draw:G,resize:H,pick:$,dispose:V,pixels:()=>a*s*i.getPixelRatio()**2}}async function pt(l,f){let{canvas:i,stage:T,frame:k,scroller:v}=l,p=await et(i);if(f.aborted)return p.dispose(),null;let d=k.getBoundingClientRect(),R=0,u=0,S=1,g=null,C=null,n=!1,c=!1,e=0,m=0,o=0,t=0,a=new he,s=new he,h=null,y=0,z=0,L=!1,q=l.intro==="full"?1.85:l.intro==="short"?.76:0,E=Ce(Te());function H(){d=k.getBoundingClientRect();let r=v.getBoundingClientRect();R=fe(-r.top/Math.max(1,r.height))}function P(){H();let{width:r,height:w}=d;r&&w&&p.resize(r,w,Math.min(devicePixelRatio||1,2,Math.sqrt(225e4/(r*w)))*S),G()}function _(r){if(e=0,!n||c||document.hidden)return;let w=m?Math.min((r-m)/1e3,.09):.016;m=r,E&&(o+=w),s.lerp(a,1-Math.exp(-w*4)),u=ge(u,R,1-Math.exp(-w*6)),z=ge(z,y,1-Math.exp(-w*(h===null?4:13))),p.draw(o,E?w:10,E?s.x:0,E?s.y:0,E?u:0,g,C,E&&q?fe(o/q):1,E?z:0),E&&(w>.038?t++:t=Math.max(0,t-1),t>36&&S>.72&&(S*=.84,t=0,P()),G())}function G(){!e&&n&&!c&&!document.hidden&&(e=requestAnimationFrame(_))}let B=new IntersectionObserver(([r])=>{n=r.isIntersecting,m=0,n&&(H(),G())});B.observe(k);let N=new ResizeObserver(P);N.observe(k),addEventListener("scroll",()=>{n&&(H(),E&&G())},{signal:f,passive:!0}),Ve(()=>{E=Ce(Te()),m=0,G()},f);let $=new he,V=r=>$.set((r.clientX-d.left)/d.width*2-1,1-(r.clientY-d.top)/d.height*2);i.addEventListener("pointerdown",r=>{L=!1,E&&!C&&r.isPrimary&&r.button===0&&(h=r.clientX)},{signal:f});let b=()=>{h=null,y=0};window.addEventListener("pointerup",b,{signal:f}),window.addEventListener("pointercancel",b,{signal:f}),window.addEventListener("blur",b,{signal:f}),i.addEventListener("pointermove",r=>{if(h!==null&&r.isPrimary){let I=r.clientX-h;if(Math.abs(I)>6&&(L=!0),L){y=1.45*Math.tanh(I*4/d.width),i.style.cursor="grabbing";return}}if(r.pointerType!=="mouse")return;a.copy(V(r));let w=p.pick(a);w!==g&&l.onHover(w),i.style.cursor=w?"pointer":C?"zoom-out":E?"grab":""},{signal:f,passive:!0}),i.addEventListener("pointerleave",()=>{a.set(0,0),l.onHover(null)},{signal:f}),i.addEventListener("click",r=>{if(L)return;let w=p.pick(V(r))||C;w&&l.onPick(w)},{signal:f}),i.addEventListener("webglcontextlost",()=>l.onLost(),{signal:f});function x(){c||(c=!0,cancelAnimationFrame(e),B.disconnect(),N.disconnect(),p.dispose())}return f.addEventListener("abort",x,{once:!0}),P(),p.draw(0,0,0,0,0,null,null,q?0:1),l.onLive(),T.shop3d={stats:()=>({progress:u,active:g,selected:C,quality:S,pixels:p.pixels()})},{setActive(r){g=r,G()},select(r){C=r,G()},dispose:x}}export{Je as ISLES,et as createLake,pt as mountShop3D};
