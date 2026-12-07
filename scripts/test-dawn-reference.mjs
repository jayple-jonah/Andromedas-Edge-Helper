import assert from 'node:assert/strict';
import {makePhysicalTable} from '../src/games/andromedas-edge/physical-table.mjs';
import {drawExampleStack,returnExampleStack,shuffleExampleStack} from '../src/games/andromedas-edge/example-stacks.mjs';
import {dawnReferences,dawnReferenceFor} from '../src/games/andromedas-edge/dawn-reference.mjs';
import {createTableCheckpoint,checkpointKey} from '../src/games/andromedas-edge/table-checkpoint.mjs';
const {world}=makePhysicalTable(),initial=world.snapshot();
assert.equal(dawnReferences.length,10);assert.equal(new Set(dawnReferences.map(r=>r.en)).size,10);
for(const r of dawnReferences){assert.equal(dawnReferenceFor(initial,r.instanceId),null);assert.equal(world.setReferenceFace(r.instanceId,'reference').ok,false)}
const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},cp=createTableCheckpoint({world,getStorage:()=>storage});
let seed=17;assert.ok(shuffleExampleStack(world,'stack-dawn',()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0).ok);
const drawn=drawExampleStack(world,'stack-dawn');assert.ok(drawn.ok);const id=drawn.drawnId;
assert.equal(dawnReferenceFor(world.snapshot(),id),null);assert.ok(world.setReferenceFace(id,'reference').ok);
const ref=dawnReferenceFor(world.snapshot(),id);assert.ok(ref?.title&&ref.lines.length&&ref.faceArt==='unavailable');
assert.ok(cp.save().ok);assert.ok(world.undo());assert.equal(dawnReferenceFor(world.snapshot(),id),null);assert.ok(cp.restore().ok);assert.equal(dawnReferenceFor(world.snapshot(),id).en,ref.en);
assert.ok(returnExampleStack(world,id).ok);assert.equal(world.snapshot()[id].face,'back');assert.equal(dawnReferenceFor(world.snapshot(),id),null);
const bad=world.snapshot();bad[id].face='reference';assert.equal(world.restoreSnapshot(bad).ok,false);
assert.equal(world.setReferenceFace('discovery-1','reference').ok,false);
const old=JSON.parse(mem.get(checkpointKey));for(const r of dawnReferences)delete old.board[r.instanceId].face;mem.set(checkpointKey,JSON.stringify(old));assert.ok(cp.restore().ok);assert.equal(dawnReferenceFor(world.snapshot(),id),null);
console.log('Dawn appendix identity, reveal gate, return concealment, undo and checkpoint');
