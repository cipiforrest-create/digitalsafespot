// Five configurable scenes. Axes are right, up and towards the viewer.
// Group IDs are used only for parts that move relative to their parent object.
const DIAL=13,LEATHER=14,IVORY=15,WOOD=16,STONE=17,CLOTH=18,FRAME=19,RED=20,
 CRYSTAL=21,ELIXIR=22,GLAZE=23,FRONT=24,VELVET=25,THREAD=26,STEEL=27,GLASS=28;
function collection(which,{part,grid,lathe,cyl,box,ring,badge,axis,marks,setGroup}){
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],signs=[-1,1];
 const disk=(x,y,z0,z1,r,m,n=64,f=.005)=>cyl([x,y,z0],[x,y,z1],r,m,f,n);
 const annulus=(profile,m,n=96)=>lathe(profile,m,(a,r,d)=>[r*C(a),r*S(a),d],n);
 const loop=(z,r,t,m,n=80)=>ring([0,0,z],Z,r,t,m,n);
 const cube=(x,y,z,w,h,d,m,r=.008,n=2,rot=null,ao=null,mid=null)=>box([x,y,z],[w,h,d],r,m,n,rot,ao,mid);
 function swept(fn,r,m,n=56,q=8){
  grid(n,q,m,(u,v)=>{
   const p=fn(u),axisZ=norm(sub(fn(u+.0001),fn(u-.0001)));
   const side=norm(cross(axisZ,Math.abs(axisZ[2])>.97?X:Z)),other=cross(side,axisZ);
   const normal=sum(mul(side,C(v*TAU)),mul(other,S(v*TAU)));
   return {p:sum(p,mul(normal,r)),normal}
  })
 }
 // Hard-edged stamped details. Each face has an independent normal.
 function facet(p,q,r,s,m,ao=1){
  const normal=cross(sub(q,p),sub(s,p));
  grid(1,1,m,(u,v)=>({p:v?(u?r:s):(u?q:p),normal,ao}));
 }
 // Quad with explicit corner normals for smooth longitudinal sweeps with crisp cross-section creases.
 function smoothFacet(p,q,r,s,np,nq,nr,ns,m,ao=1){
  grid(1,1,m,(u,v)=>({p:v?(u?r:s):(u?q:p),normal:v?(u?nr:ns):(u?nq:np),ao}));
 }
 function stamp(poly,z,h,m,rot=0,side=m){
  const lo=poly.map(([x,y])=>rz([x,y,z],rot)),hi=lo.map(p=>sum(p,[0,0,h]));
  for(let j=0;j<poly.length;j++){
   const k=(j+1)%poly.length;
   facet(lo[j],lo[k],hi[k],hi[j],side,.88)
  }
  for(let i=1;i<lo.length-1;i++){
   facet(hi[0],hi[i],hi[i+1],hi[i+1],m);
   facet(lo[0],lo[i],lo[i+1],lo[i+1],m,.78)
  }
 }
 // Curved horn: grows out of the case and folds down over the spring bar.
 function lug(s,d){
  const at=u=>{
   const e=Math.min(1,Math.min(u*9,(1-u)*7)),t=Math.sqrt(Math.max(0,1-(1-e)**2));
   return {y:.60+.52*u-.05*u*u,z:.672-.02*u-.215*u*u,w:(.080-.024*u)*Math.max(t,.02),h:(.098-.040*u)*Math.max(t,.02)}
  };
  const spot=(u,v)=>{
   const a=at(u),b=at(Math.min(1,u+.001)),c=at(Math.max(0,u-.001)),t=v*TAU;
   const len=Math.hypot(b.y-c.y,b.z-c.z),ny=-(b.z-c.z)/len,nz=(b.y-c.y)/len;
   const x=pow(C(t),.62)*a.w,k=pow(S(t),.62)*a.h;
   return [s*(.497+.012*u+x),d*(a.y+ny*k),a.z+nz*k]
  };
  grid(26,24,BRASS,(u,v)=>{
   const e=.0015,U=sat(u,.002,.998),p=spot(u,v);
   const du=sub(spot(U+e,v),spot(U-e,v)),dv=sub(spot(U,v+e),spot(U,v-e));
   let normal=norm(cross(du,dv));
   const c=at(u);if(dot(normal,sub(p,[s*(.497+.012*u),d*c.y,c.z]))<0)normal=mul(normal,-1);
   return {p,normal}
  })
 }
 function watch(){
  // Curved full-grain strap. A padded central ridge meets two edge welts.
  const strap=(a,x,r)=>{
   const m=.98-.13*Math.sin((a-.57)*.62)**2;
   return [x*m,(1.999+r)*S(a),-.212+(.994+r)*C(a)];
  };
  grid(128,36,LEATHER,(u,v)=>{
   const a=.495+u*(TAU-.99),t=v*TAU;
   const x=.474*pow(C(t),.47),r=.071*pow(S(t),.56);
   const normal=norm([pow(C(t),1.53)*.19,S(a)*pow(S(t),1.44)*.68,C(a)*pow(S(t),1.44)]);
   return {p:strap(a,x,r),normal,uv:[u,v],ao:.87+.12*S(t)}
  });
  for(const s of signs){
   swept(u=>strap(.502+u*(TAU-1.004),s*.449,.044),.009,LEATHER,104,5);
   for(let j=0;j<76;j++){
    const a=.504+j*(TAU-1.01)/76,pt=(x,t)=>strap(t,s*x,.071);
    cyl(pt(.375,a),pt(.375,a+.043),.0079,THREAD,.0025,6);
   }
   for(const d of signs){
    lug(s,d);
    cyl([.39*s,1.026*d,.636],[.554*s,1.026*d,.636],.049,CHROME,.009,18);
   }
   cube(s*.452,-.21,-1.285,.05,.376,.069,BRASS,.02,2);
   cube(0,-.21+s*.18,-1.285,.91,.039,.061,BRASS,.016,2);
  }
  cube(0,-.219,-1.315,.051,.397,.053,BRASS,.018,2);
  for(let i=0;i<6;i++){
   const a=PI+.29+i*.088;
   const p=strap(a,0,.069);
   cyl(p,sum(p,[0,-.01,-.006]),.022,SEAM,.002,14);
  }
  for(const d of [-.55,.122]) cube(0,d,-1.21,.899,.112,.213,LEATHER,.044,4,v=>rx(v,-d*.27));
  part('back');
  loop(.432,.684,.009,BRASS);
  for(let i=0;i<8;i++){
   const a=i*TAU/8;
   disk(.746*C(a),.746*S(a),.429,.443,.026,ENGRAVE,14);
   cube(.746*C(a),.746*S(a),.428,.04,.007,.004,STEEL,.001,1,v=>rz(v,a));
  }
  // Stepped case back, polished bezel and crown.
  disk(0,0,.44,.532,.818,STEEL,84,.032);disk(0,0,.426,.445,.523,STEEL,72,.008);loop(.431,.562,.007,ENGRAVE,72);
  badge([0,0,.421],mul(X,-1),Y,null,SEAM,.24);
  part('case');
  annulus([[.0,.53],[.87,.53],[.946,.546],[.986,.585],[.99,.727],[.973,.75],[.947,.768],[0,.768]],BRASS,112);
  loop(.62,.988,.009,CHROME);loop(.751,.960,.012,ENGRAVE);
  part('bezel');
  annulus([[.851,.736,.84],[.964,.747],[.977,.772],[.971,.792],[.919,.816],[.883,.828],[.866,.828],[.853,.801],[.851,.736]],BRASS,132);
  loop(.824,.855,.009,BRASS,112);
  part('crown');
  cyl([.941,0,.632],[1.063,0,.632],.095,BRASS,.021,40);
  lathe([[.002,1.01],[.111,1.036],[.123,1.052],[.123,1.128],[.111,1.144],[.075,1.154],[0,1.154]],BRASS,(a,r,d)=>{
   const f=r*(1+.042*C(a*26));return [d,C(a)*f,.632+S(a)*f]
  },130);
  cyl([1.146,0,.632],[1.166,0,.632],.064,DIAL,.012,28);
  part('movement');
  disk(0,0,.704,.722,.78,STEEL,60);
  const gears=[[-.24,.18,.32],[.31,.13,.23],[.07,-.314,.278]];
  for(let gi=0;gi<gears.length;gi++){
   const [x,y,r]=gears[gi];
   part('gear',gi);
   disk(x,y,.719,.743,r,BRASS,48);
   disk(x,y,.743,.745,r*.78,GLAZE,44);
   disk(x,y,.745,.75,.05,STEEL,18);
   for(let a=0;a<6;a++)cube(x,y,.747,r*1.68,.021,.005,BRASS,.001,1,v=>rz(v,a*PI/6));
  }
  part('dial');
  disk(0,0,.765,.786,.857,DIAL,112);
  for(const [r,t] of [[.839,.0028]])loop(.789,r,t,BRASS,90);
  for(let i=0;i<60;i++){
   const a=-TAU*i/60,w=i%5?.0038:.008;
   stamp([[-w,.768],[w,.768],[w,.814],[-w,.814]],.788,.005,BRASS,a);
   if(i%5===0&&i!==30){
    for(const d of [0]){
     stamp([[-.019+d,.599],[.019+d,.599],[.024+d,.784],[-.024+d,.784]],.79,.031,BRASS,a);
     stamp([[-.006+d,.604],[.006+d,.604],[.006+d,.778],[-.006+d,.778]],.821,.002,BRASS,a);
    }
   }
  }
  badge([0,.414,.792],X,Y,null,BRASS,.135);
  // Small seconds at six o'clock with a concentric guilloché insert.
  disk(0,-.435,.787,.799,.192,DIAL,52);
  ring([0,-.435,.799],Z,.192,.0056,BRASS,64);
  for(let j=1;j<=6;j++)ring([0,-.435,.802],Z,j*.018,.002,DIAL,38);
  for(let j=0;j<24;j++){
   const a=j*TAU/24;
   const p=(x,y)=>[x*C(a)+y*S(a),-.435-x*S(a)+y*C(a),.805];
   facet(p(-.004,.13),p(.004,.13),p(.004,.156),p(-.004,.156),BRASS);
  }
  cube(.045,-.471,.811,.009,.156,.009,BRASS,.002,1,v=>rz(v,-2.24));
  disk(0,-.435,.806,.82,.02,BRASS,16);
  part('hands');
  for(const [group,y,w,h] of [[1,.52,.043,.83],[2,.719,.03,.864]]){
   setGroup(group);
   stamp([[-w*.6,-.063],[w*.6,-.063],[w,.172],[0,y],[-w,.172]],h,.021,BRASS);
   stamp([[-w*.39,.139],[w*.39,.139],[0,y-.086]],h+.0215,.004,BRASS);
  }
  setGroup(0);disk(0,0,.82,.9,.053,BRASS,26);disk(0,0,.899,.908,.024,CHROME,24);
  // Domed sapphire crystal, drawn last so that the dial shows through it.
  part('bezel');
  annulus([[.858,.800],[.857,.822],[.846,.838],[.80,.856],[.68,.884],[.5,.910],[.28,.928],[.12,.934],[0,.935]],GLASS,96);
  marks.push({p:[-.447,-.427,.816],obj:'dial'},{p:[1.09,0,.665],obj:'crown'});
 }
 function perfume(){
  // A chamfered flacon with a recessed foot, rounded shoulders and vertical fluting.
  function vessel(prof,m,n=176,flute=0){
   lathe(prof,m,(a,r,y)=>{
    let shape=1+(y<.496&&y>-1.40?flute*(.46+.54*C(44*a)):0);
    return [pow(C(a),.605)*r*shape,y,pow(S(a),.605)*r*shape*.638]
   },n)
  }
  vessel([[0,-1.59],[.831,-1.59],[.928,-1.576],[.988,-1.526],[1.012,-1.451],[1.013,-1.388],[1.014,-1.351],[1.016,-1.307],[1.016,.392],[1.012,.45],[1.005,.492],[.978,.543],[.905,.6],[.755,.663],[.418,.716],[.298,.731],[.256,.774],[.242,.83],[0,.83]],CRYSTAL,264,.012);

  vessel([[1.017,.365],[1.018,.382],[1.017,.398]],ELIXIR,264,.012);
  part('collar');
  cyl([0,.772,0],[0,.925,0],.258,BRASS,.024,60);
  cyl([0,.914,0],[0,1.013,0],.196,SEAM,.009,44);
  part('pump');
  cyl([0,1,0],[0,1.228,0],.168,BRASS,.021,60);
  disk(0,1.128,.158,.179,.041,GRIP,24);
  disk(0,1.128,.171,.185,.018,CHROME,18);
  part('label');
  // Enamel cartouche with a frame and a raised insignia.
  cube(0,-.405,.65,1.194,1.023,.055,BRASS,.026,4);
  cube(0,-.405,.684,1.152,.981,.029,IVORY,.012,3);
  cube(0,-.405,.70,1.055,.892,.008,BRASS,.003,2);
  cube(0,-.405,.705,1.036,.873,.008,IVORY,.003,2);
  badge([0,-.346,.713],X,Y,null,BRASS,.284);
  for(const s of signs)cube(.139*s,-.625,.71,.179,.012,.009,BRASS,.003,1);
  cube(0,-.625,.71,.036,.036,.009,BRASS,.004,1,v=>rz(v,.785));
  // A removable cap, with an open underside, an enameled band and a machined lip.
  part('cap');
  setGroup(1);
  lathe([[.209,.899,.4],[.217,1.256,.36],[.296,1.29,.58],[.312,.907,.68],[.338,.865,.88],[.404,.865],[.433,.889],[.446,.928],[.446,.955],[.438,1.005],[.422,1.478],[.417,1.535],[.401,1.564],[.373,1.578],[.345,1.581],[.001,1.581]],FRAME,(a,r,y)=>{
   const f=r>.418&&y>.956&&y<1.53?r+.008*C(52*a):r;
   return [f*C(a),y,f*S(a)]
  },260);
  cyl([0,.858,0],[0,.931,0],.445,BRASS,.012,96);
  ring([0,.95,0],Y,.446,.0075,BRASS,100);ring([0,1.563,0],Y,.405,.009,BRASS,96);
  cyl([0,1.58,0],[0,1.588,0],.301,BRASS,.003,64);
  cyl([0,1.587,0],[0,1.596,0],.265,FRAME,.003,64);
  setGroup(0);
  marks.push({p:[.02,1.28,.43],obj:'cap',attached:true},{p:[-.775,-.965,.558],obj:'flacon'})
 }
 function sofa(){
  // Rounded, softly crowned cushions. Corners are sampled densely, the panels stay calm.
  function cushion(o,dim,r,loft,m,turn=p=>p,N=10,shade=1,soft=0){
   const h=dim.map(x=>x*.5),B=5,n=2*B+N;
   const line=(j,i)=>i<=B?-h[j]+r*i/B:i>=n-B?h[j]-r*(n-i)/B:-h[j]+r+(2*h[j]-2*r)*(i-B)/N;
   for(let k=0;k<3;k++)for(const s of signs){
    const a=(k+1)%3,b=(k+2)%3;
    grid(n,n,m,(_,__,i,j)=>{
     const p=[];p[k]=s*h[k];p[a]=line(a,i);p[b]=line(b,j);
     const u=p[a]/h[a],v=p[b]/h[b];
     const core=p.map((q,i)=>sat(q,-h[i]+r,h[i]-r));
     let normal=norm(sub(p,core));const q=sum(core,mul(normal,r));
     const w=loft*(k===2?1:k===1?.72:.30),fu=1-u*u,fv=1-v*v;
     q[k]+=s*w*fu*fv;
     const slope=[0,0,0];slope[a]=2*u*fv*w/h[a];slope[b]=2*v*fu*w/h[b];
     // A few broad, shallow dents, as in a used feather cushion.
     if(soft){
      const x=u*2.3+o[0]*3,y=v*2.1+o[1]*5,f=fu*fv*soft;
      q[k]+=s*f*(S(x*1.7+y)+.7*S(y*2.3-x));
      slope[a]-=f*(C(x*1.7+y)*1.7-.7*C(y*2.3-x))*2.3/h[a];slope[b]-=f*(C(x*1.7+y)+1.6*C(y*2.3-x))*2.1/h[b]
     }
     normal=norm(sum(normal,mul(slope,normal[k]*normal[k])));
     return {p:sum(o,turn(q)),normal:turn(normal),uv:[p[a],p[b]],ao:shade}
    })
   }
  }
  // Corded edge that follows the rounded outline of a cushion in one of its planes.
  function cord(o,hx,hy,r,z,turn=p=>p,plane=0,thick=.0125){
   const L=[2*(hx-r),PI*r/2,2*(hy-r),PI*r/2],total=2*(L[0]+L[1]+L[2]+L[3]);
   const path=u=>{
    let d=((u%1)+1)%1*total,flip=1;if(d>=total/2){d-=total/2;flip=-1}
    let x,y;
    if(d<L[0]){x=-hx+r+d;y=hy}
    else if(d<L[0]+L[1]){const a=(d-L[0])/r;x=hx-r+r*S(a);y=hy-r+r*C(a)}
    else if(d<L[0]+L[1]+L[2]){x=hx;y=hy-r-(d-L[0]-L[1])}
    else{const a=(d-L[0]-L[1]-L[2])/r;x=hx-r+r*C(a);y=-hy+r-r*S(a)}
    x*=flip;y*=flip;
    return sum(o,turn(plane?[x,z,y]:[x,y,z]))
   };
   swept(path,thick,CLOTH,132,6)
  }
  // Knife-edged scatter cushion with pulled corners.
  function pillow(o,dim,m,turn,shade=1){
   const h=dim.map(x=>x*.5),spot=(a,b,s)=>{
    const pull=1-.085*(1-b*b)*a*a,rise=1-.085*(1-a*a)*b*b;
    const t=Math.pow(Math.max(0,1-a*a),.56)*Math.pow(Math.max(0,1-b*b),.56);
    const crease=.018*S(9*a+2*b)*b**4+.016*S(8*b-3*a)*a**4;
    return [a*h[0]*pull,b*h[1]*rise,s*(h[2]*t*(1+crease*4)+.004)]
   };
   for(const s of signs)grid(30,30,m,(x,y)=>{
    const a=-C(x*PI),b=-C(y*PI),e=.004,A=sat(a,-.985,.985),B=sat(b,-.985,.985);
    const n=norm(mul(cross(sub(spot(A+e,B,s),spot(A-e,B,s)),sub(spot(A,B+e,s),spot(A,B-e,s))),s));
    return {p:sum(o,turn(spot(a,b,s))),normal:turn(n),uv:[a,b],ao:shade}
   })
  }
  const front=p=>rx(p,-.195);
  cube(0,-.46,-.748,3.20,.36,.292,CLOTH,.05,3,null,null,[10,2,1]);
  part('backrest');
  cushion([0,.185,-.700],[3.36,1.10,.36],.105,.012,CLOTH,p=>rx(p,-.066),16);
  cord([0,.185,-.700],1.68-.031,.55-.031,.09,.18-.031,p=>rx(p,-.066));
  for(const d of signs){
   part();
   for(const z of [-.613,.625]){
    setGroup(d<0&&z>0?2:0);
    cyl([d*1.592,-.983,z],[d*1.576,-.674,z],.075,WOOD,.014,28);
    cyl([d*1.592,-.99,z],[d*1.585,-.955,z],.075,BRASS,.006,22);
   }
   setGroup(0);
   part('arm',d);
   cube(1.652*d,-.682,.037,.422,.101,1.456,WOOD,.042,2);
   cushion([1.732*d,-.087,.035],[.43,1.207,1.70],.094,.014,CLOTH,p=>rz(p,-d*.018),14);
   for(const z of signs)cord([1.732*d,-.087,.035],.215-.0275,.6035-.0275,.066,z*(.85-.0275),p=>rz(p,-d*.018));

   part('bolster',d);
   const bx=.731*d;
   cushion([bx,.372,-.318],[1.455,1.09,.40],.150,.085,CLOTH,p=>front(p),18,1,.0075);
   cord([bx,.372,-.318],.7275-.044,.545-.044,.115,.20-.044,front);

   // An outside seam and the drawer support follow the seat when it is extended.
   setGroup(d<0?1:0);
   part('frame',d);
   cube(bx,-.691,.0,1.479,.112,1.693,WOOD,.046,4);
   part('support',d);
   cushion([bx,-.489,.022],[1.462,.336,1.690],.05,.006,CLOTH,p=>p,12);
   part('seat',d);
   cushion([bx,-.130,.182],[1.458,.385,1.46],.080,.052,CLOTH,p=>p,20,1,.005);
   for(const y of signs)cord([bx,-.130,.182],.729-.0235,.73-.0235,.056,y*(.1925-.0235),p=>p,1);
   setGroup(0);
  }
  part('scatter',1);
  const turn=p=>ry(rx(rz(p,-.18),-.291),-.44);
  pillow([1.085,.455,.225],[.83,.79,.36],VELVET,turn);
  part('scatter',-1);
  const left=p=>ry(rx(rz(p,.19),-.33),.353);
  pillow([-1.06,.442,.200],[.83,.79,.36],VELVET,left);
  part('arm',1);
  cube(1.732,-.389,.888,.120,.080,.022,WOOD,.010,2);
  badge([1.732,-.389,.900],X,Y,null,BRASS,.045);
  marks.push({p:[.612,.586,-.114],obj:'pillow'},{p:[-.797,-.124,.93],obj:'seat',attached:true})
 }
 function rim(){
  // The caliper and the axle stay put while the face and the drilled rotor turn.
  disk(0,0,-.488,-.191,.312,GRIP,54);
  part('caliper');
  const tilt=-1.174,turn=p=>rz(p,tilt);
  function at(p,d,m,r){box(turn(p),d,r,m,2,turn)}
  at([0,1.062,-.073],[.785,.343,.36],RED,.128);
  at([.033,1.112,.084],[.582,.154,.061],RED,.029);
  for(const x of [-.237,.209])at([x,1.105,.116],[.027,.142,.02],BRASS,.008);
  at([0,1.054,-.268],[.614,.193,.128],GRIP,.049);
  part('rotor');
  setGroup(1);
  disk(0,0,-.24,-.127,1.15,STEEL,110,.014);
  disk(0,0,-.147,-.113,.649,TRIM,64);
  // Vented reverse side: concentric bell, flange, fasteners and matching drill pattern.
  disk(0,0,-.29,-.22,.714,TRIM,80,.029);
  disk(0,0,-.324,-.274,.548,STEEL,72,.012);
  disk(0,0,-.352,-.314,.48,GRIP,80,.008);
  disk(0,0,-.496,-.459,.266,STEEL,64,.014);
  disk(0,0,-.503,-.478,.192,SEAM,64,.009);
  disk(0,0,-.514,-.492,.111,TRIM,6,.005);
  loop(-.236,1.129,.011,TRIM,92);loop(-.244,.758,.008,TRIM,92);
  loop(-.49,.301,.018,STEEL,64);
  for(let j=0;j<10;j++){
   let a=j*TAU/10;
   disk(.403*C(a),.403*S(a),-.381,-.342,.044,STEEL,6,.007);
   disk(.607*C(a),.607*S(a),-.293,-.281,.031,GRIP,14,.0015);
  }
  loop(-.122,1.138,.013,GRIP,100);
  for(let k=0;k<3;k++)loop(-.126,.751+.126*k,.0026,TRIM,80,.66);
  for(let j=0;j<24;j++){
   for(let i=0;i<3;i++){
    const t=TAU*(j+i*.214)/24,r=.782+.137*i;
    disk(r*C(t),r*S(t),-.129,-.122,.024,SEAM,9,.001);
    disk(r*C(t),r*S(t),-.245,-.233,.024,SEAM,9,.001);
   }
  }
  part('barrel');
  annulus([[1.388,-.681,.58],[1.46,-.68],[1.474,-.661],[1.468,-.624],[1.43,-.592,.82],[1.408,-.511,.86],[1.384,-.462],[1.372,.293,.92],[1.404,.366],[1.42,.426],[1.477,.46],[1.484,.517],[1.469,.539],[1.429,.546],[1.385,.521],[1.348,.473],[1.317,.343,.88],[1.315,.224,.69],[1.331,-.525,.48],[1.352,-.649,.79],[1.388,-.681,.58]],METAL,120);
  loop(.534,1.449,.019,STEEL,132);loop(.492,1.372,.014,TRIM,130);
  loop(-.644,1.463,.013,CHROME,112);
  part('spokes');
  annulus([[0,.016],[.426,.056,.76],[.481,.158],[.517,.246],[.493,.298],[.415,.326],[.39,.305,.81],[.337,.301],[.224,.329],[0,.334]],METAL,88);
  // Swept Y spokes, each with a raised central ridge, machined shoulders and dark sides.
  const spoke=(angle,branch)=>{
   const split=branch!==0;
   const center=(u)=>split?branch*(.070+.305*u+.021*S(u*PI)):.008*u;
   const height=(u)=>split?.716+.645*u:.31+.457*u;
   const front=(u)=>split?.413+.096*u-.034*u*u:.297+.117*u-.012*u*(1-u);
   const width=(u)=>split?.098-.022*u+.034*u**4:.162-.010*u+.014*C(u*PI);
   function section(u,i){
    const W=width(u),x=center(u),y=height(u),z=front(u),profile=[[-1,-.16],[-1,-.032],[-.81,-.008],[-.32,.015],[.63,0],[1,-.032],[1,-.165],[-1,-.16]];
    return rz([x+W*profile[i][0],y,z+profile[i][1]],angle)
   }
   const segs=9,pts=Array.from({length:segs+1},(_,n)=>Array.from({length:8},(_,i)=>section(n/segs,i)));
   for(let j=0;j<7;j++){
    const mat=j===1||j===4?FRAME:j===0||j>4?TRIM:METAL,ao=j===0||j>4?.8:1;
    const segN=Array.from({length:segs},(_,n)=>norm(cross(sub(pts[n+1][j],pts[n][j]),sub(pts[n][j+1],pts[n][j]))));
    const ringN=Array.from({length:segs+1},(_,n)=>n===0?segN[0]:n===segs?segN[segs-1]:norm(sum(segN[n-1],segN[n])));
    for(let n=0;n<segs;n++)smoothFacet(pts[n][j],pts[n+1][j],pts[n+1][j+1],pts[n][j+1],ringN[n],ringN[n+1],ringN[n+1],ringN[n],mat,ao);
   }
   for(const t of [0,1])for(let j=1;j<=5;j++)facet(section(t,0),section(t,j),section(t,j+1),section(t,j+1),METAL);
  };
  for(let i=0;i<5;i++){
   part('spokes');
   const a=TAU*(i+.5)/5;
   for(let b of [0,1,-1])spoke(a,b);
   let t=a+TAU/10,x=.333*S(t),y=.333*C(t);
   disk(x,y,.286,.33,.082,SEAM,24);
   part('bolts',i);
   disk(x,y,.338-.014,.371,.056,STEEL,6,.007);
   disk(x,y,.369,.372,.025,GRIP,6);
  }
  part('hub');
  disk(0,0,.309,.374,.219,STEEL,56,.012);
  disk(0,0,.361,.388,.194,GLAZE,52,.01);
  loop(.388,.179,.004,BRASS,64);
  badge([0,0,.392],X,Y,null,STEEL,.17);
  part('barrel');
  cyl([.458,-1.27,.291],[.447,-1.197,.439],.032,GRIP,.008,16);
  setGroup(0);
  marks.push({p:[-.61,.994,.465],obj:'spoke',attached:true},{p:turn([.01,1.08,.121]),obj:'brake'})
 }
 function kitchen(){
  const base=-1.284,top=1.239;
  // The wall run is built from individual cabinets and a recessed toe kick.
  cube(0,-.034,-.668,4.532,2.501,.096,WOOD,.009,1,null,null,[34,20,1]);
  cube(0,-1.217,-.346,4.47,.136,.501,GRIP,.008,1);
  cube(.58,-1.163,-.311,3.32,.056,.598,WOOD,.008,1,null,null,[24,1,5]);
  for(let i=0;i<=6;i++)cube(-1.062+i*.549,-.777,-.314,.023,.771,.591,WOOD,.004,1,null,null,[1,5,5]);
  part('roof');
  cube(0,top-.021,-.307,4.53,.043,.72,WOOD,.008,1);
  part();
  for(let s of signs)cube(2.252*s,-.006,-.312,.048,2.43,.691,WOOD,.005,1);
  function door(x,y,w,h,m=FRONT,z=.023){
   cube(x,y,z,w-.014,h-.015,.059,m,.006,2,null,null,[4,Math.max(3,Math.round(h*7)),1])
  }
  // Pantry, oven and appliance garage.
  for(const [x,w] of [[-1.943,.559],[-1.363,.578]]){
   if(x<-1.5){
    for(const d of signs)cube(x+d*.266,.025,-.319,.025,2.36,.58,WOOD,.004,1,null,null,[1,14,5]);
    for(let i=0;i<5;i++){
     const y=-1.126+i*.438;
     cube(x,y,-.307,.516,.028,.564,WOOD,.004,1,null,null,[5,1,5]);
     for(let d of signs){
      const a=x+d*.107;
      cyl([a,y+.015,-.177],[a,y+.264,-.177],.085,i%2?GLAZE:IVORY,.011,16);
      cyl([a,y+.262,-.177],[a,y+.294,-.177],.089,BRASS,.005,16)
     }
    }
   }else cube(x,.028,-.319,w-.009,2.365,.609,WOOD,.01,1);
   door(x,.921,w,.569,WOOD);
   if(x<-1.5){
    part('pantry');
    door(x,-.275,w,1.79,WOOD);
    cube(x+.174,-.132,.084,.014,.693,.038,BRASS,.005,2)
   part();
   }else{
    door(x,-.664,w,1.003,WOOD);
    cube(x,.227,.033,.57,.776,.08,GLAZE,.011,2);
    cube(x,.153,.077,.463,.35,.014,SEAM,.007,2);
    for(const y of [.094,.16,.225])cube(x,y,.085,.398,.007,.008,STEEL,.001,1);
    cube(x,.511,.078,.527,.094,.02,GRIP,.004,1);
    for(const d of [-1,1])disk(x+d*.19,.507,.084,.128,.034,STEEL,21,.008);
    cube(x,.514,.094,.102,.022,.01,IVORY,.002,1);
    cube(x,.4,.134,.485,.028,.044,STEEL,.01,2);
    for(const dx of [-.195,.195])cube(x+dx,.395,.105,.027,.029,.078,STEEL,.006,1);
    cube(x,-.177,.05,.56,.032,.04,SEAM,.006,1)
   }
  }
  // Suspended cupboards, book-matched stone and a walnut display niche.
  cube(.58,-.005,-.607,3.302,.82,.037,STONE,.006,1,null,null,[44,14,1]);
  part('upper');
  for(let y of [.335,.772,1.194])cube(.58,y,-.445,3.293,.024,.344,WOOD,.004,1,null,null,[30,1,4]);
  for(let j=0;j<=6;j++)cube(-1.062+j*.549,.77,-.446,.022,.88,.345,WOOD,.004,1,null,null,[1,6,4]);
  part('upper');
  cube(.58,.31,-.324,3.297,.017,.09,IVORY,.003,1);
  for(let j=0;j<6;j++){
   const x=-.788+.549*j;
   if(j!==5){
    part('upper');
    for(let h of [.35,.788]){
     const style=(j+(h>.6?2:0))%5;
     if(style===1||style===4){
      for(let n=0;n<(style===4?4:6);n++){
       const y=h+.031*n,r=style===4?.133:.19;
       lathe([[0,y],[r*.67,y],[r,y+.024],[r,y+.032],[r*.66,y+.014],[0,y+.014]],IVORY,(a,r,v)=>[x+r*C(a),v,-.435+r*S(a)],22)
      }
     }else for(let d of signs){
      const a=x+.118*d,m=style===2?WOOD:style===0?IVORY:GLAZE;
      const size=style===2?.218+.043*d:.145;
      cyl([a,h,-.436],[a,h+size,-.436],.083,m,.011,20);
      if(style===2)cyl([a,h+size,-.436],[a,h+size+.021,-.436],.085,BRASS,.004,18);
      else{
       cyl([a,h+size,-.436],[a,h+size+.003,-.436],.069,GRIP,.001,16);
       ring([a+.082*d,h+.076,-.436],Z,.043,.011,m,16);
      }
     }
    }
    for(const side of signs)cube(x+.237*side,1.159,-.271,.034,.048,.06,STEEL,.004,1);
    part('flap',j);door(x,.77,.548,.872,FRONT,-.234);
   }
   part();
   if(j>=2){
    if(j===3||j===4){
     cube(x,-.806,-.325,.511,.028,.55,WOOD,.004,1);
     cyl([x,-.791,-.295],[x,-.567,-.295],.138,TRIM,.013,26);
     cyl([x,-.58,-.295],[x,-.548,-.295],.149,STEEL,.011,26);
     cyl([x,-.548,-.295],[x,-.506,-.295],.035,GLAZE,.005,18)
    }else cube(x,-.794,-.324,.518,.029,.56,WOOD,.003,1);
    for(let n=0;n<3;n++)cyl([x,-1.134+n*.034,-.243],[x,-1.101+n*.034,-.243],.183,IVORY,.008,20);
   }
   for(let row=0;row<(j<2?3:1);row++){
    let h=j<2?.255:.769;
    const y=-.777+(j<2?(.255-row*.255):0);
    if(j<2){
     part('drawer',j*3+row);
     for(const side of signs)cube(x+.247*side,y-.056,-.264,.012,.046,.48,STEEL,.003,1);
     cube(x,y-.091,-.27,.491,.026,.52,WOOD,.004,1);
     for(const d of signs)cube(x+.233*d,y,-.27,.023,.169,.521,WOOD,.004,1);
     cube(x,y,-.518,.484,.167,.024,WOOD,.004,1);
     if(row===0)for(let side of [-1,1])for(let lane of [-1,1]){
      const px=x+side*.124+lane*.056;
      cube(px,y-.048,-.192,.022,.017,.21,STEEL,.006,1);
      cube(px,y-.046,-.341,.056,.022,.104,j?BRASS:STEEL,.01,2)
     }
     for(let i=-1;i<=1;i++)cube(x+.128*i,y-.046,-.271,.023,.074,.453,WOOD,.004,1);
    }else part('door',j);
    door(x,y,.548,h);
    cube(x,-.777+(j<2?(.255-row*.255):0)+h*.5-.039,.068,.23,.009,.026,BRASS,.003,1)
   }
  }
  part('upper');
  cube(1.957,.772,-.482,.535,.863,.058,WOOD,.01,1);
  door(1.957,1.046,.546,.34,FRONT,-.234);
  for(const y of [.347,.583,.884])cube(1.957,y,-.347,.535,.022,.309,WOOD,.005,1);
  for(let j=0;j<4;j++)cyl([1.841,.36+.027*j,-.298],[1.841,.386+.027*j,-.298],.092,IVORY,.009,27,.994-.024*(4-j));
  function pot(x,y,z,size,m){
   lathe([[.0,.0],[.53,0],[.68,.1],[.79,.42],[.76,.76],[.58,1.06],[.36,1.23],[.352,1.55],[.284,1.55],[.274,1.23,.37],[0,1.2,.19]],m,(a,r,h)=>[x+size*r*C(a),y+h*size,z+size*r*S(a)],32)
  }
  lathe([[0,0],[.067,0],[.149,.069],[.152,.091],[.139,.091],[.092,.048],[0,.028]],IVORY,(a,r,h)=>[1.95+r*C(a),.597+h,-.29+r*S(a)],40);
  for(const x of [2.083])cyl([x,.36,-.295],[x,.497,-.295],.063,IVORY,.017,22);
  // Counter and inset sink. Separate panels form the opening around the basin.
  part('counter');
  const slab=(a,b,c,d)=>cube((a+b)/2,-.354,(c+d)/2,b-a,.069,d-c,STONE,.005,2,null,null,[Math.ceil((b-a)*12),1,Math.ceil((d-c)*9)]);
  slab(-1.057,.73,-.609,.124);slab(1.468,2.235,-.609,.124);
  slab(.73,1.468,-.609,-.433);slab(.73,1.468,.005,.124);
  cube(1.102,-.354,-.214,.749,.022,.464,TRIM,.007,1);
  cyl([1.12,-.341,-.302],[1.12,-.335,-.302],.044,SEAM,.002,18);
  for(const x of [.733,1.467])cube(x,-.335,-.214,.024,.039,.452,STEEL,.005,1);
  for(const z of [-.432,.004])cube(1.102,-.332,z,.752,.046,.023,STEEL,.006,1);
  const spout=(a,y,z,b,h,d,r=.016)=>cyl([a,y,z],[b,h,d],r,STEEL,.004,16);
  spout(1.107,-.341,-.508,1.107,.02,-.508,.019);
  spout(1.107,-.34,-.508,1.107,-.247,-.508,.038);
  spout(1.109,-.275,-.506,1.23,-.267,-.50,.009);
  swept(t=>[1.107,.018+.138*S(t*PI),-.374-.134*C(t*PI)],.018,STEEL,26,9);
  spout(1.107,.019,-.24,1.107,-.07,-.24,.023);
  cube(-.453,-.304,-.233,.96,.026,.486,GLAZE,.011,2);
  for(const d of signs)for(const z of [-.345,-.129])ring([-.446+.221*d,-.288,z],Y,d===1?.093:.083,.004,STEEL,32);
  pot(1.943,-.321,-.411,.123,GLAZE);
  cyl([1.943,-.14,-.411],[1.943,-.082,-.411],.019,BRASS,.004,16);
  cube(1.92,-.08,-.411,.093,.013,.027,GLAZE,.004,1);
  disk(.504,-.145,-.56,-.532,.182,WOOD,52);
  for(let i=0;i<4;i++)cyl([.293,-.32+i*.021,-.192],[.293,-.301+i*.021,-.192],.162,IVORY,.005,32);
  pot(-.906,-.321,-.321,.158,GLAZE);
  for(let i=0;i<8;i++){
   let a=i*2.4,b=.129+.188*S(i*32);
   let x=-.906+.165*C(a),z=-.321+.142*S(a);
   cyl([-.906,-.13,-.321],[x,b*.59,z],.004,WOOD,.001,7);
   for(let j=0;j<4;j++){
    const t=.47+.17*j;
    cube(-.906+(x+.906)*t,-.13+(.13+b*.59)*t,-.321+(z+.321)*t,.062,.019,.03,FRONT,.009,1,p=>ry(rz(p,.54*(j%2?1:-1)),a));
   }
  }
  part();
  badge([-1.929,.934,.057],X,Y,null,BRASS,.133);
  part('island');
  // Removable island with waterfall counter, bar stools and a serving bowl.
  setGroup(1);
  cube(.21,-.861,1.37,2.182,.82,.649,WOOD,.012,2);
  cube(.21,-1.234,1.37,2.026,.098,.592,GRIP,.009,2);
  cube(.21,-.381,1.507,2.328,.085,1.006,STONE,.012,2);
  for(const d of signs)cube(.21+d*1.124,-.846,1.494,.076,.878,.974,STONE,.009,1);
  for(let j=0;j<37;j++)cube(-.854+j*.059,-.82,1.694,.042,.775,.045,WOOD,.008,1);
  for(const x of [-.259,.678]){
   cyl([x,-.687,2.136],[x,-.619,2.136],.238,WOOD,.013,34);
   cyl([x,-.625,2.136],[x,-.563,2.136],.229,CLOTH,.031,38);
   for(const i of signs)for(const j of signs)cyl([x+i*.177,base,2.136+j*.177],[x+i*.117,-.676,2.136+j*.117],.017,GLAZE,.005,10);
   ring([x,-1.055,2.136],Y,.223,.012,BRASS,36)
  }
  lathe([[0,0],[.102,.001],[.191,.04],[.258,.13],[.248,.136],[.19,.08],[.106,.019],[0,.018]],WOOD,(a,r,h)=>[.777+C(a)*r,h-.338,1.529+S(a)*r],44);
  for(const [x,z] of [[.68,1.503],[.796,1.605],[.858,1.469]]){
   lathe([[0,-.068],[.047,-.05],[.07,0],[.052,.046],[0,.061]],IVORY,(a,r,h)=>[x+C(a)*r,h-.229,z+r*S(a)],18)
  }
  setGroup(0);
  marks.push({p:[-1.334,.298,.12],obj:'oven'},{p:[1.114,-.243,-.261],obj:'sink'})
 }
 [watch,perfume,sofa,rim,kitchen][which-3]();
}
// Articulate meshes from stable object-space coordinates, shared by both renderers.
function capTravel(t){
 const sm=(a,b)=>{const u=sat((t-a)/(b-a),0,1);return u*u*u*(u*(u*6-15)+10)};
 const lift=sm(0,.34),x=sm(.16,.76),down=sm(.52,1);
 return [x*1.77,lift*.532-down*2.981,0]
}
function pose(sc,k,amount){
 if(k<3||sc.pose===amount)return;
 if(!sc.rest)sc.rest=sc.vertex.slice();
 sc.pose=amount;sc.revision=(sc.revision||0)+1;
 const src=sc.rest,v=sc.vertex;
 const minute=-TAU*amount/60,hour=-TAU*amount/720,cs=[0,C(hour),C(minute)],sn=[0,S(hour),S(minute)];
 if(k===6){cs[1]=C(amount);sn[1]=S(amount)}
 const travel=capTravel(amount);
 for(let i=0;i<src.length;i+=11){
  const group=src[i+10];if(!group)continue;
  const x=src[i],y=src[i+1],z=src[i+2];
  if(k===3||k===6){
   const a=cs[group],b=sn[group];
   v[i]=a*x-b*y;v[i+1]=b*x+a*y;v[i+3]=a*src[i+3]-b*src[i+4];v[i+4]=b*src[i+3]+a*src[i+4];
  }else if(k===4){
   v[i]=x+travel[0];v[i+1]=y+travel[1];
  }else if(k===5){
   v[i+2]=z+amount*(group===1?.664*(z+.75):1.031);
   if(group===1){const nz=src[i+5]/(1+.664*amount),d=Math.hypot(src[i+3],src[i+4],nz)||1;v[i+3]=src[i+3]/d;v[i+4]=src[i+4]/d;v[i+5]=nz/d}
  }else if(k===7){
   v[i]=x*amount;v[i+1]=-1.284+(y+1.284)*amount;v[i+2]=(z-.46)*amount+.46;
  }
 }
}
function mountPoint(mark,k,value){
 const p=mark.p;
 if(!mark.attached)return p;
 if(k===4)return sum(p,capTravel(value));
 if(k===5)return sum(p,[0,0,.664*(p[2]+.75)*value]);
 if(k===6)return rz(p,value);
 return p;
}

