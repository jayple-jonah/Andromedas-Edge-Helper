import {assertPhysicalInventory} from './assert-physical-inventory.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {shipBakeAtlas} from '../src/games/andromedas-edge/art/ship-bake-atlas.mjs';
import {physicalArt,makePhysicalTable} from '../src/games/andromedas-edge/physical-table.mjs';
import {shipReliefMetrics} from '../src/games/andromedas-edge/art/miniature-scale.mjs';
const p=readFileSync(new URL('../src/games/andromedas-edge/art/ship-bake-atlas-v1.png',import.meta.url));
assert.equal(p.readUInt32BE(16),shipBakeAtlas.width);assert.equal(p.readUInt32BE(20),shipBakeAtlas.height);assert.equal(p[25],6);
for(const [id,f] of Object.entries(shipBakeAtlas.frames)){const a=physicalArt[id],m=shipReliefMetrics(id);assert.deepEqual(a.bakeFrame,f);assert.ok(f.x+f.w<=shipBakeAtlas.width&&f.y+f.h<=shipBakeAtlas.height);assert.equal(f.w,2*m.rasterWidth);assert.equal(f.h,2*m.rasterHeight);assert.equal(a.width,m.rasterWidth);assert.equal(a.height,m.rasterHeight);assert.ok(a.fallback.symbol);assert.ok(String(a.url).endsWith('.png'))}
assertPhysicalInventory(makePhysicalTable().world.displayList(),physicalArt);/* assertPhysicalInventory enforces both existing cache tiers. */console.log('4 baked ship frames, RGBA, fallback, unchanged world and resident cache budget passed');
