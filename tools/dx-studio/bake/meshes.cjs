// node tools/dx-studio/bake/meshes.cjs <work dir> [ids]  Writes resting and opened meshes for the light bake.
const fs=require('fs'),path=require('path');
const src=path.join(__dirname,'../src'),read=f=>fs.readFileSync(path.join(src,f+'.js'),'utf8');
const out=path.resolve(process.argv[2]);fs.mkdirSync(out,{recursive:true});
const ids=process.argv.slice(3).map(Number);
new Function('fs','out','ids',['shapes','collection','inside'].map(read).join('\n')+`
for(const k of ids.length?ids:[0,1,2,3,4,5,6,7]){
 const s=makeScene(k);pose(s,k,k===3?610:0);
 fs.writeFileSync(out+'/'+k+'.i',Buffer.from(new Uint32Array(s.index).buffer));
 for(let j=0;j<4;j++){
  restorePose(s);inspectPose(s,k,j/3);
  fs.writeFileSync(out+'/'+k+'-'+j+'.v',Buffer.from(s.vertex.buffer))
 }
 console.log(k,s.vertex.length/11+' vertices')
}`)(fs,out,ids);
