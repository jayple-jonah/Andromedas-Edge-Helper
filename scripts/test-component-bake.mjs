import {assertPhysicalInventory} from './assert-physical-inventory.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resourceBakeAtlas as atlas} from '../src/games/andromedas-edge/art/resource-bake-atlas.mjs';
import {physicalArt,makePhysicalTable} from '../src/games/andromedas-edge/physical-table.mjs';
import {developmentReliefMetrics} from '../src/games/andromedas-edge/art/miniature-scale.mjs';
import {resourceReliefMetrics} from '../src/games/andromedas-edge/art/physical-scale.mjs';
import {createPerspectiveBoardView} from '../src/engine/perspective-board-view.mjs';
const png=readFileSync(new URL('../src/games/andromedas-edge/art/resource-deluxe-v9.png',import.meta.url));
assert.equal(png.readUInt32BE(16),atlas.width);assert.equal(png.readUInt32BE(20),atlas.height);assert.equal(png[25],6);
const list=makePhysicalTable().world.displayList();
const view=createPerspectiveBoardView({width:1000,height:800,elevation:65}),cam={x:1550,y:1205,z:1};
for(const [id,f] of Object.entries(atlas.frames)){if(['observatory','factory','spaceport','city','obelisk'].includes(id))continue;const asset=id,a=physicalArt[asset],m=resourceReliefMetrics(id);assert.equal(a.master,'resource-deluxe-v9');assert.ok(a.url.href.endsWith('/resource-deluxe-v9.png'));assert.deepEqual(a.bakeFrame,f);assert.ok(f.x>=0&&f.y>=0&&f.x+f.w<=atlas.width&&f.y+f.h<=atlas.height);assert.equal(f.w,a.width*2);assert.equal(f.h,a.height*2);assert.ok(a.fallback);for(const r of list.filter(r=>r.asset===asset)){assert.equal(r.w,m.w);assert.equal(r.h,m.h);assert.equal(r.groundContactY,undefined);const p=view.spritePose(r,cam),q=view.elevatedScreen(cam,r,r.physicalHeight/2);assert.ok(Math.abs(p.x-q.x)<1e-8&&Math.abs(p.y-q.y)<1e-8)}}
assertPhysicalInventory(list,physicalArt);assert.equal(list.filter(r=>r.containerId==='energy-tray').length,50);assert.ok(Object.values(physicalArt).filter(a=>a.cacheTier!=='detail-resident').reduce((n,a)=>n+a.width*a.height*4,0)<=32*1024*1024);
console.log('5 active resource bake frames, scale, 65 degree ground projection and existing piece/cache counts passed');
