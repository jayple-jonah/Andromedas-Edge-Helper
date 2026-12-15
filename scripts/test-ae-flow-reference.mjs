import assert from 'node:assert/strict';
import {flowOverview,flowGroups,getFlowScene,flowGroupFor,findFlowScenes} from '../src/games/andromedas-edge/flow-reference.mjs';
assert.ok(flowOverview.answer.includes('또는'));assert.ok(flowOverview.condition.includes('반드시 회수'));
assert.deepEqual(flowGroups.map(g=>g.items.length),[14,4,8,5]);
const all=flowGroups.flatMap(g=>g.items);assert.equal(new Set(all.map(s=>s.id)).size,31);
for(const s of all){assert.match(s.ruleId,/^B\d\d-\d\d$/);assert.ok(s.answer&&s.page&&s.section);assert.equal(getFlowScene(s.id),s);assert.ok(flowGroupFor(s.id));assert.ok(findFlowScenes(s.title).some(x=>x.id===s.id))}
assert.deepEqual(all.filter(s=>s.example).map(s=>s.id),['recall-reactor']);
assert.deepEqual(findFlowScenes('임의의 없는 질문'),[]);
assert.equal(getFlowScene('unknown'),null);
console.log('flow directory: 31 stable read-only scenes, exact aliases, one playable example');

import {inspectRecall} from '../src/games/andromedas-edge/recall-reference.mjs';
const recallCases=[
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true
    },
    "allowed"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "damaged": true,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true
    },
    "blocked"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": true,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true
    },
    "blocked"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": true,
      "inputReady": true,
      "outputReady": true,
      "costReady": true
    },
    "blocked"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": false,
      "outputReady": true,
      "costReady": true
    },
    "blocked"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": false,
      "costReady": true
    },
    "blocked"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": false
    },
    "blocked"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "scrap",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true
    },
    "blocked"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true
    },
    "unknown"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true
    },
    "unknown"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true
    },
    "unknown"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true
    },
    "unknown"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "outputReady": true,
      "costReady": true
    },
    "unknown"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "costReady": true
    },
    "unknown"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true
    },
    "unknown"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true
    },
    "unknown"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "barge",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true
    },
    "allowed"
  ],
  [
    {
      "module": "treasury",
      "method": "energy",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true,
      "rowShip": true,
      "energyReady": true
    },
    "allowed"
  ],
  [
    {
      "module": "treasury",
      "method": "energy",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true,
      "rowShip": false,
      "energyReady": true
    },
    "blocked"
  ],
  [
    {
      "module": "treasury",
      "method": "energy",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true,
      "rowShip": true,
      "energyReady": false
    },
    "blocked"
  ],
  [
    {
      "module": "reactor",
      "method": "energy",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true,
      "rowShip": true,
      "energyReady": true
    },
    "blocked"
  ],
  [
    {
      "module": "science",
      "method": "ship",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true
    },
    "blocked"
  ],
  [
    {
      "module": "science",
      "method": "reactor",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true,
      "newScience": false,
      "reactorLinked": true
    },
    "allowed"
  ],
  [
    {
      "module": "science",
      "method": "reactor",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true,
      "newScience": true,
      "reactorLinked": true
    },
    "blocked"
  ],
  [
    {
      "module": "science",
      "method": "reactor",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true,
      "newScience": false,
      "reactorLinked": false
    },
    "blocked"
  ],
  [
    {
      "module": "science",
      "method": "reactor",
      "shipSource": "map",
      "special": false,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true,
      "reactorLinked": true
    },
    "unknown"
  ],
  [
    {
      "module": "treasury",
      "method": "ship",
      "shipSource": "scrap",
      "special": true,
      "damaged": false,
      "occupied": false,
      "endScoring": false,
      "inputReady": true,
      "outputReady": true,
      "costReady": true
    },
    "unknown"
  ]
];
for(const [q,expected] of recallCases)assert.equal(inspectRecall(q).status,expected,JSON.stringify(q));
console.log('recall conditions: '+recallCases.length+' read-only cases');

import {makePhysicalTable} from '../src/games/andromedas-edge/physical-table.mjs';
import {createRecallReturnPractice,recallReturnStage,recallReturnTiming,recallReturnFrame} from '../src/games/andromedas-edge/recall-return-practice.mjs';
import {createMovePresentation} from '../src/engine/move-presentation.mjs';
{
 const T=recallReturnTiming,actual=makePhysicalTable().world,actualBefore=actual.snapshot(),world=makePhysicalTable().world;
 const practice=createRecallReturnPractice(world),ready=world.snapshot(),r=practice.activate();assert.ok(r.ok);
 const after=world.snapshot(),receipt=r.receipt;assert.equal(receipt.legs.length,6);assert.equal(receipt.stockBefore,48);
 assert.equal(after[receipt.energyId].containerId,'energy-tray');assert.equal(after[receipt.unusedId].containerId,null);
 assert.deepEqual(ready[receipt.unusedId],after[receipt.unusedId]);assert.equal(after['city-1'].anchor,'mount:transport-4');
 assert.deepEqual(ready['city-1'],after['city-1']);assert.deepEqual(ready['transport-4'],after['transport-4']);
 assert.equal(practice.activate().ok,false);assert.deepEqual(actual.snapshot(),actualBefore);
 const player=createMovePresentation(receipt.legs,{now:()=>0,endHold:T.end-T.energyEnd});
 for(const t of [0,T.start,T.shipEnd-1,T.shipEnd,T.damageEnd-1,T.damageEnd,T.energyStart,T.energyEnd-1,T.energyEnd,T.end,0]){
  player.seek(t);const st=recallReturnStage(receipt,t),frame=recallReturnFrame(receipt,t);
  assert.equal(st.stock,48+(t>=T.energyEnd?1:0));assert.equal(st.returned,t>=T.shipEnd?4:0);assert.equal(st.damageRemoved,t>=T.damageEnd);
  assert.ok(Object.values(frame).every(Number.isFinite)&&frame.w>0&&frame.h>0);
  const shown=player.project(world.displayList(),t);
  for(const l of receipt.legs){const p=shown.find(p=>p.id===l.id);assert.ok(p);
   if(t<=l.delay)assert.ok(Math.abs(p.x-l.from.x)<1e-8&&Math.abs(p.y-l.from.y)<1e-8);
   if(t>=l.delay+l.duration)assert.ok(Math.abs(p.x-l.to.x)<1e-8&&Math.abs(p.y-l.to.y)<1e-8);
  }
 }
 assert.deepEqual(world.snapshot(),after);practice.retry();assert.deepEqual(world.snapshot(),ready);
 console.log('physical recall: four ships, used energy, shield marker, permanent transport, isolated replay and retry');
}

import {createRecallCorePractice,coreStage,coreFrame,coreCues,coreTiming} from '../src/games/andromedas-edge/recall-core-practice.mjs';
{
 const T=coreTiming,actual=makePhysicalTable().world,actualBefore=actual.snapshot(),world=makePhysicalTable().world;
 const practice=createRecallCorePractice(world),ready=world.snapshot(),result=practice.activate();assert.ok(result.ok);
 const r=result.receipt,after=world.snapshot();assert.equal(r.legs.length,7);assert.equal(new Set(r.legs.map(l=>l.id)).size,7);
 assert.deepEqual(r.stockBefore,{energy:50,credit:25});
 const activation=r.legs.filter(l=>l.kind==='activate'),effects=r.legs.filter(l=>l.kind!=='activate');
 assert.equal(activation.length,3);assert.ok(activation.every(l=>l.delay===T.start&&l.delay+l.duration===T.placed));
 assert.ok(effects.every(l=>l.delay>=T.placed));
 assert.equal(Object.values(after).filter(p=>p.containerId==='energy-tray').length,48);
 assert.equal(Object.values(after).filter(p=>p.containerId==='credit-tray').length,24);
 assert.equal(practice.activate().ok,false);
 const player=createMovePresentation(r.legs,{now:()=>0,endHold:T.end-T.rewardEnd});
 for(const t of [0,T.start,T.start+400,T.placed-1,T.placed,T.rewardStart,T.rewardStart+1,T.repairEnd,T.rewardEnd-1,T.rewardEnd,T.end,0]){
  player.seek(t);const v=coreStage(r,t),frame=coreFrame(r,t),cues=coreCues(r,t);
  assert.equal(v.stockEnergy+v.energy+v.energyTransit,50);assert.equal(v.stockCredit+v.credit+v.creditTransit,25);
  assert.equal(v.placed,t>=T.placed?3:0);assert.equal(v.energy,t>=T.rewardEnd?2:0);
  assert.equal(v.credit,t>=T.rewardEnd?1:0);assert.equal(v.repair,t>=T.repairEnd?1:0);
  assert.ok(Object.values(frame).every(Number.isFinite)&&frame.w>0&&frame.h>0);assert.equal(cues.length,t<T.placed?3:4);
  const shown=player.project(world.displayList(),t);
  for(const l of r.legs){const p=shown.find(p=>p.id===l.id);assert.ok(p);if(t<=l.delay)assert.ok(Math.abs(p.x-l.from.x)<1e-8&&Math.abs(p.y-l.from.y)<1e-8);if(t>=l.delay+l.duration)assert.ok(Math.abs(p.x-l.to.x)<1e-8&&Math.abs(p.y-l.to.y)<1e-8)}
 }
 assert.deepEqual(world.snapshot(),after);assert.deepEqual(actual.snapshot(),actualBefore);
 practice.retry();assert.deepEqual(world.snapshot(),ready);
 console.log('core recall: independent activation, causal rewards, inventory, repair, replay and actual world isolation');
}

