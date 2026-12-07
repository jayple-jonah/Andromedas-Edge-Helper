import assert from 'node:assert/strict';
import {createWarmRaiderCache,planRaiderDetail} from '../src/games/andromedas-edge/physical-art.mjs';
import {raiderCatalog,raiderGeometry} from '../src/games/andromedas-edge/raider-catalog.mjs';
import {pbr65Manifest} from '../src/games/andromedas-edge/pbr65-assets.mjs';
const assets=Object.fromEntries(raiderCatalog.map(r=>{const f=pbr65Manifest.find(x=>x.asset===r.asset);return [r.asset,{width:r.raster[0],height:r.raster[1],directBake:true,bakeFrame:{x:0,y:0,w:f.width,h:f.height}}]}));
let draws=0;
const makeCanvas=()=>({width:0,height:0,getContext:()=>({drawImage(){draws++}})});
const ids=Object.keys(assets),warm=createWarmRaiderCache(ids,assets,{makeCanvas});
assert.equal(ids.length,14);
assert.equal(warm.reserved,5235456);
assert.equal(warm.reserved+warm.remaining,8*1024*1024);
for(const id of ids){
 assert(warm.seed(id,{},assets[id].bakeFrame));
 assert(!warm.seed(id,{},assets[id].bakeFrame));
 assert(warm.floor(id)>Math.max(assets[id].width,assets[id].height));
}
assert.equal(draws,14);
const reverse=createWarmRaiderCache([...ids].reverse(),assets,{makeCanvas});
for(const id of ids){reverse.seed(id,{},assets[id].bakeFrame);assert.equal(warm.floor(id),reverse.floor(id))}
reverse.dispose();
const view={width:390,height:844,visible:()=>true,spritePose:r=>({x:r.x,y:422,s:r.s})};
const items=ids.map((asset,i)=>({asset,projection:'sprite',...raiderGeometry(asset),s:4,x:195+i}));
for(let scale=.5;scale<=12;scale+=.25){
 const plan=planRaiderDetail(items.map(r=>({...r,s:scale})),{},view,assets,warm.remaining,warm.floor);
 assert(plan.reduce((n,r)=>n+r.bytes,0)<=warm.remaining);
 for(const r of plan){assert(r.px>warm.floor(r.id));assert(r.px<=Math.max(assets[r.id].bakeFrame.w,assets[r.id].bakeFrame.h))}
}
const original=createWarmRaiderCache(ids,Object.fromEntries(ids.map(id=>[id,{...assets[id],directBake:false}])));
assert.equal(original.reserved,0);
const canvas=warm.get(ids[0]).canvas;warm.dispose();assert.equal(canvas.width,1);assert(!warm.get(ids[0]));
console.log('PASS resident raider zoom: 14 types, calibrated geometry, fixed budget, native cap, order independence and disposal (mock canvas)');
