// Timed rigid joints. Restore the configured pose before every evaluation.
function inspectPose(sc,k,t,units=null,clock=0,cordKick=0){
 const v=sc.vertex;
 if(!t&&!units&&!cordKick)return;
 if(!sc.beforeOpen)sc.beforeOpen=new Float32Array(v.length);
 sc.beforeOpen.set(v);sc.opened=true;
 if(sc.lighting){
  const step=Math.max(t,units?Math.max(0,...Object.values(units)):0)*3;
  const at=Math.min(2,Math.floor(step)),f=step-at,A=sc.lighting[at],B=sc.lighting[at+1];
  for(let i=0;i<A.length;i++)v[11*i+8]=A[i]+f*(B[i]-A[i])
 }
 const smooth=(a,b)=>{let x=sat((t-a)/(b-a),0,1);return x*x*x*(x*(6*x-15)+10)};
 const soft=u=>{u=sat(u,0,1);return u*u*(3-2*u)};
 const a=smooth(0,.46),b=smooth(.14,.66),c=smooth(.32,.86),d=smooth(.50,1);
 for(let n=0;n<sc.pieces.length;n++){
  const {start,name,arg:q}=sc.pieces[n],end=sc.pieces[n+1]?.start??v.length;
  if(!name||end===start)continue;
  let x=0,y=0,z=0,ax=0,ay=0,az=0,turn=0,tilt=0,roll=0;
  const open=units?.[name]||0;
  if(!t&&!open&&!(name==='cord'&&cordKick))continue;
  switch(name){
   case 'shell':ax=1.33*q;ay=-.80;x=.86*q*a;y=-.13*a;turn=.16*q*a;break;
   case 'trim':x=.50*q*b;break;
   case 'cup':x=.16*q*c;break;
   case 'driver':x=-.17*q*c;break;
   case 'pad':ax=1.33*q;ay=-.80;x=-.50*q*b;y=.07*b;turn=-.12*q*b;break;
   case 'finial':y=1.60*a;turn=2.8*a;break;
   case 'shade':y=1.24*b;break;
   case 'bulb':y=.24*d;break;
   case 'diffuser':y=-.50*c;break;
   case 'cord':
    y=-.50*c;
    if(cordKick){ax=.827;ay=.163;az=.18;y-=.06*Math.abs(cordKick);roll=.085*cordKick}
    break;
   case 'lid':case 'divider':
    ax=-1.045;turn=-2.97*smooth(.08,.78);
    if(name==='divider'){x=.25*d;z=.81*d;y=.36*d;turn-=.32*d}
    break;
   case 'crown':x=.46*a;az=.632;tilt=2.6*a;break;
   case 'bezel':z=1.46*a;break;
   case 'hands':z=1.06*b;break;
   case 'dial':z=.66*c;break;
   case 'movement':z=.29*d;break;
   case 'gear':{
    const gp=[[-.24,.18],[.31,.13],[.07,-.314]][q]||[0,0];
    ax=gp[0];ay=gp[1];z=.29*d;
    roll=(q===1?-1.35:q===2?1.15:1)*(d*2.1+clock*.85*smooth(.25,.65));
    break
   }
   case 'cap':y=1.02*a;turn=1.8*a;break;
   case 'pump':y=.60*b;break;
   case 'collar':y=.26*c;break;
   case 'label':z=.60*d;break;
   case 'scatter':
    ax=1.07*q;ay=.45;az=.21;
    x=q*.40*a;y=1.20*a;z=.42*a;tilt=-.22*a;roll=-q*.16*a;
    break;
   case 'bolster':y=.80*b;z=-.16*b;break;
   case 'arm':x=q*.60*c;break;
   case 'backrest':z=-.52*c;y=.10*c;break;
   case 'seat':y=.40*c;z=.30*c;x=.10*q*c;break;
   case 'support':y=.13*d;x=.10*q*d;break;
   case 'frame':x=.10*q*d;break;
   case 'caliper':x=.46*c;y=.16*c;z=-.62*d;break;
   case 'rotor':z=-.70*d;break;
   case 'barrel':z=.34*c;break;
   case 'spokes':z=1.02*b;break;
   case 'bolts':{
    const ba=TAU*(q+.5)/5+TAU/10;
    ax=.333*S(ba);ay=.333*C(ba);z=1.02*b+.50*a;roll=3.2*a;
    break
   }
   case 'hub':z=1.02*b+.86*a;roll=1.2*a;break;
   case 'pantry':ax=-2.218;az=.048;turn=-1.48*Math.max(soft(open),smooth(0,.29));break;
   case 'flap':
    ay=1.195;az=-.21;tilt=-1.72*Math.max(soft(open),smooth(.12+q*.042,.49+q*.042));break;
   case 'upper':break;
   case 'roof':break;
   case 'door':{
    const s=q%2?1:-1;ax=-.788+.549*q+.265*s;az=.053;
    turn=s*1.48*Math.max(soft(open),smooth(.54+.025*q,.875+.025*q));break
   }
   case 'drawer':z=(.518-.126*(q%3))*Math.max(soft(open),smooth(.36+.034*q,.651+.034*q));break;
   case 'counter':break;
   case 'island':break;
  }
  const ct=C(turn),st=S(turn),cf=C(tilt),sf=S(tilt),cr=C(roll),sr=S(roll),rot=turn||tilt||roll;
  for(let j=start;j<end;j+=11){
   if(!sc.lighting)v[j+8]+=(1-v[j+8])*(k===7?.44:.5)*b;
   let X=v[j]-ax,Y=v[j+1]-ay,Z=v[j+2]-az;
   if(roll){const nx=cr*X-sr*Y;Y=sr*X+cr*Y;X=nx}
   if(tilt){const ny=cf*Y-sf*Z;Z=sf*Y+cf*Z;Y=ny}
   if(turn){const nx=ct*X+st*Z;Z=-st*X+ct*Z;X=nx}
   v[j]=ax+x+X;v[j+1]=ay+y+Y;v[j+2]=az+z+Z;
   if(rot){
    let u=v[j+3],r=v[j+4],s=v[j+5];
    if(roll){const nu=cr*u-sr*r;r=sr*u+cr*r;u=nu}
    if(tilt){const nr=cf*r-sf*s;s=sf*r+cf*s;r=nr}
    if(turn){const nu=ct*u+st*s;s=-st*u+ct*s;u=nu}
    v[j+3]=u;v[j+4]=r;v[j+5]=s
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
 ['Rastavi sofu','Ukrasni jastuci','Nasloni i sjedišta','Drveni okvir i oslonci'],
 ['Rastavi felgu','Vijci i poklopac','Krakovi i obruč','Kočioni disk i čeljust'],
 ['Otvori kuhinju','Ostava i police','Ladice','Donji ormarići']
];
