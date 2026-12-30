import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
// @ts-expect-error build script without types
import {addDigitRain,stripDigitRain,hasOwnScene,RAIN_TAG} from '../digit-rain.mjs';

test('the falling digits are added once and leave no trace for page dates',()=>{
 const page='<html><body><main></main></body></html>',out=addDigitRain(page,'uslovi.html');
 assert.ok(out.includes(`${RAIN_TAG}</body>`));
 assert.equal(addDigitRain(out,'uslovi.html'),out);assert.equal(stripDigitRain(out),page);
 const own='<body><canvas id="matrix-background"></canvas></body>';assert.equal(addDigitRain(own,'index.html'),own);
});
test('every published page has the digits, except full-screen scenes and redirects',()=>{
 const missing=readdirSync('public',{recursive:true}).map(f=>String(f).replaceAll('\\','/')).filter(f=>f.endsWith('.html')&&!hasOwnScene(f)).filter(f=>{
  const html=readFileSync(`public/${f}`,'utf8');
  return !html.includes('id="matrix-background"')&&!html.includes('/znanje/assets/rain.js')&&!/http-equiv="refresh"/i.test(html);
 });
 assert.deepEqual(missing,[]);
});
test('no cookie bar is built any more',()=>{
 assert.doesNotMatch(readFileSync('concierge/client/main.ts','utf8'),/createElement[^;]*dx-consent-bar|'dx-consent-bar'/);
 assert.match(readFileSync('js/consent.js','utf8'),/detail: "not_chosen"/);
});
