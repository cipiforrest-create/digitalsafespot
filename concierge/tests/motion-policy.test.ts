import test from 'node:test';
import assert from 'node:assert/strict';
import {canAnimate,canDownloadOptional} from '../client/motion-policy';
const base={reduced:false,paused:false,hidden:false,saveData:false};
test('animates only when nothing stops it',()=>{
 assert.equal(canAnimate(base),true);
 assert.equal(canAnimate({...base,reduced:true}),false);
 assert.equal(canAnimate({...base,paused:true}),false);
 assert.equal(canAnimate({...base,hidden:true}),false);
 assert.equal(canAnimate({...base,saveData:true}),true);
});
test('optional downloads stop on save-data or reduced motion',()=>{
 assert.equal(canDownloadOptional(base),true);
 assert.equal(canDownloadOptional({...base,saveData:true}),false);
 assert.equal(canDownloadOptional({...base,reduced:true}),false);
});