import {createExtraRecallPractice,extraRecallIds,extraStage,extraFrame,extraCues,oxygenReward,inspectRecallChapter} from '../src/games/andromedas-edge/recall-extra-practice.mjs';
import {receiptReferenceCue,receiptTransferWindow} from '../src/games/andromedas-edge/receipt-native-cue.mjs';
{
 const actual=makePhysicalTable().world,original=actual.snapshot();
 for(const id of extraRecallIds){
  const world=makePhysicalTable().world,p=createExtraRecallPractice(world,id),ready=world.snapshot();
  assert.equal(p.inspect('normal').status,'allowed');
  for(const v of ['damaged','occupied','empty',...(id==='oxygen'?['new-science','no-reactor']:id==='architect'?['scrap']:['no-row-ship','no-cost'])])assert.equal(p.inspect(v).status,'blocked');
  const result=p.activate();assert.ok(result.ok);const r=result.receipt,after=world.snapshot();assert.equal(p.activate().ok,false);
  const end=Math.max(...r.legs.map(l=>l.delay+l.duration)),player=createMovePresentation(r.legs,{now:()=>0,endHold:r.end-end});
  assert.equal(player.state().duration,r.end);
  const stock=k=>Object.values(after).filter(p=>p.containerId===k+'-tray').length;
  if(id==='oxygen'){assert.equal(stock('energy'),47);assert.equal(stock('ice'),24);assert.equal(after['city-1'].anchor,'mount:transport-4');assert.equal(extraStage(r,r.end).vp,1)}
  else if(id==='architect'){assert.equal(r.legs.length,1);assert.equal(extraStage(r,r.end).cards,1)}
  else{
   assert.equal(stock('credit'),25);
   assert.equal(stock('energy'),48);
   const payment=r.legs.find(l=>l.kind==='pay'),marker=r.legs.find(l=>l.kind==='progress');
   const paidAt=payment.delay+payment.duration,arrival=marker.delay+marker.duration;
   assert.equal(extraStage(r,paidAt-1).paid,0);
   assert.equal(extraStage(r,paidAt).paid,1);
   assert.ok(marker.delay>paidAt);
   const pulse=receiptTransferWindow('recall',r,(paidAt+marker.delay)/2);
   assert.deepEqual(pulse.map(({source,target,progress})=>({source,target,progress})),[{source:payment.id,target:marker.id,progress:.5}]);
   assert.equal(receiptTransferWindow('recall',r,marker.delay).length,0);
   assert.equal(extraStage(r,arrival-1).progress,0);
   assert.equal(extraStage(r,arrival).progress,1);
   assert.equal(receiptReferenceCue('recall',r,arrival-1),null);
   assert.equal(receiptReferenceCue('recall',r,arrival).id,marker.id);
  }
  for(const t of [...r.marks,...r.marks.slice(1).map(t=>t-1),0]){
   player.seek(t);const s=extraStage(r,t),f=extraFrame(r,t),cues=extraCues(r,t);
   assert.equal(typeof s.readout,'string');assert.ok(Object.values(f).every(Number.isFinite)&&f.w>0&&f.h>0);
   assert.ok(cues.every(c=>[c.modulePoint.x,c.modulePoint.y,c.position.x,c.position.y].every(Number.isFinite)));
   const shown=player.project(world.displayList(),t);
   for(const l of r.legs){const piece=shown.find(p=>p.id===l.id);assert.ok(piece);if(t<=l.delay)assert.ok(Math.abs(piece.x-l.from.x)<1e-8&&Math.abs(piece.y-l.from.y)<1e-8);if(t>=l.delay+l.duration)assert.ok(Math.abs(piece.x-l.to.x)<1e-8&&Math.abs(piece.y-l.to.y)<1e-8)}
  }
  assert.deepEqual(world.snapshot(),after);p.retry();assert.deepEqual(world.snapshot(),ready);assert.deepEqual(actual.snapshot(),original);
 }
 for(const n of [0,1,2,3,10])assert.deepEqual(oxygenReward(n),{energy:1,ice:n,vp:n});
 for(const n of [-1,.5,undefined,NaN])assert.equal(oxygenReward(n),null);
 assert.equal(inspectRecallChapter('wrong').status,'unknown');
 console.log('three recall chapters: rule checks, actual physical movements, reference-only card and track effects, replay and retry');
}

import {createBlockedRecallPractice,blockedRecallIds,blockedRecallInfo,blockedRecallFrame,recallChapterNav,recallChapterNeighbors} from '../src/games/andromedas-edge/recall-blocked-practice.mjs';
{
 const actual=makePhysicalTable().world,original=actual.snapshot(),world=makePhysicalTable().world,p=createBlockedRecallPractice(world);
 assert.equal(recallChapterNav.length,6);assert.equal(new Set(recallChapterNav.map(r=>r[0])).size,6);
 for(const [i,[id]] of recallChapterNav.entries()){
  const n=recallChapterNeighbors(id);assert.equal(n.index,i);assert.equal(n.previous,recallChapterNav[i-1]?.[0]??null);assert.equal(n.next,recallChapterNav[i+1]?.[0]??null);
 }
 assert.equal(recallChapterNeighbors('bad'),null);
 for(const id of blockedRecallIds){
  assert.ok(p.select(id));const info=p.info(),before=world.snapshot();assert.equal(p.state().selected,id);assert.equal(p.state().attempts,0);assert.equal(p.receipt(),null);
  assert.ok(Object.values(blockedRecallFrame(info)).every(Number.isFinite));
  if(id==='damaged'){assert.equal(before['damage-1'].x,info.target.x);assert.equal(before['damage-1'].y,info.target.y)}
  else if(id==='occupied'){assert.equal(before.fighter.x,info.target.x);assert.equal(before.fighter.y,info.target.y)}
  else assert.equal(info.reference,true);
  for(let i=1;i<=3;i++){const v=p.attempt();assert.equal(v.status,'blocked');assert.equal(v.attempts,i);assert.equal(v.moved,0);assert.equal(v.reward,0);assert.deepEqual(world.snapshot(),before)}
  assert.equal(p.compare().status,'allowed');assert.deepEqual(world.snapshot(),before);
  assert.ok(p.retry());assert.equal(p.state().attempts,0);assert.equal(p.state().result,null);assert.deepEqual(world.snapshot(),before);assert.deepEqual(actual.snapshot(),original);
 }
 const before=world.snapshot();assert.equal(p.select('bad'),false);assert.deepEqual(world.snapshot(),before);
 assert.ok(world.moveMany([{id:'cruiser',dest:{x:200,y:200}}]).ok);const altered=world.snapshot();assert.equal(p.attempt().status,'unknown');assert.deepEqual(world.snapshot(),altered);assert.equal(blockedRecallInfo('bad'),null);
 console.log('blocked recall: three cases, refusal without mutation, comparison, retry, six-chapter navigation');
}

