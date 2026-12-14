import test from 'node:test';
import assert from 'node:assert/strict';
import {toBox,crossing,crossingAt,hairline} from '../client/signal-math';
const box={x:0,y:0,w:100,h:100};
test('converts a DOMRect-like object',()=>{
 assert.deepEqual(toBox({left:3,top:4,width:5,height:6}),{x:3,y:4,w:5,h:6});
});
test('hairline runs from the crossing to the answer edge',()=>{
 assert.deepEqual(crossing(box),{x:50,y:50});
 assert.deepEqual(hairline({x:50,y:50},{x:300,y:40,w:200,h:20}),{x1:50,y1:50,x2:292,y2:50});
});
test('answer left of the X still ends at its left edge',()=>{
 assert.deepEqual(hairline({x:500,y:50},{x:100,y:0,w:50,h:10}),{x1:500,y1:50,x2:92,y2:5});
});
test('crossing at a measured point inside the image box',()=>{
 assert.deepEqual(crossingAt({x:100,y:20,w:400,h:200},.5,.25),{x:300,y:70});
 assert.deepEqual(crossingAt(box,.5,.5),crossing(box));
});
