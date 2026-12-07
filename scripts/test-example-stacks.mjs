import assert from 'node:assert/strict';
import {makePhysicalTable} from '../src/games/andromedas-edge/physical-table.mjs';
import {exampleStacks,exampleStackView,drawExampleStack,returnExampleStack,shuffleExampleStack} from '../src/games/andromedas-edge/example-stacks.mjs';
import {createTableCheckpoint,checkpointKey} from '../src/games/andromedas-edge/table-checkpoint.mjs';
const {world}=makePhysicalTable(),baseline=world.snapshot();
const members=d=>Object.values(world.snapshot()).filter(a=>a.containerId===d.id).sort((a,b)=>a.stackOrder-b.stackOrder);
for(const d of exampleStacks){
 const initial=world.snapshot(),rows=members(d),top=rows.at(-1),bottom=rows[0],other=exampleStacks.find(s=>s.id!==d.id);
 assert.equal(rows.length,d.count);
 assert.equal(world.displayList().filter(r=>r.containerId===d.id&&r.selectable).length,1);
 assert.equal(world.move(bottom.id,d.draw).ok,false);
 assert.equal(world.move(top.id,{x:other.x,y:other.y}).ok,false);
 assert.deepEqual(world.snapshot(),initial);
 assert.ok(drawExampleStack(world,d.id).ok);assert.equal(exampleStackView(world,d.id).remaining,d.count-1);
 assert.equal(world.snapshot()[top.id].containerId,null);
 assert.ok(world.undo());assert.deepEqual(world.snapshot(),initial);assert.ok(world.redo());
 assert.ok(returnExampleStack(world,top.id).ok);assert.equal(exampleStackView(world,d.id).remaining,d.count);
 const pre=world.snapshot();let k=17;assert.ok(shuffleExampleStack(world,d.id,()=>k=(Math.imul(k,1664525)+1013904223)>>>0).ok);assert.equal(members(d).length,d.count);assert.ok(world.undo());assert.deepEqual(world.snapshot(),pre);assert.ok(world.redo());
 const view=exampleStackView(world,d.id);assert.equal(view.face,'back');assert.equal(Object.hasOwn(view,'ids'),false);
 while(exampleStackView(world,d.id).remaining)assert.ok(drawExampleStack(world,d.id).ok);
 assert.equal(drawExampleStack(world,d.id).ok,false);assert.ok(world.displayList().some(r=>r.id===d.id&&r.selectable));
}
assert.ok(world.restoreSnapshot(baseline).ok);
const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},cp=createTableCheckpoint({world,getStorage:()=>storage});
assert.ok(drawExampleStack(world,'stack-dawn').ok);assert.ok(cp.save().ok);const saved=world.snapshot();assert.ok(world.undo());assert.ok(cp.restore().ok);assert.deepEqual(world.snapshot(),saved);
const bad=world.snapshot();bad['dawn-card-1'].stackOrder=bad['dawn-card-2'].stackOrder;assert.equal(world.restoreSnapshot(bad).ok,false);
const old=JSON.parse(mem.get(checkpointKey));
for(const d of exampleStacks)for(let i=0;i<d.count;i++){
 const a=old.board[d.prefix+(i+1)];delete a.stackOrder;delete a.containerId;
 Object.assign(a,d.asset==='event-dawn-back'?{anchor:'event-card-'+(i+1),x:d.x+i*.65-2.9,y:d.y-i*.75+3.4}:d.asset==='discovery-back'?{anchor:'discovery-reserve-'+(i+1),x:1014+(i%7)*43,y:969+Math.floor(i/7)*34}:{anchor:'supremacy-reserve-'+(i+1),x:1014+(i%8)*38,y:1092});
}
Object.assign(old.board['discovery-5'],{x:820,y:1250,anchor:null});mem.set(checkpointKey,JSON.stringify(old));
assert.ok(cp.restore().ok);assert.equal(world.snapshot()['discovery-5'].x,820);assert.equal(exampleStackView(world,'stack-discovery').remaining,20);
console.log('back-only example stacks: top-only draw, order, type isolation, undo/redo, empty pad, checkpoint');