import {freeActions,freeActionInfo,inspectFreeAction,normalFreeFacts} from '../src/games/andromedas-edge/free-action-reference.mjs';
import {createBonusPractice,bonusStage,bonusFrame} from '../src/games/andromedas-edge/free-bonus-practice.mjs';
{
 assert.equal(freeActions.length,8);
 for(const a of freeActions){
  const q=normalFreeFacts(a.id);assert.equal(freeActionInfo(a.sceneId),a);assert.equal(inspectFreeAction(a.id,q).status,'allowed');
  assert.equal(inspectFreeAction(a.id,{}).status,'unknown');
  assert.equal(inspectFreeAction(a.id,{...q,eventResolving:true,eventPermission:false}).status,'blocked');
  assert.equal(inspectFreeAction(a.id,{...q,eventResolving:true,eventPermission:true}).status,'unknown');
  assert.equal(inspectFreeAction(a.id,{...q,special:true}).status,'unknown');
  for(const k of a.fields){assert.equal(inspectFreeAction(a.id,{...q,[k]:false}).status,'blocked');assert.equal(inspectFreeAction(a.id,{...q,[k]:undefined}).status,'unknown')}
  assert.equal(inspectFreeAction(a.id,{...q,ownTurn:false}).status,['slot','tactics','faction'].includes(a.id)?'allowed':'blocked');
 }
 assert.equal(inspectFreeAction('abandon',{...normalFreeFacts('abandon'),excessDiscard:true}).reward,false);
 assert.equal(inspectFreeAction('abandon',normalFreeFacts('abandon')).reward,true);
 const actual=makePhysicalTable().world,actualBefore=actual.snapshot(),world=makePhysicalTable().world,p=createBonusPractice(world),initial=world.snapshot();
 assert.equal(p.items().length,4);assert.equal(p.items().filter(i=>i.eligible).length,3);assert.equal(p.choose(p.items().find(i=>!i.eligible).id,true),false);
 for(const v of ['other-turn','event','no-ship','no-bonus'])assert.equal(p.inspect(v).status,'blocked');
 assert.equal(p.inspect('unknown-ship').status,'unknown');
 for(const item of p.items().filter(i=>i.eligible))p.choose(item.id,false);
 assert.equal(p.activate().ok,false);assert.deepEqual(world.snapshot(),initial);
 for(const count of [1,2,3]){
  p.retry();const items=p.items();for(const item of items.filter(i=>i.eligible).slice(count))p.choose(item.id,false);
  const before=world.snapshot(),result=p.activate();assert.ok(result.ok);const r=result.receipt,after=world.snapshot();
  assert.equal(r.legs.length,count);assert.equal(r.remaining,4-count);
  for(const item of items)if(!r.legs.some(l=>l.id===item.id))assert.deepEqual(before[item.id],after[item.id]);
  for(const id of ['fighter','transport-1'])assert.deepEqual(before[id],after[id]);
  assert.equal(p.activate().ok,false);assert.equal(p.choose(items[0].id,false),false);
  const player=createMovePresentation(r.legs,{now:()=>0,endHold:r.end-2600});
  for(const t of [0,1100,1101,2599,2600,r.end,0]){
   player.seek(t);assert.equal(bonusStage(r,t).count,t>=2600?count:0);assert.ok(Object.values(bonusFrame(r,t)).every(Number.isFinite));
   const shown=player.project(world.displayList(),t);for(const l of r.legs){const a=shown.find(p=>p.id===l.id);assert.ok(a);if(t<=l.delay)assert.ok(a.x===l.from.x&&a.y===l.from.y);if(t>=l.delay+l.duration)assert.ok(Math.abs(a.x-l.to.x)<1e-8&&Math.abs(a.y-l.to.y)<1e-8)}
  }
  assert.deepEqual(world.snapshot(),after);assert.deepEqual(actual.snapshot(),actualBefore);
 }
 p.retry();assert.deepEqual(world.snapshot(),initial);
 console.log('free actions: eight condition registries, optional multiple region bonus collection, replay and isolation');
}

import {developmentCases,developmentResources,inspectDevelopmentCard,createDevelopmentPractice,developmentStage,developmentFrame,developmentImmediateScore} from '../src/games/andromedas-edge/free-development-practice.mjs';
{
 assert.equal(developmentCases.length,5);
 for(const c of developmentCases){const q={...normalFreeFacts('development'),edition:'base'};assert.equal(inspectDevelopmentCard(c.id,q).status,'allowed');assert.equal(inspectDevelopmentCard(c.id,{...q,unused:false}).status,'blocked');assert.equal(inspectDevelopmentCard(c.id,{...q,edition:'genesis'}).status,'unknown');assert.equal(inspectDevelopmentCard(c.id,{...q,ownTurn:false}).status,'blocked')}
 for(const [a,b] of [[[1,2,3],6],[[5,5,3],10],[[],0],[[1,-1],null],[[.5],null],[null,null]])assert.equal(developmentImmediateScore(a),b);
 const actual=makePhysicalTable().world,original=actual.snapshot();
 for(const id of ['factory','spaceport','obelisk']){
  const world=makePhysicalTable().world,p=createDevelopmentPractice(world,id),initial=world.snapshot();
  assert.equal(p.used(),false);for(const v of ['other-turn','event','used'])assert.equal(p.inspect(v).status,'blocked');assert.equal(p.inspect('new-edition').status,'unknown');
  if(id==='spaceport'){for(const a of p.payments())p.choose(a.id,false);assert.equal(p.activate().ok,false);assert.deepEqual(world.snapshot(),initial);p.payments().slice(1).forEach(a=>p.choose(a.id,true));for(let i=0;i<3;i++)assert.equal(p.reward(i,'credit'),true);assert.equal(p.reward(3,'energy'),false);assert.equal(p.reward(0,'unknown'),false)}
  const result=p.activate();assert.ok(result.ok);const r=result.receipt,after=world.snapshot();assert.equal(p.used(),true);assert.equal(p.activate().ok,false);
  assert.equal(new Set(r.legs.map(l=>l.id)).size,r.legs.length);assert.equal(r.legs.length,id==='factory'?2:id==='spaceport'?5:4);
  if(id==='spaceport'){assert.equal(r.legs.filter(l=>l.kind==='pay').length,2);assert.equal(r.legs.filter(l=>l.kind==='gain').length,3);assert.ok(r.legs.filter(l=>l.kind==='gain').every(l=>l.delay>=2450));assert.ok(r.legs.filter(l=>l.kind==='pay').every(l=>after[l.id].containerId===after[l.id].asset+'-tray'));assert.equal(Object.values(after).filter(a=>a.asset==='credit'&&a.containerId===null).length,3)}
  if(id==='obelisk')assert.equal(Object.values(after).filter(a=>a.asset==='energy'&&a.containerId===null).length,4);
  const player=createMovePresentation(r.legs,{now:()=>0,endHold:r.end-r.effectEnd});assert.equal(player.state().duration,r.end);
  for(const t of [0,1100,1101,2449,2450,3499,3500,r.effectEnd-1,r.effectEnd,r.flipAt-1,r.flipAt,r.end,0]){
   player.seek(t);const v=developmentStage(r,t);assert.equal(v.used,t>=r.flipAt);assert.ok(Object.values(developmentFrame(r,t)).every(Number.isFinite));assert.equal(v.paid,r.legs.filter(l=>l.kind==='pay'&&t>=l.delay+l.duration).length);assert.equal(v.gained,r.legs.filter(l=>l.kind==='gain'&&t>=l.delay+l.duration).length);
   const shown=player.project(world.displayList(),t);for(const l of r.legs){const a=shown.find(p=>p.id===l.id);assert.ok(a);if(t<=l.delay)assert.ok(Math.abs(a.x-l.from.x)<1e-8&&Math.abs(a.y-l.from.y)<1e-8);if(t>=l.delay+l.duration)assert.ok(Math.abs(a.x-l.to.x)<1e-8&&Math.abs(a.y-l.to.y)<1e-8)}
  }
  assert.deepEqual(world.snapshot(),after);p.retry();assert.equal(p.used(),false);assert.deepEqual(world.snapshot(),initial);assert.deepEqual(actual.snapshot(),original);
 }
 console.log('development cards: five base definitions, three physical benefits, cost first, one-use example and replay isolation');
}

import {discardRewardCases,createDiscardRewardPractice,discardRewardStage,discardRewardFrame} from '../src/games/andromedas-edge/free-discard-reward-practice.mjs';
{
 const actual=makePhysicalTable().world,original=actual.snapshot();
 for(const id of ['token','abandon']){
  const world=makePhysicalTable().world,p=createDiscardRewardPractice(world,id),baseline=world.snapshot(),c=discardRewardCases[id];
  assert.equal(p.used(),false);
  for(const v of ['other-turn','event','used','not-owned'])assert.equal(p.inspect(v).status,'blocked');
  assert.equal(p.inspect('unknown-face').status,'unknown');if(id==='abandon')assert.equal(p.inspect('mounted').status,'blocked');
  const result=p.activate();assert.ok(result.ok);const r=result.receipt,after=world.snapshot();assert.equal(r.referenceOnly,true);assert.equal(r.legs.length,c.amount);assert.ok(r.legs.every(l=>l.delay>=r.discardAt));assert.equal(new Set(r.legs.map(l=>l.id)).size,r.legs.length);assert.equal(p.used(),true);assert.equal(p.activate().ok,false);
  assert.equal(Object.values(after).filter(x=>x.asset===c.asset&&x.containerId===null).length,c.amount);
  for(const [k,v] of Object.entries(baseline))if(['discovery-back','supremacy-back'].includes(v.asset))assert.deepEqual(after[k],v);
  const player=createMovePresentation(r.legs,{now:()=>0,endHold:r.end-r.effectEnd});assert.equal(player.state().duration,r.end);
  for(const t of [0,c.discardAt-1,c.discardAt,c.gainStart,c.gainStart+1,r.effectEnd-1,r.effectEnd,r.end,0]){
   player.seek(t);const v=discardRewardStage(r,t);assert.equal(v.discarded,t>=c.discardAt);assert.equal(v.arrived,t>=r.effectEnd?c.amount:0);assert.equal(v.stock+v.transit+v.arrived,r.stockBefore);assert.ok(Object.values(discardRewardFrame(r,t)).every(Number.isFinite));
   const shown=player.project(world.displayList(),t);for(const l of r.legs){const a=shown.find(x=>x.id===l.id);assert.ok(a);if(t<=l.delay)assert.ok(Math.abs(a.x-l.from.x)<1e-8&&Math.abs(a.y-l.from.y)<1e-8);if(t>=l.delay+l.duration)assert.ok(Math.abs(a.x-l.to.x)<1e-8&&Math.abs(a.y-l.to.y)<1e-8)}
  }
  assert.deepEqual(world.snapshot(),after);p.retry();assert.deepEqual(world.snapshot(),baseline);assert.equal(p.used(),false);assert.deepEqual(actual.snapshot(),original);
  if(id==='abandon'){
   for(let n=0;n<=4;n++){assert.equal(p.chooseMode('excess',n),true);assert.equal(p.activate().ok,false);assert.deepEqual(world.snapshot(),baseline)}
   for(const n of [5,6,8]){p.retry();assert.equal(p.chooseMode('excess',n),true);const res=p.activate();assert.ok(res.ok);const rr=res.receipt,v=discardRewardStage(rr,0);assert.equal(rr.amount,0);assert.equal(rr.legs.length,0);assert.equal(rr.unmountedAfter,n-1);assert.equal(v.discarded,true);assert.equal(v.arrived,0);assert.deepEqual(world.snapshot(),baseline);assert.equal(p.activate().ok,false);assert.equal(p.chooseMode('reward'),false);assert.ok(Object.values(discardRewardFrame(rr,0)).every(Number.isFinite))}
  }
 }
 console.log('discard rewards: source example identity, resource-only physical movements, excess zero reward, no actual token consumption');
}

