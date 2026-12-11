import boardLayout from './art/main-board-layout.mjs';
import {regionCatalog,startingRegionIds,startingRegionAnchors} from './art/region-layout.mjs';
import {stationPoint} from './art/physical-scale.mjs';
import {developmentImmediateScore} from './free-development-practice.mjs';
// B06-10/B12-01: construction requires an authorized development action.
// A free-placement mount alone is never a completed rules transaction.
const tracks={observatory:'과학',factory:'산업',spaceport:'상업',city:'문명',obelisk:'패권'};
const names={observatory:'관측소',factory:'공장',spaceport:'우주항',city:'도시',obelisk:'오벨리스크'};
const storage={energy:[332,349],ice:[426,354],titanium:[515,404],nanocarbon:[514,311],credit:[625,322]};
const countCosts=cost=>{const n={};for(const k of cost)n[k]=(n[k]??0)+1;return n};
export const constructionPlanets=Object.freeze(regionCatalog.filter(r=>r.type==='planet').map(r=>Object.freeze({id:r.id,name:r.label,facility:r.facility,facilityName:names[r.facility],track:tracks[r.facility],leaders:r.leaders,cost:Object.freeze(countCosts(r.cost)),slot:startingRegionAnchors[startingRegionIds.indexOf(r.id)]??'region-3-1'})));
export const constructionInfo=id=>constructionPlanets.find(p=>p.id===id)??null;
const blocked=reason=>({status:'blocked',reason}),unknown=reason=>({status:'unknown',reason});
export function inspectConstruction(id,q={}){
 const p=constructionInfo(id);if(!p)return unknown('기본판 개발 행성을 확인하세요.');
 if(q.edition!=='base'||q.special!==false)return unknown('확장·특수 효과는 별도 판정입니다.');
 const required=[['authorized','개발 행동을 얻지 않았습니다.'],['ownTransport','대상 행성에 자기 수송선이 없습니다.'],['undeveloped','이미 개발된 행성입니다.'],['facilityAvailable','대응 시설이 남아 있지 않습니다.']];
 for(const [key,reason] of required)if(q[key]===false)return blocked(reason);
 if(q.ownTurn===false)return blocked('일반 개발 행동은 자기 턴에 처리합니다.');
 if(q.eventResolving===true)return unknown('이벤트 중 개발은 명시적 예외를 확인하세요.');
 if(Number.isInteger(q.remainingShips)&&q.remainingShips<2)return blocked('마지막 함선은 시설에 영구 배정할 수 없습니다.');
 if(Number.isInteger(q.recruitedLeaders)&&q.recruitedLeaders<p.leaders)return blocked('정거장의 모집 지도자가 부족합니다.');
 for(const [k,n] of Object.entries(p.cost)){const v=q.resources?.[k];if(Number.isInteger(v)&&v>=0&&v<n)return blocked('인쇄 자원 비용 부족: '+k);}
 if(required.some(([k])=>q[k]!==true)||q.ownTurn!==true||q.eventResolving!==false||!Number.isInteger(q.remainingShips)||q.remainingShips<2||!Number.isInteger(q.recruitedLeaders)||q.recruitedLeaders<p.leaders||Object.keys(p.cost).some(k=>!Number.isInteger(q.resources?.[k])||q.resources[k]<0))return unknown('개발 행동·수송선·행성·시설·비용·남은 함선 상태를 확인하세요.');
 return {status:'allowed',reason:'확인한 기본판 개발 조건 충족. 지불 → 영구 배정 → 카드·진보·점수 순서.',cost:p.cost,leaders:p.leaders,facility:p.facility,track:p.track};
}
const stock=(s,k)=>Object.values(s).filter(x=>x.visible&&x.asset===k&&x.containerId===k+'-tray');
const store=(k,i)=>{const [x,y]=storage[k];return stationPoint(x+((i%2)*2-1)*23,y+Math.floor(i/2)*45-12)};
export function createConstructionPractice(world,id){
 const p=constructionInfo(id);if(!p)throw Error('unknown construction planet');
 let baseline,payments=[],receipt=null,selectedLeaders=p.leaders,scoreCounts=[0,0],done=false;
 const target=boardLayout.anchors[p.slot],shipId='transport-1',facilityId=p.facility+'-1';
 function prepare(){
  world.reset();receipt=null;done=false;selectedLeaders=p.leaders;scoreCounts=[0,0];payments=[];
  const s=world.snapshot(),tile=s['tile-'+id];if(!tile||!target)throw Error('행성 기물 또는 위치 없음');
  const moves=[];
  if(tile.anchor!==p.slot){if(Object.values(s).some(x=>x.id!==tile.id&&x.anchor===p.slot))throw Error('예시 행성 배치 칸 점유');moves.push({id:tile.id,dest:target})}
  moves.push({id:shipId,dest:target});
  for(const [k,n] of Object.entries(p.cost)){const a=stock(s,k).slice(0,n);if(a.length!==n)throw Error('예시 자원 부족');a.forEach((x,i)=>{payments.push({id:x.id,asset:k,home:{x:x.x,y:x.y}});moves.push({id:x.id,dest:store(k,i)})})}
  const r=world.moveMany(moves);if(!r.ok)throw Error(r.reason);
  baseline=world.snapshot();if(baseline['tile-'+id].anchor!==p.slot)throw Error('행성 예시 위치 미확정');
 }
 prepare();
 function setLeaders(n){if(done||!Number.isInteger(n)||n<0)return false;selectedLeaders=n;return true}
 function setScore(index,n){if(done||![0,1].includes(index)||!Number.isInteger(n)||n<0)return false;scoreCounts[index]=n;return true}
 function inspect(variant='normal'){
  const s=world.snapshot(),ship=s[shipId],facility=s[facilityId];
  const q={edition:'base',special:false,authorized:true,ownTurn:true,eventResolving:false,ownTransport:!!ship?.visible&&Math.hypot(ship.x-target.x,ship.y-target.y)<1,undeveloped:!done&&!Object.values(s).some(x=>x.anchor==='mount:'+shipId),facilityAvailable:!!facility?.visible&&!facility.anchor?.startsWith('mount:'),remainingShips:2,recruitedLeaders:selectedLeaders,resources:Object.fromEntries(Object.keys(p.cost).map(k=>[k,payments.filter(x=>x.asset===k&&s[x.id]?.containerId===null).length]))};
  if(variant==='last-ship')q.remainingShips=1;
  if(variant==='no-action')q.authorized=false;
  if(variant==='no-transport')q.ownTransport=false;
  if(variant==='developed')q.undeveloped=false;
  if(variant==='no-facility')q.facilityAvailable=false;
  if(variant==='no-leader')q.recruitedLeaders=p.leaders-1;
  if(variant==='no-cost')q.resources={};
  if(variant==='no-cost')q.resources[Object.keys(p.cost)[0]]=0;
  return inspectConstruction(id,q);
 }
 function activate(){
  if(done)return {ok:false,reason:'이미 건설한 예시입니다.'};
  if(JSON.stringify(world.snapshot())!==JSON.stringify(baseline))return {ok:false,reason:'예시 배치가 달라졌습니다. 처음부터 시작하세요.'};
  const v=inspect();if(v.status!=='allowed')return {ok:false,reason:v.reason};
  const before=world.snapshot(),effects=[...payments.map(x=>({id:x.id,dest:x.home,kind:'pay',delay:1100,duration:1500})),{id:facilityId,dest:target,kind:'mount',delay:3800,duration:1600}];
  const result=world.moveMany(effects.map(x=>({id:x.id,dest:x.dest})));if(!result.ok)return result;
  if(result.state[facilityId].anchor!=='mount:'+shipId){world.undo();return {ok:false,reason:'시설 결합 실패 · 예시 거래 취소'};}
  const legs=effects.map(x=>Object.freeze({id:x.id,kind:x.kind,delay:x.delay,duration:x.duration,from:Object.freeze({...before[x.id]}),to:Object.freeze({...result.state[x.id]})}));
  done=true;receipt=Object.freeze({id,shipId,facilityId,legs:Object.freeze(legs),effectEnd:5400,end:10300,leadersPaid:p.leaders,leadersRemaining:selectedLeaders-p.leaders,score:developmentImmediateScore([p.leaders,...scoreCounts]),progress:1,card:1,track:p.track,referenceBenefits:true});return {ok:true,receipt};
 }
 return {info:()=>({...p,title:p.facilityName+' 건설',assumption:'개발 행동 획득 · 자기 수송선 1기 배치 · 다른 자기 함선 1기 남음 (독립 예시)',targetPoint:target}),inspect,activate,setLeaders,setScore,leaders:()=>selectedLeaders,scores:()=>[...scoreCounts],preview:()=>({required:p.leaders,available:selectedLeaders,score:developmentImmediateScore([p.leaders,...scoreCounts]),costIds:payments.map(x=>x.id),shipId,facilityId}),receipt:()=>receipt,retry:prepare,isPermanentlyAssigned:id=>done&&id===shipId};
}
export function constructionStage(r,t){
 const paid=r.legs.filter(l=>l.kind==='pay'&&t>=l.delay+l.duration).length,assigned=t>=r.effectEnd,benefits=t>=6300,leaderPaid=t>=2600?r.leadersPaid:0;
 return {paid,assigned,benefits,text:t<1100?'개발 행동과 미개발 행성의 인쇄 비용을 확인합니다.':t<2600?'정거장 자원을 공급처에 지불합니다.':t<3800?'모집 지도자를 영구 배정합니다. (참고 수량)':t<5400?'대응 시설을 수송선 위에 결합합니다.':t<6300?'수송선 영구 배정 · 일반 회수/재건조 제외':'개발 카드 1장 · 대응 진보 1칸 · 개발 즉시 점수 (참고 수치)',readout:'지불 '+paid+'/'+(r.legs.length-1)+' · 지도자 '+leaderPaid+' · 영구 배정 '+Number(assigned)+' · 예시 카드 '+Number(benefits)+' · '+r.track+' +'+Number(benefits)+' · 예시 승점 +'+(benefits?r.score:0)};
}
export function constructionFrame(r,t){
 const legs=t<3800?r.legs.filter(x=>x.kind==='pay'):r.legs.filter(x=>x.kind==='mount');
 const ps=legs.map(l=>{let u=Math.max(0,Math.min(1,(t-l.delay)/l.duration));u=u*u*(3-2*u);return {x:l.from.x+(l.to.x-l.from.x)*u,y:l.from.y+(l.to.y-l.from.y)*u}});
 const x=Math.min(...ps.map(p=>p.x)),y=Math.min(...ps.map(p=>p.y)),right=Math.max(...ps.map(p=>p.x)),bottom=Math.max(...ps.map(p=>p.y));return {x:x-130,y:y-110,w:Math.max(320,right-x+260),h:Math.max(260,bottom-y+220)};
}
