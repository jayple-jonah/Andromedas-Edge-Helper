// Representative only: default world remains unchanged and both views are non-gameplay.
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {makePhysicalTable,physicalArt,moonPreviewArea,moonPreviewAssets,markerPreviewAssets,markerPreviewGeometry} from '../src/games/andromedas-edge/physical-table.mjs';
import {moonReferences,moonReverseXrefs,moonPairAssets,moonReference} from '../src/games/andromedas-edge/art/moon-reference-catalog.mjs';
import {moonSample,moonSampleWorld} from '../src/games/andromedas-edge/art/moon-scale.mjs';
import {fixedCueFrame,fixedCueLegs,fixedCueTiming,createFixedCue} from '../src/engine/fixed-view-cue.mjs';
import {createSlotReference} from '../src/games/andromedas-edge/free-slot-leader-reference.mjs';
import {stationPoint} from '../src/games/andromedas-edge/art/physical-scale.mjs';
import {assertPhysicalInventory} from './assert-physical-inventory.mjs';
const normal=makePhysicalTable(),preview=makePhysicalTable({moonPreview:true}),base=assertPhysicalInventory(normal.world.displayList(),physicalArt);
assert.equal(normal.areas['moon-preview'],undefined);
assert.equal(Object.keys(normal.assets).length,86);
const rows=preview.world.displayList().filter(x=>x.asset.startsWith('moon-yellow-'));
assert.equal(rows.length,2);assert.equal(moonSample.diameter,18);assert.equal(moonSample.thickness,3);
assert.equal(preview.world.displayList().length,normal.world.displayList().length+2);
assert.deepEqual(preview.world.snapshot(),normal.world.snapshot());
for(const r of rows){assert.equal(r.selectable,false);assert.equal(r.movable,false);assert.equal(r.projection,'sprite');for(const k of ['w','h','physicalHeight','physicalWidth','physicalDepth','groundContactY'])assert.equal(r[k],moonSampleWorld()[k]);assert.ok(r.x-r.w/2>=moonPreviewArea.x&&r.x+r.w/2<=moonPreviewArea.x+moonPreviewArea.w&&r.y-r.h/2>=moonPreviewArea.y&&r.y+r.h/2<=moonPreviewArea.y+moonPreviewArea.h);}
const svg=readFileSync('src/games/andromedas-edge/art/moon-masters-candidate.svg','utf8');
const symbols=[...svg.matchAll(/<symbol id="([^"]+)"/g)].map(m=>m[1]);assert.equal(symbols.length,15);assert.equal(new Set(symbols).size,15);assert.equal(moonReferences.length,9);assert.equal(Object.keys(moonReverseXrefs).length,6);assert.equal(moonReference('invalid').xref,38);
for(const row of moonReferences){const pair=moonPairAssets(row.xref),view=makePhysicalTable({moonPreview:true,moonFace:row.xref}),assets=Object.keys(pair);assert.deepEqual(assets,['moon-'+row.color+'-back',row.id]);assert.ok(assets.every(id=>symbols.includes(id)));assert.equal(Object.keys(view.assets).length,88);assert.deepEqual(view.world.snapshot(),normal.world.snapshot());assert.deepEqual(view.world.displayList().filter(p=>p.asset.startsWith('moon-')).map(p=>p.asset),assets);}
for(const row of moonReferences){
 const practice=makePhysicalTable({moonPreview:true,moonFace:row.xref,moonPractice:true}),world=practice.world,id='moon-practice-token';
 const initial=world.snapshot(),baseline=normal.world.snapshot(),ref=createSlotReference(world);
 assert.equal(Object.keys(practice.assets).length,88);
 assert.equal(world.displayList().length,normal.world.displayList().length+1);
 assert.equal(initial[id].asset,row.id);
 assert.equal(initial[id].anchor,'station-moon-1');
 assert.equal(ref.state().slot,'tactical');
 assert.equal(ref.info().physical,true);
 const r=ref.activate();assert.ok(r.ok);assert.equal(r.receipt.legs.length,1);assert.equal(r.receipt.legs[0].id,id);
 assert.deepEqual({x:world.snapshot()[id].x,y:world.snapshot()[id].y},stationPoint(93,394));
 assert.equal(world.snapshot()[id].anchor,'moon-practice-tactical');
 assert.equal(ref.activate().ok,false);
 const { [id]:ignored,...rest}=world.snapshot();assert.deepEqual(rest,baseline);
 assert.deepEqual(normal.world.snapshot(),baseline);
 ref.retry();assert.deepEqual(world.snapshot(),initial);
 ref.set('slot','input');ref.set('repairMoon',true);assert.equal(ref.activate().ok,false);assert.deepEqual(world.snapshot(),initial);
 ref.retry();ref.set('replacing',true);const reference=ref.activate();assert.ok(reference.ok);assert.equal(reference.receipt.legs.length,0);assert.deepEqual(world.snapshot(),initial);
}
assert.throws(()=>makePhysicalTable({moonPractice:true}),/requires reference assets/);
const sampleLeg={id:'sample',from:{x:0,y:0},to:{x:1,y:1},delay:0,duration:850};
const delayed=fixedCueLegs([sampleLeg])[0],moveEnd=delayed.delay+delayed.duration;
assert.equal(delayed.delay,1350);assert.equal(sampleLeg.delay,0);
const times=[0,650,1000,1350,2200,2600,3000,4200];
assert.deepEqual(times.map(t=>fixedCueFrame(t,moveEnd).phase),['beam','departure','departure','move','arrival','arrival','result','done']);
assert.equal(fixedCueFrame(1000,moveEnd).scale,2.35);assert.equal(fixedCueFrame(2600,moveEnd).scale,2.35);
assert.equal(fixedCueFrame(1350,moveEnd).scale,1);assert.equal(fixedCueFrame(4200,moveEnd).scale,1);assert.equal(fixedCueFrame(1000,moveEnd,true).scale,1);
const cue=createFixedCue({origin:{x:0,y:0},id:'sample',arrivalPoint:{x:1,y:1},moveEnd});
const rowsCue=[{id:'sample',projection:'sprite',w:24,h:24},{id:'other',projection:'sprite',w:24,h:24}];
const decorated=cue.decorate(rowsCue,{time:1000,duration:4200,complete:false});
assert.equal(decorated[0].presentationScale,2.35);assert.equal(decorated[0].w,24);assert.equal(decorated[1],rowsCue[1]);assert.equal(rowsCue[0].presentationScale,undefined);
assert.equal(cue.decorate(rowsCue,{time:4200,duration:4200,complete:true}),rowsCue);cue.clear();
const additionalBytes=Object.values(moonPreviewAssets).reduce((n,a)=>n+a.width*a.height*4,0);
assert.ok(base.baseBytes+additionalBytes<=32*1024*1024);assert.ok(base.fixedDetailBytes<=512*1024);
const marker=makePhysicalTable({markerPreview:true}),markerRows=marker.world.displayList().filter(r=>/^marker-(track|vp)-/.test(r.id));
const markerBytes=Object.values(marker.assets).filter(a=>/track-marker-/.test(a.master)).reduce((n,a)=>n+a.width*a.height*4,0);
assert.equal(markerRows.length,24);assert.equal(Object.keys(marker.assets).length,86);assert.deepEqual(marker.world.snapshot(),normal.world.snapshot());assert.ok(base.baseBytes<=32*1024*1024);assert.throws(()=>makePhysicalTable({markerPreview:true,moonPreview:true}),/choose only one/);
for(const r of markerRows){assert.notEqual(r.selectable,false);assert.notEqual(r.movable,false);assert.equal(r.projection,'sprite');assert.equal(r.physicalWidth,markerPreviewGeometry.physicalWidth);}
const root=resolve('src'),server=createServer((req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep))throw Error('path');const data=readFileSync(p);res.setHeader('Content-Type',({'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'})[extname(p)]||'application/octet-stream');res.end(data)}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
const out='production-evidence-results/moon-preview';mkdirSync(out,{recursive:true});const evidence=[];
try{
 browser=await chromium.launch({headless:true});
 for(const [width,height,dpr,xref] of [[390,844,2,38],...moonReferences.map(r=>[1280,900,1,r.xref])]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.url().endsWith('moon-masters-candidate.svg'))requests.push(r.status())});
  await page.goto('http://127.0.0.1:'+server.address().port+'/games/andromedas-edge/table.html?moonPreview=1&moonFace='+xref);
  await page.locator('#moon-preview:enabled').waitFor({state:'attached',timeout:30000});
  await page.waitForFunction(()=>{const d=document.querySelector('#status').dataset;return +d.assetsReady===88&&+d.assetsTotal===88&&+d.assetsFailed===0},{},{timeout:45000});
  await page.locator('#all-functions').click();assert.equal(await page.locator('#moon-face-select').inputValue(),String(xref));assert.equal(await page.locator('#moon-face-select option').count(),9);await page.locator('#moon-preview').click();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const data=await page.evaluate(()=>({assets:{...document.querySelector('#status').dataset},plane:document.querySelector('#table').dataset.planeRender}));
  assert.equal(errors.length,0,errors.join(';'));assert.ok(requests.includes(200));const file='moon-'+xref+'-'+width+'-'+dpr+'.png';await page.screenshot({path:out+'/'+file});evidence.push({xref,width,height,dpr,...data,file,sha256:createHash('sha256').update(readFileSync(out+'/'+file)).digest('hex')});if(xref===38){
   await page.locator('#all-functions').click();
   await page.locator('#moon-slot-demo').click();
   await page.getByRole('button',{name:'위성 장착 예시',exact:true}).waitFor();
   await page.getByRole('button',{name:'전체 게임판 보기',exact:true}).click();
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   await page.screenshot({path:out+'/slot-before-'+width+'.png'});
   await page.getByRole('button',{name:'위성 장착 예시',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('전술 작전 슬롯 장착 이동 완료'),{},{timeout:12000});
   assert.equal(await page.locator('#table').getAttribute('data-fixed-cue-camera-changed'),'false');
   await page.screenshot({path:out+'/slot-after-'+width+'.png'});
   await page.getByRole('button',{name:'처음부터',exact:true}).click();
   await page.getByRole('button',{name:'위성 장착 예시',exact:true}).waitFor();
   await page.locator('#flow-close').click();
   assert.equal(errors.length,0,errors.join(';'));
  }
  await page.close();
 }
 for(const [width,height,dpr] of [[390,844,2],[1280,900,1]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.url().endsWith('track-marker-purple.svg'))requests.push(r.status())});
  await page.goto('http://127.0.0.1:'+server.address().port+'/games/andromedas-edge/table.html?markerPreview=1');
  await page.locator('#marker-preview:enabled').waitFor({state:'attached',timeout:30000});
  await page.waitForFunction(()=>{const d=document.querySelector('#status').dataset;return +d.assetsReady===86&&+d.assetsTotal===86&&+d.assetsFailed===0},{},{timeout:45000});
  await page.locator('#all-functions').click();await page.locator('#marker-preview').click();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.equal(errors.length,0,errors.join(';'));assert.ok(requests.includes(200));const file='marker-purple-'+width+'.png';await page.screenshot({path:out+'/'+file});evidence.push({kind:'marker-preview',width,height,dpr,file,sha256:createHash('sha256').update(readFileSync(out+'/'+file)).digest('hex')});await page.close();
 }
 writeFileSync(out+'/manifest.json',JSON.stringify({status:'15-source-face-candidates-board-rendered',dimensions:'18 mm approximate; thickness 3 mm provisional',additionalBytes,markerBytes,base,evidence,limits:['Nine selectable reference pairs; each loads only two faces; no gameplay inventory or effects','Full 51-token reward distribution not mapped','Requires actual visual review and physical size confirmation before production']},null,2));
 console.log(JSON.stringify({additionalBytes,defaultAssets:Object.keys(physicalArt).length,previewAssets:Object.keys(preview.assets).length,evidence}));
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
