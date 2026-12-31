import * as T from 'three';
import {direct} from './monuments';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Fibre optics fixed to the lake, joining real world-space points. The camera can
// fly in either direction and the current keeps flowing even when the user stops.
export function passage(parent,index,start,end,gaze,assets){
 const group=new T.Group();parent.add(group);
 const V=T.Vector3,PI=Math.PI;
 const flow={value:0},lit={value:0};
 const ribbon=new T.ShaderMaterial({
   uniforms:{flow,lit},transparent:true,depthWrite:false,
   vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float flow,lit;varying vec2 st;void main(){
     float t=fract(st.x*3.-flow*.33);
     float pulse=pow(t,10.);
     float e=smoothstep(.01,.154,st.x)*(1.-smoothstep(.88,1.,st.x));
     gl_FragColor=vec4(vec3(.71,.87,1.)*(1.4+pulse*5.),lit*e*(.59+pulse*.37));
   }`
 });
 const lines=[],main=[];
 const sign=index%2===0?1:-1;
 for(let j=0;j<=24;j++){
    const u=j/24;
    const p=gaze.getPoint((u+index)/4);
    p.x+=sign*Math.sin(u*PI*2)*Math.sin(u*PI)*2.56;
    p.y=.166+Math.sin(u*PI)**2*.52+.76*Math.pow(Math.sin(PI*u*2),2);
    main.push(p)
 }
 main[0]=new V(...start);main[24]=new V(...end);
 const route=new T.CatmullRomCurve3(main);
 for(const [k,thickness] of [[0,.021],[1,.01],[-1,.012],[2,.006],[-2,.006]]){
   const points=main.map((p,n)=>{
     const q=n/24;
     const offset=.142*k*(.88+.68*Math.cos(q*21+k*.42));
     return p.clone().add(new V(offset,Math.sin(q*14+k)*k*.089,offset*sign*.72));
   });
   lines.push(new T.TubeGeometry(new T.CatmullRomCurve3(points),108,thickness,5,false));
 }
 group.add(new T.Mesh(mergeGeometries(lines),ribbon));
 const banks=assets.basalt.clone();banks.onBeforeCompile=assets.basalt.onBeforeCompile;
 banks.transparent=true;
 const rocks=new T.InstancedMesh(assets.geo.SkerryFar,banks,18);
 const tmp=new T.Object3D();
 for(let j=0;j<18;j++){
   const q=.09+.71*((j*7.82)%18)/18;
   const p=route.getPoint(q),d=route.getTangent(q);
   const offset=(j%2?-1:1)*(5.45+Math.sin(2.536*j)*1.43+(j%4)*1.62);
   tmp.position.set(p.x+d.z*offset,-.16,p.z-d.x*offset);
   const scale=.22+.64*(.5+.5*Math.cos(j*6.9));
   tmp.scale.set(scale,scale*(1.02+.26*Math.sin(j)),scale*.82);
   tmp.rotation.y=3.61*j;tmp.updateMatrix();rocks.setMatrixAt(j,tmp.matrix);
 }
 group.add(rocks);
 const sparks=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:new T.Color(2.7,3.8,4.9),transparent:true,depthWrite:false}),112);
 group.add(direct(sparks));
 const step=(i,f,time)=>{
   group.visible=index===i&&f>.024&&f<.976;
   if(!group.visible)return;
   const amount=T.MathUtils.smoothstep(Math.min(f,1-f),.024,.222);
   lit.value=banks.opacity=sparks.material.opacity=amount;
   flow.value=time;
   for(let n=0;n<112;n++){
     const q=.037+.93*((n/112+.049*time)%1);
     route.getPoint(q,tmp.position);
     tmp.position.x+=.54*Math.cos(n*73.88+time*1.17);
     tmp.position.y+=.31+.432*Math.sin(n*4.521+time);
     tmp.scale.setScalar(.009+.03*Math.pow(Math.cos(n*3.27+time*1.39),6));
     tmp.updateMatrix();sparks.setMatrixAt(n,tmp.matrix)
   }
   sparks.instanceMatrix.needsUpdate=true
 };
 step.group=group;
 step.warm=()=>{lit.value=banks.opacity=sparks.material.opacity=1};
 return step
}
