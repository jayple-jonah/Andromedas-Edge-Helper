import {assertPhysicalInventory} from './assert-physical-inventory.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {buildShipReliefMaster,reliefHeight} from '../src/games/andromedas-edge/art/ship-relief-builder.mjs';
import {shipReliefMetrics,shipHullMetrics} from '../src/games/andromedas-edge/art/miniature-scale.mjs';
import {makePhysicalTable,physicalArt} from '../src/games/andromedas-edge/physical-table.mjs';
const root=new URL('../src/games/andromedas-edge/art/',import.meta.url),top=readFileSync(new URL('ship-masters.svg',root),'utf8');
assert.equal(createHash('sha1').update('blob '+Buffer.byteLength(top)+'\0').update(top).digest('hex'),'b2065bf52980355aa22b764c4ff13ce7f89eca02');
const result=buildShipReliefMaster(top);assert.equal(result.svg,readFileSync(new URL('ship-relief-v2.svg',root),'utf8'));
const ids=['transport','fighter','science','cruiser'],list=makePhysicalTable().world.displayList();
for(const id of ids){const m=shipReliefMetrics(id);assert.ok(result.counts[id].lightingCells>40);assert.ok(result.counts[id].panels>10);assert.ok(reliefHeight(id,.5,.35)>.2);assert.equal(physicalArt[id].width,m.rasterWidth);assert.equal(physicalArt[id].height,m.rasterHeight);assert.ok(list.filter(r=>r.asset===id).every(r=>r.w===m.w&&r.h===m.h))}
assertPhysicalInventory(list,physicalArt);// assertPhysicalInventory enforces the existing split base/detail caps above.
console.log('65 degree ship relief: '+JSON.stringify(result.counts));
