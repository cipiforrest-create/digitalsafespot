// Build step: the falling 0/1 background on every published page that does not already carry it.
// Pages built on the site bundle have their own canvas (client/ambient.ts); the rest get the standalone script.
// Left out: the cinematic-* client demos and the 3D product viewers, which are full-screen scenes with their own look.
import {readFileSync,readdirSync} from 'node:fs';
import {writeGeneratedFile} from './write-generated-file.mjs';
export const RAIN_TAG='<script src="/znanje/assets/rain.js" defer data-digit-rain></script>';
export const stripDigitRain=html=>html.replace(/<script src="\/znanje\/assets\/rain\.js(?:\?v=[0-9a-f]{8})?" defer data-digit-rain><\/script>/g,'');
export const hasOwnScene=file=>/(?:^|\/)cinematic-(?!digitalx\/)[^/]+\//.test(file)||/(?:^|\/)3d-proizvodi\/[^/]+\/index\.html$/.test(file);
export function addDigitRain(html,file=''){
 if(!/<\/body>/i.test(html)||html.includes('id="matrix-background"')||html.includes('/znanje/assets/rain.js')||/http-equiv="refresh"/i.test(html)||hasOwnScene(file))return html;
 return html.replace(/<\/body>(?![\s\S]*<\/body>)/i,`${RAIN_TAG}</body>`);
}
export function publishDigitRain(root='public'){
 let pages=0;
 for(const name of readdirSync(root,{recursive:true})){
  const rel=String(name).replaceAll('\\','/');
  if(!rel.endsWith('.html'))continue;
  const file=`${root}/${rel}`,html=readFileSync(file,'utf8'),out=addDigitRain(html,rel);
  if(out!==html){writeGeneratedFile(file,out);pages++;}
 }
 console.log(`Falling digits added to ${pages} pages without the site bundle.`);
}
