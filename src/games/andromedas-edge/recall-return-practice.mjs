import boardLayout from './art/main-board-layout.mjs';
import {stationPoint,scrapyardWorldSize} from './art/physical-scale.mjs';
// E08 final chapter, isolated example only. B08-02/03, base rulebook pp.13–14,17.
// Original v99 chapter 6 groups return and cleanup in one scene. Preserve that
// chapter, but honor final AE B08-02/03 order: ships, shield markers, then used
// energy. Capacity check is non-spending. Actual card state not linked.
const scrap=y=>({x:980+295*scrapyardWorldSize[0]/591,y:380+y*scrapyardWorldSize[1]/571});
const rows=()=>[
 ['cruiser',boardLayout.anchors['region-1-1'],stationPoint(670,142),'지도'],
 ['fighter',stationPoint(837,421),stationPoint(380,142),'모듈'],
 ['science',scrap(168),stationPoint(525,142),'폐기장'],
 ['transport-1',scrap(453),stationPoint(204,138),'수리 바지선']
];
export const recallReturnTiming=Object.freeze({start:1250,shipEnd:2850,damageStart:2850,damageEnd:4100,energyStart:4100,energyEnd:5550,end:10500});
const T=recallReturnTiming;
export function createRecallReturnPractice(world){
 let receipt=null,energyHome=null,energyId=null,unusedId=null,damageHome=null,permanent=null,baseline=null;
 const title='함선 회수 · 사용 에너지 정리';
 function prepare(){
  world.reset();receipt=null;const base=world.snapshot();
  const stock=Object.values(base).filter(p=>p.visible&&p.asset==='energy'&&p.containerId==='energy-tray');
  if(stock.length<2||!base['damage-1']||!base['transport-4']||!base['city-1'])throw Error('회수 시연 구성물 부족');
  const point=p=>({x:p.x,y:p.y});
  energyId=stock[0].id;unusedId=stock[1].id;energyHome=point(stock[0]);damageHome=point(base['damage-1']);
  const map=rows()[0][1],developed=boardLayout.anchors['region-2-1'];
  const moves=[...rows().map(([id,dest])=>({id,dest})),{id:energyId,dest:stationPoint(837,561)},{id:unusedId,dest:stationPoint(332,349)},{id:'damage-1',dest:{x:map.x+30,y:map.y+22}},{id:'transport-4',dest:developed}];
  if(!world.moveMany(moves).ok)throw Error('회수 시연 시작 배치 실패');
  const mounted=world.move('city-1',developed);if(!mounted.ok||world.snapshot()['city-1'].anchor!=='mount:transport-4')throw Error('개발시설 결합 실패');
  permanent=point(world.snapshot()['transport-4']);baseline=JSON.stringify(world.snapshot());
 }
 prepare();
 function activate(){
  if(receipt)return {ok:false,reason:'이미 완료한 시연입니다.'};
  const before=world.snapshot();if(JSON.stringify(before)!==baseline)return {ok:false,reason:'회수 시연 시작 배치가 변경되었습니다. 처음부터 시작하세요.'};const moves=[...rows().map(([id,,dest])=>({id,dest})),{id:energyId,dest:energyHome},{id:'damage-1',dest:damageHome}];
  const result=world.moveMany(moves);if(!result.ok)return result;
  const after=result.state,legs=moves.map(({id})=>Object.freeze({id,from:Object.freeze({...before[id]}),to:Object.freeze({...after[id]}),delay:id==='damage-1'?T.damageStart:id===energyId?T.energyStart:T.start,duration:id==='damage-1'?T.damageEnd-T.damageStart:id===energyId?T.energyEnd-T.energyStart:T.shipEnd-T.start}));
  receipt=Object.freeze({legs:Object.freeze(legs),energyId,unusedId,permanent:Object.freeze({...permanent}),stockBefore:Object.values(before).filter(p=>p.asset==='energy'&&p.containerId==='energy-tray').length,end:T.end});
  return {ok:true,receipt};
 }
 return {info:()=>({title,targetPoint:stationPoint(485,333),source:rows()[0][1],assumption:'자기 함선 4기 · 사용 에너지 1개 · 미사용 에너지 1개 · 개발시설 수송선 1기 · 방패 피해 1개'}),activate,retry:prepare,receipt:()=>receipt};
}
export function recallReturnStage(r,t){
 const returned=t>=T.shipEnd?4:0,energyReturned=t>=T.energyEnd?1:0,damageRemoved=t>=T.damageEnd;
 return {returned,energyReturned,damageRemoved,stock:r.stockBefore+energyReturned,unused:1,text:t<T.start?'지도·모듈·폐기장·수리 바지선의 함선 4기와 사용 에너지를 확인합니다.':t<T.shipEnd?'함선 4기를 발사 구역으로 복귀시킵니다.':t<T.damageEnd?'함선 복귀 완료 · 방패 피해 제거':t<T.energyEnd?'회수 완료 후 사용 에너지 1개만 공급처로 반환합니다.':'함선 4기 복귀 · 사용 에너지 1개 반환 · 미사용 에너지와 개발시설 수송선 유지'};
}
export function recallReturnFrame(r,t){
 const points=r.legs.map(l=>{const u=Math.max(0,Math.min(1,(t-l.delay)/l.duration));const k=u*u*(3-2*u);return {x:l.from.x+(l.to.x-l.from.x)*k,y:l.from.y+(l.to.y-l.from.y)*k}});
 if(t>=T.energyEnd){const u=Math.max(0,Math.min(1,(t-T.energyEnd)/1400)),k=u*u*(3-2*u),wide=frame(points),local={x:0,y:1200,w:550,h:430};return Object.fromEntries(['x','y','w','h'].map(p=>[p,wide[p]+(local[p]-wide[p])*k]))}
 return frame(points);
}

function frame(points){const x=Math.min(...points.map(p=>p.x)),y=Math.min(...points.map(p=>p.y)),right=Math.max(...points.map(p=>p.x)),bottom=Math.max(...points.map(p=>p.y));return {x:x-110,y:y-110,w:Math.max(320,right-x+220),h:Math.max(280,bottom-y+220)}}
