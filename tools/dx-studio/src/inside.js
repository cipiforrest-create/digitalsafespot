// Timed rigid joints. Restore the configured pose before every evaluation.
function inspectPose(sc,k,t){
 const v=sc.vertex;
 if(!t)return;
 if(!sc.beforeOpen)sc.beforeOpen=new Float32Array(v.length);
 sc.beforeOpen.set(v);sc.opened=true;
 if(sc.lighting){
  const step=t*3;
  const at=Math.min(2,Math.floor(step)),f=step-at,A=sc.lighting[at],B=sc.lighting[at+1];
  for(let i=0;i<A.length;i++)v[11*i+8]=A[i]+f*(B[i]-A[i])
 }
 const smooth=(a,b)=>{let x=sat((t-a)/(b-a),0,1);return x*x*x*(x*(6*x-15)+10)};
 const a=smooth(0,.46),b=smooth(.14,.66),c=smooth(.32,.86),d=smooth(.50,1);
 for(let n=0;n<sc.pieces.length;n++){
  const {start,name,arg:q}=sc.pieces[n],end=sc.pieces[n+1]?.start??v.length;
  if(!name||end===start)continue;
  let x=0,y=0,z=0,ax=0,az=0,turn=0;
  switch(name){
   case 'shell':x=.86*q*a;y=-.13*a;break;
   case 'trim':x=.50*q*b;break;
   case 'cup':x=.16*q*c;break;
   case 'driver':x=-.17*q*c;break;
   case 'pad':x=-.50*q*b;y=.07*b;break;
   case 'finial':y=1.60*a;break;
   case 'shade':y=1.24*b;break;
   case 'bulb':y=.24*d;break;
   case 'diffuser':y=-.50*c;break;
   case 'lid':case 'divider':
    ax=-1.045;turn=-2.97*smooth(.08,.78);
    if(name==='divider'){x=.25*d;z=.81*d;y=.36*d}
    break;
   case 'crown':x=.46*a;break;
   case 'bezel':z=1.46*a;break;
   case 'hands':z=1.06*b;break;
   case 'dial':z=.66*c;break;
   case 'movement':z=.29*d;break;
   case 'cap':y=1.02*a;break;
   case 'pump':y=.60*b;break;
   case 'collar':y=.26*c;break;
   case 'label':z=.60*d;break;
   case 'caliper':x=.46*c;y=.16*c;z=-.62*d;break;
   case 'rotor':z=-.70*d;break;
   case 'barrel':z=.34*c;break;
   case 'spokes':z=1.02*b;break;
   case 'bolts':z=1.02*b+.50*a;break;
   case 'hub':z=1.02*b+.86*a;break;
  }
  const ct=C(turn),st=S(turn);
  for(let j=start;j<end;j+=11){
   if(!sc.lighting)v[j+8]+=(1-v[j+8])*.5*b;
   const X=v[j]-ax,Z=v[j+2]-az;
   v[j]=ax+x+ct*X+st*Z;
   v[j+1]+=y;
   v[j+2]=az+z+ct*Z-st*X;
   if(turn){
    const u=v[j+3],s=v[j+5];
    v[j+3]=ct*u+st*s;v[j+5]=ct*s-st*u
   }
  }
 }
 sc.revision=(sc.revision||0)+1
}
function restorePose(sc){
 if(sc?.opened){sc.vertex.set(sc.beforeOpen);sc.opened=false;sc.revision++}
}
const tours=[
 ['Rastavi slušalice','Vanjske školjke','Jastučići i prstenovi','Zvučničke jedinice'],
 ['Rastavi lampu','Gornji vijak','Sjenilo i difuzor','Sijalica i postolje'],
 ['Otvori kofer','Otvaranje poklopca','Unutrašnje trake','Pregrada s patentom'],
 ['Otkrij mehanizam','Krunica i okvir','Kazaljke i brojčanik','Mehanizam sata'],
 ['Rastavi bočicu','Poklopac','Raspršivač i grlo','Pločica i staklo'],
 ['Rastavi sofu','Ukrasni jastuci','Nasloni i sjedišta','Drveni okvir'],
 ['Rastavi felgu','Vijci i poklopac','Krakovi i obruč','Kočioni disk i čeljust'],
 ['Otvori kuhinju','Gornje police','Ladice i vrata','Pećnica i ostava']
];
