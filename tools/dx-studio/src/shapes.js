// Parametric surfaces, in object space. No remote meshes or image textures.
const PI=Math.PI, TAU=PI*2, C=Math.cos, S=Math.sin, pow=(x,y)=>Math.sign(x)*Math.abs(x)**y;
const sum=(a,b)=>a.map((x,i)=>x+b[i]), mul=(a,k)=>a.map(x=>x*k), sub=(a,b)=>sum(a,mul(b,-1));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], norm=a=>mul(a,1/(Math.hypot(...a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sat=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const rx=([x,y,z],a)=>[x,C(a)*y-S(a)*z,S(a)*y+C(a)*z];
const rz=([x,y,z],a)=>[C(a)*x-S(a)*y,S(a)*x+C(a)*y,z];
const ry=([x,y,z],a)=>[C(a)*x+S(a)*z,y,-S(a)*x+C(a)*z];
const METAL=0,TEXTILE=1,CHROME=2,SEAM=3,PAD=4,BRASS=5,PAINT=6,DIFFUSER=7,SOFT=8,GRIP=9,ENGRAVE=10,TRIM=11,FINISH=12;
// Linear monogram. Each raised stroke is part of the mesh and casts its own highlights.
const mono={
 A:'0089g0/44c4', B:'0009c9g7g6c5/05c5g4g2c000', C:'g8c949070240c0g1',D:'0009b9g7g2b000',
 E:'g90900g0/05c5',F:'g90900/05c5',G:'g7c949070240c0g2g485',H:'0009/g9g0/05g5',I:'19f9/8980/00g0',
 J:'39g9/d9d23002',K:'0900/g905g0', L:'0900g0',M:'000983g9g0',N:'0009g0g9',
 O:'40c0g2g7c949070240',P:'0009c9g7g6c404',Q:'40c0g2g7c949070240/92g0',R:'0009c9g7g6c404/84g0',S:'g7c949070645c5g3g2c04002',
 T:'09g9/8980',U:'090240c0g2g9',V:'0980g9',W:'094085c0g9',X:'09g0/00g9',Y:'0985g9/8580',Z:'09g900g0',
 0:'40c0g2g7c949070240/32d7',1:'078980/30d0',2:'0749c9g7g600g0',3:'0749c9g7g6b585/b5g3g2c04002',
 4:'g303b9b0',5:'g90905c5g3g2c04002',6:'g8c949070240c0g2g3c54504',7:'09g950',8:'45c5g7c94907450240c0g2c5',9:'01c0g2g7c949070645g5'
};
function letterOf(name){
 return name.trim().toUpperCase().replaceAll('Đ','D').normalize('NFD').match(/[A-Z0-9]/)?.[0]||'X'
}
// Baked ambient occlusion: four opening stages per product, one byte per vertex.
const lightCache={};
function lightBytes(k){
 if(!lightCache[k]&&typeof bakedLight!=='undefined'&&typeof atob==='function')
  lightCache[k]=Uint8Array.from(atob(bakedLight[k]),c=>c.charCodeAt(0));
 return lightCache[k]
}
function makeScene(which,letter="X"){
 const pieces=[],stamps=[];
 function part(name="",arg=0){pieces.push({start:vertex.length,name,arg})}
 let vertex=[],index=[],marks=[],move=0;
 function join(p,f,uv,ao=1,mat=0){vertex.push(...p,...norm(f),uv[0],uv[1],ao,mat,move)}
 function quad(a,b,c,d){index.push(a,b,c,a,c,d)}
 // A strip indexed counterclockwise in local parametric coordinates. Normals for seams are analytic.
 function grid(n,m,mat,fn){
  const start=vertex.length/11;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const {p,normal,uv,ao,kind}=fn(i/n,j/m,i,j);
   const k=vertex.length/11;
   join(p,normal,uv||[i/n,j/m],ao,kind??mat);
   if(i&&j)quad(k-n-2,k-n-1,k,k-1);
  }
 }
 function axis(d){
  const z=norm(d),x=norm(cross(Math.abs(z[1])<.94?[0,1,0]:[0,0,1],z)),y=cross(z,x);
  return (a,b,c)=>sum(sum(mul(x,a),mul(y,b)),mul(z,c));
 }
 function lathe(profile,mat,fn=(t,r,h)=>[r*C(t),h,r*S(t)],n=72,repeat=1){
  const M=profile.length-1;
  let lengths=[0];
  for(let j=1;j<=M;j++)lengths.push(lengths[j-1]+Math.hypot(profile[j][0]-profile[j-1][0],profile[j][1]-profile[j-1][1]));
  grid(n,M,mat,(u,v,i,j)=>{
   const [r,h,ao=1]=profile[j],t=u*TAU;
   const sample=j=>fn(t,Math.max(.00002,profile[j][0]),profile[j][1]);
   const p=sample(j),d1=norm(sub(fn(t+.0001,Math.max(.0002,r),h),fn(t-.0001,Math.max(.0002,r),h)));
   const d2=sum(norm(sub(sample(Math.min(M,j+1)),p)),norm(sub(p,sample(Math.max(0,j-1)))));
   return {p,normal:cross(d2,d1),uv:[u*repeat,lengths[j]],ao};
  });
 }
 function cyl(a,b,r,mat,fillet=.007,n=32,shadow=1){
  const L=Math.hypot(...sub(b,a)),f=Math.min(fillet,L*.45,r*.85),tr=axis(sub(b,a));
  lathe([[0,0,shadow],[r-f,0,shadow],[r-.28*f,.28*f,shadow],[r,f,shadow],[r,L-f,shadow],[r-.28*f,L-.28*f,shadow],[r-f,L,shadow],[0,L,shadow]],mat,(t,rad,h)=>sum(a,tr(C(t)*rad,S(t)*rad,h)),n)
 }
 function ring(a,d,r,tube,mat,n=56,ao=1){
  const tr=axis(d);
  grid(n,10,mat,(u,v)=>{
   let t=u*TAU,s=v*TAU,q=tr(C(t)*C(s),S(t)*C(s),S(s));
   return {p:sum(a,sum(tr(C(t)*r,S(t)*r,0),mul(q,tube))),normal:q,ao};
  })
 }
 // Filleted rectangular solid with continuous surface normals, including corners.
 function box(center,dim,r,mat,segments=4,rotate=null,occlusion=null,mid=null){
  let h=dim.map(i=>i*.5); r=Math.max(.00001,Math.min(...h.map(i=>i*.997),r));
  for(let side=0;side<3;side++)for(let s of [-1,1]){
   const k=(side+1)%3,l=(side+2)%3,cuts=j=>mid?.[j]||1;
   function coord(j,i){
    const M=cuts(j),n=segments*2+M;
    return i<=segments?-h[j]+r*i/segments:i>=n-segments?h[j]-r*(n-i)/segments:-h[j]+r+(2*h[j]-2*r)*(i-segments)/M
   }
   grid(segments*2+cuts(k),segments*2+cuts(l),mat,(u,v,i,j)=>{
    const p=[];p[side]=s*h[side];p[k]=coord(k,i);p[l]=coord(l,j);
    const core=p.map((a,b)=>sat(a,-h[b]+r,h[b]-r)),normal=norm(sub(p,core)),local=sum(core,mul(normal,r));
    return {p:sum(center,rotate?rotate(local):local),normal:rotate?rotate(normal):normal,ao:occlusion?occlusion(local):1,uv:[local[k],local[l]]}
   })
  }
 }
 function badge(o,ex,ey,z,ink,w){
  const from=vertex.length/11;
  for(const path of (mono[letter]||mono.X).split('/')){
   let prev;
   for(let i=0;i<path.length;i+=2){
    const x=(parseInt(path[i],17)/16-.5)*.88,y=(parseInt(path[i+1],10)/9-.5)*1.06;
    const pt=sum(o,mul(sum(mul(ex,x),mul(ey,y)),w));
    if(prev)cyl(prev,pt,w*.052,ink,w*.016,8);
    prev=pt;
   }
  }
  stamps.push([from,vertex.length/11])
 }
 function phones(){
  // Padded spring steel headband. The two welt cords follow its outer curve.
  function band(a,b,rad,w,depth,mat,n,m,offset=0){
   grid(n,m,mat,(u,v)=>{
    const t=a+(b-a)*u,f=v*TAU,X=[S(t),C(t),0],r=rad+w*C(f),tip=mat===TEXTILE?1-.15*Math.max(0,1-Math.min(u,1-u)*25)**2:1;
    const q=sum(mul(X,rad+w*C(f)*tip),[0,0,depth*S(f)*tip+offset]);
    return {p:q,normal:sum(mul(X,C(f)*depth),[0,0,S(f)*w]),uv:[t*rad,v*1.86],ao:(.91+.085*C(f))*(mat===TEXTILE?.87+.13*tip:1)}
   })
  }
  band(-1.205,1.205,1.47,.207,.323,TEXTILE,104,44);
  for(let z of [-.117,.117])band(-1.188,1.188,1.661,.006,.006,PAD,88,6,z);
  for(let sign of [-1,1]){
   const s=sign,a=t=>[s*1.47*S(t),1.47*C(t),0];
   const cap=(t,d,w,h,mat)=>cyl(a(t),a(t+d),w,mat,h,48);
   cap(1.186,.038,.181,.02,PAD);
   cap(1.206,.17,.108,.009,CHROME);
   cap(1.365,.020,.109,.004,SEAM);
   cap(1.379,.181,.099,.008,METAL);
   cap(1.505,.091,.12,.011,TRIM);
   const center=[1.33*s,-.80,0];
   const local=(x,y,z)=>sum(center,rx(rz([x*s,y,z],-s*.158),.035));
   const cup=(prof,kind,scale=.824)=>lathe(prof,kind,(t,r,h)=>local(h,r*C(t),scale*r*S(t)),96,5.55);
   // The cup, rim and driver grille are physically separate pieces.
   part('cup',s);
   cup([[.0001,-.086,.4],[.70,-.086,.59],[.918,-.086,.68],[.975,-.055,.86],[1,-.006,.97],[1.006,.054],[1.002,.17],[.992,.239],[.972,.263],[.964,.268],[0,.268]],METAL);
   cup([[.960,.263,.55],[.977,.264,.8],[.977,.274,.9],[.968,.28,.78],[0,.28]],SEAM);
   part('trim',s);
   cup([[.958,.268],[.978,.28],[.973,.301],[.961,.313],[.947,.317],[.941,.314],[0,.314]],CHROME);
   part('shell',s);
   cup([[0,.315,.75],[.943,.312,.78],[.945,.322,.96],[.938,.342],[.911,.367],[.835,.400],[.718,.426],[.6,.444],[.42,.46],[.19,.471],[0,.473]],METAL);
   part('driver',s);
   cup([[.005,-.069,.45],[.908,-.070,.46],[.946,-.077,.67],[.956,-.095,.7],[.951,-.13,.56],[.92,-.156,.56],[.01,-.156,.43]],GRIP);
   cup([[0,-.161,.56],[.15,-.156,.52],[.37,-.164,.4],[.49,-.194,.35],[.62,-.191,.32]],PAD);
   part('pad',s);
   cup([[.43,-.167,.3],[.706,-.126,.45],[.829,-.133,.59],[.894,-.148,.78],[.943,-.178,.92],[.969,-.237,.99],[.978,-.316],[.966,-.385],[.94,-.447],[.889,-.496],[.827,-.53],[.767,-.545],[.686,-.545],[.61,-.534,.99],[.55,-.508,.94],[.50,-.465,.85],[.462,-.399,.68],[.45,-.331,.5],[.45,-.262,.42],[.462,-.203,.32],[.43,-.167,.28]],TEXTILE);
   cup([[.965,-.334,.8],[.982,-.334,.87],[.983,-.344,.94],[.974,-.35,.84]],TEXTILE);
   part('shell',s);
   const centerMark=local(.473,0,0);
   badge(centerMark,sub(local(.473,0,-s),centerMark),sub(local(.473,1,0),centerMark),null,ENGRAVE,.142);
   part('cup',s);
   for(let t of [-.42,.42]){
    const pin=(r,h)=>local(h,r*C(t),.824*r*S(t));
    cyl(pin(.99,.095),pin(1.004,.095),.026,SEAM,.002,12);
   }
   for(let i=0;i<17;i++){
    const rad=.36+.27*S(i*.56),t=TAU*i/17;
    cyl(local(.27,rad*C(t),.824*rad*S(t)),local(.29,rad*C(t),.824*rad*S(t)),.028,SEAM,.002,8)
   }
   // Tactile control dial and microphone cutouts.
   if(s===1){
    const pt=(h,r,t=-.70)=>local(h,r*C(t),.824*r*S(t));
    cyl(pt(.18,.96),pt(.18,1.05),.095,SEAM,.008,36);
    cyl(pt(.18,1.027),pt(.18,1.112),.137,CHROME,.014,52);
    const nd=norm(sub(pt(.18,1.1),pt(.18,1))),rot=axis(nd);
    for(let i=0;i<34;i++){
     const t=i*TAU/34,off=rot(.136*C(t),.136*S(t),0);
     cyl(sum(pt(.18,1.045),off),sum(pt(.18,1.10),off),.004,METAL,.0015,6,.65)
    }
   }
   for(let i=-2;i<=2;i++){
    const t=2.5+i*.067;
    cyl(local(.10,.98*C(t),.824*.98*S(t)),local(.1,1.011*C(t),.824*1.011*S(t)),.018,SEAM,.002,12)
   }
   if(s===1)marks.push({p:local(.451,.29,.11),obj:'cup'})
  }
  part();
  marks.push({p:[.65,1.42,.252],obj:'band'});
 }
 if(!which)phones();
 else collection(which,{part,grid,lathe,cyl,box,ring,badge,axis,marks,setGroup:g=>move=g});
 // AO sampled on the actual triangles. The bake has an X on every badge, two strokes of 72 vertices,
 // so another initial borrows its light and the rest of the product keeps its own.
 let lighting;
 const ao=lightBytes(which),count=vertex.length/11;
 if(ao){
  const from=new Uint32Array(count);let shift=0,j=0;
  for(const [a,b] of stamps){
   while(j<a){from[j]=j+shift;j++}
   while(j<b){from[j]=a+shift+(j-a)%144;j++}
   shift+=144-(b-a)
  }
  while(j<count){from[j]=j+shift;j++}
  const total=count+shift;
  if(ao.length===total*4){
   lighting=[0,1,2,3].map(q=>{
    const a=new Float32Array(count);
    for(let j=0;j<count;j++)a[j]=(.5+.5*vertex[j*11+8])*(ao[q*total+from[j]]/255);
    return a
   });
   lighting[0].forEach((v,j)=>vertex[j*11+8]=v)
  }
 }
 return {pieces,lighting,vertex:new Float32Array(vertex),index:vertex.length/11>65535?new Uint32Array(index):new Uint16Array(index),marks}
}
