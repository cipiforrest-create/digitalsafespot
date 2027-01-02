// Entry of the Obsidian flight: one WebGL context, one camera, five stations on one continuous Catmull-Rom path.
// No listeners, page shell, animation loop or routing here: concierge/client/flight.ts owns those.
import {createWorld} from './world';
import {sampleFlight} from './pose';
const NAMES=['basalt','calcite','obsidian','steel','reef','signal'];
// small: half-size stone textures for phones, where the sculptures never cover more than ~400 points.
export function flightMedia(base,small){
  const art={glb:base+'sanctuary.glb',far:base+'rocks-far.glb',probe:base+'probe.webp',sanctuary:base+(small?'sanctuary':'sanctuary-hd')+'.webp',portrait:base+'portrait.webp'};
  for(const name of NAMES)art[name]=base+name+(small?'-m':'')+'.webp';
  return art
}
export async function createFlight({canvas,ui,media,signal,strict,best}){
  const engine=await createWorld(canvas,media,ui,{signal,strict,best});
  return {...engine,draw({progress,time,dt,burst=0,stationary=false}){return engine.draw({...sampleFlight(progress),time,dt,burst,stationary})}}
}
