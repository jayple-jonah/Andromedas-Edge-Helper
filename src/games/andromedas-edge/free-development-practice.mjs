import boardLayout from './art/main-board-layout.mjs';
import {stationPoint,scrapyardWorldSize} from './art/physical-scale.mjs';
import {inspectFreeAction,normalFreeFacts} from './free-action-reference.mjs';
// B09-03/B12-01, existing base development card benefits. All card states are
// explicitly scoped to an example; never read ownership from a loose miniature.
const rows=[
 ['observatory','관측소','과학','전용 발견 토큰 중 1개 선택',false,'발견 토큰 보상 면·비공개 선택 상태 미연결'],
 ['factory','공장','산업','수리 2회',true,'폐기장 함선 2기를 수리 바지선으로 이동하는 예시'],
 ['spaceport','우주항','상업','임의 자원 2개 지불 → 임의 자원 3개 획득',true,'보유 자원 3개 중 2개 지불, 획득 자원 3개 지정'],
 ['city','도시','문명','공개 모듈 1개 무료 획득',false,'공개 시장 모듈·획득 진보·시장 보충 미연결'],
 ['obelisk','오벨리스크','패권','에너지 4개 획득',true,'공급처 에너지 4개를 보관 공간으로 이동']
];
export const developmentCases=Object.freeze(rows.map(([id,name,track,effect,physical,note])=>Object.freeze({id,name,track,effect,physical,note})));
export const developmentInfo=id=>developmentCases.find(c=>c.id===id)??null;
export const developmentResources=Object.freeze({energy:'에너지',ice:'얼음',titanium:'티타늄',nanocarbon:'나노카본',credit:'크레딧'});
const storage={energy:[332,349],ice:[426,354],titanium:[515,404],nanocarbon:[514,311],credit:[625,322]};
const store=(k,i=0)=>{const [x,y]=storage[k];return stationPoint(x+((i%2)*2-1)*23,y+(Math.floor(i/2)*45-12))};
const scrap=(y,dx=0)=>({x:980+(295+dx)*scrapyardWorldSize[0]/591,y:380+y*scrapyardWorldSize[1]/571});
const stock=(s,k)=>Object.values(s).filter(p=>p.visible&&p.asset===k&&p.containerId===k+'-tray');
export function inspectDevelopmentCard(id,q={}){
 const c=developmentInfo(id);if(!c)return {status:'unknown',reason:'개발 카드 종류를 확인하세요.'};
 if(q.edition!=='base')return {status:'unknown',reason:'기본판 기존 카드인지 확인하세요. 제네시스 신규 카드는 별도 판정입니다.'};
 return inspectFreeAction('development',q);
}
export function developmentImmediateScore(leaders){return Array.isArray(leaders)&&leaders.every(n=>Number.isInteger(n)&&n>=0)?Math.min(10,leaders.reduce((a,b)=>a+b,0)):null}
export function createDevelopmentPractice(world,id){
 const info=developmentInfo(id);if(!info?.physical)throw Error('실제 효과 미연결');
 let baseline=null,receipt=null,used=false,payments=[],chosen=new Set(),rewards=[];
 function prepare(){
  world.reset();receipt=null;used=false;payments=[];chosen=new Set();rewards=['energy','ice','credit'];const s=world.snapshot(),moves=[];
  if(id==='factory'){moves.push({id:'fighter',dest:scrap(168,-50)},{id:'science',dest:scrap(168,50)})}
  if(id==='spaceport'){
   for(const k of ['ice','titanium','credit']){const p=stock(s,k)[0];if(!p)throw Error('예시 비용 자원 부족');payments.push({id:p.id,asset:k,home:{x:p.x,y:p.y}});moves.push({id:p.id,dest:store(k)});}
   chosen=new Set(payments.slice(0,2).map(p=>p.id));
  }
  if(moves.length){const r=world.moveMany(moves);if(!r.ok)throw Error(r.reason)}
  baseline=world.snapshot();
 }
 prepare();
 function choose(id,on){if(used||!payments.some(p=>p.id===id))return false;if(on)chosen.add(id);else chosen.delete(id);return true}
 function reward(index,asset){if(used||info.id!=='spaceport'||!Number.isInteger(index)||index<0||index>=3||!Object.hasOwn(storage,asset))return false;rewards[index]=asset;return true}
 function inspect(variant='normal'){
  const q={...normalFreeFacts('development'),edition:'base',unused:!used};
  if(variant==='other-turn')q.ownTurn=false;
  if(variant==='used')q.unused=false;
  if(variant==='event')Object.assign(q,{eventResolving:true,eventPermission:false});
  if(variant==='no-cost'||id==='spaceport'&&chosen.size!==2)q.costReady=false;
  if(variant==='new-edition')q.edition='genesis';
  return inspectDevelopmentCard(id,q);
 }
 function activate(){
  const v=inspect();if(v.status!=='allowed')return {ok:false,reason:v.reason};
  if(JSON.stringify(world.snapshot())!==JSON.stringify(baseline))return {ok:false,reason:'예시 상태가 달라졌습니다. 처음부터 시작하세요.'};
  const before=world.snapshot(),effects=[];
  if(id==='factory')for(const [i,ship] of ['fighter','science'].entries())effects.push({id:ship,dest:scrap(453,i?50:-50),kind:'repair',delay:1100,duration:1500});
  else{
   const requests=id==='obelisk'?Array(4).fill('energy'):rewards,counts={};
   if(id==='spaceport')for(const p of payments.filter(p=>chosen.has(p.id)))effects.push({id:p.id,dest:p.home,kind:'pay',delay:1100,duration:1350});
   // Select only tokens from the pre-transaction supply. No double movement of a returned ID.
   for(const k of requests){const n=counts[k]??0,p=stock(before,k)[n];if(!p)return {ok:false,reason:'예시 공급처 자원 부족: '+developmentResources[k]};counts[k]=n+1;
    const occupied=id==='spaceport'&&payments.some(p=>p.asset===k&&!chosen.has(p.id))?1:0;
    effects.push({id:p.id,dest:store(k,n+occupied),kind:'gain',delay:id==='spaceport'?3500:1100,duration:1450});
   }
  }
  const result=world.moveMany(effects.map(p=>({id:p.id,dest:p.dest})));if(!result.ok)return result;
  const legs=effects.map(p=>Object.freeze({id:p.id,kind:p.kind,delay:p.delay,duration:p.duration,from:Object.freeze({...before[p.id]}),to:Object.freeze({...result.state[p.id]})}));
  const effectEnd=Math.max(...legs.map(l=>l.delay+l.duration)),flipAt=effectEnd+550;
  used=true;receipt=Object.freeze({id,legs:Object.freeze(legs),effectEnd,flipAt,end:flipAt+4200});return {ok:true,receipt};
 }
 return {info:()=>({...info,title:info.name+' 개발 카드',assumption:'기본판 기존 카드 · 이미 획득한 미사용 카드 1장 예시',targetPoint:id==='factory'?scrap(168):stationPoint(485,333)}),inspect,activate,choose,reward,payments:()=>payments.map(p=>({...p,selected:chosen.has(p.id)})),rewards:()=>[...rewards],retry:prepare,receipt:()=>receipt,used:()=>used};
}
export function developmentStage(r,t){
 const arrived=k=>r.legs.filter(l=>l.kind===k&&t>=l.delay+l.duration).length,paid=arrived('pay'),gained=arrived('gain'),repaired=arrived('repair'),used=t>=r.flipAt;
 return {paid,gained,repaired,used,text:t<1100?'미사용 개발 카드의 1회 능력을 선택합니다.':r.id==='spaceport'&&t<2450?'선택한 자원 2개를 먼저 지불합니다.':r.id==='spaceport'&&t<3500?'비용 지불 완료 · 선택한 자원 3개 획득':t<r.effectEnd?r.id==='factory'?'함선 2기를 수리 바지선으로 옮깁니다.':'공급처 자원을 정거장으로 옮깁니다.':!used?'효과 처리 완료 · 개발 카드 사용 완료 표시':'1회 능력 사용 완료 · 시설의 전투 주사위 보너스 유지',readout:(r.id==='factory'?'수리 '+repaired+'/2':r.id==='spaceport'?'지불 '+paid+'/2 · 획득 '+gained+'/3':'에너지 '+gained+'/4')+' · 예시 카드 '+(used?'사용 완료':'미사용')};
}
export function developmentFrame(r,t){
 const active=r.legs.filter(l=>t>=l.delay&&t<=l.delay+l.duration),legs=active.length?active:t<r.legs[0].delay?r.legs.filter(l=>l.delay===r.legs[0].delay):r.legs.filter(l=>l.delay===Math.max(...r.legs.filter(l=>l.delay<=t).map(l=>l.delay)));
 const ps=legs.map(l=>{const u=Math.max(0,Math.min(1,(t-l.delay)/l.duration)),k=u*u*(3-2*u);return {x:l.from.x+(l.to.x-l.from.x)*k,y:l.from.y+(l.to.y-l.from.y)*k}});
 const x=Math.min(...ps.map(p=>p.x)),y=Math.min(...ps.map(p=>p.y)),right=Math.max(...ps.map(p=>p.x)),bottom=Math.max(...ps.map(p=>p.y));return {x:x-130,y:y-100,w:Math.max(320,right-x+260),h:Math.max(260,bottom-y+200)};
}
