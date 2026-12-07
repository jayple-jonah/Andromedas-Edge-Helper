import boardLayout from './art/main-board-layout.mjs';
import {regionCatalog} from './art/region-layout.mjs';
import {regionWorldSize} from './art/physical-scale.mjs';
import {basicShips} from './ship-reference.mjs';
import {evaluateBasicLaunch,activationInstruction} from './launch-practice.mjs';
// Base map only. Edges are shared hex sides, not Euclidean distance rounding.
// Empty printed exploration slots are not regions; no path through blank slots.
// Range is a region-distance preview, not an intermediate ship-movement action.
const normal=/^region-(?:[13]-[0-4]|[24]-[1-4])$/;
const tiles=new Map(regionCatalog.map(r=>[r.id,r]));
const nebula=Array.from({length:6},(_,i)=>({id:'region-0-'+i,type:'nebula',label:'성운 '+(i+1),point:{...boardLayout.anchors['region-0-'+i]}}));
export function buildRangeGraph(state){
 const rows=nebula.map(r=>({...r,point:{...r.point}})),seen=new Set(rows.map(r=>r.id));let unsupported=false;
 for(const p of Object.values(state??{})){
  const tile=tiles.get(p.asset);if(!tile||p.visible!==true)continue;
  if(tile.type==='optional'){if(/^region-\d+-\d+$/.test(p.anchor??'')||p.x>=38&&p.x<=910&&p.y>=516&&p.y<=1159)unsupported=true;continue}
  if(!normal.test(p.anchor??'')){if(p.x>=38&&p.x<=910&&p.y>=516&&p.y<=1159)unsupported=true;continue}
  const pt=boardLayout.anchors[p.anchor];
  if(!pt||seen.has(p.anchor)||Math.hypot(p.x-pt.x,p.y-pt.y)>1){unsupported=true;continue}
  seen.add(p.anchor);rows.push({id:p.anchor,type:tile.type,label:tile.label,asset:tile.id,resource:tile.resource,point:{...pt}});
 }
 const byId=new Map(rows.map(r=>[r.id,r]));
 const rc=id=>id.split('-').slice(1).map(Number);
 const adjacent=(a,b)=>{const [r,c]=rc(a.id),[s,d]=rc(b.id);return r===s?Math.abs(c-d)===1:Math.abs(r-s)===1&&Math.abs((c+(r%2)*.5)-(d+(s%2)*.5))===.5};
 const links=new Map(rows.map(a=>[a.id,rows.filter(b=>adjacent(a,b)).map(b=>b.id)]));
 return {rows,byId,links,unsupported};
}
export function shortestRegionPath(graph,from,to){
 if(!graph?.byId.has(to)||!Array.isArray(from))return null;
 const roots=[...new Set(from)].filter(id=>graph.byId.has(id)),queue=roots.map(id=>[id]),seen=new Set(roots);
 for(let i=0;i<queue.length;i++){const path=queue[i],id=path.at(-1);if(id===to)return path;for(const k of graph.links.get(id)??[])if(!seen.has(k)){seen.add(k);queue.push([...path,k])}}
 return null;
}
export function hitRangeRegion(graph,p){if(!p||![p.x,p.y].every(Number.isFinite))return null;const [w,h]=regionWorldSize;return graph.rows.find(r=>{const x=Math.abs(p.x-r.point.x)/(w/2),y=Math.abs(p.y-r.point.y)/(h/2);return x<=1&&y<=1&&y<=1-x*.5})??null}
export function rangePreview(graph,input={}){
 const target=graph.byId.get(input.target),ship=basicShips[input.ship];
 const unknown=reason=>({status:'unknown',reason,path:[],distance:null,target});
 if(graph.unsupported)return unknown('특수 지역 또는 정렬되지 않은 타일이 있습니다. 기본판 거리 계산을 보류합니다.');
 if(!target||!ship)return unknown('함선과 목표 지역을 선택하세요.');
 if(!Array.isArray(input.own)||input.own.some(id=>!graph.byId.has(id))||input.ownComplete!==true)return unknown('지도 위 자기 함선이 있는 지역을 모두 확인하세요.');
 const own=[...new Set(input.own)],path=shortestRegionPath(graph,own,target.id),distance=path?path.length-1:null;
 if(own.length&&!path&&!own.includes(target.id)&&!(input.ship==='cruiser'&&input.jump===true&&Number.isInteger(input.energy)&&input.energy>=1))return unknown('현재 타일 연결로 거리 경로를 확인할 수 없습니다.');
 const occupancy=input.occupancy,known=['empty','opponent','raider','both'].includes(occupancy);
 const verdict=evaluateBasicLaunch({ship:input.ship,basicOnly:input.basicOnly,inBay:input.inBay,targetType:target.type,canActivate:input.canActivate,ownOnMap:own.length,ownAtTarget:own.includes(target.id),opponentAtTarget:known?['opponent','both'].includes(occupancy):undefined,raiderAtTarget:known?['raider','both'].includes(occupancy):undefined,distance:distance??(own.length&&input.jump===true?ship.range+1:undefined),jump:input.jump,energy:input.energy});
 return {...verdict,path:path??[],distance,target};
}
export function reachableRange(graph,shipId,own,complete){const ship=basicShips[shipId];if(graph.unsupported||!ship||complete!==true||!Array.isArray(own)||own.some(id=>!graph.byId.has(id)))return [];return graph.rows.filter(r=>!own.includes(r.id)&&(r.type!=='nebula'||shipId==='science')&&(!own.length||(shortestRegionPath(graph,own,r.id)?.length??Infinity)-1<=ship.range)).map(r=>r.id)}
export function baseActionGuide(target){if(!target)return null;if(target.type!=='alliance')return activationInstruction(target.type,{resource:target.resource}).text;return ({
 'base-monolith':'자원 2개 지불 → 전술 카드 3장.',
 'base-trade':'자원 2개 지불 → 크레딧 2개.',
 'base-maximus':'이벤트 표식 1칸 전진 → 과학/산업 모듈 1~2개 구매. 1개만 구매하면 두 번째 대신 해당 열의 모듈 1개를 덱 아래로 버립니다.',
 'base-odessa':'이벤트 표식 1칸 전진 → 상업/문명 모듈 1~2개 구매. 1개만 구매하면 두 번째 대신 해당 열의 모듈 1개를 덱 아래로 버립니다.',
 'base-shipyard':'비용을 지불하여 함선 1기 건조 또는 수리 1회.',
 'base-development':'자기 수송선이 있는 미개발 행성의 인쇄 자원 및 모집 지도자 비용 지불 → 개발. 마지막 함선은 사용할 수 없습니다.'
 })[target.asset]??'해당 기지의 실제 행동을 수행해야 합니다.'}
