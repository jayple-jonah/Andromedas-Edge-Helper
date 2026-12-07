import assert from 'node:assert/strict';
import {createBaseRegionGuide,drawBaseRegionPlan,uniformInteger} from '../src/games/andromedas-edge/setup-region-deck.mjs';
const seq=[0xffffffff,17];assert.equal(uniformInteger(3,()=>seq.shift()),2);
assert.throws(()=>uniformInteger(3,()=>NaN));
assert.throws(()=>uniformInteger(0));
assert.throws(()=>drawBaseRegionPlan(5));
for(let seed=1;seed<=256;seed++){
 let k=seed;const entropy=()=>{k=(Math.imul(1664525,k)+1013904223)>>>0;return k};
 for(const [n,planets] of [[2,4],[3,6],[4,8]]){
  const a=drawBaseRegionPlan(n,{entropy});
  assert.equal(a.planetCount,planets);assert.equal(a.baseCount,6);
  assert.equal(a.start.length,planets+6);assert.equal(a.remainingPlanets,15-planets);
  assert.equal(Object.hasOwn(a,'planetDeck'),false);
  assert.equal(new Set(a.start.map(t=>t.id)).size,a.start.length);
  const counts={};for(const t of a.start)counts[t.label]=(counts[t.label]??0)+1;
  assert.ok(Object.values(counts).every(v=>v<=3));
  assert.equal(a.start.filter(t=>t.type==='alliance').length,6);
 }
}
console.log('verified 768 base draw plans; rejection sampling and hidden remaining deck passed');

for(const [n,drawCount] of [[2,4],[3,6],[4,8]]){
 const reseed=()=>{let k=777;return ()=>k=(Math.imul(1664525,k)+1013904223)>>>0};
 const expected=drawBaseRegionPlan(n,{entropy:reseed()}).start.map(({label,type})=>({label,type}));
 let calls=0;const entropy=reseed(),guide=createBaseRegionGuide(n,{entropy:()=>{calls++;return entropy()}});
 const concealed={stage:'planets',planetPile:15,startingPile:0,drawCount,baseCount:6,revealed:[]};
 assert.deepEqual(guide.view(),concealed);assert.equal(guide.reveal(),false);
 assert.equal(guide.mix(),true);const used=calls;
 assert.equal(guide.mix(),false);assert.equal(calls,used);
 assert.deepEqual(guide.view(),{...concealed,stage:'starting',planetPile:15-drawCount,startingPile:drawCount+6});
 for(let i=1;i<=expected.length;i++){
  assert.equal(guide.reveal(),true);
  const view=guide.view();
  assert.deepEqual(view.revealed,expected.slice(0,i));assert.equal(view.startingPile,expected.length-i);
  assert.equal(view.planetPile,15-drawCount);assert.equal(view.stage,i===expected.length?'done':'starting');
  view.revealed[0].label='tampered';
  assert.equal(guide.view().revealed[0].label,expected[0].label);
 }
 assert.equal(guide.reveal(),false);assert.equal(calls,used);
 const interrupted=createBaseRegionGuide(n,{entropy:(()=>{let c=0;return ()=>c++<14?0:NaN})()});
 assert.throws(()=>interrupted.mix());assert.deepEqual(interrupted.view(),concealed);
}
console.log('three staged setup flows and interrupted shuffle verified without exposing hidden entries');
