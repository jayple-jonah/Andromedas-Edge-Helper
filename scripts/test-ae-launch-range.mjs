import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {makePhysicalTable} from '../src/games/andromedas-edge/physical-table.mjs';
import {buildRangeGraph,shortestRegionPath,hitRangeRegion,rangePreview,reachableRange,baseActionGuide} from '../src/games/andromedas-edge/launch-range.mjs';
const {world}=makePhysicalTable(),state=world.snapshot(),g=buildRangeGraph(state);
assert.equal(g.unsupported,false,'reserve optional tiles must not disable base range');
assert.equal(g.rows.length,16);assert.equal(g.byId.has('region-3-1'),false);
assert.equal([...g.links.values()].reduce((n,l)=>n+l.length,0)/2,31);
for(const x of g.rows){
 assert.equal(hitRangeRegion(g,x.point)?.id,x.id);
 for(const n of g.links.get(x.id)){assert.ok(g.links.get(n).includes(x.id));assert.equal(shortestRegionPath(g,[x.id],n).length,2);}
 for(const y of g.rows){const p=shortestRegionPath(g,[x.id],y.id),q=shortestRegionPath(g,[y.id],x.id);assert.ok(p&&q&&p.length===q.length);assert.ok(p.every((id,i)=>i===0||g.links.get(p[i-1]).includes(id)));}
}
const f={ship:'transport',target:'region-1-1',own:[],ownComplete:true,basicOnly:true,inBay:true,occupancy:'empty'};
assert.equal(rangePreview(g,f).status,'allowed');
for(const patch of [{ownComplete:false},{basicOnly:undefined},{occupancy:null}])assert.equal(rangePreview(g,{...f,...patch}).status,'unknown');
assert.equal(rangePreview(g,{...f,occupancy:'raider'}).status,'blocked');
assert.equal(rangePreview(g,{...f,ship:'fighter',occupancy:'raider'}).status,'allowed');
assert.equal(rangePreview(g,{...f,target:'region-0-2'}).status,'blocked');
assert.equal(rangePreview(g,{...f,ship:'science',target:'region-0-2'}).status,'allowed');
assert.equal(rangePreview(g,{...f,target:'region-1-2'}).status,'unknown');
assert.equal(rangePreview(g,{...f,target:'region-1-2',canActivate:false}).status,'blocked');
assert.equal(rangePreview(g,{...f,target:'region-1-2',canActivate:true}).status,'allowed');
assert.equal(rangePreview(g,{...f,own:['region-1-0']}).distance,1);
assert.equal(rangePreview(g,{...f,own:['region-1-3']}).status,'blocked');
assert.equal(rangePreview(g,{...f,own:['region-1-3'],ship:'cruiser',jump:true,energy:1}).energyCost,1);
assert.equal(rangePreview(g,{...f,own:['region-1-1']}).status,'blocked');
assert.equal(rangePreview(g,{...f,own:['region-1-3','region-1-0']}).distance,1);
assert.ok(!reachableRange(g,'transport',['region-1-0'],true).includes('region-0-0'));
assert.ok(reachableRange(g,'science',['region-1-0'],true).includes('region-0-0'));
assert.ok(buildRangeGraph({...state,extra:{asset:'quasar-1',anchor:'region-0-0',visible:true,x:40,y:596}}).unsupported);
assert.equal(rangePreview(buildRangeGraph({...state,extra:{asset:'planet-science',anchor:null,visible:true,x:400,y:800}}),f).status,'unknown');
assert.ok(g.rows.filter(r=>r.type==='alliance').every(r=>baseActionGuide(r).length>10));
assert.deepEqual(world.snapshot(),state);
console.log('base launch map: adjacency and range, explicit user facts, reserve isolation, read-only state');

// Catch an invalid top-level module body even before opening the integrated browser.
const page=readFileSync(new URL('../src/games/andromedas-edge/table.html',import.meta.url),'utf8');
const moduleScript=page.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1];
assert.ok(moduleScript,'table module script present');
const syntax=spawnSync(process.execPath,['--input-type=module','--check'],{input:moduleScript,encoding:'utf8'});
assert.equal(syntax.status,0,syntax.stderr||String(syntax.error||'table module syntax check failed'));
