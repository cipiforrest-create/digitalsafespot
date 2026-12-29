// Build step: the chat button on every published page that does not carry the full Concierge panel.
import {readFileSync,readdirSync} from 'node:fs';
import {writeGeneratedFile} from './write-generated-file.mjs';
export const CHAT_TAG='<script src="/js/dx-chat.js" defer></script>';
export const stripChatButton=html=>html.replace(/<script src="\/js\/dx-chat\.js(?:\?v=[0-9a-f]{8})?" defer><\/script>/g,'');
export function addChatButton(html){
 if(!/<\/body>/i.test(html)||html.includes('id="conversation"')||html.includes('/js/dx-chat.js'))return html;
 return html.replace(/<\/body>(?![\s\S]*<\/body>)/i,`${CHAT_TAG}</body>`);
}
export function publishChatButton(root='public'){
 let pages=0;
 for(const name of readdirSync(root,{recursive:true})){
  if(!String(name).endsWith('.html')||String(name).includes('ai-concierge-preview'))continue;
  const file=`${root}/${name}`,html=readFileSync(file,'utf8'),out=addChatButton(html);
  if(out!==html){writeGeneratedFile(file,out);pages++;}
 }
 console.log(`Chat button added to ${pages} pages without the Concierge panel.`);
}
