// The falling 0/1 look, shared by the page background (ambient.ts) and the sky of the homepage flight (flight/optics.js),
// so the digits are the same everywhere. znanje/assets/rain.js is a standalone script and keeps its own copy of these values.
export const DIGIT_CELL=68,DIGIT_SIZE=40;
export const digitFont=(px:number)=>`500 ${px}px Consolas,"SF Mono",ui-monospace,monospace`;
// Depth layers: glyph size (px), fall speed (px/s), brightness ceiling, share of the columns.
export type DigitLayer={size:number;speed:number;light:number;share:number};
export const digitLayers=(mobile:boolean):DigitLayer[]=>[{size:mobile?11:10,speed:38,light:.45,share:.5},{size:mobile?16:15,speed:62,light:.7,share:.33},{size:mobile?24:23,speed:96,light:1,share:.17}];
/** Distance between two columns of a layer, in px. */
export const digitSpacing=(mobile:boolean,share:number)=>(mobile?22:24)/(share*1.6);
