// B07-01/03/04/05/06/07/08, B15-02; AE source 2ea135fc.
// 14 physical types correspond to 13 appendix rows: Hive and Hornet share row 11.
// Only the verified p24 Saucerian range is prefilled; other printed values are input.
export const raiderStrikeRules=Object.freeze(Object.fromEntries([
 ['vorticon-striker',1,'S','군집 전투 보상 전술 카드 1장'],
 ['slasher',2,'S','군집 전투 보상 티타늄 1개'],
 ['ancient-brain',3,'A','동맹 기지에만 공습 · 특수 사거리 확인'],
 ['chupa-vampra',4,'A','전술 카드 실제 사용 시 에너지 흡수'],
 ['korrugan-smugglers',5,'A','오벨리스크 개발 비용 감소 자원 선택'],
 ['perilon-rifler',6,'B','실제 공습 시 Devastating Strike'],
 ['saucerian',7,'B','등장 시 지도자 2명 포획 · 정거장 제외',2],
 ['ice-pirates',8,'C','확전 제한이 기존 참가 함선을 제외하지 않음'],
 ['galactic-kraken',9,'C','성운으로 끌어올 함선은 항해 필요'],
 ['void-drake',10,'C','실제 공습 시 Shadow Warp'],
 ['hive',11,'D','호넷과 같은 지역에 있을 수 없음'],
 ['hornet',11,'S','지도 위에서만 S급 약탈자'],
 ['ion-storm',12,'D','실제 공습 시 Ionic Disruption · 전 함선 제거 시 전투 없음'],
 ['mortality-sphere',13,'D','피해 가능한 모듈 없으면 Barrage 무시']
].map(([id,n,grade,note,range])=>[id,Object.freeze({id,cardId:'raider-'+String(n).padStart(2,'0'),grade,note,range:range??null})])));
const whole=n=>Number.isSafeInteger(n)&&n>=0;
const unknown=reason=>({status:'unknown',reason}),block=reason=>({status:'blocked',reason}),allow=(reason,extra={})=>({status:'allowed',reason,...extra});
const bool=v=>typeof v==='boolean';
const strikeOnly=new Set(['perilon-rifler','void-drake','ion-storm']);
// Individual appendix distinctions, not complete card effect execution.
export function inspectRaiderException(id,q={}){
 if(!raiderStrikeRules[id])return unknown('개별 약탈자 확인');
 if(strikeOnly.has(id)){if(!bool(q.moved))return unknown('실제로 공습 이동했는지 확인');return q.moved?allow('공습 능력의 인쇄 효과를 처리하세요.'):block('이미 활성 지역에 있어 실제 공습하지 않았다면 발동하지 않습니다.')}
 switch(id){
 case 'vorticon-striker':case 'slasher':if(!bool(q.playerWon)||!bool(q.raiderLost))return unknown('전투 승패 확인');return q.playerWon&&q.raiderLost?allow('군집 개체 수와 무관하게 해당 보상 1회',{reward:id==='slasher'?'티타늄 1개':'전술 카드 1장'}):block('전투 승리 보상 조건 미충족');
 case 'ancient-brain':return !q.targetType?unknown('활성 지역 종류 확인'):q.targetType==='alliance'?unknown('동맹 기지 조건 충족 · 특수 사거리/카드 조건 별도 확인'):block('동맹 기지에서만 공습');
 case 'chupa-vampra':return q.cardAction==='use'?allow('에너지 흡수 발동 · 인쇄 효과 확인'):q.cardAction==='pay'?block('카드를 자원으로 지불한 것은 사용이 아닙니다.'):unknown('카드 사용/지불 구분');
 case 'korrugan-smugglers':return q.development==='obelisk'?allow('오벨리스크 비용 감소 자원을 선택 · 정확한 감소량은 카드 확인'):unknown('개발시설 및 카드 조건 확인');
 case 'saucerian':if(q.action==='capture')return !bool(q.stationLeader)?unknown('지도자 위치 확인'):q.stationLeader?block('정거장 지도자 납치 불가'):q.onSpawn===true?allow('등장 시 2명 포획 · 대상/인쇄 조건 확인',{count:2}):unknown('등장 시점 확인');
  if(q.action==='release')return q.battleWin===true?allow('승자는 자기 지도자 전부, 나머지 플레이어는 각 1명 반환'):q.outsideDamage===true?block('전투 외 피해는 지도자를 반환하지 않습니다.'):unknown('전투 결과 확인');return unknown('포획/반환 조건 확인');
 case 'ice-pirates':return q.alreadyThere===true?allow('확전 전에 지역에 있던 함선은 참가 가능'):unknown('새 합류는 카드의 확전 제한 확인');
 case 'galactic-kraken':return q.targetNebula===true?q.navigation===false?block('성운에는 항해 없는 함선을 끌어올 수 없습니다.'):q.navigation===true?allow('항해 조건 충족 · 기타 카드 조건 확인'):unknown('항해 확인'):unknown('카드의 끌어오기 조건 확인');
 case 'hive':case 'hornet':if(q.withHive===true&&q.withHornet===true)return block('하이브와 호넷은 같은 지역에 존재 불가');if(id==='hornet')return q.onMap===true?allow('지도 위 S급 약탈자'):q.onMap===false?block('발사 구역 호넷은 약탈자가 아닙니다.'):unknown('호넷 위치 확인');return unknown('Colony 등 개별 능력 확인');
 case 'mortality-sphere':return q.damageableModules===0?block('피해 가능한 모듈 없음 · Barrage 무시'):whole(q.damageableModules)?allow('피해 대상이 있음 · 인쇄 효과 확인'):unknown('피해 가능한 핵심 포함 모듈 수 확인');
 default:return unknown('개별 인쇄 능력 확인');
 }
}
// rows are explicit, confirmed map occupants, not loose inventory objects.
// distances are computed by the caller on the existing basic-map graph.
export function planRaiderStrike(q={}){
 if(q.restoredThisTurn===true)return {status:'skip',reason:'복원 완료 턴 · 공습과 전투 생략',options:[],present:[],skipBattle:true};
 if(q.special!==false||q.activated!==true||q.complete!==true||!['planet','alliance','nebula'].includes(q.targetType)||!Array.isArray(q.rows))return unknown('지역 활성화 직후·기본 지도·지도 위 전체 약탈자를 확인하세요.');
 const rows=q.rows;
 if(new Set(rows.map(r=>r.id)).size!==rows.length||rows.some(r=>!r.id||!raiderStrikeRules[r.type]||!whole(r.distance)))return unknown('약탈자 종류·개별 ID·거리 확인');
 const present=rows.filter(r=>r.distance===0),grades=new Set(present.map(r=>raiderStrikeRules[r.type].grade));
 if(grades.size>1||present.length>1&&!grades.has('S'))return unknown('활성 지역 약탈자 등급/배치가 일반 규칙과 다릅니다.');
 const sTypes=new Set(rows.filter(r=>raiderStrikeRules[r.type].grade==='S'&&r.type!=='hornet').map(r=>r.type));
 if(sTypes.size>1)return unknown('일반 기본판 S급 카드 한 종류를 확인하세요.');
 if(present.length&& !grades.has('S'))return {status:'skip',reason:'활성 지역에 비 S급 약탈자가 이미 있어 공습 없음',present:present.map(r=>r.id),options:[]};
 const eligible=[];
 for(const r of rows.filter(r=>r.distance>0)){
  const rule=raiderStrikeRules[r.type];
  if(present.length&&rule.grade!=='S')continue;
  if(r.type==='ancient-brain'){
   if(q.targetType!=='alliance')continue;
   if(!bool(r.specialEligible))return unknown('고대 두뇌의 특수 공습 가능 여부를 카드에서 확인하세요.');
   if(r.specialEligible)eligible.push(r);continue;
  }
  if(!bool(r.pathAllowed))return unknown('약탈자의 진입·통과 제한 확인');
  if(!r.pathAllowed)continue;
  const range=rule.range??r.range;
  if(!whole(range))return unknown('공습 후보의 인쇄 사거리 확인');
  if(r.distance<=range)eligible.push(r);
 }
 const swarm=eligible.filter(r=>raiderStrikeRules[r.type].grade==='S');
 const options=[...(swarm.length?[{id:'swarm',ids:swarm.map(r=>r.id)}]:[]),...eligible.filter(r=>raiderStrikeRules[r.type].grade!=='S').map(r=>({id:r.id,ids:[r.id]}))];
 return {status:options.length?'required':'skip',reason:options.length?'공습 가능한 대상 중 하나를 반드시 선택합니다. S급 선택 시 가능한 모든 S급이 합류합니다.':'사거리 안에 공습 가능한 약탈자가 없습니다.',present:present.map(r=>r.id),options};
}
export function selectRaiderStrike(plan,id){
 if(plan?.status!=='required')return {ok:false,reason:'선택할 공습 대상 없음'};
 const opt=plan.options.find(x=>x.id===id);if(!opt)return {ok:false,reason:'공습 가능한 대상을 선택하세요.'};
 return {ok:true,moving:[...opt.ids],present:[...plan.present,...opt.ids]};
}
export function strikeBattleGate(q={}){
 if(q.restoredThisTurn===true)return {status:'skip',reason:'복원 완료 턴'};
 if(q.effectsResolved!==true||!whole(q.playerSides)||!whole(q.raiders))return unknown('실제 공습 특수 효과 이후 적대 세력 수 확인');
 return q.playerSides>0&&q.playerSides+Number(q.raiders>0)>=2?{status:'required',reason:'적대 세력 둘 이상 · 전투 발생'}:{status:'skip',reason:'적대 세력 하나 이하 · 전투 없음'};
}
