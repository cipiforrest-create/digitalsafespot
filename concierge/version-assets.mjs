// Stylesheets and scripts keep their address between releases and browsers may reuse them for a day, so a returning
// visitor could get a new page with last week's styles (seen on /3d-proizvodi/ on 29 Dec 2026). Every reference in the
// published pages carries a hash of the file: a changed file gets a new address, an unchanged one stays cached.
// Left alone: the entry bundles in ai-concierge-preview/assets/ (always revalidated) and the tracking script.
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {writeGeneratedFile} from './write-generated-file.mjs';

const REFERENCE=/((?:href|src)=")(\/(?:css|js|znanje\/assets|assets\/dx-home|ai-concierge-preview(?!\/assets\/)|cinematic-shared)\/(?!dx-tracking\.js")[^"?#]+\.(?:css|js))"/g;
export const stripAssetVersions=html=>html.replace(/(\.(?:css|js))\?v=[0-9a-f]{8}(?=")/g,'$1');

export function versionAssets(root='public'){
 const versions=new Map();let pages=0;
 const version=path=>{
  if(!versions.has(path))versions.set(path,existsSync(root+path)?createHash('sha1').update(readFileSync(root+path)).digest('hex').slice(0,8):null);
  return versions.get(path);
 };
 for(const name of readdirSync(root,{recursive:true})){
  if(!String(name).endsWith('.html'))continue;
  const file=`${root}/${name}`,html=readFileSync(file,'utf8');
  const out=html.replace(REFERENCE,(match,start,path)=>version(path)?`${start}${path}?v=${version(path)}"`:match);
  if(out!==html){writeGeneratedFile(file,out);pages++;}
 }
 console.log(`Versioned ${versions.size} stylesheets and scripts in ${pages} pages.`);
}
