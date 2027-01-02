
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
const V=T.Vector3,pi=Math.PI,tau=pi*2;
let seed=171;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
const mount=(p,o,x=0,y=0,z=0)=>{p.add(o);o.position.set(x,y,z);return o};
const group=(...a)=>mount(a[0],new T.Group(),...a.slice(1));
const mesh=(p,g,m,...a)=>mount(p,new T.Mesh(g,m),...a);
const std=(color,metalness,roughness,props={})=>new T.MeshStandardMaterial({color,metalness,roughness,...props});
const light=(k=1)=>new T.MeshBasicMaterial({color:new T.Color(.82*k,.93*k,k)});
const thin=light(1.55),beam=light(5.3),silver=std(0xc5cfdf,.94,.15,{envMapIntensity:1.75}),graphite=std(0x263546,.84,.27);
const ball=new T.SphereGeometry(1,64,44),spark=new T.SphereGeometry(1,10,8),bead=new T.SphereGeometry(1,28,20),unit=new T.BoxGeometry(1,1,1);
function band(p,r,w,m,a=0,b=0,c=0){
 const obj=mesh(p,new T.TorusGeometry(r,w,w<.02?4:12,100),m);
 obj.rotation.set(a,b,c);return obj
}
function points(p,arr,s,o){
 const geo=new T.BufferGeometry().setFromPoints(arr);
 return mount(p,new T.Points(geo,new T.PointsMaterial({size:s,color:new T.Color(1.5,1.8,2),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:o})))
}
const line=(p,arr,opacity)=>mount(p,new T.LineSegments(new T.BufferGeometry().setFromPoints(arr),new T.LineBasicMaterial({color:new T.Color(2.,2.36,2.66),transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false})))
// What each camera draws. The water is rippled and half hidden by mist, so the reflection uses the light rocks and leaves out
// what lies flat on the lake or is only a few pixels wide.
export const DIRECT=1,MIRRORED=2;
export const direct=o=>{o.traverse(x=>x.layers.set(DIRECT));return o};
function rock(p,near,far,m,...a){const o=mesh(p,near,m,...a);o.layers.set(DIRECT);mesh(o,far,m).layers.set(MIRRORED);return o}
function pivot(p,x,y,z,r,m){const o=mesh(p,r>.3?ball:r>.07?bead:spark,m,x,y,z);o.scale.setScalar(r);return o}
function plasma(p,r,dense,quartz){
 const dome=pivot(p,0,0,0,r,quartz);
 dome.renderOrder=3;
 const cloud=group(p);
 const v=[],e=[],dust=[];
 const count=dense?84:23;
 for(let i=0;i<count;i++){
    let y=1-i*2/count;
    let l=Math.sqrt(1-y*y),a=i*2.39996;
    v.push(new V(l*Math.cos(a),y,l*Math.sin(a)).multiplyScalar(r*(.63+.26*rand())))
 }
 for(const [i,x] of v.entries())for(const y of v.filter(q=>q!==x).sort((a,b)=>a.distanceToSquared(x)-b.distanceToSquared(x)).slice(0,dense?5:3))if(v.indexOf(y)>i)e.push(x,y);
 line(cloud,e,.527);points(cloud,v,dense?.047:.022,.98);
 for(let i=0;i<(dense?438:43);i++)dust.push(new V(rand()-.5,rand()-.5,rand()-.5).normalize().multiplyScalar(r*(.3+rand()*.71)));
 points(cloud,dust,.014,.48);
 const swirl=group(p);
 const wave=[];
 for(let k=0;k<(dense?16:5);k++){
   let last;
   const a=k*.09;
   for(let j=0;j<=120;j++){
      const t=j/120*tau;
      const vertex=new V(.73*Math.cos(t),Math.sin(t*2.+a)*(.22+a*.07),.57*Math.sin(t+a*.44)).multiplyScalar(r);
      vertex.applyAxisAngle(new V(.67,.22,.71).normalize(),a);
      if(j)wave.push(last,vertex);
      last=vertex
   }
 }
 line(swirl,wave,dense?.183:.23);
 pivot(p,0,0,0,r*.052,beam);
 return (t,burst)=>{cloud.rotation.set(.14*Math.sin(.57*t),t*.14,0);swirl.rotation.set(t*.13,t*-.37,t*.29);swirl.scale.setScalar(1+.13*Math.sin(t*1.2)+burst*.35)}
}

