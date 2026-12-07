import {assertPhysicalInventory} from './assert-physical-inventory.mjs';
import assert from 'node:assert/strict';
import {makePhysicalTable,physicalArt} from '../src/games/andromedas-edge/physical-table.mjs';
import {developmentMountAtlas} from '../src/games/andromedas-edge/art/development-mount-atlas.mjs';
import {createPerspectiveBoardView} from '../src/engine/perspective-board-view.mjs';
const {world}=makePhysicalTable(),v=createPerspectiveBoardView({width:1000,height:800,elevation:65}),cam={x:1050,y:1340,z:2};
for(const id of ['observatory','factory','spaceport','city','obelisk']){
 const host='transport-4',dev=id+'-1',before=world.snapshot(),p=before[host];assert.ok(world.move(dev,{x:p.x,y:p.y}).ok);
 const r=world.displayList().find(x=>x.id===dev);assert.equal(r.mountedOn,host);assert.ok(r.supportHeight>0);
 const q=v.spritePose(r,cam),g=v.elevatedScreen(cam,{x:r.x,y:r.y+r.supportOffsetY},r.supportHeight);
 assert.ok(Math.abs(q.y+r.h*r.groundContactY*q.s-g.y)<1e-8);
 const saved=world.snapshot();assert.ok(world.restoreSnapshot(saved,{validateOnly:true}).ok);
 assert.ok(world.move(host,{x:p.x+20,y:p.y+30}).ok);assert.equal(world.snapshot()[dev].x,p.x+20);assert.equal(world.snapshot()[dev].y,p.y+30);
 assert.ok(world.undo());assert.ok(world.undo());assert.deepEqual(world.snapshot(),before);
 assert.deepEqual(physicalArt['development-'+id].bakeFrame,developmentMountAtlas.frames[id]);
}
assertPhysicalInventory(world.displayList(),physicalArt);
console.log('5 mount types, support projection, snapshot, move and undo passed');
