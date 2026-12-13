import test from 'node:test';
import assert from 'node:assert/strict';
import {corePath} from '../client/core-stones';

const parse=(d:string)=>d.match(/-?\d+(\.\d+)?/g)!.map(Number);

test('the light path starts at the crossing and ends at the pin',()=>{
 const [mx,my,,, ex,ey]=parse(corePath([800,430],[300,560]));
 assert.deepEqual([mx,my,ex,ey],[800,430,300,560]);
});
test('the light path sags below both ends, toward the water',()=>{
 const [,, qx,qy]=parse(corePath([800,430],[300,560]));
 assert.equal(qx,550);
 assert.ok(qy>560);
});
test('a pin to the right mirrors a pin to the left',()=>{
 const left=parse(corePath([800,430],[300,560])),right=parse(corePath([800,430],[1300,560]));
 assert.equal(left[3],right[3]);
});