function filaments(p,target,i){
 const g=group(p),dot=mesh(g,spark,beam);dot.scale.setScalar(.048);
 let curve;
 const glines=[beam,thin,thin].map(m=>mesh(g,new T.BufferGeometry(),m));
 const offset=new V();
 return {
  connect(start,end,amount){
    for(let k=0;k<3;k++){
      let mid=start.clone().lerp(end,.49);mid.y+=amount+k*.095;mid.z+=k*.085;
      const path=new T.QuadraticBezierCurve3(start,mid,end);
      if(!k)curve=path;
      glines[k].geometry.dispose();glines[k].geometry=new T.TubeGeometry(path,48,k?.005:.0115,4,false);
    }
  },
  step(t,movingEnd){
     if(!curve)return;
     const phase=(t*.32+i*.23)%1;
     curve.getPoint(phase,dot.position);
     if(movingEnd){
        offset.subVectors(movingEnd,curve.v2);
        for(const o of glines){
           const a=o.geometry.attributes.position;
           const ref=o.geometry.userData.original||(o.geometry.userData.original=a.array.slice());
           for(let n=0;n<a.count;n++){
              const amt=o.geometry.attributes.uv.getX(n);
              a.setXYZ(n,ref[n*3]+amt*offset.x,ref[n*3+1]+amt*offset.y,ref[n*3+2]+amt*offset.z)
           }
           a.needsUpdate=true;
        }
        dot.position.addScaledVector(offset,phase)
     }
     dot.scale.setScalar(.046+.021*Math.sin(4*t+i))
   }
 }
}
function ticks(p,r,n,w,d,h,m,skip=1){
 const parts=[];
 for(let i=0;i<n;i++){
    const a=tau*i/n;
    const geo=new T.BoxGeometry(w,i%skip?d*.5:d,h).translate(0,r,0).rotateZ(a);parts.push(geo);
 }
 return mesh(p,mergeGeometries(parts),m)
}
// Decoded before it is handed to WebGL, so the upload never waits for the image decoder in the middle of a frame.
export async function picture(url){
 const img=new Image();img.decoding='async';img.src=url;await img.decode();
 const tex=new T.Texture(img);tex.needsUpdate=true;return tex
}
export async function loadSculptures(art){
 seed=171;
 const bytes=fetch(art.glb).then(r=>{if(!r.ok)throw Error('Flight model: '+r.status);return r.arrayBuffer()});
 const lightRocks=fetch(art.far).then(r=>{if(!r.ok)throw Error('Flight rocks: '+r.status);return r.arrayBuffer()});
 const maps=Promise.all([art.basalt,art.calcite,art.signal,art.reef,art.obsidian,art.steel].map(picture));
 const [array,distant,[stone,vein,xface,reef,gem,studio]]=await Promise.all([bytes,lightRocks,maps]);
 const loader=new GLTFLoader(),glb=await loader.parseAsync(array,''),far=await loader.parseAsync(distant,'');
 const geo={};glb.scene.traverse(o=>{if(o.isMesh)geo[o.name]=o.geometry});
 // tools/flight/rocks.mjs: joined corners, no normals. Flat facets are rebuilt here.
 far.scene.traverse(o=>{if(o.isMesh){geo[o.name]=o.geometry.toNonIndexed();geo[o.name].computeVertexNormals()}});
 for(const tex of [stone,vein,xface,reef,gem,studio]){tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;tex.anisotropy=4}
 // GLB uses top-origin texture coordinates. These local maps were authored bottom-up.
 for(let g of Object.values(geo)){let uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i))}
 const clock={value:0};
 const basalt=std(0x484b4f,.18,.38,{map:reef,bumpMap:reef,bumpScale:.151,roughnessMap:reef,envMapIntensity:.59});
 basalt.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{strata:{value:stone}});
  s.vertexShader='varying vec3 bed;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbed=position;');
  s.fragmentShader='uniform sampler2D strata;varying vec3 bed;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=.21+roughnessFactor*1.65;').replace('#include <opaque_fragment>',`
    float edge=texture2D(map,vMapUv).r;
    float grit=texture2D(strata,bed.xz*.244+bed.y*.047).r;
    float up=smoothstep(.27,.83,abs(inverseTransformDirection(normal,viewMatrix).y));
    float val=mix(edge,grit,up);
    float occlusion=smoothstep(-.16,.875,bed.y);
    vec3 mineral=pow(vec3(.91,.96,1.)*val,vec3(2.16));
    outgoingLight=(mix(.41,.73,up)*min(vec3(.53),outgoingLight)*(.19+val*2.21)+min(mineral,vec3(.61))*.61)*(.165+.835*occlusion);
    outgoingLight+=vec3(.0012,.0015,.0021);
    #include <opaque_fragment>`)
 }
 // View-dependent optical depth, uncoated stone and polished mineral inclusions.
 function mineral(isCut){
   const m=std(0x20252b,.74,.164,{map:gem,bumpMap:vein,bumpScale:.009,envMapIntensity:1.08});
   m.customProgramCacheKey=()=>isCut?'diamond':'nero';
   m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{calcite:{value:vein},studio:{value:studio},dxTime:clock,cut:{value:+isCut}});
    s.fragmentShader='uniform sampler2D calcite,studio;uniform float cut,dxTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 V=normalize(vViewPosition);
      vec3 ray=reflect(-V,normal);
      float g=pow(1.-clamp(dot(V,normal),0.,1.),3.);
      vec2 ss=vec2(.5+atan(ray.x,ray.z)*.159155,.5+asin(clamp(ray.y,-1.,1.))*.31831);
      vec2 uv=vMapUv;
      float polish=texture2D(calcite,uv*vec2(4.71,3.39)).g;
      float panel=texture2D(studio,ss+vec2(.0014*polish)).g;
      vec2 refr=uv+normal.xy*.093+V.xy*.145;
      float layers=texture2D(map,refr).g*.72+texture2D(map,uv*1.3+ray.xy*.13).g*.28;
      float veins=texture2D(calcite,uv*vec2(1.38,1.1)+.13).g;
      float facets=pow(layers,1.69)*(.396+.729*cut);
      float shell=panel*panel*(.089+.16*cut+.41*g)*(.41+layers*1.17);
      float cracks=pow(smoothstep(.071,.58,veins),1.39)*(1.58+.45*sin(dxTime*1.72+uv.y*7.8));
      float hair=pow(polish,2.)*.22;
      outgoingLight=outgoingLight*(.54+layers*.8)+vec3(.75,.86,1.)*(.004+shell+facets+.215*g+cracks+hair);
      #include <opaque_fragment>`)
   };
   return m
 }
 const marble=mineral(false),crystal=mineral(true);
 const quartz=new T.ShaderMaterial({
   uniforms:{studio:{value:studio}},transparent:true,depthWrite:false,
   vertexShader:`varying vec3 n;varying vec3 eye;void main(){n=normalMatrix*normal;vec4 a=modelViewMatrix*vec4(position,1.);eye=-a.xyz;gl_Position=projectionMatrix*a;}`,
   fragmentShader:`varying vec3 n;varying vec3 eye;uniform sampler2D studio;
    void main(){vec3 N=normalize(n),V=normalize(eye),R=reflect(-V,N);
     float f=pow(1.-clamp(dot(N,V),0.,1.),2.87);
     vec2 ss=vec2(.5+atan(R.x,R.z)*.159155,.5+asin(clamp(R.y,-1.,1.))*.31831);
     float l=texture2D(studio,ss).g;
     float hi=pow(max(0.,dot(N,normalize(vec3(-.55,.75,.43)))),29.);
     float a=.055+.126*l+.87*f+.48*hi+.21*pow(abs(N.y),7.);
     gl_FragColor=vec4(vec3(.77,.901,1.)*(.121+.372*l+2.91*f+hi*.95),min(.976,a));}`
 });
 const tablet=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:`varying vec2 v;varying vec3 n;void main(){v=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;varying vec3 n;void main(){
    vec2 d=min(v,1.-v)*vec2(1.,2.4);
    float edge=1.-smoothstep(.00,.049,min(d.x,d.y));
    float frosted=smoothstep(.12,.89,v.y)+.3*abs(v.x-.5);
    float sheen=pow(max(0.,1.-abs(v.x+.61*v.y-.68-normalize(n).x)*2.),3.);
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))))-.5;
    gl_FragColor=vec4(vec3(.79,.9,1.)*(.029+edge*.64+.125*frosted+.161*sheen+.031*grain),.67+edge*.32);}`
 });

 const face=std(0x39424d,.64,.229,{map:stone,bumpMap:stone,bumpScale:.027,envMapIntensity:1.23});
 face.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{signalTex:{value:xface},calcite:{value:vein},dxTime:clock});
   s.fragmentShader='uniform sampler2D signalTex,calcite;uniform float dxTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 st=vMapUv;float front=step(.01,st.x);
    vec3 orig=texture2D(signalTex,st).rgb;
    float crack=pow(smoothstep(.34,.95,orig.g),1.65);
    float energy=1.75+.46*sin(2.*dxTime+st.y*20.);
    vec3 quartz=texture2D(calcite,st*vec2(3.8,3.9)+.72).rgb;
    outgoingLight=outgoingLight*mix(.29+texture2D(map,st*vec2(.26,.42)).r*2.8,.63,front)+front*pow(orig,vec3(2.07))*.74+vec3(.77,.93,1.)*energy*crack*front+pow(quartz,vec3(2.15))*mix(.33,.21,front);
    #include <opaque_fragment>`)
 }
 return {geo,basalt,marble,face,clock,crystal,studio,quartz,tablet,textures:[stone,vein,xface,reef,gem,studio]}
}
export function station(i,parent,assets,origin){
 const {geo,basalt,marble,face,crystal,quartz,tablet}=assets;
 const root=mount(parent,new T.Group(),...origin);
 const animate=[],pins=[],active=[];
 const hit=(obj,id)=>{obj.userData.service=id;active.push(obj);return obj};
 const main=rock(root,geo.Reef,geo.ReefFar,basalt);
 main.scale.set(...(i?[.82,.747,.83]:[1.14,.91,1.095]));
 const center=[2.85,3.14,3.31,3.04,3.59][i];
 const turn=group(root,0,center,0),ripple=group(root);
 hit(main,-1);
 if(i===0){
    const o=mesh(turn,geo.Signal,face);
    o.rotation.y=.18;o.scale.set(1.115,1.062,1);
    for(let s of [-1,1]){
      const m=new T.MeshStandardMaterial({color:0xffffff,emissive:0xf3faff,emissiveIntensity:3.85,roughness:.32})
      const h=6.95;
      const pillar=hit(mesh(root,unit,m,3.19*s,h*.5-.045,-.76),-1);pillar.scale.set(.425,h,.47);
      pillar.rotation.y=-s*.22;
      
      const light=new T.PointLight(0xc3e0ff,12,5,1.7);mount(root,light,3.05*s,1.85,.05)
    }
    const debris=group(root);
    for(let j=0;j<14;j++){
      const s=j%2?-1:1,sc=.028+rand()*.078;
      const item=mesh(debris,geo.SkerryTiny,basalt,(3.18+rand()*1.62)*s,0,rand()*2.2-.45);
      item.scale.set(sc,sc*2.2,sc);item.rotation.y=j*2;
    }
    debris.updateMatrixWorld();const parts=debris.children.map(c=>c.geometry.clone().applyMatrix4(c.matrix));debris.clear();mesh(debris,mergeGeometries(parts),basalt)
 }
 if(i===1){
    const heart=mesh(turn,geo.Kernel,crystal);heart.scale.setScalar(1.049);
    const core=group(turn);
    // Billet gimbals with a polished bevel, a luminous inner lip and two counter-rotors.
    for(let j=0;j<3;j++){
      const axis=group(core),r=1.988-j*.285;
      mesh(axis,geo.Orbit,marble).scale.setScalar(r);
      band(axis,r*1.074,.012,silver).position.z=.082*r;
      band(axis,r*.92,.009,j===0?thin:silver).position.z=.07*r;
      if(!j)ticks(axis,r,8,.02,.30,.378,silver)
      animate.push(t=>{
        const spin=t*(j===1?-.22:.161);
        axis.rotation.set(.22+.729*j+.115*Math.sin(.38*t+j), j*.456+.327*Math.cos(t*.36+j),spin,'ZXY')
      })
    }
    band(core,1.42,.018,beam,.145,1.224,.485);
    animate.push(t=>{core.rotation.z=.29*Math.cos(t*.42);heart.rotation.y=t*-.217})
 }
 if(i===2){
    for(let j=0;j<5;j++){
      const r=2.01-.15*j;
      const o=mesh(root,new T.CylinderGeometry(r-.045,r,.116,80),j%2?graphite:silver,0,.864+j*.119);
      hit(o,-1);band(o,r-.045,.019,j%2?thin:silver,pi/2).position.y=.056
    }
    const orb=group(turn);animate.push(plasma(orb,1.85,true,quartz));
    for(let j=0;j<2;j++)band(turn,2.14+j*.14,.005,thin,.35,j*.34,.3);
    const lineDust=[];
    for(let j=0;j<300;j++){let a=rand()*tau;lineDust.push(new V(2.43*Math.cos(a),2.43*Math.sin(a),rand()*.17))}
    const tracer=points(turn,lineDust,.013,.79);animate.push(t=>tracer.rotation.z=-t*.11)
 }
 if(i===3){
    const shell=group(turn);
    mesh(shell,geo.Arch,marble);mesh(shell,geo.Bezel,silver);
    for(const [r,w,m,d] of [[2.078,.019,silver,.11],[1.991,.015,thin,.23],[1.72,.026,silver,.217],[1.607,.016,beam,.142],[1.46,.118,graphite,0],[1.434,.025,silver,.12],[1.34,.022,beam,.054],[1.29,.04,silver,0]])band(shell,r,w,m).position.z=d;
    ticks(shell,1.875,8,.094,.41,.49,silver);ticks(shell,1.2,96,.012,.091,.024,thin,4);
    const gyros=group(turn);
    for(let j=0;j<3;j++){let a=group(gyros),r=.947-j*.22;
      mesh(a,geo.Orbit,silver).scale.setScalar(r);
      band(a,.933*r,.01,thin);
      animate.push(t=>a.rotation.set(j*.44+t*.26,.64*j+.42*Math.cos(t*.62),j*.9-t*.41))}
    const jewel=mesh(gyros,geo.Kernel,crystal);jewel.scale.setScalar(.324);
    animate.push(t=>{shell.rotation.z=-t*.061;gyros.rotation.z=t*.21;jewel.rotation.y=-.31*t});
    const crown=group(turn,0,2.561,0);animate.push(plasma(crown,.369,false,quartz));band(crown,.51,.023,silver,pi*.39);
    mesh(turn,new T.CylinderGeometry(.009,.012,.248,8),beam,0,2.153,0)
 }
 if(i===4){
    const spire=group(turn);
    mesh(spire,geo.Inlay,silver);mesh(spire,geo.Crown,crystal);
    const halo=group(turn,0,.072,0);
    band(halo,2.13,.071,silver,pi/2);
    band(halo,2.199,.02,beam,pi/2);band(halo,2.039,.019,thin,pi/2);
    animate.push(t=>{spire.rotation.y=.31*Math.sin(t*.397);halo.rotation.z=.052*Math.cos(.7*t);halo.rotation.x=.08*Math.sin(.63*t)})
 }
 if(i){
    for(let n=0;n<3;n++)band(ripple,2.91+.185*n,.006,n?thin:light(2.3),pi/2).position.y=.034;
    direct(ripple);
    for(let j=0;j<(i===4?6:4);j++){
       const sign=j<(i===4?3:2)?-1:1;
       const tile=group(root);
       const base=hit(rock(tile,geo.Skerry,geo.SkerryFar,basalt),j);
       base.scale.set(.38,.53,.48);base.rotation.y=.1*sign*j;
       const rings=group(tile,0,.047,0);
       for(let n=0;n<3;n++)band(rings,1.33+n*.145,.009,n===0?thin:light(.63),pi/2);
       direct(rings);
       const pin=group(tile,0,.57,0);
       const body=group(tile,0,.62,0);
       const node=group(root);
       const conduit=filaments(root,pin,j);
       let link=pin;
       if(i===2){
          hit(pivot(node,0,0,0,.298,quartz),j);pivot(node,0,0,0,.175,crystal);
          pivot(node,0,0,.178,.048,beam);
          band(node,.42,.015,thin,1.27);band(node,.32,.014,silver,.24);
          link=node;
       }
       if(i>=3){
          const h=i===4?2.19:2.55;
          const w=i===4?.734:1.08;
          const glass=hit(mesh(body,unit,tablet,0,h*.5,0),j);
          glass.scale.set(w,h,.125);
          mount(glass,new T.LineSegments(new T.EdgesGeometry(unit),new T.LineBasicMaterial({color:0xeaf5ff,transparent:true})));
          const trim=mesh(body,unit,silver,0,.035,0);trim.scale.set(w+.07,.088,.235);
          const rim=mesh(body,unit,thin,0,h,0);rim.scale.set(w,.024,.154);
          pin.position.y=.62+h*.46;
          pivot(body,0,h*.64,.08,.056,beam)
       }
       pins.push({link,node,tile,body,pin,rings,conduit,sign,j,origin:new V(),base:new V()});
       animate.push(t=>{
         const d=.027*Math.sin(t*1.34+j);tile.position.y=d;
         rings.scale.setScalar(.98+.045*Math.sin(t*1.74+j*.72));
         if(i===2){
            const a=t*.29+j*1.8;node.position.copy(pins[j].origin);
            node.position.x+=.43*Math.sin(a);node.position.y+=.21*Math.cos(a);node.position.z+=.64*Math.cos(a);
         }
         conduit.step(t,i===2?node.position:null)
       })
    }
 }
 hit(turn,-1)
 const dust=points(root,Array.from({length:120},()=>new V((rand()-.5)*12,rand()*6,rand()*4-2)),.013,.43);direct(dust);
 return {root,turn,main,ripple,pins,active,center,animate(t,burst,yaw,pitch){
   turn.rotation.y=yaw+.049*Math.sin(.55*t+i);
   turn.rotation.x=pitch;
   if(i)turn.position.y=center+.078*Math.sin(t*1.26+i);
   for(const fn of animate)fn(t,burst);
   dust.rotation.y=t*.024;dust.position.y=.3*Math.sin(t*.55)
 }}
}
