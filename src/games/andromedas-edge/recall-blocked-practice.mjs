import boardLayout from './art/main-board-layout.mjs';
import {stationPoint} from './art/physical-scale.mjs';
import {inspectRecall} from './recall-reference.mjs';
// v99 chapter 5: damage, occupied module, empty required input.
// Real marker and ship, no invented module or moon tile, no rejected transaction.
const pos=(x,y)=>stationPoint(x,y);
const source=boardLayout.anchors['region-1-1'];
const standard={special:false,damaged:false,occupied:false,inputReady:true,outputReady:true,endScoring:false,costReady:true,method:'ship',shipSource:'map'};
const cases={
 damaged:{title:'피해 모듈',label:'모듈 조립기 · 참고',target:pos(1015,281),module:'industry',conditions:{damaged:true},reference:true,explain:'실제 피해 표식이 남아 있으므로 활성화하지 않습니다. 수리 후 다시 조건을 확인합니다.'},
 occupied:{title:'이미 점유한 모듈',label:'재무부 · 함선 점유',target:pos(837,421),module:'treasury',conditions:{occupied:true},reference:false,explain:'함선 또는 에너지가 이미 놓인 모듈은 다시 활성화할 수 없습니다.'},
 empty:{title:'빈 필수 입력 슬롯',label:'차원문 · 빈 입력 참고',target:pos(1015,421),module:'commerce',conditions:{inputReady:false},reference:true,explain:'필수 입력 위성이 없는 예시입니다. 산업 반쪽 슬롯의 예외는 별도로 확인합니다.'}
};
export const blockedRecallIds=Object.freeze(Object.keys(cases));
export const recallChapterNav=Object.freeze([
 ['core','배치·보상'],['oxygen','산소'],['architect','설계자'],['customs','세관'],['blocked','활성 불가'],['return','회수·정리']
].map(row=>Object.freeze(row)));
export function recallChapterNeighbors(id){const i=recallChapterNav.findIndex(row=>row[0]===id);return i<0?null:{index:i,previous:recallChapterNav[i-1]?.[0]??null,next:recallChapterNav[i+1]?.[0]??null}}
export function blockedRecallInfo(id){const c=cases[id];return c?{...c,target:{...c.target},conditions:{...c.conditions},source:{...source}}:null}
export function createBlockedRecallPractice(world){
 let selected='damaged',baseline=null,attempts=0,result=null;
 function prepare(id=selected){
  if(!Object.hasOwn(cases,id))return false;
  world.reset();selected=id;result=null;attempts=0;
  const c=cases[id],moves=[{id:'cruiser',dest:source}];
  if(id==='damaged')moves.push({id:'damage-1',dest:c.target});
  if(id==='occupied')moves.push({id:'fighter',dest:c.target});
  const r=world.moveMany(moves);if(!r.ok)throw Error(r.reason);
  baseline=world.snapshot();return true;
 }
 prepare();
 function attempt(){
  const c=cases[selected],before=world.snapshot();
  if(JSON.stringify(before)!==JSON.stringify(baseline))return {status:'unknown',reason:'시연 배치가 변경되었습니다. 다시 선택하세요.'};
  const verdict=inspectRecall({...standard,module:c.module,...c.conditions});
  if(verdict.status!=='blocked')throw Error('blocked example must not apply effects');
  attempts++;result=Object.freeze({...verdict,attempts,moved:0,reward:0});
  return result;
 }
 function compare(){return inspectRecall({...standard,module:cases[selected].module})}
 return {info:()=>({title:'활성화 불가 · 조건 확인',assumption:'기본판 일반 회수 · 독립 예시',...blockedRecallInfo(selected)}),select:prepare,attempt,compare,retry:()=>prepare(),state:()=>({selected,attempts,result}),receipt:()=>null};
}
export function blockedRecallFrame(info){const p=info.target;return {x:p.x-150,y:p.y-125,w:300,h:250}}
