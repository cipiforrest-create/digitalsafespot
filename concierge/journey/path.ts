/** One unbroken camera flight. Every stop is a whole number; everything between two stops is the way from one to the other. */
import {Vector3} from 'three';import {clamp} from './flight';
export type Layout={st:number[];lift:number[];s0:number[];e0:number[];u:number[];w:number[];hf:number;core:number[];tablet:number[];line:number[][];cases:number[][];plants:number[][];mods:number[][];veins:{w:number;p:number[][]}[]};
/** Height of the station above the fjord and the cloud layer the lift rises through. */
export const SPACE=1000,CLOUD=[300,520] as const;
/** Time, place, what to look at (a point, or a heading and a pitch in degrees), field of view, and the framing for phones. */
type Key=[at:number,eye:number[],look:number[],fov:number,narrow?:{eye?:number[];look?:number[];fov?:number}];
export function route(l:Layout){
 const C=(a:number,b:number,y:number)=>[l.s0[0]+l.u[0]*a+l.w[0]*b,4+y,l.s0[2]+l.u[2]*a+l.w[2]*b],L=(a:number,b:number,y:number)=>C(58+a,b,y),F=(a:number,b:number,y:number)=>L(52+a,b,y-4),S=(x:number,y:number,z:number)=>[l.st[0]+x,SPACE+y,l.st[2]+z],A=(x:number,y:number,z:number)=>[l.st[0]+x,y,l.st[2]+z];
 const keys:Key[]=[
  [0,[-3,3.5,32.5],[.9,6.9,0],42,{eye:[-3.5,4.4,47],look:[0,5.1,0]}],[.3,[10.5,5.4,23.5],[1.6,6.4,-4],43],[.58,[20.5,5.4,7],[6,4,-26],45],[.82,[18.8,4.7,-7],[4,4.1,-66],46],
  [1,[15.6,4.3,-15],[2,5,-90],46,{eye:[17.5,6.4,-9],look:[5,4.4,-90]}],[1.28,[10.6,3.8,-41],[-3,4.2,-84],47],[1.52,[-1.4,3.7,-65],[0,5.4,-106],48],[1.76,[-3.2,5,-91],[10,5.6,-122],48],
  [2,[14.1,6.1,-118.2],[12.9,5.55,-128],46,{eye:[12.6,6.5,-115.6],look:[11.5,6.5,-126]}],[2.26,[16.8,5.9,-124.5],[16.4,5.6,-146],48],[2.52,C(-3.5,1.2,1.95),C(24,.2,1.75),50],[2.78,C(9,-.7,1.85),C(27,.5,1.85),50],
  [3,C(16.5,-2.3,1.8),C(26,2.35,2.06),52,{eye:C(15.6,-2.3,1.95),look:C(25,-.1,2.05)}],[3.2,C(21.2,-2.5,1.85),C(44,-.4,1.9),51],[3.5,C(39,-1.3,1.95),L(10,0,2.1),52],[3.78,L(-3,-.5,2.1),L(24,0,2.5),53],
  [4,L(-.6,.1,2.15),L(26,.3,2.5),55,{eye:L(-1,.1,2.2),look:L(28,0,2.9)}],[4.24,L(17,.4,2.2),L(46,.1,3.1),54],[4.46,L(39,0,2.2),F(0,0,7.5),54],[4.6,F(-1.1,-.6,6.8),[184,15],54],[4.72,F(-.05,-1,14),[238,7],54],[4.84,F(-.7,-.5,27),[294,-7],53],[4.93,F(-.5,0,42),[328,-14],51],
  [5,F(-.2,.2,56),[13,6,-66],44,{look:[18,4,-76],fov:56}],[5.18,F(-2,-1.5,92),[24,26,-70],50],[5.32,A(-12,160,6),[10,-9],51],[5.46,A(-34,285,20),[54,13],51],[5.58,A(-66,450,46),[97,34],50],[5.7,A(-88,690,82),[130,44],50],[5.82,S(-60,-60,104),S(-10,-3,0),50],
  [6,S(-34,23,112),S(-25,4,0),50,{eye:S(-22,22,150),look:S(-3,8,0)}],[6.3,S(-15,11,58),S(-3,.5,0),50],[6.6,S(-1,2,21),S(0,.7,-18),51],[6.84,S(0,.9,4),S(0,.8,-18),52],
  [7,S(0,.5,-3.3),S(0,.95,-18),52,{eye:S(0,.9,-2.9),look:S(0,1.3,-18)}]];
 // The camera glides through headings, not points: aiming at a point that passes close by would whip the view round.
 const views=[false,true].map(narrow=>{let before=0;return keys.map(([,eye,look,fov,small],i)=>{const n=narrow?small:undefined,e=n?.eye??eye,t=n?.look??look;let yaw=t[0],pitch=t[1];
  if(t.length===3){const x=t[0]-e[0],y=t[1]-e[1],z=t[2]-e[2];yaw=Math.atan2(x,z)*180/Math.PI;pitch=Math.atan2(y,Math.hypot(x,z))*180/Math.PI;}
  if(i)yaw+=Math.round((before-yaw)/360)*360;before=yaw;return[...e,yaw,pitch,n?.fov??fov];});});
 const P=new Vector3(),T=new Vector3(),now=[0,0,0,0,0,0],rad=Math.PI/180;
 return{at(at:number,narrow:boolean){const a=clamp(at,0,7),v=views[+narrow],n=keys.length;let k=0;while(k<n-2&&keys[k+1][0]<=a)k++;
  // Cubic Hermite through uneven keys: no stop, no cut.
  const x=(i:number)=>keys[i][0],d=x(k+1)-x(k),t=(a-x(k))/d,t2=t*t,t3=t2*t,slope=(i:number,c:number)=>{if(i<1||i>n-2){const j=Math.min(i,n-2);return(v[j+1][c]-v[j][c])/(x(j+1)-x(j));}const l=x(i)-x(i-1),r=x(i+1)-x(i);return((v[i][c]-v[i-1][c])/l*r+(v[i+1][c]-v[i][c])/r*l)/(l+r);};
  for(let c=0;c<6;c++)now[c]=(2*t3-3*t2+1)*v[k][c]+(t3-2*t2+t)*d*slope(k,c)+(3*t2-2*t3)*v[k+1][c]+(t3-t2)*d*slope(k+1,c);
  const[X,Y,Z,yaw,pitch,fov]=now,flat=Math.cos(pitch*rad)*30;P.set(X,Y,Z);T.set(X+Math.sin(yaw*rad)*flat,Y+Math.sin(pitch*rad)*30,Z+Math.cos(yaw*rad)*flat);return{eye:P,look:T,fov};}};
}
