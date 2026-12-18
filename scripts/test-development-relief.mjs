import {assertPhysicalInventory} from './assert-physical-inventory.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildDevelopmentRelief,developmentSources} from '../src/games/andromedas-edge/art/development-relief-builder.mjs';
import {developmentReliefMetrics} from '../src/games/andromedas-edge/art/miniature-scale.mjs';
import {makePhysicalTable,physicalArt} from '../src/games/andromedas-edge/physical-table.mjs';
const root=new URL('../src/games/andromedas-edge/art/',import.meta.url),list=makePhysicalTable().world.displayList();
for(const [id,info] of Object.entries(developmentSources)){
 const old=readFileSync(new URL(info.file,root),'utf8'),next=buildDevelopmentRelief(id,old),m=developmentReliefMetrics(id);
 assert.equal(next.svg,readFileSync(new URL(id+'-relief-v1.svg',root),'utf8'));
 assert.ok(next.faces>=5);assert.ok(!/(NaN|Infinity)/.test(next.svg));
 assert.equal(physicalArt['development-'+id].height,m.rasterHeight);
 const pieces=list.filter(r=>r.asset==='development-'+id);assert.equal(pieces.length,3);
 assert.ok(pieces.every(r=>r.w===m.w&&r.h===m.h));
}
assertPhysicalInventory(list,physicalArt);
// Match preparePhysicalArt: base and fixed-detail have separate budgets.
const artBytes=(detail)=>Object.values(physicalArt).filter(a=>(a.cacheTier==='detail-resident')===detail).reduce((n,a)=>n+a.width*a.height*4,0);
assert.ok(artBytes(false)<=32*1024*1024);
assert.ok(artBytes(true)<=512*1024);
console.log('5 development sculpts: source geometry, deterministic vectors, projected dimensions, 15 placements, asset budget passed');
