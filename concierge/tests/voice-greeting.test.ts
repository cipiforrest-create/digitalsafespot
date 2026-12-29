import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {greetingRequest} from '../client/voice';
test('the assistant greets first in the page language and keeps an ongoing conversation',()=>{
 const base={goal:null,messages:[]};
 assert.match(greetingRequest({...base,locale:'bs'}),/Speak first, in Bosnian/);
 assert.match(greetingRequest({...base,locale:'de'}),/Speak first, in German/);
 assert.match(greetingRequest({...base,locale:'en',messages:[{role:'user',content:'Hi'},{role:'assistant',content:'Hello'}]}),/language of the conversation/);
});
test('the microphone is forwarded only after the greeting',()=>{
 assert.match(readFileSync('concierge/client/voice.ts','utf8'),/if \(this\.muted \|\| this\.greeting !== 'off'\) return;/);
});
