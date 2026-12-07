import assert from 'node:assert/strict';
import {makePhysicalTable} from '../src/games/andromedas-edge/physical-table.mjs';
import {evaluateBasicLaunch as evaluate,activationInstruction,evaluateRaidStrike,battleRequirement,launchPracticeIds,createLaunchPractice,launchFrame,launchStage} from '../src/games/andromedas-edge/launch-practice.mjs';
const f={ship:'transport',basicOnly:true,inBay:true,targetType:'planet',ownOnMap:0,ownAtTarget:false,opponentAtTarget:false,raiderAtTarget:false};
assert.equal(evaluate(f).status,'allowed');
assert.equal(evaluate({...f,raiderAtTarget:true}).status,'blocked');
assert.equal(evaluate({...f,ship:'fighter',raiderAtTarget:true}).status,'allowed');
assert.equal(evaluate({...f,targetType:'nebula'}).status,'blocked');
assert.equal(evaluate({...f,ship:'science',targetType:'nebula'}).status,'allowed');
assert.equal(evaluate({...f,targetType:'alliance'}).status,'unknown');
assert.equal(evaluate({...f,targetType:'alliance',canActivate:false}).status,'blocked');
assert.equal(evaluate({...f,ownOnMap:1,distance:2}).status,'blocked');
assert.equal(evaluate({...f,ownOnMap:1,distance:1,ownAtTarget:true}).status,'blocked');
assert.equal(evaluate({...f,ownOnMap:1,distance:1,opponentAtTarget:true}).status,'allowed');
assert.equal(evaluate({...f,ownOnMap:1,distance:2,ship:'cruiser',jump:true,energy:1}).energyCost,1);
assert.equal(evaluate({...f,ownOnMap:1,distance:2,ship:'cruiser',jump:true,energy:0}).status,'blocked');
assert.equal(evaluate({...f,raiderAtTarget:undefined}).status,'unknown');
assert.equal(activationInstruction('planet',{moons:1,resource:'ice'}).kind,'moon');
assert.equal(activationInstruction('planet',{moons:0,resource:'ice'}).kind,'resource');
assert.equal(activationInstruction('planet').kind,'unknown');
assert.equal(launchPracticeIds.length,14);
const s1={id:'S1',grade:'S',eligible:true},s2={id:'S2',grade:'S',eligible:true},b={id:'B1',grade:'B',eligible:true};
assert.equal(evaluateRaidStrike({occupants:[],others:[s1],complete:false}).status,'unknown');
assert.equal(evaluateRaidStrike({occupants:[b],others:[s1],complete:true}).status,'none');
assert.equal(evaluateRaidStrike({occupants:[],others:[s1,b],complete:true}).status,'choose');
assert.deepEqual(evaluateRaidStrike({occupants:[],others:[s1,s2,b],selected:'S1',complete:true}).ids,['S1','S2']);
assert.deepEqual(evaluateRaidStrike({occupants:[s1],others:[s2,b],complete:true}).ids,['S2']);
assert.deepEqual(evaluateRaidStrike({occupants:[],others:[s1,b],selected:'B1',complete:true}).ids,['B1']);
assert.equal(evaluateRaidStrike({targetType:'planet',occupants:[],others:[{id:'ancient-brain',grade:'A',eligible:true}],complete:true}).status,'none');
assert.equal(battleRequirement({sides:['raider','raider'],complete:true}).status,'none');
assert.equal(battleRequirement({sides:['player','raider'],complete:true}).status,'required');
assert.equal(battleRequirement({sides:['player','raider']}).status,'unknown');
const actual=makePhysicalTable().world,before=actual.snapshot();
for(const id of launchPracticeIds){
 const world=makePhysicalTable().world,practice=createLaunchPractice(world,id),info=practice.info();
 assert.equal(practice.inspect('normal').status,'allowed');
 if(info.variant)assert.equal(practice.inspect(info.variant).status,'blocked');
 const r=practice.activate();assert.ok(r.ok);assert.equal(practice.activate().ok,false);
 const receipt=r.receipt;assert.ok(receipt.legs.some(l=>l.id===receipt.shipId));
 const end=world.snapshot();
 if(id==='launch-trade'){assert.equal(receipt.legs.length,5);assert.equal(receipt.legs.filter(l=>l.caption?.includes('획득')).length,2);assert.ok(receipt.legs.filter(l=>l.caption?.includes('지불')).every(l=>end[l.id].containerId===end[l.id].asset+'-tray'));}
 if(['launch-monolith','launch-planet','launch-nebula'].includes(id))assert.equal(receipt.partial,true);
 if(id==='launch-shipyard')assert.equal(receipt.legs.at(-1).id,'fighter');
 if(id==='launch-raid-swarm'){assert.equal(receipt.raid.ids.length,2);assert.equal(receipt.legs.at(-1).delay,receipt.legs.at(-2).delay);assert.equal(receipt.battle.status,'required');}
 if(id==='launch-raid-blocked')assert.equal(receipt.raid.status,'none');
 if(id==='launch-battle')assert.equal(receipt.battle.status,'required');
 for(const l of receipt.legs){assert.equal(end[l.id].x,l.to.x);assert.equal(end[l.id].y,l.to.y);}
 for(const time of [0,receipt.arrive,receipt.end,...receipt.legs.flatMap(l=>[l.delay-1,l.delay,l.delay+l.duration])]){const frame=launchFrame(receipt,time);assert.ok([frame.x,frame.y,frame.w,frame.h].every(Number.isFinite));assert.ok(launchStage(receipt,time));}
 if(id==='launch-jump')assert.equal(end[receipt.legs[0].id].containerId,'energy-tray');
 if(id==='launch-empty')assert.equal(end[receipt.legs.at(-1).id].containerId,null);
 assert.deepEqual(actual.snapshot(),before);practice.retry();assert.equal(practice.receipt(),null);
}
console.log('E07 fourteen launch entries including three partial examples, source-based condition branches, isolated moves, resources and playback frame');
