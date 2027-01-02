import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync,statSync} from 'node:fs';
import {guideScript} from '../assets/dx-home/guide-script.mjs';

const read=file=>readFileSync(file,'utf8');
const pages=readdirSync('public',{recursive:true}).map(String).filter(name=>name.endsWith('.html')&&!name.includes('ai-concierge-preview')&&/<\/body>/i.test(read('public/'+name)));

test('every service of the homepage tour has its words and a published recording in all three languages',()=>{
 for(const locale of ['bs','en','de'])for(const id of ['web','growth','auto']){
  assert.ok(guideScript[locale][id].length>120,`${locale}-${id}`);
  const file=`public/assets/dx-home/guide/${locale}-${id}.mp3`;
  assert.ok(existsSync(file),file);assert.ok(statSync(file).size>40_000,file);
 }
});

test('the tour moves on when a recording ends, not when it is paused',()=>{
 const js=read('assets/dx-home/home.js');
 assert.match(js,/addEventListener\("ended"[\s\S]{0,120}setTimeout\(forward, 900\)/);
 for(const page of ['public/index.html','public/en/index.html','public/de/index.html'])assert.match(read(page),/id="guide-sound"/);
});

test('every published page has exactly one way to open the AI chat',()=>{
 assert.ok(pages.length>250);
 for(const page of pages){
  const html=read('public/'+page),panel=html.includes('id="conversation"'),button=(html.match(/\/js\/dx-chat\.js/g)||[]).length;
  assert.equal(button,panel?0:1,page);
 }
 assert.ok(existsSync('public/ai-concierge-preview/assets/chat.js'));
});

test('the website check shows the measured score and offers the next step at every score',()=>{
 const js=read('assets/dx-home/home.js');
 assert.match(js,/L\.append\(Ee\(scores\.score\)\)/);
 assert.match(js,/scores\.band === "good" \? copy\.offerGood : copy\.offerFix/);
});

test('the compact chat answers questions through the same path as the full Concierge',()=>{
 const source=read('concierge/client/chat.ts');
 assert.match(source,/if\(!isEnquiry\(value,command\)\)await answerQuestion\(run\.signal,say,.*\);\n\s+else await runChatTurn/);
 assert.match(source,/post\('\/api\/concierge\/chat',\{context:input,/);
});
