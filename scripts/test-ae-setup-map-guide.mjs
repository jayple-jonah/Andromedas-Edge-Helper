import assert from 'node:assert/strict';
import {buildSetupMap,moonPlacementSummary,startingSlots} from '../src/games/andromedas-edge/setup-map-guide.mjs';
import {regionCatalog} from '../src/games/andromedas-edge/art/region-layout.mjs';
assert.equal(startingSlots.length,14);
const planets=regionCatalog.filter(r=>r.type==='planet'),bases=regionCatalog.filter(r=>r.type==='alliance');
for(const n of [2,3,4])for(let offset=0;offset<5;offset++){
 const selected=Array.from({length:n*2},(_,i)=>planets[(i+offset)%5]);const reveal=[...bases.slice(0,3),...selected,...bases.slice(3)].map(({type,label})=>({type,label}));
 for(let i=0;i<=reveal.length;i++){const p=buildSetupMap(n,{revealed:reveal.slice(0,i)});assert.equal(p.placed.length,i);assert.equal(p.moons.planetOnMap+p.moons.planetInReserve,45);assert.equal(p.moons.nebula.length,6);assert.equal(p.moons.reserve.reduce((a,b)=>a+b.reserveTokens,0),p.moons.planetInReserve);assert.equal(p.complete,i===reveal.length);if(!p.complete)assert.equal(p.next.slot,startingSlots[i])}
 const p=buildSetupMap(n,{revealed:reveal});assert.equal(p.moons.planetOnMap,n*6);assert.equal(p.moons.planets.length,n*2);assert.ok(p.moons.planets.every(r=>r.count===3&&r.faceUp===1&&r.faceDown===2));const ids=[...p.moons.nebula,...p.moons.planets].map(r=>r.id);assert.equal(moonPlacementSummary(p,ids).tokens,6+n*6);assert.ok(moonPlacementSummary(p,ids).done);assert.equal(moonPlacementSummary(p,['unknown']).checked,0);assert.equal(moonPlacementSummary(p,[ids[0],ids[0]]).checked,1);
}
assert.equal(buildSetupMap(5,{revealed:[]}),null);
assert.equal(buildSetupMap(2,{revealed:[{type:'planet',label:'unknown'}]}),null);
assert.equal(buildSetupMap(2,{revealed:[bases[0],bases[0]]}),null);
assert.equal(buildSetupMap(2,{revealed:Array(4).fill(planets[0])}),null);
console.log('Base setup map and moon allocation: reveal prefixes, quantity conservation and invalid inputs');
