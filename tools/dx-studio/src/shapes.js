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
 function lamp(){
  const basic=(t,r,h)=>[r*C(t),h,r*S(t)];
  lathe([[0,-1.679,.25],[.655,-1.679,.34],[.71,-1.647,.47],[.722,-1.605,.58],[.72,-1.558,.64],[0,-1.555,.6]],GRIP);
  lathe([[0,-1.621,.37],[.695,-1.621,.44],[.758,-1.60,.65],[.772,-1.575,.73],[.772,-1.553],[.76,-1.535],[0,-1.535]],BRASS);
  const base=[[.12,-1.565,.7],[.695,-1.565,.7],[.755,-1.544,.86],[.775,-1.49],[.742,-1.434],[.646,-1.31],[.509,-1.14],[.39,-.94],[.325,-.78,.99],[.286,-.635,.96],[.265,-.47,.91],[.26,-.3,.83],[.268,-.171,.79],[.3,-.137,.73],[0,-.133,.65]];
  lathe(base,PAINT,(t,r,h)=>basic(t,r+(h<-1.543||h>-.15?0:.0085*C(60*t)),h),360);
  cyl([0,-.190,0],[0,-.079,0],.302,BRASS,.015,72);
  cyl([0,-.089,0],[0,.74,0],.194,BRASS,.018,64,.83);
  for(let i=0;i<3;i++)ring([0,-.035+i*.035,0],[0,1,0],.153,.013,BRASS,64);
  part('bulb');
  cyl([0,.36,0],[0,.74,0],.235,BRASS,.025,32);
  lathe([[0,.55],[.239,.59],[.34,.72],[.37,.89],[.33,1.04],[.23,1.14],[0,1.2]],DIFFUSER,basic,40);
  part('shade');
  const y=.23,R=1.45,ry=1.36;
  let shade=[[0,y+.048,.57],[1.3,y+.045,.75],[1.418,y+.005],[1.443,y],[1.454,y+.018]];
  for(let i=0;i<=42;i++){const a=i*1.566/42;shade.push([R*C(a),y+.046+ry*S(a),.98])}
  shade.push([0,1.637,.94]);lathe(shade,PAINT,basic,144);
  ring([0,.229,0],[0,1,0],1.439,.019,BRASS,144);
  part('diffuser');
  lathe([[.345,.12],[.338,.075],[.35,.05],[.41,.042],[.635,.041],[1.09,.094],[1.34,.166],[1.408,.219],[1.4,.24],[1.2,.225],[.6,.13],[.345,.12]],DIFFUSER,basic,112);
  ring([0,.066,0],[0,1,0],.334,.017,BRASS,72);
  part('finial');
  cyl([0,1.632,0],[0,1.65,0],.135,SEAM,.005,48);
  cyl([0,1.643,0],[0,1.693,0],.119,BRASS,.016,52);
  for(let i=0;i<22;i++){
   const a=TAU*i/22;
   cyl(basic(a,.26,1.599),basic(a,.26,1.619),.012,SEAM,.001,9)
  }
  part();
  ring([0,-1.512,0],[0,1,0],.772,.006,BRASS,96);
  // Pull cord and bob.
  part('diffuser');
  cyl([.827,.163,.18],[.827,-.57,.18],.01,BRASS,.004,12);
  lathe([[0,-.70],[.04,-.694],[.055,-.666],[.053,-.60],[.039,-.566],[0,-.56]],BRASS,(t,r,h)=>[.827+C(t)*r,h,.18+S(t)*r],32);
  for(let i=0;i<31;i++){
   const y=.152-i*.022;
   cyl([.827,y,.18],[.827,y+.012,.18],.016,BRASS,.005,10)
  }
  part();
  const mark=[0,-1.318,.668];
  badge(mark,[1,0,0],[0,.74,-.67],null,BRASS,.099);
  marks.push({p:[-.75,.92,1.02],obj:'shade'},{p:[.827,-.62,.18],obj:'pull'});
 }
 function luggage(){
  // Rounded shells meet at a gasket. Ribs are built into the mesh, front and back.
  function shell(zsign){
   let contours=[[.032,0,.66],[.066,0,.91],[.31,0,1],[.355,.002,1],[.404,.014,1],[.46,.038,1],[.505,.077,1],[.535,.120,1],[.551,.179,1],[.558,.215,1]];
   // A custom rounded rectangular cross-section avoids planar shading errors on flat panels.
   const outline=(s,i)=>{
    let t=i%11,idx=Math.floor(i/11)%4,a=idx*PI/2+t*PI/20;
    return [(idx===0||idx===3?.797:-.797)+(.235-s)*C(a),(idx===0||idx===1?1.062:-1.062)+(.235-s)*S(a)]
   };
   grid(44,contours.length-1,FINISH,(u,v,i,j)=>{
    const [z,s,ao]=contours[j],q=outline(s,i),r=outline(s,(i+1)%44),l=outline(s,(i+43)%44);
    const a=Math.floor((i%44)/11)*PI/2+(i%11)*PI/20;
    const g=contours[Math.max(0,j-1)],h=contours[Math.min(contours.length-1,j+1)],normal=norm([C(a)*(h[0]-g[0]),S(a)*(h[0]-g[0]),zsign*(h[1]-g[1])]);
    return {p:[q[0],q[1]+.025,z*zsign],normal:j===contours.length-1?[0,0,zsign]:normal,ao};
   });
   const u0=.818,v0=1.083;
   grid(300,44,FINISH,(u,v)=>{
    const x=(u-.5)*u0*2,y=(v-.5)*v0*2;
    function height(x,y){let a=sat((1.062-Math.abs(y))/.14,0,1);a=a*a*(3-2*a);
     const t=sat((.8-Math.abs(x))/.07,0,1);
     return .558+Math.pow(.5+.5*C(x*TAU/.216),2.2)*.032*a*t}
    const z=height(x,y);
    return {p:[x,y+.025,z*zsign],normal:norm([height(x-.001,y)-height(x+.001,y),height(x,y-.001)-height(x,y+.001),zsign*.002]),ao:1-(1-sat((z-.558)*31.25,0,1))*.035*sat((.8-Math.abs(x))*16,0,1)*sat((1.075-Math.abs(y))*8,0,1)}
   });
   for(let s of [-1,1])for(let d of [-1,1]){
    const cx=s*.849,cy=.025+d*1.1;
    for(let h of [0,1]){
     const xx=cx-signum(s)*h*.069,yy=cy-d*(1-h)*.084;
     cyl([xx,yy,zsign*.508],[xx,yy,zsign*.56],.021,CHROME,.003,12)
    }
   }
  }
  const signum=s=>s>0?1:-1;
  part('lid');shell(1);part();shell(-1);
  // Open shells, bound lining, divider and crossed luggage straps.
  for(const f of [-1,1]){
   part(f>0?'lid':'');
   const liner=(x,y,z,w,h,d,m)=>box([x,y,z*f],[w,h,d],.014,m,1);
   liner(0,.025,.442,1.906,2.43,.042,GRIP);
   for(const s of [-1,1]){
    liner(s*.945,.025,.239,.063,2.338,.424,GRIP);
    liner(0,.025+s*1.186,.239,1.851,.065,.421,GRIP);
   }
   if(f>0){
    part('divider');
    liner(0,.025,.093,1.801,2.278,.035,TEXTILE);
    for(const s of [-1,1])liner(0,.02+.82*s,.063,1.68,.022,.021,CHROME);
    liner(.708,.797,.04,.052,.117,.026,BRASS)
   }else{
    for(const s of [-1,1])box([0,.025,-.13],[.099,2.62,.026],.009,TRIM,1,v=>rz(v,s*.557));
    liner(0,.025,.089,.251,.187,.071,BRASS);
    liner(0,.025,.047,.191,.125,.037,SEAM)
   }
  }
  part();
  for(let d of [-1,1]){
   box([1.031*d,.025,0],[.022,2.135,.061],.009,GRIP,2);
   box([0,.025+d*1.291,0],[1.63,.026,.065],.011,GRIP,2);
   for(let y of [-.69,.59]){
    box([d*1.045,.025+y,0],[.055,.355,.38],.026,TRIM,2);
    box([d*1.077,.025+y,0],[.037,.295,.30],.015,GRIP,2);
    box([d*1.098,.025+y,.018],[.022,.235,.245],.01,CHROME,2);
    for(let t of [-1,1])cyl([d*1.086,.025+y+t*.092,.018],[d*1.115,.025+y+t*.092,.018],.016,SEAM,.003,10);
   }
   for(let y of [-.33,.33])box([d*1.045,.02+y,0],[.09,.14,.159],.041,TRIM,3);
   box([d*1.107,.02,0],[.117,.72,.116],.05,GRIP,4);
   // Four swivelling twin-wheel assemblies, with two machined hubs each.
   for(let f of [-1,1]){
    part(f>0?'lid':'');
    const a=d*.782,b=.314*f;
    box([a,-1.283,b],[.32,.132,.312],.059,TRIM,4);
    cyl([a,-1.419,b],[a,-1.305,b],.091,CHROME,.01,20);
    box([a,-1.45,b],[.068,.204,.141],.028,GRIP,3);
    for(let i of [-1,1]){
     const disc=(r,p,q,k,fil=.008)=>cyl([a+p*i,-1.485,b],[a+q*i,-1.485,b],r,k,fil,28);
     disc(.14,.035,.122,GRIP,.025);
     disc(.09,.12,.129,CHROME,.005);
     disc(.074,.129,.133,SEAM,.003);
     disc(.039,.132,.138,TRIM,.002)
    }
   }
   part('lid');
   box([.382*d,1.329,.083],[.159,.113,.225],.037,TRIM,3);
   box([.365*d,1.387,.083],[.086,.17,.13],.031,CHROME,3);
   part();
   box([.404*d,1.311,-.272],[.194,.089,.16],.039,SEAM,3);
   move=1;
   box([.404*d,1.202,-.272],[.096,.54,.09],.021,CHROME,3);
   move=2;
   box([.404*d,1.311,-.272],[.082,.541,.076],.019,CHROME,3);move=0
  }
  part('lid');
  box([0,1.471,.083],[.824,.118,.176],.053,GRIP,5);
  part();
  move=2;
  box([0,1.61,-.272],[.959,.147,.159],.055,GRIP,4);
  box([0,1.681,-.272],[.326,.023,.092],.011,CHROME,3);
  move=0;
  part('lid');
  box([0,.81,.594],[.496,.243,.045],.021,TRIM,4);
  box([0,.81,.618],[.461,.213,.016],.007,GRIP,3);
  badge([0,.81,.626],[1,0,0],[0,1,0],null,CHROME,.123);
  part();
  marks.push({p:[-.33,1.62,-.275],obj:'handle',move:2},{p:[.555,.19,.60],obj:'shell'})
 }
 if(which<3)[phones,lamp,luggage][which]();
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
