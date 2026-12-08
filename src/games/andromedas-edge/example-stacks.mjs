import {mmToWorld,eventWorldSize} from './art/physical-scale.mjs';
import {uniformInteger} from './setup-region-deck.mjs';
// Existing back-only physical examples, not authenticated card/face identities.
// No unknown face, effect, owner or true-game hidden order is invented.
export const exampleStacks=Object.freeze([
 {id:'stack-dawn',asset:'event-dawn-back',label:'은하의 새벽 카드',prefix:'dawn-card-',count:10,w:mmToWorld(63),h:mmToWorld(88),x:980+289*eventWorldSize[0]/579,y:18+281*eventWorldSize[1]/560,draw:{x:1300,y:180},rule:'B02-02'},
 {id:'stack-discovery',asset:'discovery-back',label:'발견 토큰',prefix:'discovery-',count:21,w:29,h:29,x:1100,y:1003,draw:{x:1230,y:1003},rule:'B02-09'},
 {id:'stack-supremacy',asset:'supremacy-back',label:'패권 토큰',prefix:'supremacy-',count:8,w:29,h:29,x:1100,y:1092,draw:{x:1230,y:1092},rule:'B02-09'}
].map(Object.freeze));
// Manual resolved-event discard, next to event board. Provisional empty-slot placement.
export const dawnDiscard=Object.freeze({id:'stack-dawn-discard',asset:'event-dawn-back',label:'처리한 이벤트',w:mmToWorld(63),h:mmToWorld(88),x:1290,y:335,discard:true,rule:'B14-01'});
export const allExampleStacks=Object.freeze([...exampleStacks,dawnDiscard]);
export const stackById=id=>allExampleStacks.find(s=>s.id===id)||null;
export const stackByAsset=asset=>exampleStacks.find(s=>s.asset===asset)||null;
export const stackForPiece=(state,id)=>stackById(id)||stackById(state[id]?.containerId)||stackByAsset(state[id]?.asset);
const worldStack=(world,id)=>world.compactExampleStackDefs?.get(id)||stackById(id);
const members=(state,d)=>Object.values(state).filter(a=>a.containerId===d.id&&a.asset===d.asset).sort((a,b)=>a.stackOrder-b.stackOrder);
export function exampleStackView(world,id){const d=worldStack(world,id);if(!d)return null;const state=world.snapshot(),pile=members(state,d);const discarded=d.asset==='event-dawn-back'?members(state,dawnDiscard).length:0,total=d.discard?10:d.count;return {id,label:d.label,total,remaining:pile.length,outside:d.discard?0:total-pile.length-discarded,discarded,face:d.discard?'reference':'back',scope:'example',topAvailable:pile.length>0};}
export function drawExampleStack(world,id){const d=worldStack(world,id),top=d&&!d.discard&&members(world.snapshot(),d).at(-1);if(!top)return {ok:false,reason:'더미가 비었습니다.'};const state=world.snapshot(),offset=Object.values(state).filter(a=>a.asset===d.asset&&a.containerId!==d.id).length;const result=world.move(top.id,{x:d.draw.x+(offset%4)*5,y:d.draw.y+Math.floor(offset/4)*5});return result.ok?{...result,drawnId:top.id}:result;}
export function returnExampleStack(world,id){const state=world.snapshot(),orig=stackForPiece(state,id),d=orig?worldStack(world,orig.id):null,p=state[id];if(!d||d.discard||!p||p.containerId===d.id)return {ok:false,reason:'꺼낸 구성물만 반환할 수 있습니다.'};return world.move(id,{x:d.x,y:d.y});}
export function shuffleExampleStack(world,id,entropy){const d=worldStack(world,id);if(!d||d.discard)return {ok:false,reason:'섞을 수 없는 더미입니다.'};const ids=members(world.snapshot(),d).map(a=>a.id);if(ids.length<2)return {ok:false,reason:'섞을 구성물이 부족합니다.'};try{for(let i=ids.length-1;i>0;i--){const j=uniformInteger(i+1,entropy);[ids[i],ids[j]]=[ids[j],ids[i]]}return world.reorderStack(id,ids)}catch{return {ok:false,reason:'섞기에 실패했습니다. 기존 순서를 유지합니다.'}}}
// Former v2 example placements: retain deliberate moves, gather only untouched rows.
// Mixed old/new records are rejected rather than silently repairing arbitrary data.
export function migrateExampleStacks(board,baseline){for(const d of exampleStacks){
 const ids=Array.from({length:d.count},(_,i)=>d.prefix+(i+1)),rows=ids.map(id=>board[id]);if(rows.some(a=>!a))return false;
 const old=rows.filter(a=>a.stackOrder===undefined);if(!old.length)continue;if(old.length!==rows.length)return false;
 let rank=0;for(let i=0;i<ids.length;i++){const a=rows[i],id=ids[i],b=baseline[id];if(!b||a.asset!==d.asset||a.visible!==true||!Number.isFinite(a.x)||!Number.isFinite(a.y))return false;
 const origin=d.asset==='event-dawn-back'?{anchor:'event-card-'+(i+1),x:d.x+i*.65-2.9,y:d.y-i*.75+3.4}:d.asset==='discovery-back'?{anchor:'discovery-reserve-'+(i+1),x:1014+(i%7)*43,y:969+Math.floor(i/7)*34}:{anchor:'supremacy-reserve-'+(i+1),x:1014+(i%8)*38,y:1092};
 if(a.anchor===origin.anchor&&Math.abs(a.x-origin.x)<.001&&Math.abs(a.y-origin.y)<.001&&a.angle===0)board[id]={...b,stackOrder:rank++};
 else board[id]={...a,anchor:null,containerId:null,stackOrder:null};
 }}return true}

export function discardResolvedDawn(world,id){const p=world.snapshot()[id];if(p?.asset!=='event-dawn-back'||p.containerId!==null||p.face!=='reference')return {ok:false,reason:'꺼내서 공개한 이벤트만 처리 완료할 수 있습니다.'};return world.move(id,{x:dawnDiscard.x,y:dawnDiscard.y})}
export function publicDiscardTop(world){return members(world.snapshot(),dawnDiscard).at(-1)?.id??null}
