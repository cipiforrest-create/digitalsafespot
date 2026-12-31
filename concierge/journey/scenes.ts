export type V2=[number,number];export type V3=[number,number,number];
/** Every pixel position is in the reference picture's own coordinates (1672 × 941). One unit is a tenth of the distance to the subject. */
export type Shot={
 focus:V2;                     // point the camera looks at and orbits
 pan:[number,number,number];   // portrait screens: where the view starts, rests and ends across the picture
 enter:{off:V3;look:V2};       // where the camera comes from
 leave:{to:V2;reach:number;off:V3;look:V2}; // the point it flies to, and how much of that distance it covers
 radial:number;                // 0 dissolves by depth, 1 opens outward from the point we fly to
 water:number;flow:number;drift:V2;pulse:number;
 a?:{bob:number;turn:number;lock?:number};b?:{bob:number;turn:number};
 fog:{at:V2;z:number;size:V2;power:number}[];dust:{count:number;tint:number;power:number};
 mist:V3;veil:number;
};
const cool:V3=[.34,.43,.52];
export const shots:Shot[]=[
 {focus:[850,430],pan:[850,850,960],enter:{off:[0,.2,1.4],look:[850,430]},leave:{to:[1105,575],reach:.17,off:[.3,.45,0],look:[1040,520]},radial:0,water:1,flow:1,drift:[.02,.003],pulse:1.5,
  a:{bob:0,turn:.16},fog:[{at:[560,600],z:16,size:[13,2.6],power:.42},{at:[1180,600],z:14,size:[11,2.4],power:.4},{at:[820,712],z:8.6,size:[8,1.1],power:.3}],dust:{count:150,tint:0xcfe0f2,power:.5},mist:cool,veil:.75},
 {focus:[1010,560],pan:[420,1130,1210],enter:{off:[.9,.45,2.1],look:[900,560]},leave:{to:[1150,452],reach:.19,off:[.35,.12,0],look:[1150,452]},radial:.12,water:.9,flow:1,drift:[.018,.002],pulse:1.6,
  a:{bob:0,turn:.05},fog:[{at:[560,560],z:26,size:[22,4],power:.42},{at:[1500,610],z:18,size:[12,2],power:.3}],dust:{count:120,tint:0xd9e6f2,power:.4},mist:cool,veil:.6},
 {focus:[560,500],pan:[430,500,960],enter:{off:[-.7,.35,1.9],look:[560,500]},leave:{to:[1056,374],reach:.17,off:[.6,.5,0],look:[1056,374]},radial:.25,water:.8,flow:1,drift:[.016,.002],pulse:1.4,
  a:{bob:0,turn:.12},fog:[{at:[1380,560],z:30,size:[24,5],power:.45},{at:[1420,860],z:16,size:[12,4],power:.4}],dust:{count:110,tint:0xe6ecf2,power:.4},mist:[.36,.42,.48],veil:.45},
 {focus:[760,440],pan:[1150,640,420],enter:{off:[1,.1,1.7],look:[760,440]},leave:{to:[222,400],reach:.17,off:[-.3,.1,0],look:[222,400]},radial:.3,water:.25,flow:.35,drift:[.012,.001],pulse:1.5,
  a:{bob:.03,turn:.1},b:{bob:.07,turn:.07},fog:[{at:[1450,560],z:24,size:[16,4],power:.25}],dust:{count:170,tint:0xffffff,power:.55},mist:[.38,.42,.46],veil:.4},
 {focus:[840,500],pan:[360,1390,840],enter:{off:[-.6,.35,2.2],look:[840,500]},leave:{to:[838,440],reach:.62,off:[0,.5,0],look:[838,440]},radial:.55,water:.16,flow:.45,drift:[.012,.001],pulse:1.7,
  a:{bob:0,turn:.05},b:{bob:0,turn:.05},fog:[{at:[840,430],z:26,size:[18,3],power:.22}],dust:{count:130,tint:0xffeeda,power:.5},mist:[.5,.52,.54],veil:.55},
 {focus:[860,470],pan:[620,1240,1330],enter:{off:[0,-2.6,1.2],look:[860,360]},leave:{to:[1385,95],reach:.08,off:[0,2.2,0],look:[1300,60]},radial:.1,water:.8,flow:1,drift:[.02,-.004],pulse:.9,
  a:{bob:0,turn:0,lock:.82},fog:[{at:[420,360],z:26,size:[24,6],power:.55},{at:[1250,800],z:12,size:[14,4],power:.5},{at:[900,250],z:40,size:[50,7],power:.4}],dust:{count:90,tint:0xdfeaf5,power:.35},mist:[.6,.67,.75],veil:1},
 {focus:[1040,455],pan:[940,1058,1058],enter:{off:[-1.6,-1.1,3.2],look:[960,470]},leave:{to:[1058,455],reach:.86,off:[0,0,0],look:[1058,455]},radial:.92,water:0,flow:.4,drift:[-.012,-.002],pulse:.7,
  a:{bob:.12,turn:.3},fog:[],dust:{count:140,tint:0xffffff,power:.35},mist:[.62,.56,.48],veil:.3},
 {focus:[840,420],pan:[840,840,840],enter:{off:[0,.35,3],look:[840,420]},leave:{to:[840,420],reach:.1,off:[0,0,0],look:[840,420]},radial:0,water:.12,flow:.35,drift:[-.012,-.001],pulse:1.6,
  a:{bob:.16,turn:.32},b:{bob:.08,turn:.06},fog:[],dust:{count:190,tint:0xfff1dd,power:.5},mist:cool,veil:0},
];
