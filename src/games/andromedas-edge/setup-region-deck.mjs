import {regionCatalog} from './art/region-layout.mjs';
import {baseSetupReference} from './setup-reference.mjs';

const range=2**32;
const defaultEntropy=()=>globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
export function uniformInteger(n,entropy=defaultEntropy){
 if(!Number.isInteger(n)||n<1||n>range)throw new RangeError('invalid random range');
 const ceiling=Math.floor(range/n)*n;
 for(let i=0;i<1024;i++){
  const sample=entropy();
  if(!Number.isInteger(sample)||sample<0||sample>=range)throw new Error('invalid entropy sample');
  if(sample<ceiling)return sample%n;
 }
 throw new Error('entropy rejection limit');
}
function shuffled(list,entropy){
 const out=list.slice();
 for(let i=out.length-1;i>0;i--){
  const j=uniformInteger(i+1,entropy);
  [out[i],out[j]]=[out[j],out[i]];
 }
 return out;
}
// Printed base rules p.4 draw counts + p.17 three planets per type.
// These are virtual type markers, not identified physical variants or a world mutation.
function shuffleBaseSetup(players,{entropy=defaultEntropy}={}){
 const setup=baseSetupReference(players,'short');
 if(!setup)throw new Error('base setup supports 2–4 players');
 const planets=regionCatalog.filter(tile=>tile.type==='planet');
 const bases=regionCatalog.filter(tile=>tile.type==='alliance');
 if(planets.length!==5||bases.length!==6||new Set([...planets,...bases].map(t=>t.id)).size!==11)
  throw new Error('base region catalog mismatch');
 const planetDeck=shuffled(planets.flatMap(tile=>Array.from({length:3},(_,i)=>({
  id:tile.id+'-'+(i+1),type:tile.type,label:tile.label,
 }))),entropy);
 return {planetDeck,bases,drawCount:setup.planets};
}

function mixStartingRegions(planetDeck,bases,drawCount,entropy){
 return shuffled([...planetDeck.slice(0,drawCount),...bases.map(({id,type,label})=>({id,type,label}))],entropy);
}
// Compatibility for callers that explicitly ask to see the entire type-only plan.
export function drawBaseRegionPlan(players,{entropy=defaultEntropy}={}){
 const {planetDeck,bases,drawCount}=shuffleBaseSetup(players,{entropy});
 return {start:mixStartingRegions(planetDeck,bases,drawCount,entropy),planetCount:drawCount,
  baseCount:bases.length,remainingPlanets:planetDeck.length-drawCount};
}
// Physically working through setup on a real board: neither pile's hidden IDs
// or order are returned to the UI. This helper never mutates the example board.
export const setupDeckKey='bgh.ae.setup-deck.v1';
function loadDeck(players,storage){
 if(!storage)return null;
 try{
  const raw=storage.getItem(setupDeckKey);if(!raw||raw.length>16000)return null;
  const v=JSON.parse(raw),setup=baseSetupReference(players,'short'),planets=regionCatalog.filter(t=>t.type==='planet'),bases=regionCatalog.filter(t=>t.type==='alliance').map(({id,type,label})=>({id,type,label}));
  const expected=planets.flatMap(t=>Array.from({length:3},(_,i)=>({id:t.id+'-'+(i+1),type:t.type,label:t.label})));
  const map=new Map(expected.map(t=>[t.id,t]));
  if(!setup||v.version!==1||v.players!==players||!Array.isArray(v.planetIds)||v.planetIds.length!==15||new Set(v.planetIds).size!==15||v.planetIds.some(id=>!map.has(id)))return null;
  const planetDeck=v.planetIds.map(id=>map.get(id)),drawCount=setup.planets;
  if(v.startIds===null){if(v.shown!==0)return null;return {planetDeck,bases,drawCount,pending:null,shown:0}}
  const allowed=new Map([...planetDeck.slice(0,drawCount),...bases].map(t=>[t.id,t]));
  if(!Array.isArray(v.startIds)||v.startIds.length!==drawCount+6||new Set(v.startIds).size!==v.startIds.length||v.startIds.some(id=>!allowed.has(id))||!Number.isInteger(v.shown)||v.shown<0||v.shown>v.startIds.length)return null;
  return {planetDeck,bases,drawCount,pending:v.startIds.map(id=>allowed.get(id)),shown:v.shown};
 }catch{return null}
}
export function clearStoredRegionGuide(storage){try{storage?.removeItem(setupDeckKey);return true}catch{return false}}
export function createBaseRegionGuide(players,{entropy=defaultEntropy,storage=null,resume=false}={}){
 const restored=resume?loadDeck(players,storage):null;
 const {planetDeck,bases,drawCount}=restored??shuffleBaseSetup(players,{entropy});
 let pending=restored?.pending??null,shown=restored?.shown??0,saved=true;
 const persist=()=>{try{storage?.setItem(setupDeckKey,JSON.stringify({version:1,players,planetIds:planetDeck.map(t=>t.id),startIds:pending?.map(t=>t.id)??null,shown}));saved=true}catch{saved=false}};
 if(!restored)persist();
 const view=()=>({
  stage:!pending?'planets':shown===pending.length?'done':'starting',
  planetPile:planetDeck.length-(pending?drawCount:0),
  drawCount,baseCount:bases.length,
  startingPile:pending?pending.length-shown:0,
  revealed:pending?pending.slice(0,shown).map(({type,label})=>({type,label})):[],
 });
 const mix=()=>{
  if(pending)return false;
  // Compute before changing visible state so a failed shuffle cannot split the piles.
  pending=mixStartingRegions(planetDeck,bases,drawCount,entropy);persist();
  return true;
 };
 const reveal=()=>{if(!pending||shown===pending.length)return false;shown++;persist();return true};
 return {view,mix,reveal,saved:()=>saved};
}

export function resumeBaseRegionGuide(players,storage){return loadDeck(players,storage)?createBaseRegionGuide(players,{storage,resume:true}):null}