import {createLeaderReference,createSlotReference,inspectMoonSlot,slotKinds} from '../src/games/andromedas-edge/free-slot-leader-reference.mjs';
{
 const actual=makePhysicalTable().world,original=actual.snapshot(),world=makePhysicalTable().world,p=createLeaderReference(world),baseline=world.snapshot();
 assert.equal(p.items().length,5);assert.equal(p.items().filter(i=>i.verdict.status==='allowed').length,2);
 for(const id of ['leader-c','leader-d','leader-e','unknown']){assert.equal(p.choose(id,true),false);assert.notEqual(p.inspect(id).status,'allowed')}
 assert.equal(p.activate().ok,false);assert.equal(p.count(),0);assert.equal(p.choose('leader-a',true),true);assert.equal(p.choose('leader-a',false),true);assert.equal(p.activate().ok,false);
 assert.equal(p.choose('leader-a',true),true);assert.equal(p.activate().count,1);assert.equal(p.choose('leader-a',true),false);assert.equal(p.choose('leader-b',true),true);assert.equal(p.activate().count,2);
 assert.equal(p.items().filter(i=>i.recruited).length,2);assert.deepEqual(world.snapshot(),baseline);assert.equal(p.activate().ok,false);assert.ok(p.items().every(i=>Number.isFinite(i.point.x)&&Number.isFinite(i.point.y)));
 p.retry();assert.equal(p.count(),0);assert.deepEqual(world.snapshot(),baseline);assert.ok(p.choose('leader-a',true)&&p.choose('leader-b',true));assert.equal(p.activate().ids.length,2);
 p.retry();p.choose('leader-a',true);assert.ok(world.moveMany([{id:'fighter',dest:{x:200,y:200}}]).ok);const altered=world.snapshot();assert.equal(p.activate().ok,false);assert.deepEqual(world.snapshot(),altered);assert.deepEqual(actual.snapshot(),original);
 const q={...normalFreeFacts('slot'),replacing:false,repairMoon:false,joined:true,printedVP:2};
 for(const slot of Object.keys(slotKinds))for(const ownTurn of [true,false])for(const replacing of [true,false]){const v=inspectMoonSlot({...q,slot,ownTurn,replacing});assert.equal(v.status,'allowed');assert.equal(v.replaceDiscard,Number(replacing));assert.equal(v.replaceReward,0);assert.equal(v.immediateVP,slot==='score'?2:0)}
 for(const [patch,expect] of [[{slot:'input',repairMoon:true},'blocked'],[{slot:'input',repairMoon:undefined},'unknown'],[{slot:'industry',joined:false},'blocked'],[{slot:'industry',joined:undefined},'unknown'],[{slot:'score',printedVP:undefined},'unknown'],[{slot:'score',printedVP:-1},'unknown'],[{slot:'output',replacing:undefined},'unknown'],[{slot:'output',compatible:false},'blocked'],[{slot:'output',unmounted:false},'blocked'],[{slot:'output',owned:false},'blocked'],[{slot:'output',eventResolving:true,eventPermission:false},'blocked'],[{slot:'output',eventResolving:true,eventPermission:true},'unknown'],[{slot:'unknown'},'unknown']])assert.equal(inspectMoonSlot({...q,...patch}).status,expect);
 const s=createSlotReference();assert.equal(s.inspect().status,'allowed');assert.equal(s.set('slot','score'),true);assert.equal(s.activate().ok,false);assert.equal(s.set('printedVP',3),true);assert.equal(s.set('replacing',true),true);const r=s.activate();assert.ok(r.ok);assert.ok(r.receipt.referenceOnly&&r.receipt.attached===1&&r.receipt.discarded===1&&r.receipt.discardReward===0&&r.receipt.immediateVP===3&&r.receipt.unmountedAfter===0);assert.equal(s.activate().ok,false);assert.equal(s.set('slot','output'),false);s.retry();assert.equal(s.receipt(),null);assert.equal(s.inspect().status,'allowed');assert.equal(s.set('bad',true),false);
 console.log('leader and moon slot reference states: selective recruitment, no real mutation, slot conditions and zero reward replacement');
}

import {constructionPlanets,inspectConstruction,createConstructionPractice,constructionStage,constructionFrame} from '../src/games/andromedas-edge/development-construction-practice.mjs';
{
 const actual=makePhysicalTable().world,original=actual.snapshot();
 assert.equal(constructionPlanets.length,5);
 for(const planet of constructionPlanets){
  const world=makePhysicalTable().world,p=createConstructionPractice(world,planet.id),baseline=world.snapshot();
  assert.equal(p.inspect().status,'allowed');
  for(const variant of ['last-ship','no-action','no-transport','developed','no-facility','no-leader','no-cost'])assert.equal(p.inspect(variant).status,'blocked');
  assert.ok(p.setLeaders(planet.leaders-1));assert.equal(p.activate().ok,false);assert.deepEqual(world.snapshot(),baseline);
  assert.ok(p.setLeaders(planet.leaders+1));assert.ok(p.setScore(0,9)&&p.setScore(1,5));
  const result=p.activate();assert.ok(result.ok,result.reason);const r=result.receipt,after=world.snapshot();
  assert.equal(after[r.facilityId].anchor,'mount:transport-1');assert.equal(p.isPermanentlyAssigned('transport-1'),true);assert.equal(p.isPermanentlyAssigned('fighter'),false);
  assert.equal(r.leadersRemaining,1);assert.equal(r.score,10);assert.equal(r.legs.length,Object.values(planet.cost).reduce((a,b)=>a+b,0)+1);
  assert.ok(r.legs.filter(l=>l.kind==='pay').every(l=>after[l.id].containerId===after[l.id].asset+'-tray'));assert.equal(p.activate().ok,false);
  const player=createMovePresentation(r.legs,{now:()=>0,endHold:r.end-r.effectEnd});
  for(const t of [0,1100,2599,2600,3799,3800,5399,5400,6300,r.end,0]){
   player.seek(t);const st=constructionStage(r,t);assert.equal(st.assigned,t>=5400);assert.equal(st.benefits,t>=6300);assert.ok(Object.values(constructionFrame(r,t)).every(Number.isFinite));
   const shown=player.project(world.displayList(),t);for(const l of r.legs){const a=shown.find(p=>p.id===l.id);assert.ok(a);if(t<=l.delay)assert.ok(Math.abs(a.x-l.from.x)<1e-8&&Math.abs(a.y-l.from.y)<1e-8);if(t>=l.delay+l.duration)assert.ok(Math.abs(a.x-l.to.x)<1e-8&&Math.abs(a.y-l.to.y)<1e-8)}
  }
  assert.deepEqual(world.snapshot(),after);p.retry();assert.equal(p.isPermanentlyAssigned('transport-1'),false);assert.deepEqual(world.snapshot(),baseline);assert.deepEqual(actual.snapshot(),original);
 }
 console.log('five construction planet examples: authorization, cost, physical mount, example permanent assignment, replay and isolation');
}

