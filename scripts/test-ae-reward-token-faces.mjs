import assert from 'node:assert/strict';
import {makePhysicalTable} from '../src/games/andromedas-edge/physical-table.mjs';
import {tokenFaceCatalog,tokenFacesFor,tokenFaceArt} from '../src/games/andromedas-edge/art/reward-token-catalog.mjs';
import {drawExampleStack,returnExampleStack,exampleStackView} from '../src/games/andromedas-edge/example-stacks.mjs';
import {assertPhysicalInventory} from './assert-physical-inventory.mjs';
import {readFileSync} from 'node:fs';
const {world,assets}=makePhysicalTable(),before=world.snapshot();
assert.equal(tokenFaceCatalog.length,9);assert.equal(tokenFacesFor('discovery-back').length,5);assert.equal(tokenFacesFor('supremacy-back').length,4);
assert.equal(new Set(tokenFaceCatalog.map(x=>x.id)).size,9);
const svg=readFileSync(new URL('../src/games/andromedas-edge/art/reward-token-faces.svg',import.meta.url),'utf8');
for(const f of tokenFaceCatalog){assert.ok(svg.includes('<symbol id="'+f.id+'"'));assert.ok(world.assetIds().includes(f.id));assert.ok(assets[f.id].referenceOnly);}
assertPhysicalInventory(world.displayList(),assets);
for(const kind of ['discovery','supremacy']){
 const d='stack-'+kind,front=tokenFacesFor(kind+'-back')[0].id,wrong=tokenFaceCatalog.find(x=>x.kind!==kind).id;
 const top=Object.values(world.snapshot()).filter(x=>x.containerId===d).sort((a,b)=>a.stackOrder-b.stackOrder).at(-1).id;
 assert.equal(world.setReferenceFace(top,front).ok,false);
 const move=drawExampleStack(world,d);assert.ok(move.ok);const id=move.drawnId;
 assert.equal(world.setReferenceFace(id,wrong).ok,false);assert.ok(world.setReferenceFace(id,front).ok);
 assert.equal(world.snapshot()[id].asset,kind+'-back');assert.equal(world.displayList().find(p=>p.id===id).asset,front);
 const saved=world.snapshot();assert.ok(world.undo());assert.equal(world.snapshot()[id].face,'back');assert.ok(world.redo());assert.deepEqual(world.snapshot(),saved);
 assert.ok(world.restoreSnapshot(saved,{validateOnly:true}).ok);assert.ok(returnExampleStack(world,id).ok);assert.equal(world.snapshot()[id].face,'back');assert.equal(exampleStackView(world,d).remaining,exampleStackView(makePhysicalTable().world,d).total);
}
world.reset();assert.deepEqual(world.snapshot(),before);const old=JSON.parse(JSON.stringify(before));for(const p of Object.values(old))if(['discovery-back','supremacy-back'].includes(p.asset))delete p.face;assert.ok(world.restoreSnapshot(old).ok);
console.log('Nine source-confirmed token designs, type-specific manual reveal, hidden stack, undo/redo and old snapshot compatibility passed');
