import board from './art/main-board-layout.mjs';
import {stationPoint,eventWorldSize} from './art/physical-scale.mjs';
// B13-01/B14-01/B04-05, final AE source 2ea135fc.
// Track coordinates/effects are the existing board artwork catalog, not a fresh
// independent verification of printed faces. Index is top-to-bottom artwork index.
export const progressTracks=Object.freeze(board.tracks.map(t=>Object.freeze({id:t.id,label:t.label,cells:Object.freeze(t.values.map((vp,index)=>Object.freeze({index,anchor:'track-'+t.id+'-'+index,point:Object.freeze({...board.anchors['track-'+t.id+'-'+index]}),vp,effect:t.effects[index]||''})).reverse())})));
const track=id=>progressTracks.find(t=>t.id===id);
const whole=n=>Number.isSafeInteger(n)&&n>=0;
const fail=reason=>({ok:false,reason});
export const effectNames=Object.freeze({'':'추가 효과 없음',level1:'개발 1단계',level2:'개발 2단계',level3:'개발 3단계',event:'이벤트 1칸 전진',discovery:'해당 발견 더미에서 비공개 선택 1개',upgrade:'미업그레이드 함선 종류 선택 · 가능하면 무료 건조 1기',supremacy:'해당 패권 토큰 획득 또는 없으면 2점',vault1:'최고 금고 1',vault2:'최고 금고 2',cards6:'손패 한도 6 · 선택 뽑기',cards7:'손패 한도 7 · 선택 뽑기'});
export function trackPosition(id,step){
 const t=track(id);if(!t||!whole(step)||step>=t.cells.length)return null;
 const cells=t.cells.slice(0,step+1),highest=(prefix,base)=>Math.max(base,...cells.filter(c=>c.effect.startsWith(prefix)).map(c=>Number(c.effect.slice(prefix.length))));
 return {...t.cells[step],step,max:t.cells.length-1,level:highest('level',0),vault:id==='commerce'?highest('vault',0):0,handLimit:id==='civilization'?highest('cards',5):5};
}
export function hitProgressTrack(p){
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return null;
 for(const t of progressTracks)for(const [step,c] of t.cells.entries())if(Math.abs(p.x-c.point.x)<=32&&Math.abs(p.y-c.point.y)<=16)return {id:t.id,step};
 return null;
}
export const eventSlots=Object.freeze(['start-4-5','start-3','start-1-2','step-1','step-2','step-3','step-4','trigger']);
const local=(x,y)=>({x:980+x*eventWorldSize[0]/579,y:18+y*eventWorldSize[1]/560});
export const eventPoints=Object.freeze(Object.fromEntries(eventSlots.map((id,i)=>[id,Object.freeze(local(...[[375,24],[549,189],[535,422],[375,540],[201,539],[57,443],[10,283],[95,201]][i]))])));
export const eventPark=Object.freeze(stationPoint(100,470)); // candidate station reminder point
export const eventStart=players=>[2,3,4].includes(players)?players===2?2:players===3?1:0:null;
export const eventScore=(printedVP,damagedModules)=>whole(printedVP)&&whole(damagedModules)?Math.max(0,printedVP-damagedModules):null;
const clone=x=>JSON.parse(JSON.stringify(x));
// An independent one-player track demonstration with an event timeline. All
// actual-game effects outside this transaction are explicit confirmations.
export function createTrackEventReference({players=2,steps={},eventIndex=eventStart(players),ending=false}={}){
 const start=eventStart(players);
 if(start===null||!whole(eventIndex)||eventIndex<start||eventIndex>=eventSlots.length-1||typeof ending!=='boolean')throw Error('기본판 인원·이벤트 위치 확인');
 let pos=Object.fromEntries(progressTracks.map(t=>[t.id,Object.hasOwn(steps,t.id)?steps[t.id]:0]));
 if(Object.entries(pos).some(([id,n])=>!trackPosition(id,n)))throw Error('진보 위치 오류');
 let phase='idle',idx=eventIndex,lock=ending,pending=null,history=[],eventNo=0,scoreRows=null;
 const state=()=>({positions:{...pos},eventIndex:idx,phase,ending:lock,pending:clone(pending),history:clone(history),eventNo,scoreRows:clone(scoreRows),referenceOnly:true});
 function advanceEvent(reason,confirmed){
  if(confirmed!==true)return fail('이벤트 전진 효과를 확인하세요.');
  if(lock||phase!=='idle'){history.push({type:'event-ignored',reason});return {ok:true,ignored:true,state:state()}}
  idx++;history.push({type:'event-advance',index:idx,reason});
  if(idx===eventSlots.length-1){phase='reveal';eventNo++}
  return {ok:true,state:state()};
 }
 function advance(id,confirmed){
  if(confirmed!==true||pending||['reveal','score','spawn','special','reset'].includes(phase))return fail('전진 효과 및 앞선 처리 완료를 확인하세요.');
  const p=trackPosition(id,pos[id]);if(!p)return fail('진보 트랙 확인');
  if(p.step===p.max)return {ok:true,ignored:true,state:state()};
  pos[id]++;const next=trackPosition(id,pos[id]);history.push({type:'progress',id,step:next.step,effect:next.effect});
  if(next.effect==='event')advanceEvent('진보 이벤트 칸',true);
  else if(['discovery','upgrade','supremacy','cards6','cards7'].includes(next.effect))pending={id,effect:next.effect,step:next.step};
  return {ok:true,state:state(),cell:next};
 }
 function confirmReward(q={}){
  if(!pending||q.confirmed!==true)return fail('현재 칸의 인쇄 효과와 처리 확인');
  const e=pending.effect;let reward={effect:e};
  if(e==='supremacy'){if(typeof q.available!=='boolean')return fail('해당 칸 패권 토큰의 남은 여부 확인');reward.vp=q.available?0:2;reward.token=q.available?1:0}
  if(e==='cards6'||e==='cards7'){const limit=Number(e.slice(-1));if(!whole(q.hand)||!whole(q.draw)||q.draw>Math.max(0,limit-q.hand))return fail('새 손패 한도까지 선택해서 뽑습니다.');reward.draw=q.draw;reward.limit=limit}
  if(e==='upgrade'){if(!whole(q.upgraded)||q.upgraded>4||typeof q.unbuilt!=='boolean'||typeof q.build!=='boolean'||q.build&&(!q.unbuilt||q.upgraded===4))return fail('미업그레이드 종류 및 무료 건조 가능 여부 확인');reward.upgrade=q.upgraded<4?1:0;reward.build=Number(q.build)}
  if(e==='discovery')reward.discovery=1;
  history.push({type:'reward',...reward});pending=null;return {ok:true,state:state(),reward};
 }
 function reveal(q={}){
  if(phase!=='reveal'||q.confirmed!==true||typeof q.mapFull!=='boolean'||(!q.mapFull&&(q.planetPlaced!==true||q.moonsPlaced!==true)))return fail('즉시 행성 공개 및 위성 3개 배치를 확인하세요. 빈칸이 없다면 둘 다 생략합니다.');
  phase='scheduled';history.push({type:'reveal',mapFull:q.mapFull});return {ok:true,state:state()};
 }
 function beginResolution(q={}){
  if(lock&&phase==='scheduled'&&q.scheduledRulingConfirmed!==true)return fail('종료 발동 전에 예약만 된 이벤트는 공식 개별 판정 확인 필요');
  if(phase!=='scheduled'||pending||q.turnEnded!==true||q.limitsChecked!==true||q.cardRevealed!==true)return fail('턴 종료·보유 한도·이벤트 카드 공개 확인');
  phase='score';return {ok:true,state:state()};
 }
 function score(rows,confirmed){
  if(phase!=='score'||confirmed!==true||!Array.isArray(rows)||rows.length!==players||rows.some(r=>eventScore(r.printedVP,r.damagedModules)===null))return fail('모든 플레이어의 지정 트랙 인쇄 점수와 피해 모듈 수 확인');
  scoreRows=rows.map(r=>({...r,score:eventScore(r.printedVP,r.damagedModules)}));phase='spawn';history.push({type:'score',rows:clone(scoreRows)});return {ok:true,state:state()};
 }
 function confirmStep(step,confirmed){
  if(confirmed!==true||phase!==step||!['spawn','special','reset'].includes(step))return fail('현재 이벤트 단계의 실제 처리를 확인하세요.');
  history.push({type:step});if(step==='spawn')phase='special';else if(step==='special')phase='reset';else{phase='idle';idx=start;scoreRows=null}
  return {ok:true,state:state()};
 }
 function endTriggered(){if(lock)return false;lock=true;history.push({type:'end-trigger'});return true}
 function restore(s){pos={...s.positions};idx=s.eventIndex;phase=s.phase;lock=s.ending;pending=clone(s.pending);history=clone(s.history);eventNo=s.eventNo;scoreRows=clone(s.scoreRows)}
 return {state,advance,advanceEvent,confirmReward,reveal,beginResolution,score,confirmStep,endTriggered,restore};
}
// Existing actual event-marker only; track marker is a reference overlay.
// No invented planet/deck identity, no changes to user world.
export function createTrackEventPractice(world,options){
 world.reset();const model=createTrackEventReference(options);
 function sync(){const s=model.state(),p=s.phase==='idle'||s.phase==='reveal'?eventPoints[eventSlots[s.eventIndex]]:eventPark;const a=world.snapshot()['event-marker'];if(!a)throw Error('이벤트 표식 미연결');if(Math.hypot(a.x-p.x,a.y-p.y)<.001)return null;const r=world.moveMany([{id:'event-marker',dest:p}]);if(!r.ok)throw Error(r.reason);const b=r.state['event-marker'];return {id:a.id,from:a,to:b,delay:200,duration:850}}
 sync();
 function perform(method,...args){if(!['advance','advanceEvent','confirmReward','reveal','beginResolution','score','confirmStep','endTriggered'].includes(method))return fail('알 수 없는 처리');const before=model.state();const result=model[method](...args);if(result?.ok===false||result===false)return result===false?fail('이미 종료 발동'):result;try{const leg=sync();return {ok:true,state:model.state(),leg,result}}catch(e){model.restore(before);return fail('표식 이동 실패 · 참고 상태 복구: '+e.message)}}
 return {state:model.state,perform};
}
