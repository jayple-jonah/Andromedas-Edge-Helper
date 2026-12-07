import assert from 'node:assert/strict';
import {makePhysicalTable} from '../src/games/andromedas-edge/physical-table.mjs';
import {markerColors,progressTracks,markerIds,markerArt,migrateBasicMarkers} from '../src/games/andromedas-edge/art/track-marker-catalog.mjs';
import {createTableCheckpoint,checkpointKey} from '../src/games/andromedas-edge/table-checkpoint.mjs';
import {assertPhysicalInventory} from './assert-physical-inventory.mjs';
const {world,assets}=makePhysicalTable(),initial=world.snapshot(),rows=world.displayList().filter(p=>markerIds.includes(p.id));
assert.equal(rows.length,24);assert.equal(Object.keys(markerArt).length,8);
for(const c of markerColors){assert.equal(rows.filter(p=>p.asset==='track-'+c).length,5);assert.equal(rows.filter(p=>p.asset==='vp-'+c).length,1);for(const t of progressTracks)assert.ok(initial['marker-track-'+t+'-'+c]);}
assert.equal(world.displayList().filter(p=>p.asset==='resource-tray-floor').length,4);
const stats=assertPhysicalInventory(world.displayList(),assets);assert.ok(stats.baseBytes+18048<=32*1024*1024);
const id='marker-track-science-purple',p={x:309,y:450};
assert.ok(world.move(id,p).ok);assert.equal(world.snapshot()[id].y,p.y);assert.ok(world.undo());assert.deepEqual(world.snapshot(),initial);assert.ok(world.redo());assert.equal(world.snapshot()[id].y,p.y);
const former=Object.fromEntries(Object.entries(initial).filter(([id])=>!markerIds.includes(id)));const moved='transport-1';assert.ok(world.move(moved,{x:300,y:700}).ok);former[moved]=world.snapshot()[moved];const old=JSON.parse(JSON.stringify(former));assert.ok(migrateBasicMarkers(former,initial));for(const [id,p] of Object.entries(old))assert.deepEqual(former[id],p);assert.equal(Object.keys(former).length,Object.keys(initial).length);
const missing={...initial};delete missing[markerIds[0]];assert.equal(migrateBasicMarkers(missing,initial),false);
const storage=new Map(),checkpoint=createTableCheckpoint({world,getStorage:()=>({getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)})});
storage.set(checkpointKey,JSON.stringify({schemaVersion:2,game:'andromedas-edge',scope:'physical-table-example',savedAt:'2026-12-07T00:00:00.000Z',board:old}));
assert.ok(checkpoint.restore().ok);assert.deepEqual(world.snapshot()[moved],old[moved]);assert.equal(Object.keys(world.snapshot()).length,Object.keys(initial).length);
assert.ok(checkpoint.save().ok);console.log('Basic marker inventory, memory, independent move/undo/redo and strict previous checkpoint migration passed',JSON.stringify(stats));
