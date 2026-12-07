import {energyTray,packEnergy,resolveEnergyPlacement} from './energy-tray.mjs';
import {resourceDisplaySize} from './art/physical-scale.mjs';
const labels={energy:'에너지',titanium:'티타늄',ice:'얼음',nanocarbon:'나노카본',credit:'크레딧'};
const other=['titanium','ice','nanocarbon','credit'];
// Existing energy tray coordinates stay unchanged. New trays occupy unused space
// to the right of the original table, below the raider reserve.
export const resourceTrays=Object.freeze([{...energyTray,asset:'energy',label:labels.energy},...other.map((asset,i)=>({id:asset+'-tray',asset,label:labels[asset],x:1780+i%2*360,y:1200+Math.floor(i/2)*354,w:340,h:322,inset:20,capacity:25,tokenSize:resourceDisplaySize(asset)[0]}))].map(Object.freeze));
export const trayById=id=>resourceTrays.find(t=>t.id===id)||null;
export const trayByAsset=asset=>resourceTrays.find(t=>t.asset===asset)||null;
export const resourceTrayAreas=Object.fromEntries(resourceTrays.filter(t=>t.asset!=='energy').map(t=>[t.asset+'-supply',{x:t.x-20,y:t.y-20,w:t.w+40,h:t.h+40}]));
export const resourceWorldWidth=Math.max(...resourceTrays.map(t=>t.x+t.w+20));
const contains=(t,p)=>p.x>=t.x&&p.x<=t.x+t.w&&p.y>=t.y&&p.y<=t.y+t.h;
const margin=t=>t.inset+Math.SQRT2*t.tokenSize/2;
export function packResource(t){
 if(t.asset==='energy')return packEnergy();
 let seed=20261205+other.indexOf(t.asset)*1021;
 const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
 const m=margin(t)+2,poses=[],spacing=t.tokenSize*.92;
 for(let i=0;i<t.capacity;i++){let p;for(let j=0;j<3000;j++){const q={x:t.x+m+random()*(t.w-2*m),y:t.y+m+random()*(t.h-2*m),angle:(random()-.5)*Math.PI};if(poses.every(a=>Math.hypot(a.x-q.x,a.y-q.y)>=spacing)){p=q;break}}if(!p)throw Error('resource packing incomplete '+t.id);poses.push(p)}
 return poses;
}
export function resolveResourcePlacement(id,p,state){
 const asset=state[id]?.asset,own=trayByAsset(asset),t=resourceTrays.find(t=>contains(t,p));
 if(!t)return own?{kind:'free',x:p.x,y:p.y,containerId:null}:null;
 if(t.asset==='energy')return resolveEnergyPlacement(id,p,state);
 if(asset!==t.asset)return {kind:'reject',reason:t.label+' 전용 트레이입니다.'};
 const m=margin(t);if(p.x<t.x+m||p.x>t.x+t.w-m||p.y<t.y+m||p.y>t.y+t.h-m)return {kind:'reject',reason:'트레이 안쪽에 자원을 놓으세요.'};
 return {kind:'free',x:p.x,y:p.y,containerId:t.id};
}
export function resourceInventory(state,asset){
 const t=trayByAsset(asset);if(!t)return null;
 const all=Object.values(state).filter(p=>p.asset===asset),remaining=all.filter(p=>p.visible&&p.containerId===t.id).length;
 return {total:all.length,remaining,outside:all.length-remaining,example:true};
}
// Migrate only the former four single-resource samples, never arbitrary missing IDs.
// Untouched samples become the first supply piece; explicitly moved ones retain pose.
const oldHomes={titanium:{x:1125,y:1660},ice:{x:1220,y:1660},nanocarbon:{x:1030,y:1760},credit:{x:1125,y:1760}};
export function migrateResourceInventory(board,baseline){
 const expected=resourceTrays.filter(t=>t.asset!=='energy').flatMap(t=>Array.from({length:24},(_,i)=>'resource-'+t.asset+'-'+(i+2)));
 const missing=expected.filter(id=>!Object.hasOwn(board,id));
 if(!missing.length)return true;
 if(missing.length!==expected.length||expected.some(id=>!baseline[id]))return false;
 for(const t of resourceTrays.filter(t=>t.asset!=='energy')){
  const id='resource-'+t.asset,a=board[id],b=baseline[id],old=oldHomes[t.asset];
  if(!a||!b||a.asset!==t.asset||a.visible!==true||!Number.isFinite(a.x)||!Number.isFinite(a.y))return false;
  if(a.anchor==='supply-'+t.asset&&a.x===old.x&&a.y===old.y&&a.angle===0)board[id]={...b};
  else {const target=resolveResourcePlacement(id,a,board);if(!target||target.kind==='reject')return false;board[id]={...a,anchor:null,containerId:target.containerId}}
 }
 for(const id of expected)board[id]={...baseline[id]};
 return true;
}