import {tacticsTypes,inspectTacticsTiming,targetingWithBonus,createTacticsReference,createFactionReference} from '../src/games/andromedas-edge/free-tactics-faction-reference.mjs';
{
 const q={...normalFreeFacts('tactics'),inBattle:false,participating:true,diplomacyPhase:true,diplomacyUsed:0};
 for(const type of Object.keys(tacticsTypes)){const v=inspectTacticsTiming(type,{...q,inBattle:type==='battle'||type==='diplomacy'});assert.equal(v.status,'allowed');assert.equal(v.destination,type==='sustain'?'sustain':'discard');assert.equal(v.eventAdvance,Number(type==='event'));assert.equal(inspectTacticsTiming(type,{...q,timingAllowed:false}).status,'blocked');assert.equal(inspectTacticsTiming(type,{...q,eventResolving:true,eventPermission:false}).status,'blocked')}
 for(const [type,patch,status] of [['action',{inBattle:true},'allowed'],['action',{ownTurn:false},'allowed'],['event',{ownTurn:false},'blocked'],['event',{inBattle:true},'blocked'],['event',{inBattle:undefined},'unknown'],['sustain',{ownTurn:false},'blocked'],['diplomacy',{participating:false},'blocked'],['diplomacy',{diplomacyPhase:false},'blocked'],['diplomacy',{diplomacyUsed:1},'blocked'],['diplomacy',{diplomacyUsed:undefined},'unknown'],['battle',{inBattle:false},'blocked'],['battle',{inBattle:true,participating:false},'blocked'],['battle',{inBattle:true,participating:undefined},'unknown'],['battle',{inBattle:true,ownTurn:false},'allowed']])assert.equal(inspectTacticsTiming(type,{...q,...patch}).status,status);
 const p=createTacticsReference();
 for(let n=1;n<=5;n++){p.retry();assert.ok(p.setBase(n));assert.equal(p.state().adjusted,n);for(const v of ['other-turn','battle','event','unowned','used'])assert.equal(p.inspect(v).status,'blocked');assert.equal(p.inspect('unknown-timing').status,'unknown');assert.ok(p.activate().ok);assert.equal(p.state().location,'sustain');assert.equal(p.state().adjusted,Math.min(5,n+1));assert.equal(p.activate().ok,false);for(const step of ['turn-end','recall-activate','recall-return']){assert.ok(p.advance(step));assert.equal(p.state().location,'sustain');assert.equal(p.state().adjusted,Math.min(5,n+1))}assert.ok(p.advance('recall-cleanup'));assert.equal(p.state().location,'discard');assert.equal(p.state().adjusted,n);assert.equal(p.activate().ok,false)}
 for(const n of [0,6,.5,NaN])assert.equal(targetingWithBonus(n,true),null);
 const f=createFactionReference();
 for(const [deck,discard] of [[4,1],[2,0],[1,0],[0,1],[0,0],[0,5]]){f.retry();assert.ok(f.configure(deck,discard));const before=f.state();for(const v of ['other-turn','other-faction','used','no-cost','event'])assert.equal(f.inspect(v).status,'blocked');const a=f.activate();if(deck+discard+1<2){assert.equal(a.ok,false);assert.deepEqual(f.state(),before);continue}assert.ok(a.ok);const after=f.state();assert.equal(after.hand,before.hand+1);assert.equal(after.diplomacyKnown,before.diplomacyKnown-1);assert.equal(after.hand+after.deck+after.discard,before.hand+before.deck+before.discard);assert.equal(after.usedThisTurn,true);assert.equal(a.receipt.reshuffled,deck<2);assert.equal(f.activate().ok,false);assert.equal(f.configure(3,2),false);assert.ok(f.nextOwnTurn());assert.equal(f.state().usedThisTurn,false);assert.equal(f.state().turn,2);assert.equal(f.nextOwnTurn(),false)}
 f.retry();assert.ok(f.activate().ok);assert.ok(f.nextOwnTurn());assert.ok(f.activate().ok);assert.ok(f.nextOwnTurn());assert.equal(f.activate().ok,false);
 console.log('tactics/faction reference: five card types, sustain through recall cleanup, once-per-turn costs and deck count conservation');
}

import {prepareBattleSide,createRollTransaction,compareBattleResults} from '../src/games/andromedas-edge/battle-roll.mjs';
{
 const base={kind:'player',special:false,ships:3,weapons:5,facilities:1,energy:0,energyAvailable:2,targetBonus:0,diceBonus:0};
 for(const [p,count,target] of [[{},6,3],[{weapons:3,ships:2,facilities:0,energy:2},5,2],[{ships:7,targetBonus:3,energy:2,diceBonus:3},6,5],[{weapons:0,facilities:0,ships:1},0,1],[{kind:'swarm',ships:4,weapons:8,targetBonus:2},6,5],[{kind:'raider',ships:1,weapons:3,targetBonus:0},3,1]]){const v=prepareBattleSide({...base,...p});assert.ok(v.ok&&v.count===count&&v.target===target)}
 for(const p of [{special:true},{ships:0},{weapons:undefined},{energy:3},{targetBonus:-1},{kind:'raider',ships:2},{facilities:-1},{diceBonus:.5}])assert.equal(prepareBattleSide({...base,...p}).ok,false);
 const prep=prepareBattleSide({...base,ships:3,weapons:3,facilities:0}),t=createRollTransaction(prep);
 assert.equal(t.finalize().ok,false);assert.equal(t.initial([2,3]).ok,false);assert.equal(t.initial([1,2,7]).ok,false);assert.ok(t.initial([1,3,2]).ok);assert.deepEqual(t.state().pending,[0,2]);assert.equal(t.reroll([1],[6]).ok,false);assert.equal(t.reroll([0,0],[3,5]).ok,false);assert.ok(t.reroll([0,2],[1,4]).ok);assert.deepEqual(t.state().pending,[0]);assert.equal(t.finalize().ok,false);assert.ok(t.reroll([0],[6]).ok);assert.equal(t.setExtras([6],false),false);assert.ok(t.setExtras([2,6],true));assert.deepEqual(t.finalize().results,[6,6,4,3,2]);assert.equal(t.setExtras([5],true),false);assert.equal(t.digitalReroll().ok,false);assert.equal(t.digitalInitial().ok,false);
 let consumed=0;const stream=[4294967295,0,2,5,1,3,4],d=createRollTransaction(prep,{entropy:()=>{consumed++;return stream.shift()}});
 assert.ok(d.digitalInitial().ok);assert.deepEqual(d.state().values,[1,3,6]);const snapshot=d.state();for(let i=0;i<5;i++)assert.deepEqual(d.state(),snapshot);assert.equal(consumed,4);assert.ok(d.digitalReroll().ok);assert.equal(d.state().values[0],2);assert.ok(d.digitalReroll().ok);assert.equal(d.state().values[0],4);assert.ok(d.finalize().ok);assert.equal(consumed,6);
 const z=createRollTransaction(prepareBattleSide({...base,ships:1,weapons:0,facilities:0}));assert.ok(z.initial([]).ok&&z.finalize().results.length===0);
 for(const [a,b,w] of [[[6,5,2],[6,4,4,4],'A'],[[6,5],[6,5,2],'B'],[[6,5],[5,6],null],[[],[],null],[[],[1],'B'],[[6],[5,5,5,5,5,5],'A']]){const v=compareBattleResults([{id:'A',results:a},{id:'B',results:b}]);assert.ok(v.ok&&v.winner===w);assert.equal(v.losers.length,w?1:2)}
 const v=compareBattleResults([{id:'A',results:[6,5]},{id:'B',results:[6,5]},{id:'C',results:[5,5]}]);assert.ok(v.winner===null&&v.losers.length===3);assert.equal(compareBattleResults([{id:'A',results:[7]},{id:'B',results:[1]}]).ok,false);
 console.log('battle roll: preparation limits, explicit rerolls, entropy conservation, zero dice, ordered outcome');
}

