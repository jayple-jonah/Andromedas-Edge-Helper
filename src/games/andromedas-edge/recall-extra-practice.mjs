import boardLayout from './art/main-board-layout.mjs';
import {stationPoint} from './art/physical-scale.mjs';
import {createRecallCorePractice} from './recall-core-practice.mjs';
import {inspectRecall} from './recall-reference.mjs';
// v99 chapters 2–4: physical tokens plus explicit reference-only annotations.
// Existing physical purple markers are used in isolated examples; no fabricated cards or modules.
// Appendix pp19–20; B08-01. v99 Customs Office is in Architect's row.
const A=boardLayout.anchors;
const point=(x,y)=>stationPoint(x,y),reactor=point(837,141),architect=point(837,561);
const oxygen=point(1015,141),customs=point(1015,561);
const customsPayment={delay:3500,duration:1350};
const customsPaidAt=customsPayment.delay+customsPayment.duration;
const customsProgressAt=customsPaidAt+600;
const customsProgressDuration=900;
const customsProgressEnd=customsProgressAt+customsProgressDuration;
const markerSteps=Object.freeze({oxygen:Object.freeze({id:'marker-vp-purple',asset:'vp-purple',from:'vp-0',to:'vp-1',delay:2100,duration:1400,kind:'vp'}),customs:Object.freeze({id:'marker-track-commerce-purple',asset:'track-purple',from:'track-commerce-9',to:'track-commerce-8',delay:customsProgressAt,duration:customsProgressDuration,kind:'progress'})});
export function extraMarkerLeg(id,state){const m=markerSteps[id],p=m&&state?.[m.id],from=m&&A[m.from],to=m&&A[m.to];if(!m||!p?.visible||p.asset!==m.asset||!from||!to||Math.hypot(p.x-from.x,p.y-from.y)>.01)return null;return {id:m.id,to,delay:m.delay,duration:m.duration,kind:m.kind};}
const readyFacts={special:false,damaged:false,occupied:false,inputReady:true,outputReady:true,endScoring:false,costReady:true};
const facts={
 oxygen:{...readyFacts,module:'science',method:'reactor',newScience:false,reactorLinked:true},
 architect:{...readyFacts,module:'architect',method:'ship',shipSource:'barge'},
 customs:{...readyFacts,module:'civilization',method:'energy',rowShip:true,energyReady:true}
};
export function oxygenReward(cities){if(!Number.isInteger(cities)||cities<0)return null;return {energy:1,ice:cities,vp:cities}}
export function inspectRecallChapter(id,variant='normal'){
 if(!facts[id])return {status:'unknown',reason:'시연 구간을 선택하세요.'};
 const q={...facts[id]};
 if(variant==='damaged')q.damaged=true;
 if(variant==='occupied')q.occupied=true;
 if(variant==='empty')q.inputReady=false;
 if(variant==='new-science'&&id==='oxygen')q.newScience=true;
 if(variant==='no-reactor'&&id==='oxygen')q.reactorLinked=false;
 if(variant==='scrap'&&id==='architect')q.shipSource='scrap';
 if(variant==='no-row-ship'&&id==='customs')q.rowShip=false;
 if(variant==='no-cost'&&id==='customs')q.costReady=false;
 return inspectRecall(q);
}
export const extraRecallIds=Object.freeze(['oxygen','architect','customs']);
const cases={
 oxygen:{title:'산소 분출구 · 도시 보상',assumption:'주 반응로 활성화 완료 · 기존 과학 모듈 · 자기 도시 1개',start:2100,end:8800,marks:[0,900,2100,3500,8800],refs:'부록 p.20 · 기본판 p.12–13 · B08-01',notice:'산소 분출구 타일은 참고 위치입니다. 보라색 승점 표식은 독립 예시에서 실제 이동합니다.'},
 architect:{title:'설계자 · 전술 카드 획득',assumption:'수리 완료한 과학선 1기 · 비점유 설계자',start:1100,end:8500,marks:[0,1100,2600,4000,5400,8500],refs:'기본판 p.12–13 · B08-01',notice:'과학선은 실제 이동합니다. 전술 덱 미연결로 카드 1장 획득은 예시 수량만 표시합니다.'},
 customs:{title:'세관 · 상업 진보',assumption:'같은 줄 설계자에 과학선 배치 완료 · 에너지와 크레딧 보유',start:1100,end:10400,marks:[0,1100,2500,customsPayment.delay,customsPaidAt,customsProgressAt,customsProgressEnd,10400],refs:'부록 p.19 · 기본판 p.12–13 · B08-01',notice:'세관 타일은 참고 위치입니다. 보라색 상업 진보 표식은 독립 예시에서 실제 이동하며 칸 보너스는 자동 적용하지 않습니다.'}
};
const stock=(s,asset)=>Object.values(s).filter(p=>p.visible&&p.asset===asset&&p.containerId===asset+'-tray');
export function createExtraRecallPractice(world,id){
 const c=cases[id];if(!c)throw Error('unknown recall chapter');
 let receipt=null,base=null,creditHome=null;
 function prepare(){
  const core=createRecallCorePractice(world);const original=world.snapshot();
  const result=core.activate();if(!result.ok)throw Error(result.reason);
  const credit=result.receipt.legs.find(l=>l.kind==='credit');creditHome={id:credit.id,x:original[credit.id].x,y:original[credit.id].y};
  if(id==='oxygen'){
   const at=A['region-2-1'];
   const m=world.move('transport-4',at);if(!m.ok)throw Error(m.reason);
   const d=world.move('city-1',at);if(!d.ok||world.snapshot()['city-1'].anchor!=='mount:transport-4')throw Error('예시 도시 결합 실패');
  }
  if(id==='customs'){
   const m=world.move('science',architect);if(!m.ok)throw Error(m.reason);
  }
  const m=markerSteps[id];if(m){const p=world.snapshot()[m.id];if(!p?.visible||p.asset!==m.asset||!world.move(m.id,A[m.from]).ok)throw Error('예시 표식 시작 위치 연결 실패');}
  base=world.snapshot();if(m&&!extraMarkerLeg(id,base))throw Error('예시 표식 시작 위치 불일치');receipt=null;
 }
 prepare();
 function activate(){
  if(receipt)return {ok:false,reason:'이미 완료한 시연입니다.'};
  const before=world.snapshot();
  if(JSON.stringify(before)!==JSON.stringify(base))return {ok:false,reason:'시연 시작 상태가 달라졌습니다. 처음부터 시작하세요.'};
  const v=inspectRecallChapter(id);if(v.status!=='allowed')return {ok:false,reason:v.reason};
  let effects=[];
  if(id==='oxygen'){
   const e=stock(before,'energy')[0],ice=stock(before,'ice')[0];
   if(!e||!ice||before['city-1'].anchor!=='mount:transport-4')return {ok:false,reason:'예시 보상 조건 부족'};
   effects=[{id:e.id,to:point(332,390),delay:2100,duration:1400,kind:'energy'},{id:ice.id,to:point(426,354),delay:2100,duration:1400,kind:'ice'}];
  }else if(id==='architect'){
   effects=[{id:'science',to:architect,delay:1100,duration:1500,kind:'ship'}];
  }else{
   const e=Object.values(before).find(p=>p.asset==='energy'&&p.containerId===null&&p.visible);
   const credit=before[creditHome.id];if(!e||!credit||credit.containerId!==null)return {ok:false,reason:'보유 에너지와 비용 자원 확인 필요'};
   effects=[{id:e.id,to:customs,delay:1100,duration:1400,kind:'energy-use'},{id:credit.id,to:{x:creditHome.x,y:creditHome.y},...customsPayment,kind:'pay'}];
  }
  if(markerSteps[id]){const leg=extraMarkerLeg(id,before);if(!leg)return {ok:false,reason:'예시 표식 위치 확인 필요'};effects.push(leg);}
  const result=world.moveMany(effects.map(p=>({id:p.id,dest:p.to})));if(!result.ok)return result;
  const legs=effects.map(p=>Object.freeze({...p,from:Object.freeze({...before[p.id]}),to:Object.freeze({...result.state[p.id]})}));
  // Explicit physical cause endpoints; missing module/card artwork stays reference-only.
  const effectId=kind=>legs.find(l=>l.kind===kind)?.id;
  const links=id==='oxygen'?[{source:'cruiser',effects:[effectId('energy')],start:900},{source:'city-1',effects:[effectId('ice'),effectId('vp')],start:900}]:id==='customs'?[{source:effectId('energy-use'),effects:[effectId('pay')],start:2500},{source:effectId('pay'),effects:[effectId('progress')],start:customsPaidAt}]:[];
  const causeLinks=Object.freeze(links.filter(link=>before[link.source]?.visible&&link.effects.every(e=>e&&legs.some(l=>l.id===e))).map(link=>Object.freeze({...link,effects:Object.freeze(link.effects)})));
  receipt=Object.freeze({chapter:id,causeLinks,legs:Object.freeze(legs),end:c.end,marks:Object.freeze([...c.marks]),city: id==='oxygen'?Object.freeze({...before['city-1']}):null,stockBefore:Object.freeze(Object.fromEntries(['energy','ice','credit'].map(k=>[k,stock(before,k).length])))});
  return {ok:true,receipt};
 }
 return {info:()=>({...c,source:id==='oxygen'?reactor:id==='architect'?base.science:base.science,targetPoint:id==='oxygen'?oxygen:id==='architect'?architect:customs}),activate,retry:prepare,receipt:()=>receipt,inspect:variant=>inspectRecallChapter(id,variant)};
}
export function extraStage(r,t){
 const id=r.chapter;
 if(id==='oxygen')return {text:t<900?'주 반응로 작동 완료. 기존 과학 모듈 산소 분출구를 선택합니다.':t<2100?'산소 분출구 활성화: 기본 에너지 1개, 자기 도시 1개당 얼음 1개·승점 1점.':t<3500?'에너지와 도시 보상을 함께 얻습니다.':'에너지 3개 보관 · 얼음 +1 · 예시 승점 +1',readout:'에너지 '+(t>=3500?3:2)+'개 · 얼음 +'+(t>=3500?1:0)+' · 예시 승점 +'+(t>=3500?1:0),energy:t>=3500?1:0,ice:t>=3500?1:0,vp:t>=3500?1:0};
 if(id==='architect')return {text:t<1100?'수리 바지선에서 과학선을 가져옵니다.':t<2600?'과학선을 설계자에 배치합니다.':t<4000?'설계자 효과 중 전술 카드 뽑기를 선택합니다.':t<5400?'전술 카드 1장을 손패로 가져옵니다. (예시 수량)':'설계자 활성화 완료 · 예시 카드 +1',readout:'배치 '+(t>=2600?1:0)+'/1 · 예시 전술 카드 +'+(t>=5400?1:0),placed:t>=2600?1:0,cards:t>=5400?1:0};
 const paid=t>=customsPaidAt,advanced=t>=customsProgressEnd,used=t>=2500;
 return {text:t<1100?'같은 줄의 설계자를 함선으로 먼저 활성화했습니다.':!used?'보유 에너지 1개를 세관의 참고 위치에 놓습니다.':t<customsPayment.delay?'세관 활성화 완료 · 별도 비용 자원 1개가 필요합니다.':!paid?'크레딧 1개를 공급처에 지불합니다.':t<customsProgressAt?'크레딧 지불 완료 · 상업 진보 준비':!advanced?'상업 트랙을 1칸 전진합니다.':'예시 상업 진보 +1 · 실제 도착 칸 보너스를 확인하세요.',readout:'사용 에너지 '+Number(used)+' · 크레딧 지불 '+Number(paid)+' · 예시 상업 진보 +'+Number(advanced),used:Number(used),paid:Number(paid),progress:Number(advanced)};
}
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
const position=(l,t)=>mix(l.from,l.to,smooth((t-l.delay)/l.duration));
const frame=pts=>{const x=Math.min(...pts.map(p=>p.x)),y=Math.min(...pts.map(p=>p.y)),r=Math.max(...pts.map(p=>p.x)),b=Math.max(...pts.map(p=>p.y));return {x:x-100,y:y-90,w:Math.max(300,r-x+200),h:Math.max(250,b-y+180)}};
export function extraCues(r,t){
 const id=r.chapter;
 const cue=(a,b,label,reference=false,arrival=r.end)=>({module:id,modulePoint:a,position:b,arrived:t>=arrival,label,reference});
 if(id==='oxygen'){
  if(t<900)return [cue(reactor,oxygen,'산소 분출구 · 참고',true)];
  if(t<2100)return [cue(oxygen,r.city,'자기 도시 1개',true)];
  const out=r.legs.filter(l=>l.kind!=='vp').map(l=>cue(oxygen,position(l,t),(l.kind==='energy'?'에너지':'얼음')+(t>=l.delay+l.duration?' +1':' 1개 이동'),false,l.delay+l.duration));
  const vp=r.legs.find(l=>l.kind==='vp');if(vp)out.push(cue(vp.from,position(vp,t),t>=3500?'예시 승점 +1':'승점 표식 이동',false,3500));
  return out;
 }
 if(id==='architect')return t<4000?[cue(architect,position(r.legs[0],t),'설계자',false,r.legs[0].delay+r.legs[0].duration)]:[cue(architect,point(93,319),t<5400?'카드 뽑기 · 예시':'카드 +1 · 예시',true,5400)];
 if(t<customsPayment.delay)return [cue(architect,customs,'세관 · 참고',true),cue(customs,position(r.legs[0],t),'사용 에너지',false,r.legs[0].delay+r.legs[0].duration)];
 if(t<customsPaidAt)return [cue(customs,position(r.legs[1],t),'비용 크레딧 1개',false,r.legs[1].delay+r.legs[1].duration)];
 const progress=r.legs.find(l=>l.kind==='progress');return progress?[cue(progress.from,position(progress,t),t<customsProgressAt?'상업 진보 준비':t<customsProgressEnd?'상업 1칸 전진 · 예시':'상업 +1 · 예시',false,customsProgressEnd)]:[];
}
export function extraFrame(r,t){const cues=extraCues(r,t);return frame(cues.flatMap(c=>[c.modulePoint,c.position]))}
