import assert from 'node:assert/strict';
import {makePhysicalTable} from '../src/games/andromedas-edge/physical-table.mjs';
import {resourceTrays,resourceInventory,packResource} from '../src/games/andromedas-edge/resource-trays.mjs';
import {createTableCheckpoint,checkpointKey} from '../src/games/andromedas-edge/table-checkpoint.mjs';
const {world,assets}=makePhysicalTable(),baseline=world.snapshot();
assert.equal(resourceTrays.reduce((n,t)=>n+t.capacity,0),150);
for(const t of resourceTrays){
 const id='resource-'+t.asset,p=baseline[id],other=resourceTrays.find(v=>v.id!==t.id);
 assert.deepEqual(packResource(t),packResource(t));
 assert.deepEqual(resourceInventory(world.snapshot(),t.asset),{total:t.capacity,remaining:t.capacity,outside:0,example:true});
 const before=world.snapshot();
 assert.equal(world.move(id,{x:other.x+other.w/2,y:other.y+other.h/2}).ok,false);assert.deepEqual(world.snapshot(),before);
 assert.equal(world.move(id,{x:800,y:1250}).ok,true);assert.equal(resourceInventory(world.snapshot(),t.asset).remaining,t.capacity-1);
 assert.equal(world.undo(),true);assert.deepEqual(world.snapshot(),before);assert.equal(world.redo(),true);
 assert.equal(world.move(id,{x:p.x,y:p.y}).ok,true);assert.equal(resourceInventory(world.snapshot(),t.asset).remaining,t.capacity);
}
assert.ok(world.restoreSnapshot(baseline).ok);
const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},cp=createTableCheckpoint({world,getStorage:()=>storage});
assert.ok(cp.save().ok);assert.ok(cp.restore().ok);
const old=JSON.parse(mem.get(checkpointKey)),homes={titanium:[1125,1660],ice:[1220,1660],nanocarbon:[1030,1760],credit:[1125,1760]};
for(const t of resourceTrays.filter(t=>t.asset!=='energy')){for(let i=2;i<=25;i++)delete old.board['resource-'+t.asset+'-'+i];const p=old.board['resource-'+t.asset];[p.x,p.y]=homes[t.asset];p.angle=0;p.anchor='supply-'+t.asset;delete p.containerId}
Object.assign(old.board['resource-ice'],{x:800,y:1250,anchor:null});mem.set(checkpointKey,JSON.stringify(old));assert.ok(cp.restore().ok);
assert.equal(world.snapshot()['resource-ice'].x,800);assert.equal(resourceInventory(world.snapshot(),'ice').remaining,24);
assert.ok(Object.values(assets).filter(a=>a.cacheTier!=='detail-resident').reduce((n,a)=>n+a.width*a.height*4,0)<=32*1024*1024);
console.log('resource trays: 150 instances, five types, movement/undo/redo, previous checkpoint migration');
