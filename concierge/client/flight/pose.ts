// Scroll progress (0-1) to a camera phase that lingers at each island. hold: the visitor is at a station;
// alpha: how visible that station's copy is.
export type Pose={idx:number;phase:number;hold:boolean;alpha:number};
export function sampleFlight(progress:number):Pose{
  const p=4*Math.max(0,Math.min(1,progress));
  const n=Math.min(3,Math.floor(p)),f=p-n;
  const step=n+.21*f+.79*f*f*(3-2*f),idx=Math.round(step);
  const dist=Math.abs(step-idx);
  const t=Math.min(1,Math.max(0,(dist-.021)*12.6));
  return {idx,phase:step/4,hold:dist<.05,alpha:1-t*t*(3-2*t)};
}
