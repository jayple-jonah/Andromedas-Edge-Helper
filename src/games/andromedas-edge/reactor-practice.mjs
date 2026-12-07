import {stationPoint} from './art/physical-scale.mjs';
/* Source-backed, isolated B08-01 example, not a general official action evaluator.
 * AE 2ea135fc4328e3aa1e752974ceda0d5e32dce131 src/index.html final literal B08-01.
 * Basic rules p.12–13 Return to Station / Activate Modules / Core Modules.
 * Example assumptions: own cruiser on map, unused undamaged reactor, no additional science modules,
 * no variant effects, enough energy. Never apply to the actual world. */
import {energyInventory,energyTray} from './energy-tray.mjs';
export const reactorExample={shipId:'cruiser',source:{x:300.25,y:696.5},reactor:stationPoint(837,141),storage:[stationPoint(310,320),stationPoint(361,320)],ruleId:'B08-01',reward:2};
// Authored teaching timing: read the cause, move the ship, show the reactor,
// inspect the supply, follow the two actual tokens, then hold the result.
export const reactorTiming=Object.freeze({shipStart:800,shipEnd:2200,reactorEnd:3400,supplyEnd:4600,energyStart:4600,energyEnd:6350,end:7950});
export const reactorSteps=Object.freeze([0,reactorTiming.shipEnd,reactorTiming.reactorEnd,reactorTiming.energyStart,reactorTiming.energyEnd]);
const T=reactorTiming;
export function reactorLegs(receipt){
 if(!receipt||receipt.ruleId!==reactorExample.ruleId||receipt.ids.length!==3)throw Error('invalid reactor receipt');
 return receipt.ids.map((id,i)=>({id,from:receipt.before[id],delay:i===0?T.shipStart:T.energyStart+(i-1)*150,duration:i===0?T.shipEnd-T.shipStart:T.energyEnd-T.energyStart-150}));
}
// All counts derive from the same immutable move receipt and playback time.
// Stock leaves the tray at departure; personal storage increases on arrival.
export function reactorPresentationStage(receipt,time){
 const legs=reactorLegs(receipt),tokens=legs.slice(1),departed=tokens.filter(l=>time>l.delay).length,arrived=tokens.filter(l=>time>=l.delay+l.duration).length;
 const stockBefore=receipt.stockBefore;
 return {stage:time<T.shipEnd?'ship':time<T.reactorEnd?'activate':time<T.energyStart?'supply':time<T.energyEnd?'reward':'result',departed,arrived,inTransit:departed-arrived,remaining:stockBefore-departed,reward:receipt.reward};
}
const frame=(points,pad=95)=>{const x=Math.min(...points.map(p=>p.x)),y=Math.min(...points.map(p=>p.y)),right=Math.max(...points.map(p=>p.x)),bottom=Math.max(...points.map(p=>p.y));return {x:x-pad,y:y-pad,w:Math.max(240,right-x+2*pad),h:Math.max(180,bottom-y+2*pad)}};
const mix=(a,b,u)=>{u=Math.max(0,Math.min(1,u));u=u*u*(3-2*u);return Object.fromEntries(['x','y','w','h'].map(k=>[k,a[k]+(b[k]-a[k])*u]))};
// Camera follows the same legs, with local framing on narrow and wide screens.
// It is optional playback guidance, never a world transaction.
export function reactorCameraFrame(receipt,time){
 const e=reactorExample,ship=receipt.before[e.shipId],tokens=receipt.ids.slice(1).map(id=>receipt.before[id]),origin=frame([ship],125),reactor=frame([e.reactor,...e.storage],92),supply=frame(tokens,115),storage=frame([e.reactor,...e.storage],100);
 if(time<T.shipStart)return origin;
 if(time<T.shipEnd)return mix(origin,reactor,(time-T.shipStart)/(T.shipEnd-T.shipStart));
 if(time<T.reactorEnd)return reactor;
 if(time<T.energyStart)return mix(reactor,supply,(time-T.reactorEnd)/(T.energyStart-T.reactorEnd));
 if(time<T.energyEnd)return mix(supply,storage,(time-T.energyStart)/(T.energyEnd-T.energyStart));
 return storage;
}
export function createReactorPractice(world){
 const e=reactorExample;
 let phase='ready',receipt=null;
 function initialize(){world.reset();const r=world.move(e.shipId,e.source);if(!r.ok)throw Error('example ship placement failed');phase='ready';receipt=null}
 initialize();
 function state(){return {phase,stock:energyInventory(world.snapshot()),receipt}}
 function activate(){
  if(phase==='complete')return {ok:false,reason:'이미 활성화한 주 반응로입니다.'};
  const before=world.snapshot(),ship=before[e.shipId];
  if(!ship?.visible||ship.x!==e.source.x||ship.y!==e.source.y)return {ok:false,reason:'연습 함선 위치를 확인하세요.'};
  const stock=Object.values(before).filter(x=>x.visible&&x.asset==='energy'&&x.containerId===energyTray.id);
  if(stock.length<e.reward)return {ok:false,reason:'연습 공급처의 에너지가 부족합니다.'};
  const ids=stock.slice(0,2).map(x=>x.id);
  const moves=[{id:e.shipId,dest:e.reactor},...ids.map((id,i)=>({id,dest:e.storage[i]}))];
  const result=world.moveMany(moves);if(!result.ok)return result;
  receipt={ruleId:e.ruleId,reward:e.reward,stockBefore:stock.length,ids:[e.shipId,...ids],before:Object.fromEntries(moves.map(x=>[x.id,before[x.id]])),after:Object.fromEntries(moves.map(x=>[x.id,result.state[x.id]]))};
  phase='complete';return {ok:true,receipt,stock:energyInventory(result.state)};
 }
 return {state,activate,retry:initialize};
}
