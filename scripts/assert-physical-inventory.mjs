import assert from 'node:assert/strict';
import {makePhysicalTable,physicalArt} from '../src/games/andromedas-edge/physical-table.mjs';
import {raiderCatalog} from '../src/games/andromedas-edge/raider-catalog.mjs';
import {regionCatalog} from '../src/games/andromedas-edge/art/region-layout.mjs';
// Physical example inventory, not a legal selected-edition setup.
export function assertPhysicalInventory(list=makePhysicalTable().world.displayList(),assets=physicalArt){
 const expected={'stack-pad':4,board:1,station:1,event:1,scrapyard:1,'energy-tray':1,transport:6,fighter:1,science:1,cruiser:1,energy:50,titanium:25,ice:25,nanocarbon:25,credit:25,'resource-tray-floor':4,'event-dawn-back':10,'event-marker':1,'terminus-marker':1,'damage-marker':50,'mechaphage-token':5,'discovery-back':21,'supremacy-back':8};
 expected['leader-supply-tray']=1;for(const color of ['purple','blue','green','yellow','white'])expected['leader-'+color]=9;
 expected['dice-supply-tray']=1;for(const color of ['purple','blue','green','yellow','white','raider'])expected['die-'+color]=6;
 for(const color of ['purple','blue','green','yellow']){expected['track-'+color]=5;expected['vp-'+color]=1;}
 for(const r of regionCatalog)expected[r.id]=1;
 for(const id of ['observatory','factory','spaceport','city','obelisk'])expected['development-'+id]=3;
 for(const r of raiderCatalog){assert.ok(!Object.hasOwn(expected,r.asset));expected[r.asset]=r.quantity;}
 const counts={};for(const p of list){assert.ok(Object.hasOwn(assets,p.asset),'undefined asset '+p.asset);counts[p.asset]=(counts[p.asset]??0)+1;}
 assert.equal(new Set(list.map(p=>p.id)).size,list.length,'duplicate instance ID');
 assert.deepEqual(counts,expected);
 assert.deepEqual(Object.keys(assets).filter(id=>!assets[id].referenceOnly).sort(),Object.keys(expected).sort());
 assert.equal(Object.values(assets).filter(a=>a.referenceOnly).length,9);
 for(const [asset,count] of [['energy',50],['titanium',25],['ice',25],['nanocarbon',25],['credit',25]])assert.equal(list.filter(p=>p.containerId===asset+'-tray'&&p.asset===asset).length,count);
 const residentBytes=Object.values(assets).reduce((n,a)=>n+a.width*a.height*4,0);
 const fixedDetailBytes=Object.values(assets).filter(a=>a.cacheTier==='detail-resident').reduce((n,a)=>n+a.width*a.height*4,0),baseBytes=residentBytes-fixedDetailBytes;
 assert.ok(baseBytes<=32*1024*1024,'declared base RGBA exceeds budget: '+baseBytes);assert.ok(fixedDetailBytes<=512*1024,'fixed detail cap');
 return {pieces:list.length,assets:Object.keys(assets).length,residentBytes,baseBytes,fixedDetailBytes,dynamicDetailBudget:8*1024*1024-fixedDetailBytes,raiderTypes:raiderCatalog.length,raiderCopies:raiderCatalog.reduce((n,r)=>n+r.quantity,0)};
}
