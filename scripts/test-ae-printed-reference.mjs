import assert from 'node:assert/strict';
import {printedReferences,hitPrintedReference,printedInfo,printedScreenBounds} from '../src/games/andromedas-edge/printed-reference.mjs';
import {stationPoint} from '../src/games/andromedas-edge/art/physical-scale.mjs';
import {createPerspectiveBoardView} from '../src/engine/perspective-board-view.mjs';
assert.equal(printedReferences.length,13);
assert.equal(new Set(printedReferences.map(x=>x.id)).size,13);
const view=createPerspectiveBoardView({width:390,height:844,elevation:65}),camera={...stationPoint(485,333),z:.8};
for(const entry of printedReferences){const p={x:entry.polygon.reduce((n,q)=>n+q.x,0)/entry.polygon.length,y:entry.polygon.reduce((n,q)=>n+q.y,0)/entry.polygon.length};assert.equal(hitPrintedReference(view.world(camera,view.screen(camera,p)))?.id,entry.id);assert.ok(printedInfo(entry).rules[0].refs.length);assert.ok(printedScreenBounds(entry,p=>view.screen(camera,p)).w>0)}
assert.equal(hitPrintedReference(stationPoint(10,10)),null);
assert.equal(hitPrintedReference(stationPoint(448,524)),null);
assert.equal(hitPrintedReference({x:NaN,y:0}),null);
console.log('13 station printed reference regions: center hit, projection inversion, rule links and negative regions passed');
