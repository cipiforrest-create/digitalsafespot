// Pure geometry for the Answer Signal: the silver hairline from the X's crossing to the line that answers the question.
export type Box={x:number;y:number;w:number;h:number};
export function toBox(r:{left:number;top:number;width:number;height:number}):Box{return {x:r.left,y:r.top,w:r.width,h:r.height};}
export function crossing(box:Box):{x:number;y:number}{return {x:box.x+box.w/2,y:box.y+box.h/2};}
// The crossing of a rendered X sits at a measured fraction of its image box (tools/blender/finish-x-hero.py).
export function crossingAt(box:Box,fx:number,fy:number):{x:number;y:number}{return {x:box.x+box.w*fx,y:box.y+box.h*fy};}
// The line stops 8 px short of the answer's left edge, at its vertical middle, so it never runs through text.
export function hairline(from:{x:number;y:number},target:Box):{x1:number;y1:number;x2:number;y2:number}{
 return {x1:from.x,y1:from.y,x2:target.x-8,y2:target.y+target.h/2};
}
