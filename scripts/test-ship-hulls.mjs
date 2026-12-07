import {assertPhysicalInventory} from './assert-physical-inventory.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {buildShipHullMaster} from '../src/games/andromedas-edge/art/ship-hull-builder.mjs';
import {shipHullMetrics,miniatureDimensionsMm,worldUnitsPerMm} from '../src/games/andromedas-edge/art/miniature-scale.mjs';
import {makePhysicalTable,physicalArt} from '../src/games/andromedas-edge/physical-table.mjs';
const root=new URL('../src/games/andromedas-edge/art/',import.meta.url);
const top=readFileSync(new URL('ship-masters.svg',root),'utf8');
assert.equal(createHash('sha1').update('blob '+Buffer.byteLength(top)+'\0').update(top).digest('hex'),'b2065bf52980355aa22b764c4ff13ce7f89eca02');
const {svg,counts}=buildShipHullMaster(top);
assert.equal(svg,readFileSync(new URL('ship-hulls-v1.svg',root),'utf8'));
const ids=['transport','fighter','science','cruiser'],world=makePhysicalTable().world,list=world.displayList();
for(const [i,id] of ids.entries()){
 const s=[...top.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g)][i];
 assert.ok(svg.includes('<g data-approved-top="'+id+'">'+s[3]+'</g>'));
 const m=shipHullMetrics(id);assert.ok(counts[id]>=8);
 assert.ok(Math.abs(m.extra*m.w/m.vw-miniatureDimensionsMm[id][1]*worldUnitsPerMm*Math.cos(65*Math.PI/180))<1e-9);
 // v1 archived, active frame tested by test-ship-relief.mjs.
 // v1 placement assertions moved to active relief test.
}
assertPhysicalInventory(list,physicalArt);
// Shared inventory assertion above verifies 32 MiB base and 512 KiB fixed-detail caps separately.
assert.ok(Object.values(physicalArt).reduce((n,a)=>n+a.width*a.height*4,0)<=40*1024*1024);
console.log(JSON.stringify({counts,assets:Object.keys(physicalArt).length,status:'pass',limits:'geometry and immutable top art; visual acceptance requires browser capture'}));
