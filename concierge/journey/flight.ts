export const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
/** Scroll follow: quick, but never faster than a comfortable flight, measured in screens per second. */
export function follow(at:number,to:number,dt:number,whole:number){const d=to-at,gap=Math.abs(d);if(gap<4e-4||gap>whole*.6)return to;return at+Math.sign(d)*Math.min(gap,gap*(1-Math.exp(-dt*9)),Math.max(2.4,gap/1.2)*dt);}
/** Slows the camera near every scene without ever stopping it. */
export function station(progress:number,last:number){const t=clamp(progress)*last,i=Math.min(last-1,Math.floor(t)),o=t-i,at=i+.21*o+.79*smooth(o),near=Math.round(at),off=Math.abs(at-near);return{at,near,off,alpha:1-smooth((off-.03)*11)};}
