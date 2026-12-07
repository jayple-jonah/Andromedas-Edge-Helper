// AE final 2ea135fc src/index.html B09-01..08, B11-01, B14-01 and
// active FREE_ACTIONS from src/launcher/ae-progress.js. General explicit facts only.
// An allowed result is not authorization to consume a live card or token.
const rows=[
 ['slot','위성 장착','p.13,16','어느 플레이어의 턴이든 적합한 슬롯에 장착. 교체 위성은 보상 없이 버림.','미장착 위성 → 적합한 슬롯',['owned','unmounted','compatible']],
 ['tactics','전술 카드','p.13–14','카드별 시점·조건·비용. 지속 카드는 회수 정리까지 유지.','조준 컴퓨터: 자기 턴 전투 외 사용, 조준 +1',['owned','unused','timingAllowed','conditionsReady','costReady']],
 ['development','개발 카드','p.14,18','자기 턴에 미사용 개발 카드의 1회 능력 처리 후 뒤집기.','도시 카드: 공개 모듈 1개 무료 획득',['owned','unused','conditionsReady','costReady']],
 ['token','발견·패권 토큰','p.14,19','자기 턴에 미사용 획득 토큰을 버리고 인쇄 혜택 처리.','발견 토큰: 에너지 3개 예시',['owned','unused','conditionsReady']],
 ['leader','지도자 모집','p.14','자기 함선 지역의 미모집 자기 색 지도자. 시설 배정 지도자는 제외.','지도자만 정거장으로 이동',['ownShip','owned','unassigned']],
 ['abandon','위성 버리기','p.14','자기 턴에 미장착 위성을 공개 버림. 인쇄 보상 처리. 턴 종료 초과 버림은 보상 없음.','노란 위성: 나노카본 1개 예시',['owned','unmounted']],
 ['bonus','보너스 자원','p.14','자기 함선이 있는 지역의 이벤트 등으로 놓인 보너스 자원을 원하는 수만큼 획득.','얼음 → 정거장, 함선은 그대로',['ownShip','bonusPresent']],
 ['faction','세력 능력','p.14','세력별 시점·조건·비용·횟수를 우선 적용.','조디안: 자기 턴 1회, 외교 카드 1장 버림 → 전술 2장',['owned','unused','timingAllowed','conditionsReady','costReady']]
];
export const freeActions=Object.freeze(rows.map(([id,title,page,summary,example,fields],i)=>Object.freeze({id,title,page,summary,example,fields:Object.freeze(fields),ruleId:'B09-0'+(i+1),sceneId:'free-'+id})));
export const freeActionInfo=id=>freeActions.find(a=>a.id===id||a.sceneId===id)??null;
export const freeFactLabels=Object.freeze({ownTurn:'자기 턴',eventResolving:'이벤트 해결 중',eventPermission:'이벤트 중 명시 허용',special:'별도 특수 효과 적용',owned:'자기 소유·사용 권한',unmounted:'미장착 위성',compatible:'적합한 슬롯',unused:'미사용·횟수 남음',timingAllowed:'개별 카드·능력의 사용 시점 충족',conditionsReady:'개별 효과·대상 조건 충족',costReady:'필요 비용 충족',ownShip:'해당 지역에 자기 함선 있음',unassigned:'미모집·시설 미배정 지도자',bonusPresent:'실제 보너스 자원 있음'});
const fail={owned:'자기 소유 또는 사용 권한이 없습니다.',unmounted:'장착된 위성은 이 행동에 사용할 수 없습니다.',compatible:'해당 슬롯에 장착할 수 없습니다.',unused:'이미 사용했거나 허용 횟수가 남아 있지 않습니다.',timingAllowed:'카드·능력이 허용하는 시점이 아닙니다.',conditionsReady:'개별 효과 또는 대상 조건을 충족하지 않았습니다.',costReady:'필요 비용을 충족하지 못했습니다.',ownShip:'해당 지역에 자기 함선이 없습니다.',unassigned:'모집된 지도자 또는 시설에 배정된 지도자입니다.',bonusPresent:'해당 지역에 놓인 보너스 자원이 없습니다.'};
export function inspectFreeAction(id,q={}){
 const a=freeActionInfo(id),unknown=reason=>({status:'unknown',reason}),blocked=reason=>({status:'blocked',reason});
 if(!a)return unknown('자유행동을 선택하세요.');
 if(q.eventResolving===true){if(q.eventPermission===false)return blocked('이벤트 해결 중 명시적 허용 없는 자유행동은 불가합니다.');return unknown('이벤트 중 명시된 예외의 정확한 효과를 확인하세요.');}
 if(q.eventResolving!==false)return unknown('이벤트 해결 중인지 확인하세요.');
 if(q.special!==false)return unknown('별도 카드·세력·확장 예외의 적용 여부를 확인하세요.');
 const ownOnly=!['slot','tactics','faction'].includes(a.id);
 if(ownOnly&&q.ownTurn===false)return blocked('이 행동은 자기 턴에만 가능합니다.');
 for(const k of a.fields)if(q[k]===false)return blocked(fail[k]);
 if(ownOnly&&q.ownTurn!==true)return unknown('자기 턴인지 확인하세요.');
 if(a.fields.some(k=>q[k]!==true))return unknown('미확인 조건을 확인하세요.');
 if(a.id==='abandon'&&q.excessDiscard===true)return {status:'allowed',reason:'턴 종료 초과분은 보상 없이 버립니다.',reward:false};
 if(a.id==='abandon'&&q.excessDiscard!==false)return unknown('보상 목적의 자유행동인지, 턴 종료 초과분 버림인지 확인하세요.');
 return {status:'allowed',reason:'확인한 일반 조건에서 가능합니다. 개별 인쇄 효과와 실제 기물 상태는 별도로 확인하세요.',reward:a.id==='abandon'?true:undefined};
}
export function normalFreeFacts(id){const a=freeActionInfo(id);return a?{eventResolving:false,special:false,ownTurn:true,excessDiscard:false,...Object.fromEntries(a.fields.map(k=>[k,true]))}:null}
