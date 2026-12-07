import {inspectFreeAction,normalFreeFacts} from './free-action-reference.mjs';
// B09-02/B09-08/B08-03, B15-01, official appendix p.25 (Targeting Computers).
// Final AE active FREE_ACTIONS at 2ea135fc. Example counts/identity only;
// no real deck, ownership, random order or hidden card face is inferred.
const block=reason=>({status:'blocked',reason}),unknown=reason=>({status:'unknown',reason});
export const tacticsTypes=Object.freeze({action:'행동 카드',event:'이벤트 카드',sustain:'지속 카드',diplomacy:'외교 카드',battle:'전투 카드'});
export function inspectTacticsTiming(type,q={}){
 if(!Object.hasOwn(tacticsTypes,type))return unknown('카드 종류 확인');
 const v=inspectFreeAction('tactics',q);if(v.status!=='allowed')return v;
 if(type==='event'||type==='sustain'){
  if(q.ownTurn===false)return block('자기 턴에만 사용합니다.');
  if(q.ownTurn!==true)return unknown('자기 턴인지 확인하세요.');
 }
 if(type==='event'){
  if(q.inBattle===true)return block('이벤트 카드는 전투 중 사용할 수 없습니다.');
  if(q.inBattle!==false)return unknown('전투 중인지 확인하세요.');
 }
 if(type==='diplomacy'){
  if(q.participating===false||q.diplomacyPhase===false)return block('참가 중인 전투의 외교 단계에 사용합니다.');
  if(Number.isInteger(q.diplomacyUsed)&&q.diplomacyUsed>=1)return block('이 전투의 외교 카드는 이미 1장 사용했습니다.');
  if(q.participating!==true||q.diplomacyPhase!==true||q.diplomacyUsed!==0)return unknown('외교 단계·사용 수량 확인');
 }
 if(type==='battle'){
  if(q.participating===false||q.inBattle===false)return block('참가 중인 전투의 지정 시점에 사용합니다.');
  if(q.participating!==true||q.inBattle!==true)return unknown('참가 여부와 전투 시점 확인');
 }
 return {...v,destination:type==='sustain'?'sustain':'discard',eventAdvance:type==='event'?1:0};
}
export function targetingWithBonus(base,active){
 if(!Number.isInteger(base)||base<1||base>5||typeof active!=='boolean')return null;
 return Math.min(5,base+Number(active));
}
export function inspectTargetingComputers(q={}){
 const v=inspectTacticsTiming('sustain',q);if(v.status!=='allowed')return v;
 if(q.inBattle===true)return block('조준 컴퓨터는 전투 중 사용하지 않습니다.');
 if(q.inBattle!==false)return unknown('전투 중인지 확인하세요.');
 if(q.location!=='hand')return q.location==='sustain'||q.location==='discard'?block('이미 사용한 카드입니다.'):unknown('손패의 카드인지 확인하세요.');
 return {...v,bonus:1,cap:5};
}
export function inspectZodianAbility(q={}){
 const v=inspectFreeAction('faction',q);if(v.status!=='allowed')return v;
 if(q.ownTurn===false)return block('조디안 능력은 자기 턴에 사용합니다.');
 if(q.ownTurn!==true)return unknown('자기 턴 확인');
 if(q.correctFaction===false)return block('조디안 전쟁광 능력입니다.');
 if(q.correctFaction!==true)return unknown('세력 확인');
 if(q.usedThisTurn===true)return block('이번 자기 턴에 이미 사용했습니다.');
 if(q.usedThisTurn!==false)return unknown('이번 턴 사용 여부 확인');
 if(!Number.isInteger(q.diplomacyCards)||q.diplomacyCards<0)return unknown('외교 카드 보유 수 확인');
 if(q.diplomacyCards===0)return block('버릴 외교 카드 1장이 필요합니다.');
 if(!Number.isInteger(q.deck)||q.deck<0||!Number.isInteger(q.discard)||q.discard<0)return unknown('전술 덱과 버림 더미 수량 확인');
 if(q.deck+q.discard+1<2)return unknown('뽑을 수 있는 카드가 부족합니다. 정확한 예외 처리 확인');
 return {...v,pay:1,draw:2};
}
export function createTacticsReference(){
 let location='hand',base=3;
 const facts=()=>({...normalFreeFacts('tactics'),location,inBattle:false,unused:location==='hand'});
 function inspect(variant='normal'){const q=facts();if(variant==='other-turn')q.ownTurn=false;if(variant==='battle')q.inBattle=true;if(variant==='event')Object.assign(q,{eventResolving:true,eventPermission:false});if(variant==='unowned')q.owned=false;if(variant==='used')q.unused=false;if(variant==='unknown-timing')q.inBattle=undefined;return inspectTargetingComputers(q)}
 function activate(){const v=inspect();if(v.status!=='allowed')return {ok:false,reason:v.reason};location='sustain';return {ok:true,referenceOnly:true}}
 function advance(step){if(!['turn-end','recall-activate','recall-return','recall-cleanup'].includes(step))return false;if(step==='recall-cleanup'&&location==='sustain')location='discard';return true}
 return {inspect,activate,advance,setBase:n=>{if(!Number.isInteger(n)||n<1||n>5)return false;base=n;return true},state:()=>({location,base,adjusted:targetingWithBonus(base,location==='sustain'),referenceOnly:true}),retry:()=>{location='hand';base=3}};
}
export function createFactionReference(){
 // No card identities are assigned to draws. Counts are for a separate example.
 let hand,diplomacy,deck,discard,usedThisTurn,turn,receipt;
 function retry(){hand=3;diplomacy=2;deck=4;discard=1;usedThisTurn=false;turn=1;receipt=null}
 retry();
 function configure(draw,trash){if(receipt||usedThisTurn||!Number.isInteger(draw)||draw<0||!Number.isInteger(trash)||trash<0)return false;deck=draw;discard=trash;return true}
 function inspect(variant='normal'){
  const q={...normalFreeFacts('faction'),correctFaction:true,usedThisTurn,diplomacyCards:diplomacy,deck,discard};
  if(variant==='other-turn')q.ownTurn=false;if(variant==='other-faction')q.correctFaction=false;if(variant==='used')q.usedThisTurn=true;if(variant==='no-cost')q.diplomacyCards=0;if(variant==='event')Object.assign(q,{eventResolving:true,eventPermission:false});return inspectZodianAbility(q)
 }
 function activate(){
  const v=inspect();if(v.status!=='allowed')return {ok:false,reason:v.reason};
  const before={hand,diplomacy,deck,discard};hand--;diplomacy--;discard++;
  let reshuffled=false;
  for(let i=0;i<2;i++){if(deck===0){deck=discard;discard=0;reshuffled=true}deck--;hand++}
  usedThisTurn=true;receipt=Object.freeze({referenceOnly:true,paid:1,drawn:2,reshuffled,before:Object.freeze(before),after:Object.freeze({hand,diplomacyKnown:diplomacy,deck,discard})});return {ok:true,receipt};
 }
 function nextOwnTurn(){if(!usedThisTurn)return false;turn++;usedThisTurn=false;receipt=null;return true}
 return {inspect,activate,configure,nextOwnTurn,retry,state:()=>({hand,diplomacyKnown:diplomacy,deck,discard,usedThisTurn,turn,referenceOnly:true}),receipt:()=>receipt};
}