import {inspectBattleOccurrence,inspectEscalation,createBattlePhases} from '../src/games/andromedas-edge/battle-phases.mjs';
{
 const sides=[{id:'A',kind:'player',ships:1},{id:'B',kind:'player',ships:0},{id:'C',kind:'player',ships:2},{id:'R',kind:'swarm',ships:2}];
 const q={special:false,launchFinal:true,activeRegion:true,alreadyResolved:false,complete:true,sides};
 assert.equal(inspectBattleOccurrence(q).status,'allowed');
 for(const [p,status] of [[{launchFinal:false},'blocked'],[{activeRegion:false},'blocked'],[{alreadyResolved:true},'blocked'],[{special:true},'unknown'],[{complete:false},'unknown'],[{sides:sides.map(x=>({...x,ships:0}))},'blocked'],[{sides:[{id:'A',kind:'player',ships:1},{id:'A',kind:'player',ships:2}]},'unknown'],[{sides:[{id:'A',kind:'player',ships:0},{id:'R',kind:'swarm',ships:2}]},'blocked']])assert.equal(inspectBattleOccurrence({...q,...p}).status,status);
 const ship={id:'s',special:false,kind:'player',opportunity:true,onMap:true,alreadyThere:false,owned:true,targetNebula:false,navigation:false,pathAllowed:true,distance:1,range:1,jump:false,jumpAbility:false,energy:0};
 for(const [p,status] of [[{},'allowed'],[{distance:0},'blocked'],[{distance:2},'blocked'],[{distance:3,jump:true,jumpAbility:true,energy:1},'allowed'],[{distance:3,jump:true,jumpAbility:true,energy:0},'blocked'],[{jump:true},'blocked'],[{targetNebula:true},'blocked'],[{targetNebula:true,navigation:true},'allowed'],[{opportunity:false},'blocked'],[{onMap:false},'blocked'],[{owned:false},'blocked'],[{alreadyThere:true},'blocked'],[{pathAllowed:false},'blocked'],[{special:true},'unknown'],[{kind:'raider'},'blocked'],[{distance:undefined},'unknown']])assert.equal(inspectEscalation({...ship,...p}).status,status);
 const b=createBattlePhases(q);assert.equal(b.state().actor,'A');const before=b.state();
 assert.equal(b.escalate('B').ok,false);assert.equal(b.escalate('A',[{...ship,distance:4}]).ok,false);assert.deepEqual(b.state(),before);
 const jump={...ship,distance:3,jump:true,jumpAbility:true};assert.equal(b.escalate('A',[{...jump,id:'j1'},{...jump,id:'j2'}],1).ok,false);assert.equal(b.escalate('A',[ship,ship],0).ok,false);
 assert.ok(b.escalate('A',[ship],0).ok);assert.equal(b.state().actor,'B');assert.ok(b.escalate('B',[ship],0).ok);assert.ok(b.escalate('C',[],0).ok);assert.ok(b.state().phase==='diplomacy'&&b.state().actor==='A');
 assert.equal(b.diplomacy('C',{kind:'pass'}).ok,false);assert.ok(b.diplomacy('A',{kind:'pass'}).ok);assert.equal(b.state().actor,'B');
 const card={kind:'card',card:'confirmed external effect',owned:true,timingConfirmed:true,effectResolved:true,endsBattle:false,remaining:b.state().sides.map(x=>({id:x.id,ships:x.id==='C'?0:x.ships}))};
 assert.equal(b.diplomacy('B',{...card,effectResolved:false}).ok,false);assert.ok(b.diplomacy('B',card).ok);assert.equal(b.state().phase,'preparation');assert.deepEqual(b.preparationSides().map(x=>x.id),['A','B','R']);assert.equal(b.diplomacy('B',card).ok,false);
 const end=createBattlePhases(q);for(const id of ['A','B','C'])assert.ok(end.escalate(id,[],0).ok);assert.equal(end.state().actor,'A');assert.ok(end.diplomacy('A',{...card,endsBattle:true,remaining:end.state().sides.map(x=>({id:x.id,ships:x.ships}))}).ok);assert.ok(end.state().phase==='ended'&&end.preparationSides()===null);assert.equal(end.diplomacy('C',{kind:'pass'}).ok,false);
 const x=createBattlePhases(q);for(const id of ['A','B','C'])x.escalate(id,[],0);assert.equal(x.diplomacy('A',{...card,remaining:x.state().sides.map(p=>({id:p.id,ships:p.id==='B'?1:p.ships}))}).ok,false);
 const y=createBattlePhases(q);for(const id of ['A','B','C'])y.escalate(id,[],0);assert.ok(y.diplomacy('A',{...card,remaining:y.state().sides.map(p=>({id:p.id,ships:p.id==='A'?1:0}))}).ok);assert.equal(y.state().phase,'ended');
 console.log('battle phases: occurrence, escalation order, range, aggregate jump cost, diplomacy and early termination');
}

import {createBattleOutcomeReference,planShipDamage,createBattleDamagePractice,battleDamageStage,battleDamageFrame} from '../src/games/andromedas-edge/battle-outcome.mjs';
{
 for(const kind of ['player','swarm','raider'])for(const [shields,damage,immune,expected] of [[0,0,false,kind==='player'?'scrapyard':'raider-card'],[1,0,false,'shield'],[1,1,false,kind==='player'?'scrapyard':'raider-card'],[2,1,false,'shield'],[0,0,true,'immune']])assert.equal(planShipDamage({id:'x',shields,damage,immune},kind).action,expected);
 assert.equal(planShipDamage({id:'x',shields:1,damage:2,immune:false},'player').ok,false);
 const sides=[{id:'A',kind:'player',ships:2},{id:'B',kind:'player',ships:1},{id:'R',kind:'swarm',ships:3}],outcome=compareBattleResults([{id:'A',results:[5,4]},{id:'B',results:[6]},{id:'R',results:[4,3]}]),p=createBattleOutcomeReference(sides,outcome);
 const rows=[{id:'A',ships:[{id:'a',shields:1,damage:0,immune:false},{id:'b',shields:0,damage:0,immune:false}]},{id:'R',ships:[{id:'r',shields:1,damage:1,immune:false}]}];
 assert.ok(p.state().progress===1&&p.state().raiderReward);assert.equal(p.applyDamage(rows).ok,false);assert.equal(p.tactical('A',{kind:'pass',confirmed:true}).ok,false);
 assert.equal(p.confirmRewards(false),false);assert.ok(p.confirmRewards(true));assert.equal(p.confirmRewards(true),false);assert.equal(p.tactical('B',{kind:'pass',confirmed:true}).ok,false);
 assert.equal(p.tactical('A',{kind:'moon',confirmed:true,slotted:true,effectConfirmed:true,effect:'repair',repairsFuture:true}).ok,false);
 assert.equal(p.tactical('A',{kind:'moon',confirmed:true,slotted:false,effectConfirmed:true,effect:'credit'}).ok,false);
 assert.ok(p.tactical('A',{kind:'moon',confirmed:true,slotted:true,effectConfirmed:true,effect:'credit'}).ok);assert.equal(p.tactical('A',{kind:'card',confirmed:true}).ok,false);
 assert.equal(p.applyDamage(rows.slice(0,1)).ok,false);assert.equal(p.applyDamage([{...rows[0],ships:rows[0].ships.slice(0,1)},rows[1]]).ok,false);assert.equal(p.applyDamage([rows[0],{...rows[1],ships:[...rows[1].ships,{...rows[1].ships[0],id:'r2'}]}]).ok,false);
 assert.ok(p.applyDamage(rows).ok);assert.deepEqual(p.state().damage.map(d=>d.action),['shield','scrapyard','raider-card']);assert.equal(p.applyDamage(rows).ok,false);
 const tie=createBattleOutcomeReference(sides,compareBattleResults(sides.map(s=>({id:s.id,results:[6]}))));assert.ok(tie.state().progress===0&&!tie.state().raiderReward);tie.confirmRewards(true);assert.ok(tie.tactical('A',{kind:'pass',confirmed:true}).ok);assert.equal(tie.state().phase,'outcome');assert.ok(tie.tactical('B',{kind:'card',confirmed:true}).ok);assert.equal(tie.state().phase,'damage');
 const real=makePhysicalTable().world,original=real.snapshot();
 for(const choice of ['credit','card','pass']){
  const w=makePhysicalTable().world,p=createBattleDamagePractice(w),base=w.snapshot();assert.equal(p.damage().ok,false);assert.equal(p.tactical().ok,false);assert.ok(p.select(choice));const t=p.tactical();assert.ok(t.ok);assert.equal(t.legs.length,Number(choice==='credit'));assert.equal(p.tactical().ok,false);assert.equal(p.select('pass'),false);
  const v=p.damage();assert.ok(v.ok,v.reason);const r=v.receipt,after=w.snapshot();assert.equal(r.legs.length,4);assert.deepEqual(after.cruiser,base.cruiser);assert.equal(after['raider-saucerian-1'].x,original['raider-saucerian-1'].x);assert.equal(p.damage().ok,false);
  const player=createMovePresentation(r.legs,{now:()=>0,endHold:r.end-r.effectEnd});for(const t of [0,999,1000,2499,2500,2700,4199,4200,4300,5800,r.end,0]){player.seek(t);const s=battleDamageStage(r,t);assert.equal(s.scrapped,t>=2500?2:0);assert.equal(s.shield,Number(t>=4200));assert.equal(s.returned,Number(t>=5800));assert.ok(Object.values(battleDamageFrame(r,t)).every(Number.isFinite));const shown=player.project(w.displayList(),t);for(const l of r.legs){const a=shown.find(p=>p.id===l.id);assert.ok(a);if(t<=l.delay)assert.ok(Math.abs(a.x-l.from.x)<1e-8&&Math.abs(a.y-l.from.y)<1e-8);if(t>=l.delay+l.duration)assert.ok(Math.abs(a.x-l.to.x)<1e-8&&Math.abs(a.y-l.to.y)<1e-8)}}
  assert.deepEqual(w.snapshot(),after);p.retry();assert.deepEqual(w.snapshot(),base);assert.deepEqual(real.snapshot(),original);
 }
 console.log('battle outcome: ordered rewards and tactical operations, shield/scrapyard/raider damage and isolated physical example');
}

