import assert from 'node:assert/strict';
import {makePhysicalTable} from '../src/games/andromedas-edge/physical-table.mjs';
import {energyInventory} from '../src/games/andromedas-edge/energy-tray.mjs';
import {createTableCheckpoint,checkpointKey} from '../src/games/andromedas-edge/table-checkpoint.mjs';
import {baseSetupReference} from '../src/games/andromedas-edge/setup-reference.mjs';
import {findPublicReferences} from '../src/games/andromedas-edge/table-search.mjs';
import {publicReferenceRows} from '../src/games/andromedas-edge/public-reference-index.mjs';

const {world,areas}=makePhysicalTable();
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
const cp=createTableCheckpoint({world,getStorage:()=>storage,now:()=>new Date('2026-12-04T00:00:00Z')});
assert.equal(cp.describe().ok,false);
const first=world.snapshot();
assert.equal(cp.save().ok,true);
const sample=Object.values(first).find(p=>p.asset==='energy');
const changed=world.move(sample.id,{x:450,y:1280});
assert.ok(changed.ok);
assert.equal(energyInventory(world.snapshot()).remaining,49);
assert.equal(cp.restore().ok,true);
assert.deepEqual(world.snapshot(),first);
assert.equal(world.undo(),true);
assert.equal(energyInventory(world.snapshot()).remaining,49);
assert.equal(cp.save().ok,true);
const good=data.get(checkpointKey),saved=world.snapshot();
for(const damage of [
 r=>delete r.board[sample.id],
 r=>{r.board[sample.id].asset='ice'},
 r=>{r.board[sample.id].containerId='energy-tray'},
 r=>{r.board[sample.id].x=-10},
 r=>{r.board[sample.id].angle=5},
 r=>{r.board[sample.id].visible=false},
 r=>{r.schemaVersion++},
 r=>{r.scope='lesson'},
]){
 const bad=JSON.parse(good);damage(bad);data.set(checkpointKey,JSON.stringify(bad));
 assert.equal(cp.restore().ok,false);
 assert.deepEqual(world.snapshot(),saved);
}
data.set(checkpointKey,'{');assert.equal(cp.restore().ok,false);assert.deepEqual(world.snapshot(),saved);
data.set(checkpointKey,good);
const held=world.move(sample.id,{x:520,y:1290});assert.ok(held.ok);
const quota=createTableCheckpoint({world,getStorage:()=>({...storage,setItem(){throw new Error('quota')}})});
assert.equal(quota.save().ok,false);assert.equal(data.get(checkpointKey),good);
assert.equal(cp.restore().ok,true);assert.deepEqual(world.snapshot(),saved);
const base=Object.values(first).filter(p=>p.id.startsWith('tile-')&&p.visible);
const free=base.find(v=>v.x>1350&&world.resolvePlacement(v.id,{x:1200,y:650}).kind==='free');
if(free){assert.ok(world.move(free.id,{x:1200,y:650}).ok);assert.equal(cp.save().ok,true)}
for(const [n,wanted] of [[2,4],[3,6],[4,8]]){
 for(const [length,vp] of [['short',50],['medium',60],['long',70]]){
  const r=baseSetupReference(n,length);assert.equal(r.planets,wanted);assert.equal(r.vp,vp);
  assert.deepEqual(r.groups.map(v=>v[1].length),[10,7]);
  for(const [,steps] of r.groups)for(const step of steps)assert.ok(areas[step[4]]);
 }
}
assert.equal(baseSetupReference(5,'short'),null);
assert.equal(baseSetupReference(2,'invalid'),null);
assert.equal(publicReferenceRows.length,642);
assert.equal(new Set(publicReferenceRows.map(x=>x[0])).size,642);
assert.equal(findPublicReferences(publicReferenceRows,'Refurbishment',{filter:'cards'}).items[0].id,'A06-92');
assert.equal(findPublicReferences(publicReferenceRows,'Ａ０８－１４',{filter:'faq'}).items[0].route,'A08-14');
assert.equal(findPublicReferences(publicReferenceRows,'발 사 구 역').items[0].id,'term-launch-bay');
assert.equal(findPublicReferences(publicReferenceRows,'Refurbishment',{filter:'faq'}).total,0);
assert.equal(findPublicReferences(publicReferenceRows,'{?}').total,0);
console.log('checkpoint validation, replacement/undo, failed storage, setup 9 variants, 642 public search records verified');
