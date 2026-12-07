import boardLayout from './art/main-board-layout.mjs';
import {stationPoint} from './art/physical-scale.mjs';
import {inspectFreeAction,normalFreeFacts} from './free-action-reference.mjs';
// B09-07. Actual token transfers in an explicitly prepared example, not live ownership inference.
// Two occupied regions and one region without an owned ship; collection is optional.
const A=boardLayout.anchors;
const regions=[
 {id:'region-1-1',name:'문명 행성',ship:'transport-1',asset:'ice',count:2},
 {id:'region-1-3',name:'산업 행성',ship:'fighter',asset:'titanium',count:1},
 {id:'region-2-1',name:'패권 행성',ship:null,asset:'energy',count:1}
];
const dest={ice:i=>stationPoint(415+i*24,354),titanium:i=>stationPoint(515+i*24,404)};
const point=(p,dx=0,dy=0)=>({x:p.x+dx,y:p.y+dy});
export function createBonusPractice(world){
 let baseline,items=[],selected=new Set(),receipt=null;
 function prepare(){
  world.reset();receipt=null;items=[];const s=world.snapshot(),moves=[];
  for(const r of regions){
   const at=A[r.id];if(r.ship)moves.push({id:r.ship,dest:at});
   const stock=Object.values(s).filter(p=>p.asset===r.asset&&p.visible&&p.containerId===r.asset+'-tray').slice(0,r.count);
   if(stock.length!==r.count)throw Error('보너스 자원 예시 구성물 부족');
   stock.forEach((p,i)=>{const source=point(at,-26+i*48,38);items.push({id:p.id,region:r.id,name:r.name,asset:r.asset,eligible:!!r.ship,source,ship:r.ship,index:i});moves.push({id:p.id,dest:source})});
  }
  const r=world.moveMany(moves);if(!r.ok)throw Error(r.reason);
  baseline=world.snapshot();selected=new Set(items.filter(p=>p.eligible).map(p=>p.id));
 }
 prepare();
 function choose(id,on){
  if(receipt)return false;const p=items.find(p=>p.id===id);if(!p?.eligible)return false;
  if(on)selected.add(id);else selected.delete(id);return true;
 }
 function inspect(variant='normal'){
  const q=normalFreeFacts('bonus');
  if(variant==='other-turn')q.ownTurn=false;
  if(variant==='event')Object.assign(q,{eventResolving:true,eventPermission:false});
  if(variant==='no-ship')q.ownShip=false;
  if(variant==='no-bonus')q.bonusPresent=false;
  if(variant==='unknown-ship')delete q.ownShip;
  return inspectFreeAction('bonus',q);
 }
 function activate(){
  if(receipt)return {ok:false,reason:'이미 처리한 예시입니다.'};
  if(!selected.size)return {ok:false,reason:'획득할 보너스 자원을 선택하세요.'};
  const before=world.snapshot();
  if(JSON.stringify(before)!==JSON.stringify(baseline))return {ok:false,reason:'예시 배치가 달라졌습니다. 처음부터 시작하세요.'};
  const list=items.filter(p=>selected.has(p.id));
  if(list.some(p=>!p.eligible||!before[p.ship]?.visible||before[p.id]?.containerId!==null))return {ok:false,reason:'자기 함선과 보너스 자원 상태를 확인하세요.'};
  const v=inspect();if(v.status!=='allowed')return {ok:false,reason:v.reason};
  const moves=list.map(p=>({id:p.id,dest:dest[p.asset](p.index)}));
  const r=world.moveMany(moves);if(!r.ok)return r;
  const legs=list.map(p=>Object.freeze({id:p.id,asset:p.asset,from:Object.freeze({...before[p.id]}),to:Object.freeze({...r.state[p.id]}),delay:1100,duration:1500}));
  receipt=Object.freeze({legs:Object.freeze(legs),end:8500,selected:list.length,remaining:items.length-list.length});
  return {ok:true,receipt};
 }
 return {info:()=>({title:'보너스 자원 획득',assumption:'자기 함선 지역 2곳 · 보너스 자원 3개, 함선 없는 지역 1곳 · 에너지 1개',targetPoint:A['region-1-1']}),items:()=>items.map(p=>({...p,source:{...p.source},selected:selected.has(p.id)})),choose,inspect,activate,retry:prepare,receipt:()=>receipt};
}
export function bonusStage(r,t){const count=t>=2600?r.selected:0;return {count,text:t<1100?'자기 함선이 있는 지역에서 원하는 보너스 자원만 선택합니다.':t<2600?'선택 자원을 정거장 보관 공간으로 옮깁니다. 함선은 이동하지 않습니다.':'획득 완료 · 선택하지 않은 자원과 함선 없는 지역의 자원은 그대로 남습니다.',readout:'획득 '+count+'/'+r.selected+' · 미선택/불가 '+r.remaining+'개 유지'}}
export function bonusFrame(r,t){
 const u=Math.max(0,Math.min(1,(t-1100)/1500)),k=u*u*(3-2*u),ps=r.legs.map(l=>({x:l.from.x+(l.to.x-l.from.x)*k,y:l.from.y+(l.to.y-l.from.y)*k}));
 const x=Math.min(...ps.map(p=>p.x)),y=Math.min(...ps.map(p=>p.y)),right=Math.max(...ps.map(p=>p.x)),bottom=Math.max(...ps.map(p=>p.y));return {x:x-140,y:y-110,w:Math.max(320,right-x+280),h:Math.max(260,bottom-y+220)};
}
