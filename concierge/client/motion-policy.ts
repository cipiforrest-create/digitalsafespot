// One motion contract for every effect on a page. The DOM carries the shared state so the bundled client and the
// unbundled homepage script (assets/dx-home/home.js) agree: body.motion-paused is the visitor's pause, and a
// 'concierge:motion' event on document announces every change. Nothing here runs at import time.
export type MotionState={reduced:boolean;paused:boolean;hidden:boolean;saveData:boolean};
const REDUCED='(prefers-reduced-motion: reduce)';
// Drawing continues under Save-Data; only optional downloads stop.
export function canAnimate(s:MotionState):boolean{return !s.reduced&&!s.paused&&!s.hidden;}
export function canDownloadOptional(s:MotionState):boolean{return !s.saveData&&!s.reduced;}
export function readMotion():MotionState{
 const connection=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection;
 return {reduced:matchMedia(REDUCED).matches,paused:document.body.classList.contains('motion-paused'),hidden:document.hidden,saveData:connection?.saveData===true};
}
export function onMotionChange(cb:(s:MotionState)=>void,signal:AbortSignal):void{
 const run=()=>cb(readMotion());
 matchMedia(REDUCED).addEventListener('change',run,{signal});
 document.addEventListener('concierge:motion',run,{signal});
 document.addEventListener('visibilitychange',run,{signal});
}
export function setPaused(paused:boolean):void{
 document.body.classList.toggle('motion-paused',paused);
 document.dispatchEvent(new Event('concierge:motion'));
}