import {raiderStrikeRules,inspectRaiderException,planRaiderStrike,selectRaiderStrike,strikeBattleGate} from '../src/games/andromedas-edge/raider-strike.mjs';
{
 assert.equal(Object.keys(raiderStrikeRules).length,14);assert.equal(new Set(Object.values(raiderStrikeRules).map(r=>r.cardId)).size,13);

 const q={special:false,activated:true,complete:true,targetType:'planet'};
 const s1={id:'S1',type:'vorticon-striker',distance:1,range:1,pathAllowed:true},s2={...s1,id:'S2',distance:2,range:2},b={id:'B',type:'saucerian',distance:2,pathAllowed:true};
 const p=rows=>planRaiderStrike({...q,rows});
 assert.equal(p([]).status,'skip');
 assert.equal(p([s1]).status,'required');assert.deepEqual(selectRaiderStrike(p([s1]),'swarm').moving,['S1']);
 assert.deepEqual(selectRaiderStrike(p([s1,s2,b]),'swarm').moving,['S1','S2']);
 assert.deepEqual(selectRaiderStrike(p([s1,s2,b]),'B').moving,['B']);assert.equal(selectRaiderStrike(p([b]),'swarm').ok,false);
 assert.equal(p([{...b,distance:3}]).status,'skip');assert.equal(p([b]).status,'required');
 assert.equal(p([{...b,distance:0},s1]).status,'skip');
 assert.deepEqual(selectRaiderStrike(p([{...s1,distance:0},s2,b]),'swarm').present,['S1','S2']);
 assert.equal(p([{...s1,pathAllowed:false}]).status,'skip');assert.equal(p([{...s1,pathAllowed:undefined}]).status,'unknown');
 assert.equal(p([{...s1,range:undefined}]).status,'unknown');assert.equal(p([s1,s1]).status,'unknown');
 assert.equal(p([s1,{...s2,type:'slasher'}]).status,'unknown');
 assert.deepEqual(selectRaiderStrike(p([s1,{...s2,type:'hornet'}]),'swarm').moving,['S1','S2']);
 assert.equal(p([{...b,distance:0},{...s1,distance:0}]).status,'unknown');
 const brain={id:'A',type:'ancient-brain',distance:4};
 assert.equal(p([brain]).status,'skip');assert.equal(planRaiderStrike({...q,targetType:'alliance',rows:[brain]}).status,'unknown');
 assert.equal(planRaiderStrike({...q,targetType:'alliance',rows:[{...brain,specialEligible:true}]}).status,'required');
 assert.equal(planRaiderStrike({...q,targetType:'alliance',rows:[{...brain,specialEligible:false}]}).status,'skip');
 assert.equal(planRaiderStrike({...q,targetType:'nebula',rows:[b]}).status,'required');
 assert.equal(planRaiderStrike({...q,complete:false,rows:[]}).status,'unknown');
 assert.equal(planRaiderStrike({...q,restoredThisTurn:true}).skipBattle,true);
 assert.equal(strikeBattleGate({effectsResolved:false,playerSides:1,raiders:1}).status,'unknown');
 for(const [playerSides,raiders,status] of [[0,1,'skip'],[1,0,'skip'],[1,1,'required'],[2,0,'required'],[0,0,'skip']])assert.equal(strikeBattleGate({effectsResolved:true,playerSides,raiders}).status,status);
 for(const id of ['perilon-rifler','void-drake','ion-storm']){assert.equal(inspectRaiderException(id,{moved:true}).status,'allowed');assert.equal(inspectRaiderException(id,{moved:false}).status,'blocked');assert.equal(inspectRaiderException(id,{}).status,'unknown')}
 for(const [id,f,status] of [
 ['vorticon-striker',{playerWon:true,raiderLost:true},'allowed'],['slasher',{playerWon:false,raiderLost:true},'blocked'],['ancient-brain',{targetType:'planet'},'blocked'],['ancient-brain',{targetType:'alliance'},'unknown'],['chupa-vampra',{cardAction:'pay'},'blocked'],['chupa-vampra',{cardAction:'use'},'allowed'],['korrugan-smugglers',{development:'obelisk'},'allowed'],['saucerian',{action:'capture',stationLeader:true,onSpawn:true},'blocked'],['saucerian',{action:'capture',stationLeader:false,onSpawn:true},'allowed'],['saucerian',{action:'release',outsideDamage:true},'blocked'],['saucerian',{action:'release',battleWin:true},'allowed'],['ice-pirates',{alreadyThere:true},'allowed'],['ice-pirates',{alreadyThere:false},'unknown'],['galactic-kraken',{targetNebula:true,navigation:false},'blocked'],['galactic-kraken',{targetNebula:true,navigation:true},'allowed'],['hive',{withHive:true,withHornet:true},'blocked'],['hornet',{onMap:false},'blocked'],['hornet',{onMap:true},'allowed'],['mortality-sphere',{damageableModules:0},'blocked'],['mortality-sphere',{damageableModules:1},'allowed']])assert.equal(inspectRaiderException(id,f).status,status);

 console.log('raider strike and fourteen physical-type exception checks');
}

import {diceTrayRect,diceDuration,rotateDie,upwardFace,diceReplay,dicePose} from '../src/games/andromedas-edge/dice-tray-presentation.mjs';
import {standardDieWorld} from '../src/games/andromedas-edge/art/physical-scale.mjs';
{

 for(let n=0;n<=6;n++){
  const roll=createRollTransaction({ok:true,count:n,target:3});const initial=roll.state();
  assert.ok(dicePose(initial,null,0).every(d=>d.waiting&&d.face===null));assert.equal(diceReplay(initial),null);
  assert.ok(roll.initial(Array.from({length:n},(_,i)=>i+1)).ok);const first=roll.state(),r=diceReplay(first);assert.deepEqual(r.before,Array(n).fill(null));assert.deepEqual(r.after,first.values);
  for(const t of [0,100,400,825,1200,1649,diceDuration,diceDuration+100]){
   const poses=dicePose(first,r,t);assert.equal(poses.length,n);
   for(const d of poses){
    assert.ok([d.x,d.y,d.z,d.rx,d.ry,d.rz].every(Number.isFinite));assert.ok(d.x>0&&d.x<diceTrayRect.w&&d.y>0&&d.y<diceTrayRect.h);
    const extent=(standardDieWorld/2)*[[1,0,0],[0,1,0],[0,0,1]].reduce((s,v)=>s+Math.abs(rotateDie(v,d.rx,d.ry,d.rz)[2]),0);
    assert.ok(d.z>=extent-1e-8);
    if(t>=diceDuration){assert.equal(upwardFace(d.rx,d.ry,d.rz),first.values[d.id]);assert.equal(d.eligible,first.pending.includes(d.id));assert.equal(d.rolling,false)}else assert.equal(d.face,null);
   }
  }
  assert.deepEqual(roll.state(),first);
  if(first.pending.length){
   assert.ok(roll.reroll(first.pending,first.pending.map(()=>6)).ok);const next=roll.state(),replay=diceReplay(next);assert.deepEqual(replay.before,first.values);assert.deepEqual(replay.after,next.values);assert.deepEqual(replay.indices,first.pending);
   const poses=dicePose(next,replay,400);for(const d of poses)if(!first.pending.includes(d.id)){assert.equal(d.rolling,false);assert.equal(d.face,first.values[d.id])}else assert.equal(d.rolling,true);
   assert.deepEqual(diceReplay(next,0).after,first.values);assert.deepEqual(roll.state(),next);
  }
 }
 let used=0;const roll=createRollTransaction({ok:true,count:6,target:1},{entropy:()=>used++});assert.ok(roll.digitalInitial().ok);const snapshot=roll.state();
 for(let i=0;i<10;i++){const r=diceReplay(roll.state());dicePose(roll.state(),r, i*200);assert.deepEqual(roll.state(),snapshot)}
 assert.equal(used,6);

 console.log('dice tray: 0–6 dice, correct final top faces, reroll fixed dice, replay entropy unchanged');
}

