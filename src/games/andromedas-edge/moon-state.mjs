// Base game, official rulebook pp.4,10,14,20. State only, no automatic resource granting or activation authorization.
import {counts,inspectMoonInventory} from './art/moon-inventory-contract.mjs';
export function setupMoonState(manifest,faceCatalog,regions,rng){
 const validation=inspectMoonInventory(manifest,faceCatalog);
 if(!validation.ready)throw Error("moon-inventory-unverified");
 if(!Array.isArray(regions)||typeof rng!=="function")throw Error("moon-setup-input");
 const ids=new Set(),groups=Object.fromEntries(Object.keys(counts).map(c=>[c,[]]));
 for(const token of manifest.tokens)groups[token.color].push(token.id);
 for(const color of Object.keys(groups)){
  const a=groups[color];
  for(let i=a.length-1;i>0;i--){const r=rng();if(!Number.isFinite(r)||r<0||r>=1)throw Error("moon-rng");const j=Math.floor(r*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 }
 const stacks=Object.create(null),owners=Object.create(null),reserve=Object.create(null);
 for(const r of regions){
  if(typeof r?.id!=="string"||!r.id||ids.has(r.id)||!Object.hasOwn(counts,r.color))throw Error("moon-region");
  ids.add(r.id);const n=r.color==="nebula"?1:3;
  if(groups[r.color].length<n)throw Error("moon-region-capacity");
  stacks[r.id]={color:r.color,tokens:groups[r.color].splice(0,n)};
 }
 if(groups.nebula.length!==0)throw Error("moon-nebula-setup");
 for(const color of Object.keys(counts).filter(c=>c!=="nebula")){
  reserve[color]=[];while(groups[color].length)reserve[color].push(groups[color].splice(0,3));
 }
 return {schema:"ae-moon-state-v1",stacks,reserve,owners,slotted:{},discarded:[],catalog:Object.fromEntries(manifest.tokens.map(t=>[t.id,{color:t.color,faceId:t.faceId,rewardId:t.reward.id}]))};
}

export function visibleMoonState(state){
 return {stacks:Object.fromEntries(Object.entries(state.stacks).map(([id,s])=>[id,{color:s.color,count:s.tokens.length,top:s.tokens.length?{id:s.tokens[0],faceId:state.catalog[s.tokens[0]].faceId}:null}])),reserve:Object.fromEntries(Object.entries(state.reserve).map(([color,piles])=>[color,piles.map(p=>({count:p.length}))])),owners:Object.fromEntries(Object.entries(state.owners).map(([id,tokens])=>[id,tokens.map(t=>({id:t,faceId:state.catalog[t].faceId}))])),slotted:Object.fromEntries(Object.entries(state.slotted??{}).map(([slot,s])=>[slot,{playerId:s.playerId,id:s.tokenId,faceId:state.catalog[s.tokenId].faceId}])),discarded:state.discarded.map(id=>({id,faceId:state.catalog[id].faceId}))};
}

export function claimTopMoon(state,regionId,playerId,{activePlayerId,discardId}={}){
 const stack=Object.hasOwn(state.stacks,regionId)?state.stacks[regionId]:null;
 if(!stack||typeof playerId!=="string"||!playerId.trim())return {ok:false,reason:"invalid-target",state};
 const held=Object.hasOwn(state.owners,playerId)?state.owners[playerId]:[];
 if(!stack.tokens.length)return {ok:false,reason:"empty-region",state};
 let nextHeld=held,discarded=state.discarded;
 if(held.length>=4){
  if(typeof activePlayerId!=="string"||!activePlayerId||activePlayerId===playerId||!held.includes(discardId))return {ok:false,reason:"station-full",state};
  nextHeld=held.filter(id=>id!==discardId);discarded=[...discarded,discardId];
 }else if(discardId!==undefined)return {ok:false,reason:"unnecessary-discard",state};
 const id=stack.tokens[0];return {ok:true,tokenId:id,state:{...state,discarded,stacks:{...state.stacks,[regionId]:{...stack,tokens:stack.tokens.slice(1)}},owners:{...state.owners,[playerId]:[...nextHeld,id]}}};
}

export function populateNewPlanet(state,regionId,color){
 if(typeof regionId!=="string"||!regionId||Object.hasOwn(state.stacks,regionId)||!Object.hasOwn(state.reserve,color))return {ok:false,reason:"invalid-target",state};
 const piles=state.reserve[color];if(!piles.length)return {ok:false,reason:"reserve-empty",state};
 return {ok:true,state:{...state,stacks:{...state.stacks,[regionId]:{color,tokens:[...piles[0]]}},reserve:{...state.reserve,[color]:piles.slice(1)}}};
}

export function abandonClaimedMoon(state,playerId,tokenId){
 const held=Object.hasOwn(state.owners,playerId)?state.owners[playerId]:[];
 if(!held.includes(tokenId))return {ok:false,reason:"not-owned",state};
 return {ok:true,rewardId:state.catalog[tokenId].rewardId,state:{...state,owners:{...state.owners,[playerId]:held.filter(id=>id!==tokenId)},discarded:[...state.discarded,tokenId]}};
}

export function inspectConservation(state){
 const all=[...Object.values(state.stacks).flatMap(s=>s.tokens),...Object.values(state.reserve).flat(2),...Object.values(state.owners).flat(),...Object.values(state.slotted??{}).map(s=>s.tokenId),...state.discarded],expected=Object.keys(state.catalog);
 return all.length===expected.length&&new Set(all).size===expected.length&&all.every(id=>Object.hasOwn(state.catalog,id));
}

// Rulebook pp.13–14,16,28. Slots are supplied by verified station/module topology,
// not inferred from the presence of a drawing. These functions propose transitions;
// the caller must apply all reward/cost intents atomically to its game state.
const fail=(state,reason)=>({ok:false,reason,state});
const owned=(state,playerId)=>Object.hasOwn(state.owners,playerId)?state.owners[playerId]:[];
function rewardFor(state,tokenId,rewards){
 const record=state.catalog[tokenId];if(!record)return null;
 const reward=Object.hasOwn(rewards??{},record.rewardId)?rewards[record.rewardId]:null;
 if(!reward||reward.status!=='verified'||typeof reward.repair!=='boolean'||typeof reward.ruleRef!=='string'||!reward.ruleRef.trim())return null;
 return reward;
}
function validSlot(slot,playerId){
 return slot?.status==='verified'&&slot.playerId===playerId&&typeof slot.id==='string'&&slot.id.trim()&&
  ['input','output','tactical','industry-pair'].includes(slot.kind)&&slot.complete===true&&
  Number.isSafeInteger(slot.slotVP)&&slot.slotVP>=0;
}
export function proposeSlotMoon(state,playerId,tokenId,slot,rewards){
 const held=owned(state,playerId);
 if(!held.includes(tokenId))return fail(state,'not-owned');
 if(!validSlot(slot,playerId))return fail(state,'slot-unverified-or-incomplete');
 const reward=rewardFor(state,tokenId,rewards);
 if(!reward)return fail(state,'reward-unverified');
 if(slot.kind==='input'&&reward.repair)return fail(state,'repair-not-input');
 const previous=Object.hasOwn(state.slotted??{},slot.id)?state.slotted[slot.id]:null;
 if(previous&&previous.playerId!==playerId)return fail(state,'wrong-slot-owner');
 const next={...state,owners:{...state.owners,[playerId]:held.filter(id=>id!==tokenId)},
  slotted:{...state.slotted,[slot.id]:{playerId,tokenId}},
  discarded:previous?[...state.discarded,previous.tokenId]:state.discarded};
 return {ok:true,state:next,effects:slot.slotVP?[{type:'gain-vp',playerId,amount:slot.slotVP}]:[],discardedWithoutBenefit:previous?.tokenId??null};
}
export function proposeAbandonMoon(state,playerId,tokenId,{activePlayerId,rewards}={}){
 if(activePlayerId!==playerId)return fail(state,'not-own-turn');
 if(!owned(state,playerId).includes(tokenId))return fail(state,'not-owned');
 if(!rewardFor(state,tokenId,rewards))return fail(state,'reward-unverified');
 const result=abandonClaimedMoon(state,playerId,tokenId);
 return {ok:true,state:result.state,effects:[{type:'resolve-moon-benefit',playerId,rewardId:result.rewardId}]};
}
export function proposeSeparateIndustryPair(state,playerId,slot){
 if(!validSlot(slot,playerId)||slot.kind!=='industry-pair')return fail(state,'invalid-industry-pair');
 const previous=Object.hasOwn(state.slotted??{},slot.id)?state.slotted[slot.id]:null;
 if(!previous||previous.playerId!==playerId)return fail(state,'not-owned');
 const nextSlots={...state.slotted};delete nextSlots[slot.id];
 return {ok:true,state:{...state,slotted:nextSlots,discarded:[...state.discarded,previous.tokenId]},effects:[],discardedWithoutBenefit:previous.tokenId};
}
export function moonSlotActivation(state,playerId,slot,rewards,activatedModuleIds=[]){
 if(slot?.kind==='industry-pair'&&slot.status==='verified'&&slot.playerId===playerId&&slot.complete===false)return {ok:true,effects:[]};
 if(!validSlot(slot,playerId))return {ok:false,reason:'slot-unverified-or-incomplete'};
 const current=Object.hasOwn(state.slotted??{},slot.id)?state.slotted[slot.id]:null;
 if(!current)return slot.kind==='input'?{ok:false,reason:'empty-input'}:{ok:true,effects:[]};
 if(current.playerId!==playerId)return {ok:false,reason:'wrong-slot-owner'};
 const reward=rewardFor(state,current.tokenId,rewards);
 if(!reward)return {ok:false,reason:'reward-unverified'};
 if(slot.kind==='industry-pair'){
  const ids=slot.moduleIds;
  if(!Array.isArray(ids)||ids.length!==2||new Set(ids).size!==2||ids.some(id=>typeof id!=='string'||!id))return {ok:false,reason:'invalid-industry-pair'};
  if(!ids.every(id=>activatedModuleIds.includes(id)))return {ok:true,effects:[]};
 }
 if(slot.kind==='tactical')return {ok:true,choice:{type:'tactical-operations',alternatives:[{type:'draw-tactics',amount:1},{type:'resolve-moon-benefit',rewardId:state.catalog[current.tokenId].rewardId}]}};
 if(slot.kind==='input'&&reward.repair)return {ok:false,reason:'repair-not-input'};
 return {ok:true,effects:[{type:slot.kind==='input'?'pay-moon-input':'resolve-moon-benefit',playerId,rewardId:state.catalog[current.tokenId].rewardId}]};
}
