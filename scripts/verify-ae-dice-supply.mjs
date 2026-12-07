import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {makePhysicalTable,physicalArt,diceSupplyArea,diceSupplyColors,leaderSupplyArea,leaderSupplyColors,leaderDisplaySize} from '../src/games/andromedas-edge/physical-table.mjs';
import {assertPhysicalInventory} from './assert-physical-inventory.mjs';
import {createPerspectiveBoardView} from '../src/engine/perspective-board-view.mjs';
import {standardDieWorld,diceReserveDisplaySize,standardDieMm,mmToWorld} from '../src/games/andromedas-edge/art/physical-scale.mjs';
assert.equal(standardDieMm,12);assert.equal(standardDieWorld,mmToWorld(12));
const world=makePhysicalTable().world,list=world.displayList(),stats=assertPhysicalInventory(list,physicalArt);
const dice=list.filter(p=>p.asset.startsWith('die-'));
assert.equal(dice.length,36);for(const color of diceSupplyColors)assert.equal(dice.filter(p=>p.asset==='die-'+color).length,6);
assert.ok(dice.every(p=>p.projection==='sprite'&&p.x-p.w/2>=diceSupplyArea.x&&p.x+p.w/2<=diceSupplyArea.x+diceSupplyArea.w&&p.y-p.h/2>=diceSupplyArea.y&&p.y+p.h/2<=diceSupplyArea.y+diceSupplyArea.h));
for(const p of dice){assert.equal(p.physicalWidth,standardDieWorld);assert.equal(p.physicalHeight,standardDieWorld);assert.equal(p.physicalDepth,standardDieWorld);assert.deepEqual([p.w,p.h],diceReserveDisplaySize);assert.ok(p.w<29&&p.h<35);}
const leaders=list.filter(p=>/^leader-(purple|blue|green|yellow|white)$/.test(p.asset));assert.equal(leaders.length,45);for(const color of leaderSupplyColors)assert.equal(leaders.filter(p=>p.asset==='leader-'+color).length,9);
for(const p of leaders){assert.equal(p.physicalWidth,mmToWorld(8));assert.equal(p.physicalHeight,mmToWorld(15.5));assert.equal(p.physicalDepth,mmToWorld(8));assert.deepEqual([p.w,p.h],leaderDisplaySize);assert.ok(p.projection==='sprite'&&p.x-p.w/2>=leaderSupplyArea.x&&p.x+p.w/2<=leaderSupplyArea.x+leaderSupplyArea.w&&p.y-p.h/2>=leaderSupplyArea.y&&p.y+p.h/2<=leaderSupplyArea.y+leaderSupplyArea.h);}
assert.ok(stats.fixedDetailBytes<=512*1024);const probe=leaders[0];assert.equal(world.move(probe.id,{x:probe.x+2,y:probe.y+2}).ok,true);assert.equal(world.undo(),true);
const root=resolve('src'),server=createServer((req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep))throw Error('path');const data=readFileSync(p);res.setHeader('Content-Type',({'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'})[extname(p)]||'application/octet-stream');res.end(data)}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const out='production-evidence-results/dice-supply';mkdirSync(out,{recursive:true});let browser;const evidence=[];
try{
 browser=await chromium.launch({headless:true});
 for(const [width,height,dpr] of [[390,844,2],[1280,900,1]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(/(?:dice-supply-(?:masters|tray)|leader-(?:masters|supply-tray))\.svg$/.test(r.url()))requests.push([r.url().split('/').at(-1),r.status()])});
  await page.goto('http://127.0.0.1:'+server.address().port+'/games/andromedas-edge/table.html');
  await page.locator('#dice-supply-shortcut:enabled').waitFor({timeout:30000});
  await page.waitForFunction(()=>{const d=document.querySelector('#status').dataset;return +d.assetsReady===+d.assetsTotal&&+d.assetsTotal>0&&+d.assetsFailed===0},{},{timeout:45000});
  await page.locator('#dice-supply-shortcut').click();
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const data=await page.evaluate(()=>{const c=document.querySelector('#table'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;const colors={purple:0,blue:0,green:0,yellow:0,brown:0};for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2];if(r>45&&r>g+15&&b>g+15)colors.purple++;if(b>70&&b>r+25&&g>r+18)colors.blue++;if(g>65&&g>r+15&&g>b+15)colors.green++;if(r>120&&g>85&&r>g&&g>b+30)colors.yellow++;if(r>65&&r>g+20&&g>b+15)colors.brown++;}return {colors,plane:c.dataset.planeRender,assets:{...document.querySelector('#status').dataset}}});
  assert.ok(Object.values(data.colors).every(n=>n>20),JSON.stringify(data));assert.equal(errors.length,0,errors.join(';'));assert.ok(requests.some(([n,s])=>n==='dice-supply-masters.svg'&&s===200));assert.ok(requests.some(([n,s])=>n==='dice-supply-tray.svg'&&s===200));
  const file='supply-'+width+'-'+dpr+'.png';await page.screenshot({path:out+'/'+file});
  evidence.push({width,height,dpr,...data,requests,file,sha256:createHash('sha256').update(readFileSync(out+'/'+file)).digest('hex')});
  // Direct navigation works both from header and the existing menu.
  await page.locator('#all-functions').click();await page.locator('#dice-supply').click();assert.equal(await page.locator('#function-panel').isVisible(),false);
  await page.locator('#all-functions').click();await page.locator('#leader-supply').click();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const leaderPixels=await page.evaluate(()=>{const c=document.querySelector('#table'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let purple=0,blue=0,green=0,yellow=0,white=0;for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2];if(r>65&&r>g+30&&b>g+20)purple++;if(b>100&&g>100&&b>r+35&&g>r+35)blue++;if(g>100&&g>r+20&&g>b+35)green++;if(r>155&&g>120&&r>g&&g>b+50)yellow++;if(r>175&&g>175&&b>175&&Math.max(r,g,b)-Math.min(r,g,b)<20)white++;}return {purple,blue,green,yellow,white};});assert.ok(Object.values(leaderPixels).every(n=>n>30),JSON.stringify(leaderPixels));assert.ok(requests.some(([n,s])=>n==='leader-masters.svg'&&s===200));assert.ok(requests.some(([n,s])=>n==='leader-supply-tray.svg'&&s===200));assert.equal(errors.length,0,errors.join(';'));const leaderFile='leader-'+width+'-'+dpr+'.png';await page.screenshot({path:out+'/'+leaderFile});evidence.at(-1).leader={pixels:leaderPixels,file:leaderFile,sha256:createHash('sha256').update(readFileSync(out+'/'+leaderFile)).digest('hex')};await page.close();
 }
 writeFileSync(out+'/manifest.json',JSON.stringify({status:'automated-board-supply-render-pass',stats,scale:{sideMm:standardDieMm,sideWorld:standardDieWorld,displayWorld:diceReserveDisplaySize},evidence,limits:['36 example reserve objects, white expansion reference; not a selected-edition setup','Visual human/device review pending']},null,2));
 console.log(JSON.stringify({stats,scale:{sideMm:standardDieMm,sideWorld:standardDieWorld,displayWorld:diceReserveDisplaySize},screens:evidence.map(({width,height,dpr,colors,assets,leader})=>({width,height,dpr,colors,assets,leader}))}));
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
