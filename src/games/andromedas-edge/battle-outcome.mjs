import boardLayout from './art/main-board-layout.mjs';
import {stationPoint,scrapyardWorldSize} from './art/physical-scale.mjs';
import {compareBattleResults} from './battle-roll.mjs';
// B15-07/08, B16-01/02, R05. Actual-game input is reference only;
// the isolated p24 example below moves existing real board pieces.
const whole=n=>Number.isSafeInteger(n)&&n>=0;
const fail=reason=>({ok:false,reason});
const clone=x=>JSON.parse(JSON.stringify(x));
export function planShipDamage(ship,kind){
 if(!ship||typeof ship.id!=='string'||!whole(ship.shields)||!whole(ship.damage)||ship.damage>ship.shields||typeof ship.immune!=='boolean'||!['player','swarm','raider'].includes(kind))return fail('함선의 방패·피해·명시 면제 효과를 확인하세요.');
 if(ship.immune)return {ok:true,id:ship.id,action:'immune',damage:ship.damage};
 if(ship.damage<ship.shields)return {ok:true,id:ship.id,action:'shield',damage:ship.damage+1};
 return {ok:true,id:ship.id,action:kind==='player'?'scrapyard':'raider-card',damage:ship.damage};
}
export function createBattleOutcomeReference(participants,result){
 if(!Array.isArray(participants)||participants.length<2||new Set(participants.map(p=>p.id)).size!==participants.length||participants.some(p=>!['player','swarm','raider'].includes(p.kind)||!whole(p.ships)||p.ships<1)||participants.filter(p=>p.kind!=='player').length>1||!result?.ok)throw Error('참가자와 확정 결과를 확인하세요.');
 const checked=compareBattleResults(result.ordered);if(!checked.ok||checked.winner!==result.winner||checked.ordered.length!==participants.length||checked.ordered.some(p=>!participants.some(x=>x.id===p.id)))throw Error('참가자와 결과가 다릅니다.');
 const sides=clone(participants),losers=checked.losers,players=sides.filter(p=>p.kind==='player'&&losers.includes(p.id)),raiders=sides.filter(p=>p.kind!=='player'&&losers.includes(p.id)),winner=sides.find(p=>p.id===checked.winner);
 let rewardConfirmed=false,ops={},damage=null;
 const state=()=>({phase:damage?'complete':rewardConfirmed&&players.every(p=>Object.hasOwn(ops,p.id))?'damage':'outcome',winner:checked.winner,losers:[...losers],progress:winner?.kind==='player'?1:0,raiderReward:winner?.kind==='player'&&raiders.length>0,rewardConfirmed,ops:clone(ops),damage:clone(damage),referenceOnly:true});
 function confirmRewards(confirmed){if(damage||confirmed!==true||rewardConfirmed)return false;rewardConfirmed=true;return true}
 function tactical(id,choice={}){
  if(!rewardConfirmed||damage||!players.some(p=>p.id===id)||Object.hasOwn(ops,id))return fail('승리 보상 확인 후 패자마다 전술 작전을 한 번 처리합니다.');
  if(!['pass','card','moon'].includes(choice.kind)||choice.confirmed!==true)return fail('전술 작전의 선택 및 실제 처리 여부 확인');
  if(choice.kind==='moon'&&(choice.slotted!==true||choice.effectConfirmed!==true||typeof choice.effect!=='string'||!choice.effect.trim()))return fail('장착 위성 및 인쇄 효과 확인');
  if(choice.repairsFuture===true)return fail('이번 전투 피해로 폐기될 함선은 미리 수리할 수 없습니다.');
  ops[id]={kind:choice.kind,effect:choice.kind==='moon'?choice.effect:choice.kind==='card'?'전술 카드 1장':'패스'};return {ok:true,state:state()};
 }
 function applyDamage(rows){
  if(state().phase!=='damage'||!Array.isArray(rows))return fail('5단계 보상·모든 패자의 전술 작전 후 피해를 처리합니다.');
  const targets=[...players,...raiders];
  if(rows.length!==targets.length||new Set(rows.map(r=>r.id)).size!==rows.length)return fail('모든 패배 세력의 피해 대상 확인');
  const next=[];
  for(const p of targets){const row=rows.find(r=>r.id===p.id),count=p.kind==='player'?p.ships:1;
   if(!row||!Array.isArray(row.ships)||row.ships.length!==count||new Set(row.ships.map(s=>s.id)).size!==count)return fail('플레이어는 참가 함선 전부, 약탈자는 한 기만 지정하세요.');
   for(const ship of row.ships){const v=planShipDamage(ship,p.kind);if(!v.ok)return v;next.push({...v,side:p.id,kind:p.kind})}
  }
  damage=next;return {ok:true,state:state()};
 }
 return {state,confirmRewards,tactical,applyDamage,participants:()=>clone(sides)};
}
const A=boardLayout.anchors['region-2-3'];
const scrap=(x,y)=>({x:980+x*scrapyardWorldSize[0]/591,y:380+y*scrapyardWorldSize[1]/571});
const shieldPoint=stationPoint(670,183); // approximate reference near cruiser printed launch slot
const raider='raider-saucerian-1';
export function createBattleDamagePractice(world){
 let baseline,receipt=null,credit=null,home=null,raiderHome=null,choice=null,tacticalDone=false,markerHome=null;
 function prepare(){
  world.reset();receipt=null;choice=null;tacticalDone=false;const s=world.snapshot();credit=Object.values(s).find(p=>p.visible&&p.asset==='credit'&&p.containerId==='credit-tray');
  if(!credit||!s[raider]||!s['damage-1'])throw Error('전투 시연 구성물 부족');
  home={x:credit.x,y:credit.y};raiderHome={x:s[raider].x,y:s[raider].y};markerHome={x:s['damage-1'].x,y:s['damage-1'].y};
  const moves=[{id:'transport-1',dest:{x:A.x-38,y:A.y-25}},{id:'transport-2',dest:{x:A.x+38,y:A.y-25}},{id:'cruiser',dest:{x:A.x,y:A.y+28}},{id:raider,dest:{x:A.x,y:A.y-64}}];
  const r=world.moveMany(moves);if(!r.ok)throw Error(r.reason);baseline=world.snapshot();
 }
 prepare();
 function select(kind){if(tacticalDone||!['credit','card','pass'].includes(kind))return false;choice=kind;return true}
 function tactical(){
  if(tacticalDone||!choice)return fail('전술 작전을 먼저 선택하세요.');
  if(JSON.stringify(world.snapshot())!==JSON.stringify(baseline))return fail('예시 배치 변경');
  const before=world.snapshot(),moves=choice==='credit'?[{id:credit.id,dest:stationPoint(625,322)}]:[];
  let after=before;if(moves.length){const r=world.moveMany(moves);if(!r.ok)return r;after=r.state}
  tacticalDone=true;baseline=world.snapshot();return {ok:true,choice,legs:moves.map(m=>({id:m.id,from:before[m.id],to:after[m.id],delay:700,duration:1400})),referenceOnly:choice!=='credit'};
 }
 function damage(){
  if(!tacticalDone||receipt)return fail('전술 작전을 처리한 후 피해를 한 번 적용합니다.');
  if(JSON.stringify(world.snapshot())!==JSON.stringify(baseline))return fail('예시 배치 변경');
  const before=world.snapshot(),moves=[{id:'transport-1',dest:scrap(220,168),kind:'scrap'},{id:'transport-2',dest:scrap(365,168),kind:'scrap'},{id:'damage-1',dest:shieldPoint,kind:'shield'},{id:raider,dest:raiderHome,kind:'raider-return'}];
  const r=world.moveMany(moves.map(({id,dest})=>({id,dest})));if(!r.ok)return r;
  const legs=moves.map(m=>Object.freeze({id:m.id,kind:m.kind,from:Object.freeze({...before[m.id]}),to:Object.freeze({...r.state[m.id]}),delay:m.kind==='shield'?2700:m.kind==='raider-return'?4300:1000,duration:1500}));
  receipt=Object.freeze({legs:Object.freeze(legs),effectEnd:5800,end:10000,choice,raiderReturnReference:true});return {ok:true,receipt};
 }
 return {info:()=>({title:'전투 결과·함선 피해 (p.24 사례)',targetPoint:A,assumption:'노란 플레이어와 소서리안 패배 · 파란 플레이어 승리(실물 미연결) · 중순양함 방패 1회 사용 가능'}),select,tactical,damage,choice:()=>choice,tacticalDone:()=>tacticalDone,receipt:()=>receipt,retry:prepare};
}
export function battleDamageStage(r,t){
 const n=k=>r.legs.filter(l=>l.kind===k&&t>=l.delay+l.duration).length;
 return {scrapped:n('scrap'),shield:n('shield'),returned:n('raider-return'),text:t<1000?'전술 작전 처리 완료 · 피해 단계 시작':t<2500?'패배한 수송선 2기를 폐기장 위쪽으로 옮깁니다.':t<4200?'중순양함은 방패 피해 표식을 정거장 발사 구역에 놓고 지역에 남습니다.':t<5800?'패배 약탈자 1기는 자기 카드로 돌아갑니다. (실물은 원래 공급 위치로 복귀)':'피해 처리 완료 · 생존 함선은 지역 유지 · 즉시 재전투 없음'};
}
export function battleDamageFrame(r,t){
 const active=r.legs.filter(l=>t>=l.delay&&t<=l.delay+l.duration),legs=active.length?active:t<1000?r.legs.filter(l=>l.kind==='scrap'):r.legs.filter(l=>l.delay===Math.max(...r.legs.filter(l=>l.delay<=t).map(l=>l.delay)));
 const ps=legs.map(l=>{const u=Math.max(0,Math.min(1,(t-l.delay)/l.duration)),k=u*u*(3-2*u);return {x:l.from.x+(l.to.x-l.from.x)*k,y:l.from.y+(l.to.y-l.from.y)*k}});
 const x=Math.min(...ps.map(p=>p.x)),y=Math.min(...ps.map(p=>p.y)),right=Math.max(...ps.map(p=>p.x)),bottom=Math.max(...ps.map(p=>p.y));return {x:x-140,y:y-120,w:Math.max(330,right-x+280),h:Math.max(280,bottom-y+240)};
}
