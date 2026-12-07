// B17-01/02/03, B18-01/02; AE final source 2ea135fc.
// Reference calculations only. Unknowns never silently become zero.
export const scoringTracks=Object.freeze(['science','industry','supremacy','commerce','civilization']);
export const scoringResources=Object.freeze(['titanium','nanocarbon','ice','credit','energy','tactics']);
export const developmentPoints=Object.freeze([0,5,7,10]);
const whole=n=>Number.isSafeInteger(n)&&n>=0;
const signed=n=>Number.isSafeInteger(n);
const sum=a=>a.reduce((s,v)=>s+v,0);
const fail=reason=>({ok:false,reason});
const clone=x=>JSON.parse(JSON.stringify(x));
export function createEndGameReference({order,active,threshold}){
 if(!Array.isArray(order)||order.length<2||order.length>4||order.some(id=>typeof id!=='string'||!id)||new Set(order).size!==order.length||!order.includes(active)||!whole(threshold)||threshold===0)throw Error('플레이어 순서·활성 플레이어·종료 표식 확인');
 const ids=[...order];let current=active,phase='normal',trigger=null,remaining=[],event='none',history=[];
 const state=()=>({phase,current,trigger:clone(trigger),remaining:[...remaining],event,threshold,order:[...ids],newEventsAllowed:phase==='normal',history:clone(history),referenceOnly:true});
 function setEvent(status){
  if(!['none','scheduled','resolving'].includes(status)||phase==='scoring'||phase!=='normal')return false;
  event=status;return true;
 }
 function reach(id,points,confirmed){
  if(phase!=='normal'||confirmed!==true||!ids.includes(id)||!whole(points))return fail('실제 승점 도달 여부를 확인하세요.');
  if(points<threshold)return {ok:true,triggered:false,state:state()};
  trigger={id,points,active:current,event};phase='trigger-turn';const i=ids.indexOf(current);remaining=ids.slice(i+1).concat(ids.slice(0,i+1));
  history.push({type:'trigger',...trigger});return {ok:true,triggered:true,state:state()};
 }
 function resolveEvent(confirmed){
  if(confirmed!==true||event!=='resolving')return fail('진행 중인 이벤트를 끝까지 해결했는지 확인하세요.');
  event='none';history.push({type:'event-complete'});return {ok:true,state:state()};
 }
 function acknowledgeScheduled(confirmed){
  // B17-01 explicitly leaves scheduled-but-not-started interaction unresolved.
  // Do not supply a rule or automatically cancel/resolve it.
  if(confirmed!==true||phase!=='trigger-turn'||event!=='scheduled')return fail('예약 이벤트의 별도 공식 판정을 확인하세요.');
  event='none';history.push({type:'scheduled-external-resolution'});return {ok:true,state:state()};
 }
 function finish(id,confirmed){
  if(confirmed!==true||id!==current||phase==='scoring'||event!=='none')return fail(event==='scheduled'?'예약 이벤트는 공식 개별 판정 확인 필요':event==='resolving'?'현재 이벤트를 먼저 완료하세요.':'현재 활성 플레이어의 턴 종료 확인');
  history.push({type:'turn-end',id,phase});
  if(phase==='normal'){current=ids[(ids.indexOf(current)+1)%ids.length];return {ok:true,state:state()}}
  if(phase==='final-turns'){remaining.shift()}
  if(remaining.length===0){phase='scoring';current=null}else{phase='final-turns';current=remaining[0]}
  return {ok:true,state:state()};
 }
 return {state,setEvent,reach,resolveEvent,acknowledgeScheduled,finish};
}
export function scoreDestinyGoal({own,others,points}={}){
 if(!whole(own)||!Array.isArray(others)||!others.length||!Array.from(others).every(whole)||!whole(points))return null;
 return own>=Math.max(...others)?points:0;
}
export function finalScore(q={}){
 const rows=[],missing=[];
 const add=(id,label,value)=>{if(!signed(value)){missing.push(label);value=null}rows.push({id,label,value})};
 add('current','현재 승점',whole(q.current)?q.current:null);
 const tracks=scoringTracks.map(id=>q.tracks?.[id]);
 add('tracks','진보 트랙',tracks.every(t=>whole(t?.vp))?sum(tracks.map(t=>t.vp)):null);
 const facilities=tracks.map(t=>whole(t?.facilities)&&whole(t?.level)&&t.level<=3&&!(t.facilities>0&&t.level===0)?t.facilities*developmentPoints[t.level]:null);
 add('facilities','개발시설',facilities.every(signed)?sum(facilities):null);
 add('special','특수 지역',q.specialRegions===false?0:q.specialRegions===true&&whole(q.specialVP)?q.specialVP:null);
 const damage=whole(q.damagedModules)&&(q.modules===undefined||(whole(q.modules)&&q.damagedModules<=q.modules))?q.damagedModules:null;
 const ignored=q.damageRule==='ordinary'?false:q.damageRule==='adhesive-ooze'&&damage!==null?damage<=3:null;
 add('damage','피해 모듈',damage!==null&&ignored!==null?-2*(ignored?0:damage):null);
 const resources=scoringResources.map(id=>q.resources?.[id]),resourceTotal=resources.every(whole)?sum(resources):null;
 add('vault','금고 보너스',whole(q.vault)&&q.vault<=2?(q.vault===0?0:resourceTotal===null?null:q.vault*resourceTotal):null);
 let civilization=null;
 if(q.civilizationConfirmed===true&&Array.isArray(q.civilization)&&new Set(q.civilization.map(m=>m.id)).size===q.civilization.length&&q.civilization.every(m=>typeof m.id==='string'&&m.id&&typeof m.damaged==='boolean')&&ignored!==null){
  const scores=q.civilization.map(m=>{
   if(m.damaged&&!ignored)return 0;
   if(m.kind==='land-ministry')return tracks.every(t=>whole(t?.facilities))?4+2*sum(tracks.map(t=>t.facilities)):null;
   if(m.kind==='cognition-collective')return whole(q.resources?.tactics)?3+q.resources.tactics:null;
   return whole(m.points)&&m.confirmed===true?m.points:null;
  });
  if(scores.every(signed))civilization=sum(scores);
 }
 add('civilization','문명 모듈',civilization);
 add('leaders','정거장 모집 지도자',whole(q.leaders)?q.leaders:null);
 add('destiny','운명 카드',q.destiny===false?0:q.destiny===true&&Array.isArray(q.goals)&&q.goals.length===2&&[2,3,4].includes(q.playerCount)&&Array.from(q.goals).every(g=>g?.others?.length===q.playerCount-1&&scoreDestinyGoal(g)!==null)?sum(q.goals.map(scoreDestinyGoal)):null);
 add('other','기타 세력·확장 효과',q.otherConfirmed===true&&signed(q.otherVP)?q.otherVP:null);
 const supported=q.edition==='base'&&q.mode==='individual';if(!supported)missing.push('판본·게임 방식');
 let cumulative=0,known=true;for(const row of rows){if(row.value===null)known=false;else cumulative+=row.value;row.cumulative=known?cumulative:null}
 return {complete:supported&&!missing.length,total:supported&&!missing.length?sum(rows.map(r=>r.value)):null,rows,missing,moduleCount:whole(q.modules)?q.modules:null,resourceTotal,referenceOnly:true};
}
export function rankFinalScores(players){
 if(!Array.isArray(players)||players.length<2||new Set(players.map(p=>p.id)).size!==players.length||players.some(p=>typeof p.id!=='string'||!p.result?.complete||!signed(p.result.total)))return fail('모든 플레이어의 최종 점수 확정 필요');
 let candidates=players.filter(p=>p.result.total===Math.max(...players.map(x=>x.result.total))),reason='최종 승점';
 if(candidates.length>1){if(candidates.some(p=>!whole(p.result.moduleCount)))return fail('동점 플레이어의 모듈 수 확인');candidates=candidates.filter(p=>p.result.moduleCount===Math.max(...candidates.map(x=>x.result.moduleCount)));reason='모듈 수'}
 if(candidates.length>1){if(candidates.some(p=>!whole(p.result.resourceTotal)))return fail('동점 플레이어의 자원 수 확인');candidates=candidates.filter(p=>p.result.resourceTotal===Math.max(...candidates.map(x=>x.result.resourceTotal)));reason='자원 수'}
 return {ok:true,winners:candidates.map(p=>p.id),reason:candidates.length>1?'공동 승리':reason};
}
export const scoringExample=()=>({edition:'base',mode:'individual',current:62,tracks:{science:{vp:9,level:2,facilities:0},industry:{vp:20,level:3,facilities:1},supremacy:{vp:10,level:2,facilities:0},commerce:{vp:12,level:2,facilities:2},civilization:{vp:8,level:1,facilities:0}},specialRegions:false,damagedModules:4,modules:undefined,damageRule:'ordinary',vault:1,resources:{titanium:2,nanocarbon:0,ice:0,credit:1,energy:4,tactics:3},civilizationConfirmed:true,civilization:[{id:'land',kind:'land-ministry',damaged:false},{id:'cognition',kind:'cognition-collective',damaged:false}],leaders:2,destiny:false,otherConfirmed:true,otherVP:0});
