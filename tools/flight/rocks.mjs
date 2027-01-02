// Bakes light versions of the flight's rocks (sanctuary.glb) into rocks-far.glb. The full models are ~4,000-6,400 facets
// each; the 18 rocks along every passage, the pebbles around the first island and everything seen only in the water do not
// need that many. Facets stay flat: the browser rebuilds the normals (client/flight/monuments.js).
//   node tools/flight/rocks.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {MeshoptSimplifier as simplifier} from 'meshoptimizer';
const dir=new URL('../../ai-concierge-preview/media/flight-v1/',import.meta.url),glb=readFileSync(new URL('sanctuary.glb',dir));
const size=glb.readUInt32LE(12),json=JSON.parse(glb.subarray(20,20+size)),bin=glb.subarray(28+size);
function read(index){
 const a=json.accessors[index],v=json.bufferViews[a.bufferView],T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType],n={SCALAR:1,VEC2:2,VEC3:3}[a.type];
 const from=bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0);return new T(bin.buffer.slice(from,from+a.count*n*T.BYTES_PER_ELEMENT));
}
await simplifier.ready;
const chunks=[],out={asset:{version:'2.0'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],accessors:[],bufferViews:[],buffers:[]};let offset=0;
function put(array,type,componentType,extra={}){
 const bytes=Buffer.from(array.buffer,array.byteOffset,array.byteLength),pad=Buffer.alloc((4-bytes.length%4)%4);
 out.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length});chunks.push(bytes,pad);offset+=bytes.length+pad.length;
 return out.accessors.push({bufferView:out.bufferViews.length-1,componentType,count:array.length/{SCALAR:1,VEC2:2,VEC3:3}[type],type,...extra})-1;
}
for(const [name,source,facets] of [['ReefFar','Reef',1500],['SkerryFar','Skerry',1000],['SkerryTiny','Skerry',260]]){
 const p=json.meshes.find(m=>m.name===source).primitives[0],P=read(p.attributes.POSITION),U=read(p.attributes.TEXCOORD_0),I=read(p.indices);
 // The facets do not share corners in the file. The texture position depends only on the corner's place, so they can be joined.
 const seen=new Map(),pos=[],uv=[],index=Array.from(I,i=>{
  const key=[0,1,2].map(d=>P[i*3+d].toFixed(4)).join();
  if(!seen.has(key)){seen.set(key,pos.length/3);pos.push(P[i*3],P[i*3+1],P[i*3+2]);uv.push(U[i*2],U[i*2+1]);}
  return seen.get(key);
 }).filter((_,n,all)=>{const t=n-n%3;return all[t]!==all[t+1]&&all[t]!==all[t+2]&&all[t+1]!==all[t+2];});
 const [light,error]=simplifier.simplify(new Uint32Array(index),new Float32Array(pos),3,facets*3,.2);
 const used=new Map(),np=[],nu=[],ni=Uint16Array.from(light,i=>{if(!used.has(i)){used.set(i,np.length/3);np.push(pos[i*3],pos[i*3+1],pos[i*3+2]);nu.push(uv[i*2],uv[i*2+1]);}return used.get(i);});
 const box=f=>[0,1,2].map(d=>f(...np.filter((_,k)=>k%3===d)));
 const mesh=out.meshes.push({name,primitives:[{attributes:{POSITION:put(new Float32Array(np),'VEC3',5126,{min:box(Math.min),max:box(Math.max)}),TEXCOORD_0:put(new Float32Array(nu),'VEC2',5126)},indices:put(ni,'SCALAR',5123)}]})-1;
 out.scenes[0].nodes.push(out.nodes.push({name,mesh})-1);
 console.log(`${name}: ${I.length/3} -> ${ni.length/3} facets, error ${(error*100).toFixed(2)} %`);
}
out.buffers.push({byteLength:offset});
let head=Buffer.from(JSON.stringify(out));head=Buffer.concat([head,Buffer.alloc((4-head.length%4)%4,32)]);
const header=Buffer.alloc(20),mid=Buffer.alloc(8);
header.write('glTF',0);header.writeUInt32LE(2,4);header.writeUInt32LE(28+head.length+offset,8);header.writeUInt32LE(head.length,12);header.write('JSON',16);
mid.writeUInt32LE(offset,0);mid.write('BIN\0',4);
writeFileSync(new URL('rocks-far.glb',dir),Buffer.concat([header,head,mid,...chunks]));
console.log('rocks-far.glb',28+head.length+offset,'bytes');
