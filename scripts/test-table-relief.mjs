import {assertPhysicalInventory} from './assert-physical-inventory.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildResourceRelief} from '../src/games/andromedas-edge/art/resource-relief-builder.mjs';
import {resourceReliefMetrics} from '../src/games/andromedas-edge/art/physical-scale.mjs';
import {makePhysicalTable,physicalArt} from '../src/games/andromedas-edge/physical-table.mjs';
import {createPerspectiveBoardView} from '../src/engine/perspective-board-view.mjs';
const root=new URL('../src/games/andromedas-edge/art/',import.meta.url);
assert.equal(buildResourceRelief(readFileSync(new URL('resource-masters.svg',root),'utf8')),readFileSync(new URL('resource-relief-v2.svg',root),'utf8'));
const list=makePhysicalTable().world.displayList(),tray=list.find(r=>r.id==='energy-tray');
assertPhysicalInventory(list,physicalArt);assert.equal(tray.containerWall.height,14);
assert.equal(list.filter(r=>r.containerId===tray.id).length,50);
for(const id of ['energy','titanium','ice','nanocarbon','credit']){const m=resourceReliefMetrics(id);assert.ok(list.filter(r=>r.asset===id).every(r=>r.w===m.w&&r.h===m.h&&r.physicalHeight>0))}
const v=createPerspectiveBoardView({width:1000,height:800,elevation:65}),c={x:1550,y:1205,z:1};
for(const r of list.filter(r=>r.asset.startsWith('raider-'))){const p=v.spritePose(r,c),g=v.elevatedScreen(c,r);assert.ok(Math.abs(p.y+r.h*r.groundContactY*p.s-g.y)<1e-8)}
// Match preparePhysicalArt: base and fixed-detail have separate budgets.
const artBytes=(detail)=>Object.values(physicalArt).filter(a=>(a.cacheTier==='detail-resident')===detail).reduce((n,a)=>n+a.width*a.height*4,0);
assert.ok(artBytes(false)<=32*1024*1024);
assert.ok(artBytes(true)<=512*1024);
console.log('resource relief, raised tray, 50 stock, contact anchors, current catalog inventory, budget passed');
