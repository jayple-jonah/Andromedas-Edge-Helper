import assert from 'node:assert/strict';
import {makePhysicalTable,physicalArt} from '../src/games/andromedas-edge/physical-table.mjs';
import {createReactorPractice,reactorExample,reactorLegs,reactorPresentationStage,reactorCameraFrame,reactorTiming,reactorSteps} from '../src/games/andromedas-edge/reactor-practice.mjs';
import {energyInventory} from '../src/games/andromedas-edge/energy-tray.mjs';
const actual=makePhysicalTable().world,practice=makePhysicalTable().world,before=actual.snapshot();
const baseBytes=Object.values(physicalArt).filter(a=>a.cacheTier!=='detail-resident').reduce((s,a)=>s+a.width*a.height*4,0);
const fixedDetailBytes=Object.values(physicalArt).filter(a=>a.cacheTier==='detail-resident').reduce((s,a)=>s+a.width*a.height*4,0);
assert.ok(baseBytes<=32*1024*1024,'base assets within cache budget');assert.ok(fixedDetailBytes<=512*1024,'fixed detail within existing reserve');assert.ok(baseBytes+fixedDetailBytes<=40*1024*1024,'total assets within base + detail envelope');
const l=createReactorPractice(practice),start=practice.snapshot();
assert.equal(l.state().stock.remaining,50);
const r=l.activate();assert.equal(r.ok,true);assert.equal(r.stock.remaining,48);assert.equal(r.receipt.ids.length,3);
assert.equal(practice.snapshot().cruiser.x,reactorExample.reactor.x);
assert.equal(l.activate().ok,false);assert.equal(energyInventory(practice.snapshot()).remaining,48);
assert.deepEqual(actual.snapshot(),before);
assert.equal(practice.undo(),true);assert.deepEqual(practice.snapshot(),start);
l.retry();assert.equal(l.state().phase,'ready');assert.equal(l.state().stock.remaining,50);
assert.equal(l.activate().ok,true);assert.equal(l.state().stock.remaining,48);
assert.deepEqual(actual.snapshot(),before);
console.log('reactor practice: cache budget, three-piece atomic effect, duplicate prevention, retry and actual-world isolation passed');

// Immutable receipt and time-indexed counts, including both in-flight tokens.
const receipt=l.state().receipt,T=reactorTiming,unchanged=practice.snapshot();
for(const time of [0,T.shipEnd,T.reactorEnd,T.energyStart,T.energyStart+1,T.energyStart+151,T.energyEnd-151,T.energyEnd,T.end,0]){
 const s=reactorPresentationStage(receipt,time);assert.equal(s.remaining+s.inTransit+s.arrived,50);assert.ok(s.arrived<=s.departed&&s.departed<=2);
 const f=reactorCameraFrame(receipt,time);assert.ok([f.x,f.y,f.w,f.h].every(Number.isFinite)&&f.w>0&&f.h>0);
}
assert.equal(reactorPresentationStage(receipt,T.energyStart).remaining,50);
assert.equal(reactorPresentationStage(receipt,T.energyStart+151).inTransit,2);
assert.equal(reactorPresentationStage(receipt,T.energyEnd).arrived,2);
assert.equal(reactorPresentationStage(receipt,T.energyEnd).remaining,48);
assert.equal(reactorLegs(receipt).length,3);assert.equal(reactorSteps.length,5);
assert.deepEqual(practice.snapshot(),unchanged);assert.deepEqual(actual.snapshot(),before);
