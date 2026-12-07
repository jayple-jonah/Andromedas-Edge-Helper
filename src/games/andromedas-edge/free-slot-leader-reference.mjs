import boardLayout from './art/main-board-layout.mjs';
import {stationPoint} from './art/physical-scale.mjs';
import {inspectFreeAction,normalFreeFacts} from './free-action-reference.mjs';
// B09-01/05 and B11-01. Reference-state examples only: no unknown leader/moon
// instance or ownership is inferred. The ships in the recruitment example are real.
const unknown=reason=>({status:'unknown',reason}),blocked=reason=>({status:'blocked',reason});
export const slotKinds=Object.freeze({input:'입력 슬롯',output:'출력 슬롯',score:'승점 슬롯',industry:'산업 반쪽 슬롯',tactical:'전술 작전 공간'});
export function inspectMoonSlot(q={}){
 const v=inspectFreeAction('slot',q);if(v.status!=='allowed')return v;
 if(!Object.hasOwn(slotKinds,q.slot))return unknown('슬롯 종류를 확인하세요.');
 if(q.slot==='input'){
  if(q.repairMoon===true)return blocked('수리 위성은 입력 슬롯에 장착할 수 없습니다.');
  if(q.repairMoon!==false)return unknown('수리 위성인지 확인하세요.');
 }
 if(q.slot==='industry'){
  if(q.joined===false)return blocked('두 모듈을 연결하여 완전한 위성 슬롯을 먼저 구성하세요.');
  if(q.joined!==true)return unknown('산업 반쪽 슬롯 두 개의 연결 상태를 확인하세요.');
 }
 if(typeof q.replacing!=='boolean')return unknown('빈 슬롯인지 기존 위성을 교체하는지 확인하세요.');
 if(q.slot==='score'&&(!Number.isInteger(q.printedVP)||q.printedVP<0))return unknown('장착할 때 얻는 인쇄 승점을 확인하세요.');
 return {...v,replaceDiscard:q.replacing?1:0,replaceReward:0,immediateVP:q.slot==='score'?q.printedVP:0,
  effect:q.slot==='input'?'활성화 비용 지정':q.slot==='output'?'활성화 시 인쇄 보상':q.slot==='score'?'장착 즉시 인쇄 승점':q.slot==='industry'?'양쪽 모듈 활성화 후 위성 보상':'전술 작전 공간의 인쇄 효과 확인'};
}
export function inspectLeaderRecruit(q={}){return inspectFreeAction('leader',q)}
const A=boardLayout.anchors;
const leaderRows=Object.freeze([
 {id:'leader-a',region:'문명 행성',point:A['region-1-1'],ship:'transport-1',owned:true,unassigned:true},
 {id:'leader-b',region:'산업 행성',point:A['region-1-3'],ship:'fighter',owned:true,unassigned:true},
 {id:'leader-c',region:'패권 행성',point:A['region-2-1'],ship:null,owned:true,unassigned:true},
 {id:'leader-d',region:'문명 행성',point:A['region-1-1'],ship:'transport-1',owned:false,unassigned:true},
 {id:'leader-e',region:'산업 행성',point:A['region-1-3'],ship:'fighter',owned:true,unassigned:false}
].map(Object.freeze));
const regionOffset=(r,i)=>({x:r.point.x+((i%2)*2-1)*30,y:r.point.y+45});
export function createLeaderReference(world){
 let baseline,selected=new Set(),recruited=new Set();
 function prepare(){world.reset();selected=new Set();recruited=new Set();const r=world.moveMany([{id:'transport-1',dest:A['region-1-1']},{id:'fighter',dest:A['region-1-3']}]);if(!r.ok)throw Error(r.reason);baseline=world.snapshot()}
 prepare();
 function inspect(id){const row=leaderRows.find(r=>r.id===id);if(!row)return unknown('지도자를 선택하세요.');return inspectLeaderRecruit({...normalFreeFacts('leader'),ownShip:row.ship!==null,owned:row.owned,unassigned:row.unassigned&&!recruited.has(id)})}
 function choose(id,on){if(inspect(id).status!=='allowed')return false;if(on)selected.add(id);else selected.delete(id);return true}
 function activate(){if(!selected.size)return {ok:false,reason:'모집 가능한 지도자를 선택하세요.'};if(JSON.stringify(world.snapshot())!==JSON.stringify(baseline))return {ok:false,reason:'예시 게임판 배치가 달라졌습니다.'};if([...selected].some(id=>inspect(id).status!=='allowed'))return {ok:false,reason:'모집 조건을 확인하세요.'};const ids=[...selected];ids.forEach(id=>recruited.add(id));selected.clear();return {ok:true,ids,count:recruited.size,referenceOnly:true}}
 function items(){return leaderRows.map((r,i)=>({...r,point:recruited.has(r.id)?stationPoint(698+(i%2)*28,345+Math.floor(i/2)*30):regionOffset(r,i),selected:selected.has(r.id),recruited:recruited.has(r.id),verdict:inspect(r.id)}))}
 return {info:()=>({title:'지도자 모집 · 조건과 위치',assumption:'자기 함선 2기 · 지도자 5개 참고 상태(실물 지도자 미연결)',targetPoint:stationPoint(698,345)}),items,choose,activate,inspect,retry:prepare,count:()=>recruited.size,receipt:()=>null};
}
export function createSlotReference(world=null){
 const sampleId='moon-practice-token',physical=!!world?.snapshot()[sampleId];
 const target=stationPoint(93,394);
 let q,receipt=null;
 function retry(){if(physical)world.reset();q={...normalFreeFacts('slot'),slot:physical?'tactical':'output',replacing:false,repairMoon:false,joined:true,printedVP:undefined};receipt=null}
 retry();
 function set(key,value){if(receipt||!['slot','replacing','repairMoon','joined','printedVP','ownTurn','compatible','unmounted','owned','eventResolving','eventPermission'].includes(key))return false;q={...q,[key]:value};return true}
 function activate(){if(receipt)return {ok:false,reason:'이미 장착한 예시 위성입니다.'};const v=inspectMoonSlot(q);if(v.status!=='allowed')return {ok:false,reason:v.reason};let legs=[];
 if(physical&&q.slot==='tactical'&&!q.replacing){const before=world.snapshot()[sampleId];if(!before?.visible||before.anchor!=='station-moon-1')return {ok:false,reason:'예시 위성의 시작 위치를 확인하세요.'};const moved=world.move(sampleId,'moon-practice-tactical');if(!moved.ok)return moved;const after=world.snapshot()[sampleId];legs=[{id:sampleId,from:before,to:after,delay:0,duration:850}];}
 receipt=Object.freeze({referenceOnly:true,legs:Object.freeze(legs),slot:q.slot,unmountedBefore:1,unmountedAfter:0,attached:1,discarded:v.replaceDiscard,discardReward:0,immediateVP:v.immediateVP,effect:v.effect});return {ok:true,receipt}}
 return {info:()=>({title:'위성 장착 · 슬롯별 처리',assumption:physical?'공식 원본 대표 위성 1개 · 전술 작전 빈 슬롯 이동만 시연 · 보상 및 다른 모듈 미연결':'획득한 미장착 위성 1개 참고 상태 · 실제 위성/모듈 미연결',targetPoint:q.slot==='tactical'?target:stationPoint(837,281),physical}),state:()=>({...q}),set,inspect:()=>inspectMoonSlot(q),activate,retry,receipt:()=>receipt};
}
