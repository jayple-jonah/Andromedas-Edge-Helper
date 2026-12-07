import {uniformInteger} from './setup-region-deck.mjs';
// Base individual battle, B15-05/06/07; exact final AE source 2ea135fc.
// Preparation is explicit input, not inferred from loose board pieces.
const whole=n=>Number.isSafeInteger(n)&&n>=0;
const face=n=>Number.isInteger(n)&&n>=1&&n<=6;
const faces=a=>Array.isArray(a)&&a.every(face);
const freezeArray=a=>Object.freeze([...a]);
export const battleKinds=Object.freeze({player:'플레이어',swarm:'S급 약탈자',raider:'기타 약탈자'});
export function prepareBattleSide(q={}){
 if(!Object.hasOwn(battleKinds,q.kind)||q.special!==false)return {ok:false,reason:'일반 개별 전투인지 확인하세요. 팀전·유니티·특수 효과는 별도 판정입니다.'};
 if(!whole(q.ships)||q.ships<1||!whole(q.weapons)||!whole(q.targetBonus)||!whole(q.diceBonus))return {ok:false,reason:'참가 함선 수·무기 합계·조준/굴림 보너스를 확인하세요.'};
 if(q.kind==='raider'&&q.ships!==1)return {ok:false,reason:'일반 비 S급 약탈자는 한 기 기준입니다.'};
 if(q.kind==='player'&&(!whole(q.facilities)||!whole(q.energy)||!whole(q.energyAvailable)||q.energy>q.energyAvailable))return {ok:false,reason:'인접 포함 자기 시설 수와 실제 지불 가능한 에너지를 확인하세요.'};
 const raw=q.weapons+q.diceBonus+(q.kind==='player'?q.facilities+q.energy:0);
 if(!Number.isSafeInteger(raw))return {ok:false,reason:'주사위 수 범위 오류'};
 return {ok:true,count:Math.min(6,raw),raw,target:Math.min(5,(q.kind==='raider'?1:q.ships)+q.targetBonus),energy:q.kind==='player'?q.energy:0};
}
// Read-only immutable history: only explicit initial roll / reroll consumes entropy.
// Valid ordinary dice cannot be rerolled through this API. Additional card
// result faces are separately supplied after an explicit source confirmation.
export function createRollTransaction(prepared,{entropy}={}){
 if(!prepared?.ok||!whole(prepared.count)||prepared.count>6||!Number.isInteger(prepared.target)||prepared.target<1||prepared.target>5)throw Error('invalid preparation');
 let current=null,history=[],extras=[],locked=false;
 const pending=()=>current===null?[]:current.flatMap((n,i)=>n<prepared.target?[i]:[]);
 const state=()=>({values:current===null?null:[...current],pending:pending(),extras:[...extras],history:history.map(h=>({mode:h.mode,indices:[...h.indices],values:[...h.values]})),ready:current!==null&&pending().length===0,locked,count:prepared.count,target:prepared.target});
 const generate=n=>Array.from({length:n},()=>uniformInteger(6,entropy)+1);
 function initial(values,mode='manual'){
  if(current!==null||locked)return {ok:false,reason:'이미 최초 굴림을 기록했습니다.'};
  if(!faces(values)||values.length!==prepared.count)return {ok:false,reason:'준비한 주사위 수만큼 1~6의 눈을 입력하세요.'};
  current=[...values];history.push({mode,indices:values.map((_,i)=>i),values:[...values]});return {ok:true,state:state()};
 }
 function reroll(indices,values,mode='manual'){
  if(locked||current===null||!Array.isArray(indices)||!indices.length||new Set(indices).size!==indices.length||indices.some(i=>!pending().includes(i))||!faces(values)||indices.length!==values.length)return {ok:false,reason:'조준 미만인 주사위만 다시 굴립니다.'};
  const next=[...current];indices.forEach((i,j)=>next[i]=values[j]);current=next;history.push({mode,indices:[...indices],values:[...values]});return {ok:true,state:state()};
 }
 function digitalInitial(){if(current!==null||locked)return {ok:false,reason:'최초 굴림 기록 완료'};try{return initial(generate(prepared.count),'digital')}catch{return {ok:false,reason:'난수 생성 실패 · 기록 변경 없음'}}}
 function digitalReroll(){const indices=pending();if(locked||!indices.length)return {ok:false,reason:'재굴림 대상 없음'};try{return reroll(indices,generate(indices.length),'digital')}catch{return {ok:false,reason:'난수 생성 실패 · 기록 변경 없음'}}}
 function setExtras(values,confirmed){if(locked||confirmed!==true||!faces(values))return false;extras=[...values];return true}
 function finalize(){if(current===null||pending().length)return {ok:false,reason:'조준 미만 눈의 재굴림을 끝내세요.'};locked=true;return {ok:true,results:freezeArray([...current,...extras].sort((a,b)=>b-a))}}
 return {state,initial,reroll,digitalInitial,digitalReroll,setExtras,finalize};
}
export function compareBattleResults(sides){
 if(!Array.isArray(sides)||sides.length<2||new Set(sides.map(s=>s.id)).size!==sides.length||sides.some(s=>typeof s.id!=='string'||!s.id||!faces(s.results)))return {ok:false,reason:'서로 다른 참가자의 확정 결과를 입력하세요.'};
 const ordered=sides.map(s=>({id:s.id,results:[...s.results].sort((a,b)=>b-a)}));
 const rounds=[];let candidates=ordered.filter(s=>s.results.length);
 const max=Math.max(0,...ordered.map(s=>s.results.length));
 for(let i=0;i<max&&candidates.length>1;i++){
  const highest=Math.max(...candidates.map(s=>s.results[i]??0));
  if(highest===0)break;
  const compared=candidates.map(s=>({id:s.id,value:s.results[i]??null}));
  candidates=candidates.filter(s=>(s.results[i]??0)===highest);rounds.push({rank:i+1,compared,remaining:candidates.map(s=>s.id)});
 }
 const winner=candidates.length===1?candidates[0].id:null;
 return {ok:true,winner,losers:ordered.filter(s=>s.id!==winner).map(s=>s.id),ordered,rounds,tie:winner===null};
}
