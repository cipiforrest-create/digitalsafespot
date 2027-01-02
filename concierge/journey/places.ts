/** Where every tab stands. Places are parts of the wide picture (0 to 1); upright phones see the same picture inside a taller one. */
export type Point=[number,number];
/** face: corners of the glass the name is written on, clockwise from the top left. tag: a small glass sign at this place, tied to the object with a line of light. */
export type Spot={at:Point;face?:Point[];wide?:Point;tall?:Point;grow?:[number,number,number,number]};
/** On phones the names at this scene stand in one tidy row below the objects, in the same order. */
export const ROW=3;
/** Where the camera looks at each stop: across the wide picture (upright tablets and half windows see a part of it) and up and down the tall one. */
export const LOOK=[.508,.658,.299,.383,.831,.742,.508,.502],RISE=[.446,.49,.492,.5,.485,.487,.458,.487];
/** The part of the wide picture a phone shows at each stop (left, right) and where its top and bottom lie in the tall picture. */
export const TALL:[number,number,number,number][]=[[.215,.775,.2737,.7259],[.375,.995,.2957,.7044],[.008,.585,.2803,.7193],[.15,.995,.3229,.6226],[.018,.985,.3418,.6037],[.06,.93,.3273,.6182],[.285,.765,.2091,.7364],[.085,.915,.3295,.6345]];
const grid=(x:number,w:number,px:number,y:number,h:number,py:number)=>(...c:Point[]):Point[]=>c.map(([a,b])=>[x+a/px*w,y+b/py*h]);
const g3=grid(0,.6,1400,.1,.8,1050),g4=grid(.36,.64,1400,0,.78,959),g5=grid(0,1,1400,.1,.7,551),g8=grid(.08,.84,1400,.12,.66,619);
const on=(face:Point[],more:Partial<Spot>={}):Spot=>({at:[face.reduce((s,p)=>s+p[0],0)/4,face.reduce((s,p)=>s+p[1],0)/4],face,...more});
const left:[number,number,number,number]=[.1,.02,.3,.04],right:[number,number,number,number]=[.3,.02,.1,.04];
export const spots:Spot[][]=[
 [],
 [],
 [on(g3([228,178],[645,228],[750,482],[340,480])),on(g3([667,232],[978,268],[1088,482],[775,482])),on(g3([348,502],[765,500],[880,755],[483,810])),on(g3([783,500],[1095,497],[1210,712],[908,752]))],
 [on(g4([145,325],[380,236],[360,558],[122,543])),on(g4([441,236],[748,100],[697,575],[411,550])),on(g4([690,388],[965,290],[918,700],[647,663])),on(g4([980,370],[1330,222],[1255,920],[932,832]))],
 [on(g5([72,12],[412,178],[418,412],[76,452])),on(g5([455,238],[596,268],[600,375],[458,380]),{tall:[.4,.395]}),on(g5([873,268],[1036,226],[1026,383],[860,375]),{tall:[.66,.395]}),on(g5([1082,165],[1362,45],[1350,455],[1062,418]))],
 [{at:[.165,.78],wide:[.2,.63],tall:[.2,.49]},{at:[.311,.785],wide:[.42,.9],tall:[.47,.62]},{at:[.79,.487],wide:[.845,.385],tall:[.77,.428]},{at:[.5,.125],wide:[.64,.125],tall:[.79,.352]}],
 [{at:[.42,.34],wide:[.42,.34],tall:[.27,.385]},{at:[.6,.31],wide:[.6,.31],tall:[.755,.36]},{at:[.415,.66],wide:[.415,.66],tall:[.27,.56]},{at:[.605,.66],wide:[.605,.66],tall:[.755,.56]}],
 [on(g8([98,30],[350,90],[350,230],[98,210]),{grow:left}),on(g8([92,235],[350,255],[350,408],[92,408]),{grow:left}),on(g8([110,433],[352,433],[352,578],[110,593]),{grow:left}),on(g8([1060,90],[1310,30],[1310,212],[1060,230]),{grow:right}),on(g8([1060,255],[1318,236],[1318,408],[1060,408]),{grow:right}),on(g8([1060,433],[1300,433],[1300,593],[1060,578]),{grow:right})],
];
/** From the wide picture to the tall one. */
export const toTall=(i:number,[x,y]:Point):Point=>{const[a,b,t,e]=TALL[i];return[(x-a)/(b-a),t+y*(e-t)];};
/** Lets a small face grow by parts of its own size (left, top, right, bottom), so a name fits on it. */
export function grown(f:Point[],[l,t,r,b]:[number,number,number,number]):Point[]{const mix=(p:Point,q:Point,k:number):Point=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],[a,c,d,e]=f,w=[mix(a,c,-l),mix(c,a,-r),mix(d,e,-r),mix(e,d,-l)];return[mix(w[0],w[3],-t),mix(w[1],w[2],-t),mix(w[2],w[1],-b),mix(w[3],w[0],-b)];}
/** CSS matrix that lays a box of w × h pixels exactly onto four corners on the screen. */
export function fit(w:number,h:number,[p0,p1,p2,p3]:Point[]):string{
 const dx1=p1[0]-p2[0],dx2=p3[0]-p2[0],dy1=p1[1]-p2[1],dy2=p3[1]-p2[1],sx=p0[0]-p1[0]+p2[0]-p3[0],sy=p0[1]-p1[1]+p2[1]-p3[1],d=dx1*dy2-dx2*dy1||1e-9,g=(sx*dy2-dx2*sy)/d,k=(dx1*sy-sx*dy1)/d;
 const m=[(p1[0]-p0[0]+g*p1[0])/w,(p1[1]-p0[1]+g*p1[1])/w,0,g/w,(p3[0]-p0[0]+k*p3[0])/h,(p3[1]-p0[1]+k*p3[1])/h,0,k/h,0,0,1,0,p0[0],p0[1],0,1];
 return `matrix3d(${m.map(v=>Number(v.toFixed(7))).join(',')})`;
}
