export const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
/** The numbered stops, as on the homepage. */
export const STOPS=[0,2,3,6,7];
/** The view over the fjord, with the whole system in sight. */
export const LOOKOUT=5;
/** Where the camera rests: at the stops and, for a moment and without a number, in the gallery and at the view over the fjord. */
const RESTS=[0,2,3,4,LOOKOUT,6,7];
/** How many screens of scrolling each rest takes, each flight from one to the next (the walk from X Core to the assistant is the long one), and the soft start and landing. */
const HOLD=[.35,.85,1.15,.9,1.3,.85,.45],LEG=[4.8,4.8,2.5,2.5,2.5,2.1,0],EASE=.5;
/** The route in screens: where every hold begins and ends. */
export const route=(()=>{let s=0;return RESTS.map((scene,k)=>{const from=s,to=s+HOLD[k];s=to+LEG[k];return{scene,from,to};});})();
export const LENGTH=route[route.length-1].to;
/** Scroll position (0 to 1) to camera position: a fixed place for every percentage, the same in both directions. Whole numbers are scenes. */
export function camera(progress:number):number{
 const s=clamp(progress)*LENGTH;let k=route.length-1;while(k&&s<route[k].from)k--;const a=route[k],b=route[k+1];if(s<=a.to||!b)return a.scene;
 const L=b.from-a.to,x=s-a.to,way=b.scene-a.scene,top=way/(L-EASE);return x<EASE?a.scene+top*x*x/(2*EASE):x>L-EASE?b.scene-top*(L-x)**2/(2*EASE):a.scene+top*(x-EASE/2);
}
/** The scroll position that shows a scene: the middle of its hold, or the moment the camera passes it. */
export function placeOf(scene:number):number{
 const k=RESTS.indexOf(scene);if(k===0)return 0;if(k===RESTS.length-1)return 1;if(k>0)return(route[k].from+route[k].to)/2/LENGTH;
 let a=0,b=1;for(let i=0;i<40;i++){const m=(a+b)/2;if(camera(m)<scene)a=m;else b=m;}return b;
}
/** Where the camera is, which scene is closest, and how clearly its names show: they fade as soon as a hold ends and travel along a little longer where the camera only passes. */
export function station(progress:number){const at=camera(progress),near=Math.round(at),off=Math.abs(at-near);return{at,near,alpha:STOPS.includes(near)?1-smooth((off-.012)*16):1-smooth((off-.13)*8)};}
/** The camera follows the scroll calmly: softly at the start and the end, and never faster than about 1.5 screens a second, however hard the swipe. It stops where the scroll stops. Only a leap across the page is taken at once. */
export function follow(at:number,to:number,dt:number){const d=to-at,far=Math.abs(d);return far<2e-5||far>9?to:at+d/(1+far/.33)*(1-Math.exp(-dt*4.6));}