import {progressTracks,trackPosition,hitProgressTrack,eventSlots,eventPoints,eventPark,eventStart,eventScore,createTrackEventReference,createTrackEventPractice} from '../src/games/andromedas-edge/track-event-practice.mjs';
{

 assert.equal(progressTracks.length,5);
 for(const t of progressTracks){
  assert.equal(trackPosition(t.id,0).level,0);
  for(let i=0;i<t.cells.length;i++){const c=trackPosition(t.id,i);assert.deepEqual(hitProgressTrack(c.point),{id:t.id,step:i});assert.equal(c.step,i);if(i)assert.ok(c.point.y<trackPosition(t.id,i-1).point.y)}
  assert.equal(trackPosition(t.id,t.cells.length),null);
  const p=createTrackEventReference({steps:{[t.id]:t.cells.length-1}});const b=p.state();assert.ok(p.advance(t.id,true).ignored);assert.deepEqual(p.state(),b);
 }
 for(const [id,e,args,expected] of [['science','discovery',{}, {discovery:1}],['supremacy','supremacy',{available:false},{vp:2,token:0}],['supremacy','supremacy',{available:true},{vp:0,token:1}],['industry','upgrade',{upgraded:4,unbuilt:false,build:false},{upgrade:0,build:0}],['industry','upgrade',{upgraded:1,unbuilt:true,build:true},{upgrade:1,build:1}],['civilization','cards6',{hand:3,draw:3},{draw:3,limit:6}],['civilization','cards7',{hand:9,draw:0},{draw:0,limit:7}]]){
  const step=progressTracks.find(t=>t.id===id).cells.findIndex(c=>c.effect===e),p=createTrackEventReference({steps:{[id]:step-1}});assert.ok(p.advance(id,true).ok);assert.equal(p.state().pending.effect,e);assert.equal(p.advance(id,true).ok,false);assert.equal(p.confirmReward({...args,confirmed:false}).ok,false);const r=p.confirmReward({...args,confirmed:true});assert.ok(r.ok,r.reason);for(const [k,v] of Object.entries(expected))assert.equal(r.reward[k],v);assert.equal(p.state().pending,null);assert.equal(p.confirmReward({...args,confirmed:true}).ok,false);
 }
 for(const n of [2,3,4]){const p=createTrackEventReference({players:n});assert.equal(p.state().eventIndex,eventStart(n));const b=p.state();assert.equal(p.advanceEvent('test',false).ok,false);assert.deepEqual(p.state(),b);
  for(let i=eventStart(n);i<eventSlots.length-1;i++)assert.ok(p.advanceEvent('test',true).ok);
  assert.equal(p.state().phase,'reveal');assert.equal(p.state().eventNo,1);assert.ok(p.advanceEvent('repeat',true).ignored);assert.equal(p.beginResolution({turnEnded:true,limitsChecked:true,cardRevealed:true}).ok,false);
  assert.equal(p.reveal({confirmed:true,mapFull:false,planetPlaced:true,moonsPlaced:false}).ok,false);assert.ok(p.reveal({confirmed:true,mapFull:true}).ok);assert.equal(p.state().phase,'scheduled');assert.ok(p.advanceEvent('repeat',true).ignored);assert.equal(p.beginResolution({turnEnded:true,limitsChecked:false,cardRevealed:true}).ok,false);assert.ok(p.beginResolution({turnEnded:true,limitsChecked:true,cardRevealed:true}).ok);
  assert.equal(p.confirmStep('spawn',true).ok,false);assert.equal(p.score([],true).ok,false);assert.ok(p.score(Array.from({length:n},(_,i)=>({id:'p'+i,printedVP:i*4,damagedModules:2})),true).ok);assert.equal(p.state().scoreRows[0].score,0);assert.equal(p.state().scoreRows[1].score,2);
  assert.ok(p.confirmStep('spawn',true).ok);assert.ok(p.endTriggered());assert.equal(p.confirmStep('reset',true).ok,false);assert.ok(p.confirmStep('special',true).ok);assert.ok(p.confirmStep('reset',true).ok);assert.equal(p.state().eventIndex,eventStart(n));assert.equal(p.state().phase,'idle');assert.ok(p.advanceEvent('ending',true).ignored);assert.equal(p.state().eventNo,1);
 }
 assert.equal(eventScore(undefined,0),null);assert.equal(eventScore(2,4),0);assert.equal(eventScore(6,2),4);
 const t=progressTracks.find(x=>x.id==='science'),i=t.cells.findIndex(c=>c.effect==='event'),p=createTrackEventReference({steps:{science:i-1},eventIndex:6});assert.ok(p.advance('science',true).ok);assert.equal(p.state().phase,'reveal');assert.equal(p.state().eventNo,1);

 for(const n of [2,3,4]){const w=makePhysicalTable().world,p=createTrackEventPractice(w,{players:n});for(let i=eventStart(n)+1;i<eventSlots.length;i++){const r=p.perform('advanceEvent','test',true);assert.ok(r.ok&&r.leg);const a=w.snapshot()['event-marker'];assert.equal(a.x,eventPoints[eventSlots[i]].x);assert.equal(a.y,eventPoints[eventSlots[i]].y)}assert.ok(p.perform('reveal',{confirmed:true,mapFull:true}).ok);assert.equal(w.snapshot()['event-marker'].x,eventPark.x)}
 console.log('progress cells, event order and physical marker reference');
}

import {createEndGameReference,finalScore,rankFinalScores,scoringExample,scoreDestinyGoal} from '../src/games/andromedas-edge/end-game-reference.mjs';
{

 for(const n of [2,3,4])for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const order=Array.from({length:n},(_,k)=>String(k+1)),active=order[i],p=createEndGameReference({order,active,threshold:70});
  const original=p.state();assert.equal(p.reach(order[j],70,false).ok,false);assert.deepEqual(p.state(),original);assert.equal(p.reach(order[j],69,true).triggered,false);
  assert.ok(p.reach(order[j],70+(j%2),true).triggered);assert.equal(p.state().phase,'trigger-turn');assert.equal(p.state().current,active);assert.equal(p.state().newEventsAllowed,false);
  const expected=order.slice(i+1).concat(order.slice(0,i+1));assert.deepEqual(p.state().remaining,expected);assert.equal(p.reach(order[j],80,true).ok,false);assert.equal(p.setEvent('resolving'),false);
  assert.ok(p.finish(active,true).ok);
  for(const id of expected){assert.equal(p.state().current,id);assert.equal(p.state().phase,'final-turns');assert.equal(p.finish(id,false).ok,false);assert.ok(p.finish(id,true).ok)}
  assert.equal(p.state().phase,'scoring');assert.equal(p.state().remaining.length,0);assert.equal(p.finish(active,true).ok,false)
 }
 for(const e of ['scheduled','resolving']){
  const p=createEndGameReference({order:['A','B'],active:'A',threshold:60});assert.ok(p.setEvent(e));assert.ok(p.reach('B',60,true).ok);assert.equal(p.finish('A',true).ok,false);
  if(e==='resolving'){assert.equal(p.acknowledgeScheduled(true).ok,false);assert.ok(p.resolveEvent(true).ok)}else{assert.equal(p.resolveEvent(true).ok,false);assert.equal(p.acknowledgeScheduled(false).ok,false);assert.ok(p.acknowledgeScheduled(true).ok)}
  assert.ok(p.finish('A',true).ok);assert.equal(p.state().current,'B')
 }
 const ex=scoringExample(),r=finalScore(ex);assert.ok(r.complete);assert.equal(r.total,165);assert.deepEqual(r.rows.map(x=>x.value),[62,59,24,0,-8,10,16,2,0,0]);assert.deepEqual(r.rows.map(x=>x.cumulative),[62,121,145,145,137,147,163,165,165,165]);assert.equal(r.moduleCount,null);
 for(const key of ['current','tracks','specialRegions','damagedModules','damageRule','vault','resources','civilizationConfirmed','leaders','destiny','otherVP','otherConfirmed','edition','mode']){const q={...scoringExample(),[key]:undefined},v=finalScore(q);assert.equal(v.complete,false);assert.equal(v.total,null)}
 const q=scoringExample();q.vault=2;assert.equal(finalScore(q).total,175);q.vault=0;assert.equal(finalScore(q).total,155);
 const z=scoringExample();z.damageRule='adhesive-ooze';z.damagedModules=3;z.civilization[0].damaged=true;assert.equal(finalScore(z).total,173);z.damagedModules=4;assert.equal(finalScore(z).total,155);
 const d=scoringExample();d.destiny=true;d.playerCount=3;d.goals=[{own:4,others:[4,2],points:5},{own:2,others:[3,1],points:6}];assert.equal(finalScore(d).total,170);d.goals[1].others=[1];assert.equal(finalScore(d).total,null);assert.equal(scoreDestinyGoal({own:3,others:Array(2),points:5}),null);
 const mk=(id,total,moduleCount,resourceTotal)=>({id,result:{complete:true,total,moduleCount,resourceTotal}});
 assert.deepEqual(rankFinalScores([mk('A',10,0,0),mk('B',9,8,8)]).winners,['A']);assert.deepEqual(rankFinalScores([mk('A',10,1,0),mk('B',10,2,0)]).winners,['B']);assert.deepEqual(rankFinalScores([mk('A',10,1,5),mk('B',10,1,2)]).winners,['A']);assert.equal(rankFinalScores([mk('A',10,1,2),mk('B',10,1,2)]).reason,'공동 승리');assert.equal(rankFinalScores([mk('A',10,null,2),mk('B',10,1,2)]).ok,false);assert.equal(rankFinalScores([mk('A',10,1,null),mk('B',10,1,2)]).ok,false);
 const p=createTrackEventReference({players:2,eventIndex:eventSlots.length-2});p.advanceEvent('test',true);p.reveal({confirmed:true,mapFull:true});p.endTriggered();assert.equal(p.beginResolution({turnEnded:true,limitsChecked:true,cardRevealed:true}).ok,false);assert.ok(p.beginResolution({turnEnded:true,limitsChecked:true,cardRevealed:true,scheduledRulingConfirmed:true}).ok);

 console.log('end game sequence, final score 62 to 165 and tie conditions');
}
