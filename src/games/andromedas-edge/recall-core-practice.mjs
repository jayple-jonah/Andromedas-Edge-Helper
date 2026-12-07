import boardLayout from './art/main-board-layout.mjs';
import {stationPoint,scrapyardWorldSize} from './art/physical-scale.mjs';
import {inspectRecall} from './recall-reference.mjs';
// v99 first chapter: independently legal module activations, rendered in parallel.
// B08-01, B16-02; AE final ae-recall.js and approved lab ae-recall.mjs.
// The original 1550/1450/1250ms movement durations are kept; the new physical
// layout uses its own camera and reading holds. This is not a live turn.
const scrap=y=>({x:980+295*scrapyardWorldSize[0]/591,y:380+y*scrapyardWorldSize[1]/571});
const modulePoint=Object.freeze({reactor:stationPoint(837,141),shipwright:stationPoint(837,281),treasury:stationPoint(837,421)});
const plan=()=>[
 {id:'cruiser',module:'reactor',source:boardLayout.anchors['region-1-1']},
 {id:'fighter',module:'treasury',source:boardLayout.anchors['region-2-1']},
 {id:'transport-1',module:'shipwright',source:boardLayout.anchors['region-1-2']}
];
export const coreTiming=Object.freeze({start:1100,placed:2650,rewardStart:4000,repairEnd:5250,rewardEnd:5450,end:10800});
const T=coreTiming;
const stock=(state,asset)=>Object.values(state).filter(p=>p.visible&&p.asset===asset&&p.containerId===asset+'-tray');
export function createRecallCorePractice(world){
 let receipt=null;
 function prepare(){
  world.reset();receipt=null;
  const moves=[...plan().map(p=>({id:p.id,dest:p.source})),{id:'science',dest:scrap(168)}];
  if(!world.moveMany(moves).ok)throw Error('핵심 모듈 시연 시작 배치 실패');
 }
 prepare();
 function activate(){
  if(receipt)return {ok:false,reason:'이미 활성화한 시연입니다.'};
  const before=world.snapshot(),energy=stock(before,'energy').slice(0,2),credit=stock(before,'credit')[0];
  if(energy.length!==2||!credit)return {ok:false,reason:'예시 공급처 자원이 부족합니다.'};
  for(const p of plan()){
   const at=before[p.id];
   if(!at?.visible||at.x!==p.source.x||at.y!==p.source.y)return {ok:false,reason:'시연 함선 위치를 확인하세요.'};
   const v=inspectRecall({module:p.module,method:'ship',shipSource:'map',special:false,damaged:false,occupied:false,inputReady:true,outputReady:true,endScoring:false,costReady:true});
   if(v.status!=='allowed')return {ok:false,reason:v.reason};
  }
  const repair=before.science,damaged=scrap(168);
  if(!repair?.visible||repair.x!==damaged.x||repair.y!==damaged.y)return {ok:false,reason:'수리할 과학선의 폐기장 위치를 확인하세요.'};
  const effects=[
   ...plan().map(p=>({id:p.id,to:modulePoint[p.module],module:p.module,kind:'activate',delay:T.start,duration:1550})),
   ...energy.map((p,i)=>({id:p.id,to:stationPoint(310+i*51,320),module:'reactor',kind:'energy',delay:T.rewardStart,duration:1450})),
   {id:credit.id,to:stationPoint(625,322),module:'treasury',kind:'credit',delay:T.rewardStart,duration:1450},
   {id:'science',to:scrap(453),module:'shipwright',kind:'repair',delay:T.rewardStart,duration:1250}
  ];
  const result=world.moveMany(effects.map(p=>({id:p.id,dest:p.to})));if(!result.ok)return result;
  const legs=effects.map(p=>Object.freeze({...p,from:Object.freeze({...before[p.id]}),to:Object.freeze({...result.state[p.id]})}));
  receipt=Object.freeze({legs:Object.freeze(legs),stockBefore:Object.freeze({energy:stock(before,'energy').length,credit:stock(before,'credit').length}),end:T.end});
  return {ok:true,receipt};
 }
 return {info:()=>({title:'핵심 모듈 3개 · 배치와 보상',assumption:'자기 함선 3기 · 수리할 과학선 1기 · 미사용·피해 없는 핵심 모듈 3개',source:plan()[0].source,targetPoint:modulePoint.reactor}),activate,retry:prepare,receipt:()=>receipt};
}
export function coreStage(r,t){
 const departed=k=>r.legs.filter(l=>l.kind===k&&t>l.delay).length,arrived=k=>r.legs.filter(l=>l.kind===k&&t>=l.delay+l.duration).length;
 const energy=arrived('energy'),credit=arrived('credit'),repair=arrived('repair'),placed=arrived('activate');
 return {placed,energy,credit,repair,stockEnergy:r.stockBefore.energy-departed('energy'),stockCredit:r.stockBefore.credit-departed('credit'),energyTransit:departed('energy')-energy,creditTransit:departed('credit')-credit,text:t<T.start?'중순양함 → 주 반응로 · 전투기 → 재무부 · 수송선 → 조선공':t<T.placed?'독립된 핵심 모듈 3개에 함선을 배치합니다.':t<T.rewardStart?'함선 배치 완료 · 각 모듈의 효과 확인':t<T.rewardEnd?'주 반응로: 에너지 2 · 재무부: 크레딧 1 · 조선공: 과학선 수리':'에너지 +2 · 크레딧 +1 · 과학선 수리 완료. 과학선은 수리 바지선에서 이번 회수에 사용 가능합니다.'};
}
const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
const frame=points=>{const x=Math.min(...points.map(p=>p.x)),y=Math.min(...points.map(p=>p.y)),right=Math.max(...points.map(p=>p.x)),bottom=Math.max(...points.map(p=>p.y));return {x:x-105,y:y-90,w:Math.max(300,right-x+210),h:Math.max(250,bottom-y+180)}};
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
const blend=(a,b,u)=>Object.fromEntries(['x','y','w','h'].map(k=>[k,a[k]+(b[k]-a[k])*smooth(u)]));
export function coreFrame(r,t){
 const ships=r.legs.filter(l=>l.kind==='activate'),effects=r.legs.filter(l=>l.kind!=='activate');
 const moduleFrame=frame(Object.values(modulePoint));
 if(t<T.placed)return frame(ships.map(l=>mix(l.from,l.to,smooth((t-l.delay)/l.duration))));
 const sourceFrame=frame([...Object.values(modulePoint),...effects.map(l=>l.from)]);
 if(t<T.rewardStart)return blend(moduleFrame,sourceFrame,(t-T.placed)/(T.rewardStart-T.placed));
 const effectFrame=frame([...Object.values(modulePoint),...effects.map(l=>mix(l.from,l.to,smooth((t-l.delay)/l.duration)))]);
 return effectFrame;
}
export function coreCues(r,t){
 const phase=t<T.placed?'activate':'reward',legs=r.legs.filter(l=>phase==='activate'?l.kind==='activate':l.kind!=='activate');
 return legs.map(l=>({module:l.module,kind:l.kind,origin:l.from,target:l.to,modulePoint:modulePoint[l.module],position:mix(l.from,l.to,smooth((t-l.delay)/l.duration)),arrived:t>=l.delay+l.duration}));
}
