import boardLayout from './art/main-board-layout.mjs';
import {regionCatalog} from './art/region-layout.mjs';
// Official base rulebook pp.2–4,17. Placement guidance only:
// no fabricated individual faces, game effects or sample-world transactions.
export const startingSlots=Object.freeze([...Array.from({length:5},(_,i)=>'region-1-'+i),...Array.from({length:4},(_,i)=>'region-2-'+(i+1)),...Array.from({length:5},(_,i)=>'region-3-'+i)]);
export const nebulaSlots=Object.freeze(Array.from({length:6},(_,i)=>'nebula-moon-'+(i+1)));
const typeByLabel=new Map(regionCatalog.filter(r=>r.type==='planet'||r.type==='alliance').map(r=>[r.label,r]));
const at=id=>{const p=boardLayout.anchors[id];if(!p)throw Error('Missing anchor '+id);return {...p}};
export function buildSetupMap(players,guide){
 if(![2,3,4].includes(players))return null;
 const planetCount=players*2,expected=planetCount+6,revealed=guide?.revealed??[];
 if(!Array.isArray(revealed)||revealed.length>expected)return null;
 const counts=new Map(),bases=new Set(),placed=[];
 for(let i=0;i<revealed.length;i++){const row=revealed[i],region=typeByLabel.get(row?.label);if(!region||row.type!==region.type)return null;
  if(region.type==='planet'){const n=(counts.get(region.id)??0)+1;if(n>3)return null;counts.set(region.id,n)}
  else {if(bases.has(region.id))return null;bases.add(region.id)}
  const slot=startingSlots[i];placed.push({slot,index:i+1,regionType:region.id,type:region.type,label:region.label,point:at(slot)});
 }
 const usedPlanets=[...counts.values()].reduce((a,b)=>a+b,0);
 if(usedPlanets>planetCount||bases.size>6)return null;
 const complete=placed.length===expected&&usedPlanets===planetCount&&bases.size===6;
 if(placed.length===expected&&!complete)return null;
 const nebula=nebulaSlots.map((slot,i)=>({id:'moon-nebula-'+(i+1),slot,label:'성운 '+(i+1),point:at(slot),count:1,faceUp:1,faceDown:0}));
 const planets=placed.filter(r=>r.type==='planet').map(r=>({id:'moon-'+r.slot,slot:r.slot,label:r.label,point:r.point,regionType:r.regionType,count:3,faceUp:1,faceDown:2}));
 const reserve=regionCatalog.filter(r=>r.type==='planet').map(r=>({regionType:r.id,label:r.label,placedStacks:counts.get(r.id)??0,reserveStacks:3-(counts.get(r.id)??0),reserveTokens:3*(3-(counts.get(r.id)??0))}));
 return {players,expected,placed,complete,next:placed.length<expected?{slot:startingSlots[placed.length],point:at(startingSlots[placed.length]),index:placed.length+1}:null,
  moons:{total:51,nebula,planets,reserve,planetOnMap:3*usedPlanets,planetInReserve:45-3*usedPlanets,ready:complete}};
}
export function moonPlacementSummary(plan,ids=[]){if(!plan?.complete)return null;const targets=[...plan.moons.nebula,...plan.moons.planets],checked=new Set(ids.filter(id=>targets.some(t=>t.id===id)));return {total:targets.length,checked:checked.size,tokens:targets.filter(t=>checked.has(t.id)).reduce((n,t)=>n+t.count,0),done:checked.size===targets.length};}
