export const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
/** The numbered stops, as on the homepage. */
export const STOPS=[0,2,3,6,7];
/** Where the camera rests: at the stops and, for a moment and without a number, in the gallery. */
const RESTS=[0,2,3,4,6,7];
/** How many screens of scrolling each rest takes, each flight from one to the next (the walk from X Core to the assistant is the long one), and the soft start and landing. */
const HOLD=[.3,.7,1,.45,.7,.4],LEG=[2.5,2.7,1.45,2.35,1.25,0],EASE=.34;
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
/** Takes the jerks out of wheel and finger, nothing more: the camera is where the scroll is, a blink later. */
export function follow(at:number,to:number,dt:number){const d=to-at;return Math.abs(d)<2e-5||Math.abs(d)>2.5?to:at+d*(1-Math.exp(-dt*13));}
