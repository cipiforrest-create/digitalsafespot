// The owner wants the cinematic effects (3D story, galaxy, binary rain) to play for every visitor, including
// browsers that ask for reduced motion (Windows "Animation effects" off). This query never matches, so modules
// that read it keep their normal animated path; the motion-toggle button still pauses everything on request.
// A plain stub (no matchMedia call) so the modules also load under Node in tests.
const noop=()=>{};
export const reducedMotionQuery={matches:false,media:'not all',onchange:null,addEventListener:noop,removeEventListener:noop,addListener:noop,removeListener:noop,dispatchEvent:()=>false} as unknown as MediaQueryList;
export const prefersReducedMotion=()=>false;
