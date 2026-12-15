import {stationPoint} from './art/physical-scale.mjs';
import {getComponentReference,coreModuleReference} from './component-reference.mjs';
import {getFlowScene} from './flow-reference.mjs';
// Local straight-edge paths from station-purple.svg (bff63e9c9817e818ad412aa28120687ea8ab64a2).
// Credit zone uses an interior polygon excluding curved corners.
const shipPolygon=[[175,31],[286,31],[297,44],[297,70],[291,80],[297,98],[285,108],[285,139],[295,153],[295,239],[284,257],[179,257],[167,243],[167,155],[178,140],[178,109],[167,97],[176,78],[167,66],[167,45]];
const modulePolygon=[[779,67],[892,67],[907,81],[907,192],[893,206],[779,206],[768,194],[768,79]];
const entries=[
 ['tactical-moon','전술 작전 · 위성 장착',[[42,231],[58,223],[133,223],[148,240],[148,412],[129,448],[64,448],[41,417]],null],
 ...['transport','fighter','science','cruiser'].map((asset,i)=>[asset,['수송선','전투기','과학선','중순양함'][i]+' 발사 구역',shipPolygon.map(([x,y])=>[x+145*i,y]),null]),
 ['energy','에너지 보관 구역',[[290,299],[307,282],[322,282],[335,297],[371,297],[371,422],[358,441],[304,441],[290,428]],null],
 ['ice','얼음 보관 구역',[[379,292],[389,284],[487,358],[379,436]],null],
 ['nanocarbon','나노카본 보관 구역',[[399,283],[585,283],[604,302],[565,351],[492,351]],null],
 ['titanium','티타늄 보관 구역',[[493,375],[565,375],[599,420],[584,441],[399,441]],null],
 ['credit','크레딧 보관 구역',[[614,299],[640,299],[675,364],[643,430],[620,430],[570,367]],null],
 ...['reactor','shipwright','treasury','architect'].map((asset,i)=>[asset,['주 반응로','조선공','재무부','설계자'][i],modulePolygon.map(([x,y])=>[x,y+140*i]),i===0?'reactor':null])
];
export const printedReferences=Object.freeze(entries.map(([asset,title,poly,action])=>Object.freeze({id:'print-station-'+asset,asset,title,action,polygon:Object.freeze(poly.map(([x,y])=>Object.freeze(stationPoint(x,y))))})));
export const getPrintedReference=id=>printedReferences.find(x=>x.id===id)||null;
const moonSlotRule=getFlowScene('free-slot');
export function printedInfo(entry){
 if(!entry)return null;
 if(entry.asset!=='tactical-moon')return coreModuleReference(entry.asset)||getComponentReference(entry.asset);
 return {
  caption:'전술 작전 공간',
  stats:[],
  lines:['획득한 위성을 장착하는 위치입니다.','대표 빈 슬롯 장착 시연은 실제 게임 배치를 변경하지 않습니다.'],
  rules:[{ruleId:moonSlotRule.ruleId,core:moonSlotRule.answer,details:[],refs:[{document:'기본판 최종 영문 규칙서',page:moonSlotRule.page,section:moonSlotRule.section}]}],
  route:moonSlotRule.ruleId,
  summary:'관련 규칙'
 };
}
function inside(p,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit}return hit}
export function hitPrintedReference(p){if(!p||![p.x,p.y].every(Number.isFinite))return null;return printedReferences.find(e=>inside(p,e.polygon))||null}
export function printedScreenBounds(entry,project){if(!entry)return null;const pts=entry.polygon.map(project);if(pts.some(p=>!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)))return null;const x=Math.min(...pts.map(p=>p.x)),y=Math.min(...pts.map(p=>p.y));return {x,y,w:Math.max(...pts.map(p=>p.x))-x,h:Math.max(...pts.map(p=>p.y))-y}}
