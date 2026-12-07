// B15-01/03/04, final AE 2ea135fc. Explicit base individual-battle facts.
// No inferred piece ownership, card effect, range topology, or actual movement.
const whole=n=>Number.isSafeInteger(n)&&n>=0;
const blocked=reason=>({status:'blocked',reason}),unknown=reason=>({status:'unknown',reason}),allowed=reason=>({status:'allowed',reason});
const kinds=['player','swarm','raider'];
const validSide=s=>s&&typeof s.id==='string'&&s.id.length>0&&kinds.includes(s.kind)&&whole(s.ships)&&(s.kind!=='raider'||s.ships<=1);
const validSides=s=>Array.isArray(s)&&s.length>=2&&s.every(validSide)&&new Set(s.map(x=>x.id)).size===s.length&&s.filter(x=>x.kind!=='player').length<=1;
export const battleSteps=Object.freeze(['확전','외교','전투 준비','주사위 굴림','결과','함선 피해']);
export function inspectBattleOccurrence(q={}){
 if(q.special!==false)return unknown('팀전·유니티·특수 효과 적용 여부를 확인하세요.');
 if(q.alreadyResolved===true)return blocked('해결한 전투는 적대 함선이 남아도 즉시 반복하지 않습니다.');
 if(q.launchFinal===false||q.activeRegion===false)return blocked('발사 마지막 단계의 최초 활성 지역에서만 전투합니다.');
 if(q.launchFinal!==true||q.activeRegion!==true||q.alreadyResolved!==false||q.complete!==true||!validSides(q.sides))return unknown('발사 시점·최초 활성 지역·전체 참가 세력을 확인하세요.');
 const alive=q.sides.filter(x=>x.ships>0);
 if(alive.length<2||!alive.some(x=>x.kind==='player'))return blocked('활성 지역에 적대 세력이 둘 이상 존재하지 않습니다.');
 return allowed('최초 활성 지역에 적대 세력이 둘 이상 있으므로 반드시 전투합니다.');
}
export function inspectEscalation(q={}){
 if(q.special!==false)return unknown('약탈자·카드·함선의 개별 확전 예외 확인');
 if(q.kind!=='player')return blocked('약탈자는 일반 확전에 참가하지 않습니다.');
 if(q.opportunity===false)return blocked('이번 확전 기회를 이미 사용했습니다.');
 if(q.onMap===false||q.alreadyThere===true||q.owned===false)return blocked('지도 위 다른 지역의 자기 함선만 합류할 수 있습니다.');
 if(q.targetNebula===true&&q.navigation===false)return blocked('성운 진입에는 항해 능력이 필요합니다.');
 if(q.pathAllowed===false)return blocked('이동 가능 경로가 아닙니다.');
 if(q.opportunity!==true||q.onMap!==true||q.alreadyThere!==false||q.owned!==true||typeof q.targetNebula!=='boolean'||q.targetNebula&&q.navigation!==true||q.pathAllowed!==true||!whole(q.distance)||!whole(q.range)||typeof q.jump!=='boolean')return unknown('함선 위치·거리·경로·항해·도약 조건을 확인하세요.');
 if(q.distance===0)return blocked('이미 활성 지역에 있는 함선은 확전으로 다시 합류하지 않습니다.');
 if(q.jump){
  if(q.jumpAbility===false)return blocked('도약 능력이 없습니다.');
  if(q.jumpAbility!==true||!whole(q.energy))return unknown('도약 능력과 지불 가능 에너지 확인');
  if(q.energy<1)return blocked('도약 에너지 1개가 필요합니다.');
  return {...allowed('도약으로 합류할 수 있습니다.'),energy:1};
 }
 if(q.distance>q.range)return blocked('함선 사거리 밖입니다.');
 return {...allowed('확인한 일반 확전 조건 충족'),energy:0};
}
const clone=s=>JSON.parse(JSON.stringify(s));
export function createBattlePhases(input){
 const initial=inspectBattleOccurrence(input);if(initial.status!=='allowed')throw Error(initial.reason);
 let sides=clone(input.sides),phase='escalation',cursor=0,events=[],termination=null;
 const order=sides.filter(s=>s.kind==='player').map(s=>s.id); // supplied active-player-first clockwise order
 let queue=[...order];
 const state=()=>({phase,actor:queue[cursor]??null,sides:clone(sides),events:clone(events),termination,referenceOnly:true});
 const fail=reason=>({ok:false,reason});
 function advance(){
  cursor++;
  if(cursor<queue.length)return;
  cursor=0;
  if(phase==='escalation'){phase='diplomacy';queue=order.filter(id=>sides.find(s=>s.id===id).ships>0)}
  else if(phase==='diplomacy'){phase='preparation';queue=[]}
 }
 function escalate(id,ships=[],energyAvailable=0){
  if(phase!=='escalation'||queue[cursor]!==id)return fail('활성 플레이어부터 순서대로 한 번씩 확전합니다.');
  if(!Array.isArray(ships)||!whole(energyAvailable)||new Set(ships.map(s=>s.id)).size!==ships.length||ships.some(s=>!s.id))return fail('선택 함선 또는 에너지 확인');
  let cost=0;
  for(const ship of ships){const v=inspectEscalation({...ship,kind:'player',opportunity:true,energy:energyAvailable-cost});if(v.status!=='allowed')return fail(v.reason);cost+=v.energy}
  sides.find(s=>s.id===id).ships+=ships.length;events.push({phase,id,joined:ships.length,energy:cost});advance();return {ok:true,state:state()};
 }
 function diplomacy(id,choice={}){
  if(phase!=='diplomacy'||queue[cursor]!==id)return fail('참가 플레이어의 외교 기회가 아닙니다.');
  if(choice.kind==='pass'){events.push({phase,id,choice:'pass'});advance();return {ok:true,state:state()}}
  if(choice.kind!=='card'||choice.owned!==true||choice.timingConfirmed!==true||choice.effectResolved!==true||typeof choice.card!=='string'||!choice.card.trim()||typeof choice.endsBattle!=='boolean'||!Array.isArray(choice.remaining)||choice.remaining.length!==sides.length)return fail('실제 외교 카드와 효과 처리 완료를 확인하세요.');
  const next=sides.map(s=>({...s,ships:choice.remaining.find(x=>x.id===s.id)?.ships}));if(!validSides(next)||new Set(choice.remaining.map(x=>x.id)).size!==sides.length)return fail('효과 이후 참가 세력별 함선 수를 확인하세요.');
  if(next.some(s=>s.ships>0&&sides.find(x=>x.id===s.id).ships===0))return fail('외교 중 새 세력 합류는 개별 카드 예외 판정을 확인하세요. 독립 주사위 계산기로 최종 상태를 입력할 수 있습니다.');
  sides=next;events.push({phase,id,choice:'card',card:choice.card,confirmed:true});
  if(choice.endsBattle||sides.filter(s=>s.ships>0).length<=1){phase='ended';queue=[];cursor=0;termination='외교 효과 또는 적대 세력 감소로 종료 · 일반 승패 보상 없음';return {ok:true,state:state()}}
  // A later player removed by an earlier card has no diplomacy opportunity.
  queue=queue.filter((x,i)=>i<=cursor||sides.find(s=>s.id===x).ships>0);advance();return {ok:true,state:state()};
 }
 return {state,escalate,diplomacy,preparationSides:()=>phase==='preparation'?clone(sides.filter(s=>s.ships>0)):null};
}
