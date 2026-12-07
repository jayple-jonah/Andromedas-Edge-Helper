import {stationPoint} from './art/physical-scale.mjs';
import {inspectFreeAction,normalFreeFacts} from './free-action-reference.mjs';
// B09-04/06, final AE active FREE_ACTIONS. These are example-only identities,
// not a draw from an unidentified back-only stack. No actual token is consumed.
export const discardRewardCases=Object.freeze({
 token:Object.freeze({id:'token',title:'발견·패권 토큰 사용',example:'이미 획득한 발견 토큰 · 에너지 3개',asset:'energy',amount:3,sourceArt:'discovery-04.webp',sourceHash:'67c05a05cb96b8d63db2ce199268823e568f4685a5165fe9b83f335268e1fb26',refs:'기본판 p.14,19 · B09-04',discardAt:3250,gainStart:3470,gainDuration:1000,end:8700}),
 abandon:Object.freeze({id:'abandon',title:'위성 버리기',example:'미장착 노란 위성 · 나노카본 1개',asset:'nanocarbon',amount:1,sourceArt:'moon-planet-11.webp',sourceHash:'4487b0bfd7518e12857481fc22e98d4eb9a0c459d1d9ce2ea5cfef46d9995147',refs:'기본판 p.14 · 2판 R01 · B09-06',discardAt:2850,gainStart:3070,gainDuration:1000,end:8300})
});
const stock=(s,k)=>Object.values(s).filter(p=>p.visible&&p.asset===k&&p.containerId===k+'-tray');
const storage=(k,i)=>k==='energy'?stationPoint(308+(i%2)*48,337+Math.floor(i/2)*45):stationPoint(514,311);
export function inspectDiscardExample(id,q={}){
 if(!Object.hasOwn(discardRewardCases,id))return {status:'unknown',reason:'확인할 예시를 선택하세요.'};
 if(q.exampleKnown!==true)return {status:'unknown',reason:'실제 토큰의 보상 면 및 사용 권한을 확인하세요.'};
 if(q.used===true)return {status:'blocked',reason:'이미 버린 예시 토큰입니다.'};
 if(q.used!==false)return {status:'unknown',reason:'사용 상태를 확인하세요.'};
 if(id==='abandon'&&q.excessDiscard===true&&(!Number.isInteger(q.unmountedCount)||q.unmountedCount<=4))return Number.isInteger(q.unmountedCount)?{status:'blocked',reason:'미장착 위성이 4개 이하이므로 초과분이 없습니다.'}:{status:'unknown',reason:'미장착 위성 수량을 확인하세요.'};
 return inspectFreeAction(id,q);
}
export function createDiscardRewardPractice(world,id){
 const c=discardRewardCases[id];if(!c)throw Error('unknown discard reward example');
 let baseline,receipt=null,used=false,mode='reward',unmountedCount=5;
 function prepare(){world.reset();baseline=world.snapshot();receipt=null;used=false;mode='reward';unmountedCount=5}
 prepare();
 function chooseMode(next,count=5){if(used||id!=='abandon'||!['reward','excess'].includes(next)||!Number.isInteger(count)||count<0)return false;mode=next;unmountedCount=count;return true}
 function inspect(variant='normal'){
  const q={...normalFreeFacts(id),exampleKnown:true,used,excessDiscard:mode==='excess',unmountedCount};
  if(variant==='used')q.used=true;
  if(variant==='other-turn')q.ownTurn=false;
  if(variant==='event')Object.assign(q,{eventResolving:true,eventPermission:false});
  if(variant==='not-owned')q.owned=false;
  if(variant==='mounted'&&id==='abandon')q.unmounted=false;
  if(variant==='unknown-face')q.exampleKnown=false;
  return inspectDiscardExample(id,q);
 }
 function activate(){
  const v=inspect();if(v.status!=='allowed')return {ok:false,reason:v.reason};
  const before=world.snapshot();if(JSON.stringify(before)!==JSON.stringify(baseline))return {ok:false,reason:'예시 배치 변경 · 처음부터 시작하세요.'};
  const count=mode==='excess'?0:c.amount,selected=stock(before,c.asset).slice(0,count);
  if(selected.length!==count)return {ok:false,reason:'예시 공급처 자원 부족'};
  let state=before;
  if(count){const r=world.moveMany(selected.map((p,i)=>({id:p.id,dest:storage(c.asset,i)})));if(!r.ok)return r;state=r.state}
  const legs=selected.map(p=>Object.freeze({id:p.id,from:Object.freeze({...before[p.id]}),to:Object.freeze({...state[p.id]}),delay:c.gainStart,duration:c.gainDuration}));
  used=true;receipt=Object.freeze({id,mode,legs:Object.freeze(legs),amount:count,asset:c.asset,discardAt:count?c.discardAt:0,effectEnd:count?c.gainStart+c.gainDuration:0,end:count?c.end:0,stockBefore:stock(before,c.asset).length,unmountedBefore:id==='abandon'?unmountedCount:null,unmountedAfter:id==='abandon'?Math.max(0,unmountedCount-1):null,referenceOnly:true});
  return {ok:true,receipt};
 }
 return {info:()=>({...c,assumption:'독립 예시 · 보상 면이 확인되었다고 가정한 1개 토큰 · 실제 토큰 소유권 미연결',targetPoint:storage(c.asset,0)}),inspect,chooseMode,mode:()=>mode,unmountedCount:()=>unmountedCount,activate,retry:prepare,receipt:()=>receipt,used:()=>used};
}
export function discardRewardStage(r,t){
 const discarded=t>=r.discardAt,arrived=r.legs.filter(l=>t>=l.delay+l.duration).length,departed=r.legs.filter(l=>t>l.delay).length;
 const name=r.asset==='energy'?'에너지':'나노카본';
 return {discarded,arrived,stock:r.stockBefore-departed,transit:departed-arrived,readout:'예시 버림 '+(discarded?1:0)+'/1 · '+name+' +'+arrived+' · 공급처 '+(r.stockBefore-departed)+'개',text:r.mode==='excess'?'턴 종료 초과 위성 1개를 보상 없이 버리는 예시 · 미장착 '+r.unmountedBefore+'→'+r.unmountedAfter+'개':!discarded?'보상 면 확인 후 예시 토큰을 버립니다.':t<r.legs[0].delay?'예시 버림 완료 · 인쇄 보상 적용':t<r.effectEnd?'실제 공급처 자원을 정거장으로 옮깁니다.':'예시 보상 획득 완료 · 동일 토큰 재사용 불가'};
}
export function discardRewardFrame(r,t){
 const ps=r.legs.map(l=>{const u=Math.max(0,Math.min(1,(t-l.delay)/l.duration)),k=u*u*(3-2*u);return {x:l.from.x+(l.to.x-l.from.x)*k,y:l.from.y+(l.to.y-l.from.y)*k}});
 if(!ps.length)ps.push(stationPoint(245,323));
 const x=Math.min(...ps.map(p=>p.x)),y=Math.min(...ps.map(p=>p.y)),right=Math.max(...ps.map(p=>p.x)),bottom=Math.max(...ps.map(p=>p.y));return {x:x-130,y:y-110,w:Math.max(320,right-x+260),h:Math.max(260,bottom-y+220)};
}
