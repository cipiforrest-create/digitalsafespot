import {
 AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, EdgesGeometry,
 ExtrudeGeometry, Float32BufferAttribute, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
 Object3D, PlaneGeometry, Shape, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3,
 type Material
} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {studio} from './shop-materials';
import type {IsleId} from './shop-3d';

const tau=Math.PI*2;
const random=(i:number)=>{const x=Math.sin(i*78.233+2.4)*43758.5453;return x-Math.floor(x);};
function bitmap(size:number,paint:(ctx:CanvasRenderingContext2D)=>void){
 const c=document.createElement('canvas');c.width=c.height=size;
 paint(c.getContext('2d')!);return new CanvasTexture(c);
}

export function sculptures(m:ReturnType<typeof studio>,landscape:HTMLImageElement){
 const white=new MeshBasicMaterial({color:0xf4fbff});
 const edge=new LineBasicMaterial({color:0xf3f8ff,transparent:true,opacity:.39,depthWrite:false});
 const halo=bitmap(128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  for(const [stop,alpha] of [[0,1],[.06,.93],[.18,.42],[.45,.115],[1,0]])g.addColorStop(stop,'rgba(221,235,255,'+alpha+')');
  c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 const light=new SpriteMaterial({map:halo,blending:AdditiveBlending,transparent:true,depthWrite:false});
 function glint(parent:Object3D,x:number,y:number,z:number,size:number){
  const sprite=new Sprite(light);sprite.position.set(x,y,z);sprite.scale.setScalar(size);
  parent.add(sprite);return sprite;
 }
 function solid(parent:Object3D,geo:BufferGeometry,mat:Material,x=0,y=0,z=0,outline=false){
  const mesh=new Mesh(geo,mat);mesh.position.set(x,y,z);parent.add(mesh);
  if(outline)mesh.add(new LineSegments(new EdgesGeometry(geo,26),edge));
  return mesh;
 }
 function hoop(parent:Object3D,r:number,w:number,y:number,mat:Material=white){
  const mesh=solid(parent,new TorusGeometry(r,w,8,100),mat,0,y);mesh.rotation.x=Math.PI/2;return mesh;
 }
 function monogram(){
  const x=new Group();
  // A continuous forging. These coordinates describe the inset brushed face,
  // before the chamfer extends the perimeter. Keep in sync with the inlay shader.
  const outline=new Shape();
  outline.moveTo(-2.56,2.42);
  for(const [u,v] of [[-1.38,2.42],[0,.725],[1.38,2.42],[2.56,2.42],
   [.59,0],[2.56,-2.42],[1.38,-2.42],[0,-.725],[-1.38,-2.42],[-2.56,-2.42],[-.59,0]])outline.lineTo(u,v);
  outline.closePath();
  const casting=new ExtrudeGeometry(outline,{depth:1.03,bevelThickness:.115,bevelSize:.12,bevelSegments:1});
  casting.translate(0,0,-.515);
  solid(x,casting,m.brushed);
  // The key is behind the cross, occluded by the metal at oblique angles.
  glint(x,0,.55,-.69,4.36);
  glint(x,.06,-.68,-.7,2.69);
  const star=glint(x,.581,0,.638,1.04);
  glint(x,.58,0,.639,.85).scale.set(1.68,.047,1);
  glint(x,-2.53,2.426,.635,.32);
  glint(x,1.42,2.422,.638,.36);
  return {x,star};
 }

 // Cut through successive strata at a different angle for each fault.
 // Paired lips share a recessed line of vertices so the gaps have real depth.
 function plinth(hero=false,seed=0){
  const group=new Group(),verts:number[]=[],occlusion:number[]=[];
  const blocks=hero?39:23, steps=10, count=blocks*steps;
  const rnd=(i:number)=>random(i+seed*2181);
  const profile=hero?[.991,1,.995,.985,.964,.943,.932,.91]:[.99,1,.986,.937,.846,.739,.626,.49];
  const layers=profile.map((radius,j)=>Array.from({length:count},(_,i)=>{
   const block=Math.floor(i/steps),t=(i%steps)/steps;
   const fault=(k:number)=>{
    k%=blocks;
    return (k+.54*(rnd(k)-.5)+j*.102*(rnd(k+91)-.5)+.137*(rnd(k+301*j)-.5))/blocks;
   };
   const a=tau*(fault(block)*(1-t)+fault(block+1)*t);
   const lip=1-Math.pow(Math.abs(2*t-1),3);
   const depth=Math.min(1,j*.65);
   const split=(.044+.135*rnd(block+14))*depth;
   const grain=(rnd(i+811*j)-.5)*.057;
   const ledge=.043*Math.sin(12*a+j*.47)+.023*Math.sin(31*a-j*.37)+grain;
   const r=radius+depth*(ledge*(hero?.45:1)+.046*(rnd(block+85)-.5))-(t===0?split:.012*(1-lip));
   const drop=[.009,.041,.082,.134,.192,.241,.295,.343][j]+depth*(grain*.61+.036*Math.sin(13*a)+.02*Math.sin(43*a)+.037*Math.sin(7*a+seed));
   return {point:[Math.cos(a)*r,-drop,Math.sin(a)*r],open:t===0?.035:.63+.37*lip};
  }));
  layers.slice(1).forEach((row,j)=>row.forEach((p,i)=>{
   const k=(i+1)%count,prev=layers[j];
   for(const v of [prev[i],prev[k],p,p,prev[k],row[k]]){
    verts.push(...v.point);occlusion.push(v.open);
   }
  }));
  const geo=new BufferGeometry();geo.setAttribute('position',new Float32BufferAttribute(verts,3));geo.computeVertexNormals();
  geo.setAttribute('openness',new Float32BufferAttribute(occlusion,1));
  solid(group,geo,m.basalt);
  solid(group,new CylinderGeometry(1,.992,.035,144),hero?m.plinth:m.obsidian,0,-.015);
  hoop(group,.994,hero?.005:.009,0,m.alloy);
  const rim=hoop(group,hero?.999:.924,hero?.002:.004,.005);
  const spark=glint(group,.55,.025,.73,hero?.002:.32);
  if(!hero)glint(group,-.64,.025,.65,.27);
  return {group,rim,spark};
 }

 function screen(kind:'web'|'mobile'|'content'|'play'|'wave'|'print'){
  const map=bitmap(512,c=>{
   const pane=c.createLinearGradient(0,20,480,422);
   for(const [p,v] of [[0,144],[.19,62],[.54,15],[.85,50],[1,97]])pane.addColorStop(p,`rgba(${v},${v+2},${v+5},.76)`);
   c.fillStyle=pane;c.beginPath();c.roundRect(0,0,512,512,19);c.fill();c.clip();
   c.strokeStyle='#f0f6ff';c.lineWidth=3;c.fillStyle='white';
   if(kind==='web'||kind==='mobile'){
    const mobile=kind==='mobile';
    if(mobile){
     c.fillStyle='#05070a';c.beginPath();c.roundRect(172,9,168,16,8);c.fill();
    }else{
     c.fillStyle='#ffffff89';c.fillRect(0,0,512,72);
     c.fillStyle='#101216';
     for(let i=0;i<3;i++){c.beginPath();c.arc(32+i*32,36,11,0,tau);c.fill();}
    }
    c.fillStyle='#ffffffce';c.fillRect(35,94,123,8);
    for(let i=0;i<3;i++)c.fillRect(302+i*64,94,46,6);
    const frost=c.createLinearGradient(0,122,0,317);
    frost.addColorStop(0,'#ffffff0a');frost.addColorStop(1,'#ffffff87');
    c.fillStyle=frost;c.strokeStyle='#ffffff73';
    c.beginPath();c.roundRect(34,127,444,171,13);c.fill();c.stroke();
    c.strokeStyle='white';c.beginPath();c.moveTo(34,247);c.bezierCurveTo(200,100,250,372,478,164);c.stroke();
    c.fillStyle='#ffffff49';
    for(let i=0;i<3;i++){c.beginPath();c.roundRect(34+i*155,319,133,95,12);c.fill();c.stroke();}
    c.fillStyle='#ffffffbd';c.fillRect(34,440,356,8);c.fillRect(34,465,221,8);
   }else if(kind==='content'){
    const foil=c.createLinearGradient(85,285,440,200);
    ['#fff','#686b72','#fff','#a7aebb','#fff'].forEach((s,i)=>foil.addColorStop(i/4,s));
    c.font='405px Georgia';c.fillStyle=foil;c.textAlign='center';c.fillText('A',256,392,437);
   }else if(kind==='wave'){
    for(let i=0;i<110;i++){
     const amp=9+Math.pow(Math.sin(i*.14),8)*85+random(i)*36;
     c.fillRect(i*4.7,256-amp,2.6,amp*2);
    }
   }else if(kind==='print'){
    // Echo the actual mountain lake on the photographic slide.
    const w=landscape.naturalWidth,h=landscape.naturalHeight;
    c.globalAlpha=.89;c.drawImage(landscape,w*.29,0,w*.34,h,0,0,512,512);
   }else{
    c.beginPath();c.moveTo(184,166);c.lineTo(373,256);c.lineTo(184,346);c.fill();
   }
  });
  map.colorSpace=SRGBColorSpace;
  return new MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
 }
 function object(id:IsleId){
  const group=new Group(),parts:Object3D[]=[];
  if(id==='web'){
   const browser=screen('web'),device=screen('mobile');
   for(let i=0;i<5;i++){
    const pane=new Group();group.add(pane);parts.push(pane);
    const mobile=i>=3,w=i===4?.286:mobile?.569:.797,h=i===4?.641:mobile?1.014:.691;
    solid(pane,new RoundedBoxGeometry(w,h,.071,3,.034),mobile?m.alloy:m.crystal);
    const lip=mobile?.045:.018;
    solid(pane,new PlaneGeometry(w-lip,h-lip),mobile?device:browser,0,0,.037).renderOrder=3+i;
    glint(pane,-w*.46,h*.493,.041,mobile?.118:.17).renderOrder=9;
    if(mobile){
     pane.position.set(i===4?.289:.619,h/2+.021,i===4?.415:.069);
     pane.rotation.set(-.11,-.39,.08);
    }
   }
  }else if(id==='content'){
   const art=[screen('wave'),screen('play'),screen('print'),screen('content')];
   for(let i=0;i<4;i++){
    const pane=new Group();group.add(pane);parts.push(pane);
    const w=.684,h=.938+i*.107;
    pane.position.set((i-1.5)*.349,.161-i*.036,(i-1.5)*.21);
    solid(pane,new RoundedBoxGeometry(w,h,.051,2,.018),m.crystal,0,h/2);
    solid(pane,new PlaneGeometry(w-.025,h-.025),art[i],0,h/2,.027).renderOrder=3+i;
    glint(pane,-w/2,h,.038,.166).renderOrder=8;
   }
  }else if(id==='ai'){
   const orb=new Group();parts.push(orb);group.add(orb);orb.position.y=.835;orb.rotation.z=.29;
   const glassCore=solid(orb,new SphereGeometry(.642,56,32),m.crystal);
   glassCore.renderOrder=-1;
   solid(orb,new SphereGeometry(.639,48,24),m.interior);
   const nodes=Array.from({length:76},(_,i)=>{
    const a=tau*random(i),r=.623*Math.sqrt(random(i+110));
    return new Vector3(Math.cos(a)*r,random(i+54)*.61-.305,Math.sin(a)*r);
   });
   const lines:Vector3[]=[];
   nodes.forEach((p,i)=>{
    for(const q of nodes.slice(i+1))if(p.distanceTo(q)<.285)lines.push(p,q);
    glint(orb,p.x,p.y,p.z,.065+.238*random(i)**4).renderOrder=2;
   });
   const network=new LineSegments(new BufferGeometry().setFromPoints(lines),new LineBasicMaterial({color:0xffffff,opacity:.22,transparent:true,depthWrite:false}));
   network.renderOrder=1;orb.add(network);
   for(const sign of [-1,1]){
    const cap=solid(orb,new SphereGeometry(.694,80,28,0,tau,0,.993),m.shell);cap.scale.y=sign;
    const band=solid(orb,new SphereGeometry(.694,80,12,0,tau,1.09,.257),m.shell);band.scale.y=sign;
    for(const angle of [.993,1.09,1.347])hoop(orb,.694*Math.sin(angle),.006,.694*Math.cos(angle)*sign,m.alloy);
   }
   solid(group,new CylinderGeometry(.21,.316,.092,64),m.alloy,0,.052);
   solid(group,new TorusGeometry(.76,.039,12,80,Math.PI),m.alloy,0,.866).rotation.z=Math.PI;
  }else if(id==='automation'){
   for(let i=0;i<4;i++){
    const x=(i-1.5)*.405,y=.237+i*.369;
    const cube=solid(group,new RoundedBoxGeometry(.398,.398,.398,3,.022),m.cubeGlass,x,y,0);
    cube.add(new LineSegments(new EdgesGeometry(new BoxGeometry(.39,.39,.39)),edge));
    parts.push(cube);glint(cube,.193,.193,.193,.178);
    // The fixed chrome spine is visible through the rotating glass in the refraction pass.
    const points=[[0,i?-.369:-.258],[0,-.113],[.007,-.057],[.03,-.021],[.072,-.003],[.126,0],[i===3?.19:.405,0]];
    const tube=new CatmullRomCurve3(points.map(([u,v])=>new Vector3(x+u,y+v,0)));
    solid(group,new TubeGeometry(tube,32,.035,12),m.alloy);
    solid(group,new TubeGeometry(tube,32,.016,8),white,0,.003,.041);
    solid(group,new CylinderGeometry(.057,.057,.045,24),m.alloy,x,y-.203);
    solid(group,new CylinderGeometry(.056,.056,.04,24),m.alloy,x+.203,y).rotation.z=Math.PI/2;
    if(i<3){
     solid(group,new CylinderGeometry(.068,.068,.136,32),m.alloy,x+.405,y).rotation.x=Math.PI/2;
     solid(group,new CylinderGeometry(.057,.062,.016,32),m.bearing,x+.405,y,.074).rotation.x=Math.PI/2;
     glint(group,x+.405,y+.046,.051,.153);
    }
   }
  }else{
   for(let i=0;i<6;i++){
    const col=new Group();parts.push(col);group.add(col);col.position.set((i-2.5)*.282,0,0);
    const shaft=solid(col,new CylinderGeometry(.144,.144,1,6),m.prismGlass,0,.5,0,true);
    shaft.rotation.y=.29;
    const crown=solid(col,new CylinderGeometry(.111,.144,.035,6),m.crystal,0,1.017,0,true);
    crown.rotation.y=.29;
    solid(col,new CylinderGeometry(.138,.145,.038,6),m.alloy,0,.022).rotation.y=.29;
    glint(col,.048,.05,.145,.22);
    glint(col,.048,.017,.211,.15).scale.set(.108,.094,1);
    glint(col,-.075,1.031,.046,.142);
   }
   group.rotation.y=-.36;
  }
  function animate(t:number,h:number){
   parts.forEach((part,i)=>{
    if(id==='web'&&i<3){
     part.position.set(-.618+i*.191-(2-i)*.03*h,1.064-i*.241+Math.sin(i+t)*.028*h,(i-1)*(.235+.082*h));
     part.rotation.set(-.14,-.39+.068*i+.06*h,-.19+.046*i);
    }
    if(id==='ai')part.rotation.set(-.065,t*.23+h*1.42,.24+.045*h+.05*Math.sin(t),'ZXY');
    if(id==='automation')part.rotation.set(i===2?.06:.139,.55+h*(i%2?1:-1)*Math.PI/2,i===2?.71:0);
    if(id==='growth')part.scale.y=(.32+.197*i)*(1+h*(.138+.043*Math.sin(t*3+i)));
    if(id==='content'){
     part.rotation.y=-.86+.055*i+.076*h;
     part.rotation.z=.167-.06*i+.028*h*(1-i);
     part.position.x=(i-1.5)*(.347+.056*h);
    }
   });
  }
  return {group,animate};
 }
 return {monogram,plinth,object,glint};
}
