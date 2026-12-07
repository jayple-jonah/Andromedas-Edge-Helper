import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import './test-ship-hulls.mjs';
import './test-ship-relief.mjs';
import './test-ship-bake.mjs';
import './test-component-bake.mjs';
import './test-development-mount.mjs';
import './test-ae-setup-checkpoint.mjs';
import './test-ae-setup-region-deck.mjs';
import './test-ae-table-search.mjs';
import './test-ae-printed-reference.mjs';
import './test-ae-flow-reference.mjs';
import './test-resource-trays.mjs';
import './test-example-stacks.mjs';
import './test-dawn-reference.mjs';
import './test-dawn-discard.mjs';
import './test-ae-launch-practice.mjs';
import './test-ae-launch-range.mjs';
import './test-event-catalog.mjs';
import './test-ae-setup-map-guide.mjs';
import './test-miniature-zoom-demand.mjs';
import './test-surface-zoom-cache.mjs';
import {makePhysicalTable,physicalAreas} from '../src/games/andromedas-edge/physical-table.mjs';
import {lessonLayout} from '../src/games/andromedas-edge/art/physical-scale.mjs';
import {createPerspectiveBoardView} from '../src/engine/perspective-board-view.mjs';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=resolve('src'),server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep))throw Error('path');const data=await readFile(p);res.setHeader('Content-Type',({'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'})[extname(p)]||'application/octet-stream');res.end(data)}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;const rows=[];await mkdir('physical-results',{recursive:true});
try{
 browser=await chromium.launch({headless:true});
 for(const [width,height,dpr] of [[390,844,1],[390,844,2],[1280,900,1],[1280,900,2]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'||m.text().includes('surface detail fallback'))errors.push(m.text())});
  await page.addInitScript(()=>{
   const nativeFrame=window.requestAnimationFrame.bind(window),queued=[];
   window.requestAnimationFrame=fn=>window.deferBoardFrames?(queued.push(fn),-queued.length):nativeFrame(fn);
   window.flushBoardFrames=()=>{window.deferBoardFrames=false;for(const fn of queued.splice(0))nativeFrame(fn);return new Promise(resolve=>nativeFrame(()=>nativeFrame(resolve)))};
   window.detailDraws=[];const original=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==='table'&&im instanceof HTMLCanvasElement&&args.length===4)window.detailDraws.push([im.width,im.height,...args]);return original.call(this,im,...args)}});
  await page.goto('http://127.0.0.1:'+server.address().port+'/games/andromedas-edge/table.html');
  await page.locator('#all-functions').click();
  try{await page.locator('#station:enabled').waitFor({timeout:30000})}catch(e){throw Error('physical table startup: '+await page.locator('#status').innerText()+'; '+errors.join('; '),{cause:e})}
  const canvas=page.locator('#table'),rect=await canvas.boundingBox(),depth=Math.sin(65*Math.PI/180);
  assert.equal(await canvas.getAttribute('data-view-elevation'),'65');
  assert.equal(await canvas.getAttribute('data-view-projection'),'perspective');
  await page.waitForFunction(()=>['gpu-continuous','canvas-exact'].includes(document.querySelector('#table').dataset.planeRender));
  const planeMode=await canvas.getAttribute('data-plane-render');
  const pv=createPerspectiveBoardView({width:Math.round(rect.width*dpr),height:Math.round(rect.height*dpr),elevation:65,minZoom:.05,maxZoom:4});
  const screenAt=(c,x,y)=>{const p=pv.screen(c,{x,y});return {x:rect.x+p.x*rect.width/pv.width,y:rect.y+p.y*rect.height/pv.height}};
  // Compare actual raster of a straight diagonal to projected source coordinates, on GPU and forced Canvas fallback.
  const lineChecks=await page.evaluate(async()=>{const {createPerspectiveBoardView}=await import('/engine/perspective-board-view.mjs');const {createContinuousPlanePass}=await import('/engine/continuous-plane.mjs');const v=createPerspectiveBoardView({width:420,height:380,elevation:65,minZoom:.05,maxZoom:4});const c={x:0,y:0,z:1.15},r={x:0,y:0,w:270,h:250,angle:.12};const source=document.createElement('canvas');source.width=270;source.height=250;const s=source.getContext('2d');s.fillStyle='#fff';s.fillRect(0,0,270,250);s.strokeStyle='#000';s.lineWidth=4;s.beginPath();s.moveTo(10,10);s.lineTo(260,240);s.stroke();const results=[];for(const forceCanvas of [false,true]){const dst=document.createElement('canvas');dst.width=420;dst.height=380;const ctx=dst.getContext('2d'),pass=createContinuousPlanePass(v,{forceCanvas});pass.begin();pass.draw(ctx,c,r,source);const data=ctx.getImageData(0,0,420,380).data;let misses=0;for(let i=1;i<40;i++){const t=i/40,dx=10+250*t-135,dy=10+230*t-125,p=v.screen(c,{x:dx*Math.cos(r.angle)-dy*Math.sin(r.angle),y:dx*Math.sin(r.angle)+dy*Math.cos(r.angle)});let found=false;for(let yy=-2;yy<=2;yy++)for(let xx=-2;xx<=2;xx++){const k=(Math.round(p.y+yy)*420+Math.round(p.x+xx))*4;if(data[k]<80&&data[k+3]>200)found=true}if(!found)misses++}results.push({forceCanvas,misses,...pass.stats()});pass.dispose()}return results});
  assert.ok(lineChecks.every(x=>x.misses===0),'continuous projected line pixels');rows.push({width,height,dpr,target:'continuous-plane-lines',lineChecks});
  // Reserve ships are distinct; launch-bay ships intentionally overlap.
  await page.locator('#supply').click();await page.waitForTimeout(200);
  const areaPose=r=>({x:r.x+r.w/2,y:r.y+r.h/2,z:pv.fitZoom(r)});
  const actual=makePhysicalTable().world.displayList();
  const spriteAt=(camera,item)=>{const p=pv.spritePose(item,camera);return {x:rect.x+p.x*rect.width/pv.width,y:rect.y+p.y*rect.height/pv.height}};
  const camera=areaPose(physicalAreas.supply),item=id=>actual.find(r=>r.id===id);
  // Capture the actual on-board ships before any interaction can change placement.
  await page.screenshot({path:'physical-results/'+width+'-'+dpr+'-ship-hulls.png'});
  if(width===390&&dpr===1){
   const compare=await browser.newPage({viewport:{width:1024,height:660},deviceScaleFactor:1});
   await compare.goto('http://127.0.0.1:'+server.address().port+'/games/andromedas-edge/table.html');
   const pixels=await compare.evaluate(async()=>{
    const base='/games/andromedas-edge/art/',[original,updated]=await Promise.all(['ship-masters.svg','ship-relief-v2.svg'].map(f=>fetch(base+f).then(r=>{if(!r.ok)throw Error(f);return r.text()})));
    document.body.innerHTML='';document.body.style.cssText='display:block;margin:0;background:#172b31;color:#e8f5ef;font:15px sans-serif';
    const {shipHullMetrics,shipReliefMetrics}=await import(base+'miniature-scale.mjs');
    const ids=['transport','fighter','science','cruiser'],labels=['수송선','전투기','과학선','중순양함'];
    const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=660;document.body.append(sheet);
    const ctx=sheet.getContext('2d');ctx.fillStyle='#172b31';ctx.fillRect(0,0,1024,660);ctx.fillStyle='#e8f5ef';ctx.font='20px sans-serif';
    ctx.fillText('기존 윗면',24,30);ctx.fillText('규칙서 기반 입체 구조',24,350);
    const parse=(text,id)=>{const def=text.match(/<defs>([\s\S]*?)<\/defs>/)[1],s=[...def.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">[\s\S]*?<\/symbol>/g)].find(m=>m[1]===id);const shared=def.replace(/<symbol\b[\s\S]*?<\/symbol>/g,''),[x,y,w,h]=s[2].split(/\s+/).map(Number);return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+s[2]+'"><defs>'+shared+s[0]+'</defs><use href="#'+id+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/></svg>'};
    const result=[];
    for(const [i,id] of ids.entries()){
     const m=shipHullMetrics(id),sym='ship-'+(i+1),w=180,oldH=w*m.vh/m.vw,newH=w*shipReliefMetrics(id).vh/shipReliefMetrics(id).vw,scale=Math.min(1,238/newH),dw=w*scale;
     for(const [j,source,h] of [[0,original,oldH],[1,updated,newH]]){
      const im=new Image(),url=URL.createObjectURL(new Blob([parse(source,sym)],{type:'image/svg+xml'}));im.src=url;await im.decode();
      const x=i*256+(256-dw)/2,y=52+j*320;ctx.drawImage(im,x,y,dw,h*scale);URL.revokeObjectURL(url);ctx.fillStyle='#e8f5ef';ctx.font='17px sans-serif';ctx.fillText(labels[i],i*256+24,302+j*320);
      if(j===1){const data=ctx.getImageData(Math.round(x),Math.round(y),Math.floor(dw),Math.floor(h*scale)).data;result.push({id,painted:data.filter((_,k)=>k%4===3).length})}
     }
    }return result;
   });
   assert.equal(pixels.length,4);
   await compare.screenshot({path:'physical-results/ship-hull-comparison.png'});
   await compare.close();
  }
  const a=spriteAt(camera,item('transport-4')),b=spriteAt(camera,item('transport-5'));
  await page.mouse.move(a.x,a.y);await page.mouse.down();await page.waitForTimeout(340);await page.mouse.move(b.x,b.y,{steps:5});await page.mouse.up();
  await page.mouse.click(b.x,b.y);
  assert.equal(await page.locator('#candidate-list button').count(),2,'overlapping transport candidates');
  assert.ok((await page.locator('#candidate-list').innerText()).includes('수송선 4'));
  assert.ok((await page.locator('#candidate-list').innerText()).includes('수송선 5'));
  assert.ok(await page.locator('#piece-link').isVisible(),'anchored connector');
  const menuRect=await page.locator('#piece-menu').boundingBox();
  assert.ok(menuRect.x>=0&&menuRect.y>=0&&menuRect.x+menuRect.width<=width+1&&menuRect.y+menuRect.height<=height+1,'menu inside viewport');
  const lensVisible=await page.locator('#candidate-lens').isVisible();
  if(lensVisible)assert.ok(await page.locator('#candidate-lens').evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v!==0)),'lens rendered');
  await page.screenshot({path:'physical-results/'+width+'-'+dpr+'-precision.png'});
  await page.locator('#candidate-list button').filter({hasText:'수송선 4'}).click();
  assert.equal(await page.locator('#piece-name').innerText(),'수송선 4');
  assert.ok(await page.locator('#ship-reference').isVisible());
  assert.ok((await page.locator('#ship-reference').innerText()).includes('개척'));
  assert.ok((await page.locator('#ship-reference').innerText()).includes('기본 성능'));
  await page.locator('#ship-reference summary').click();
  assert.ok(await page.locator('#ship-reference details').evaluate(d=>d.open));
  assert.ok((await page.locator('#ship-reference').innerText()).includes('영구 개발 배정된 수송선'));
  await page.screenshot({path:'physical-results/'+width+'-'+dpr+'-ship-rule.png'});
  await page.keyboard.press('Escape');await page.locator('#undo').click();
  await page.mouse.click(a.x,a.y);assert.equal(await page.locator('#piece-name').innerText(),'수송선 4');
  assert.equal(await page.locator('#candidate-list button').count(),0);
  await page.keyboard.press('Escape');
  rows.push({width,height,dpr,target:'precision-pick',overlap:2,selection:'수송선 4',undo:true,lensVisible,anchorLink:true});
  // P1e: save exact station camera, visit supply and return, then restore bookmark.
  await page.locator('#all-functions').click();await page.locator('#view-name').fill('정거장 시험');await page.locator('#view-save').click();
  assert.ok((await page.locator('#view-list').innerText()).includes('정거장 시험'));
  await page.locator('#energy-supply').click();await page.locator('#view-back').click();
  await page.mouse.click(a.x,a.y);assert.equal(await page.locator('#piece-name').innerText(),'수송선 4');await page.keyboard.press('Escape');
  await page.locator('#all-functions').click();await page.locator('#board').click();await page.locator('#all-functions').click();await page.locator('#view-list button').filter({hasText:'정거장 시험'}).first().click();
  await page.mouse.click(a.x,a.y);assert.equal(await page.locator('#piece-name').innerText(),'수송선 4');await page.keyboard.press('Escape');
  assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('bgh.ae.physical-table.views.v1')).items.some(v=>v.label==='정거장 시험'&&v.pose.selection===null)));
  rows.push({width,height,dpr,target:'view-bookmarks',back:true,restore:true,saved:true});
  // P1c: same physical board, isolated manipulation lesson, then restore the prior station pose.
  await page.locator('#book-toggle').click();await page.locator('#book-menu [data-function="learn"]').click();
  const lc=areaPose(lessonLayout.focus),lessonItems=makePhysicalTable({lesson:true}).world.displayList();
  const la=spriteAt(lc,lessonItems.find(r=>r.id==='transport-1')),wrong=spriteAt(lc,lessonItems.find(r=>r.id==='transport-2'));
  const lb=screenAt(lc,lessonLayout.target.x,lessonLayout.target.y),bad=screenAt(lc,lessonLayout.target.x,lessonLayout.target.y+55);
  assert.ok(await page.locator('#practice-mark').isVisible());
  await page.mouse.click(wrong.x,wrong.y);
  if(await page.locator('#piece-menu').isVisible())await page.keyboard.press('Escape');
  assert.ok(await page.locator('#practice-mark').isVisible(),'lesson remains active after wrong target');
  await page.mouse.click(la.x,la.y);assert.ok((await page.locator('#practice-instruction').innerText()).includes('0.3초'));
  const drag=async(dest)=>{await page.mouse.move(la.x,la.y);await page.mouse.down();await page.waitForTimeout(340);await page.mouse.move(dest.x,dest.y,{steps:6});await page.mouse.up()};
  await drag(bad);assert.ok((await page.locator('#practice-feedback').innerText()).includes('연습 위치'));
  await drag(lb);assert.ok((await page.locator('#practice-feedback').innerText()).includes('조작 연습 완료'));
  await page.screenshot({path:'physical-results/'+width+'-'+dpr+'-practice.png'});
  if(!(await page.locator('#practice-exit').isVisible()))await page.locator('#practice-resume').click();
  await page.locator('#practice-info').click();assert.ok(await page.locator('#ship-reference').isVisible());await page.keyboard.press('Escape');
  if(!(await page.locator('#practice-exit').isVisible()))await page.locator('#practice-resume').click();
  await page.locator('#practice-exit').click();
  await page.mouse.click(a.x,a.y);assert.equal(await page.locator('#piece-name').innerText(),'수송선 4');
  await page.keyboard.press('Escape');
  rows.push({width,height,dpr,target:'placement-lesson',wrongDrop:true,complete:true,restored:true});
  // Source-backed isolated reactor example; reduced motion keeps the same committed reward.
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#book-toggle').click();await page.locator('#book-menu [data-function="reactor"]').click();
  if(!(await page.locator('#reactor-guide').isVisible()))await page.locator('#reactor-resume').click();
  assert.ok((await page.locator('#reactor-result').innerText()).includes('50개'));
  await page.locator('#reactor-activate').click();
  await page.waitForFunction(()=>document.querySelector('#reactor-result').textContent.includes('48개'));
  assert.equal(await page.locator('#reactor-activate').isDisabled(),true);
  assert.ok(await page.locator('#reactor-timeline').isVisible());
  await page.locator('#reactor-seek').evaluate(el=>{el.value='500';el.dispatchEvent(new Event('input',{bubbles:true}))});
  assert.ok((await page.locator('#reactor-result').innerText()).includes('50개'));
  await page.locator('#reactor-seek').evaluate(el=>{el.value='4601';el.dispatchEvent(new Event('input',{bubbles:true}))});
  assert.ok((await page.locator('#reactor-result').innerText()).includes('49개'));
  await page.locator('#reactor-seek').evaluate(el=>{el.value=el.max;el.dispatchEvent(new Event('input',{bubbles:true}))});
  assert.ok((await page.locator('#reactor-result').innerText()).includes('48개'));
  await page.locator('#reactor-replay').click();
  assert.ok((await page.locator('#reactor-result').innerText()).includes('48개'));
  await page.screenshot({path:'physical-results/'+width+'-'+dpr+'-reactor.png'});
  if(!(await page.locator('#reactor-guide').isVisible()))await page.locator('#reactor-resume').click();
  await page.locator('#reactor-exit').click();
  await page.emulateMedia({reducedMotion:'no-preference'});
  rows.push({width,height,dpr,target:'reactor-practice',reward:2,remaining:48,isolated:true,seek:[50,49,48],replay:true});
  // Shared stock now lives in dedicated trays. Use live physical area and item coordinates.
  for(const [area,expectedId,expectedName,expected] of [
   ['titanium-supply','titanium-tray','티타늄 공급처','트레이 잔량'],
   ['energy-supply','energy-tray','에너지 공급처','트레이 잔량'],
   ['developments','observatory-1','관측소 1','기존 개발 카드의 1회 능력'],
  ]){
   await page.locator('#all-functions').click();
   if(area==='developments')await page.evaluate(()=>{window.deferBoardFrames=true});
   await page.locator('#'+area).click();
   const pose=areaPose(physicalAreas[area]),piece=item(expectedId);
   const point=area==='developments'?spriteAt(pose,piece):screenAt(pose,piece.x-piece.w/2+piece.pickInset/2,piece.y);
   await page.mouse.click(point.x,point.y);
   assert.ok(await page.locator('#ship-reference').isVisible(),area+' reference visible');
   assert.equal(await page.locator('#piece-name').innerText(),expectedName);
   if(area==='developments'){
    await page.evaluate(()=>window.flushBoardFrames());
    assert.ok(await page.locator('#ship-reference').isVisible(),'observatory reference stays open after delayed camera paint');
   }
   assert.ok((await page.locator('#ship-reference').innerText()).includes(expected),area+' reference content');
   await page.keyboard.press('Escape');
   rows.push({width,height,dpr,target:area+'-reference',passed:true});
  }
  // Official setup order in a separate guide; opening and closing does not reshuffle.
  const openSetup=async()=>{await page.locator('#book-toggle').click();await page.locator('#book-menu [data-function="prepare"]').click()};
  const note=page.locator('#setup-draw-note'),tiles=page.locator('#setup-plan li');
  await openSetup();await page.locator('#setup-list').click();await page.locator('[data-setup-step="regions"]').click();await page.locator('#setup-region-draw summary').click();
  for(const [players,remaining,total] of [['2',11,10],['3',9,12],['4',7,14]]){
   await page.locator('#setup-players').selectOption(players);
   if(!await page.locator('#setup-region-draw').isVisible()){await page.locator('#setup-list').click();await page.locator('[data-setup-step="regions"]').click()}
   if(!await page.locator('#setup-shuffle').isVisible()&&await page.locator('#setup-restart').isVisible())await page.locator('#setup-restart').click();
   await page.locator('#setup-shuffle').click();assert.match(await note.innerText(),/뒷면 행성 15개/);
   assert.equal(await tiles.count(),0);assert.equal(await page.locator('#setup-reveal').isVisible(),false);
   await page.locator('#setup-mix').click();assert.match(await note.innerText(),new RegExp('남은 행성 '+remaining+'개 · 시작 더미 '+total+'개'));
   assert.equal(await tiles.count(),0);
   await page.locator('#setup-reveal').click();assert.equal(await tiles.count(),1);
   const first=await tiles.first().innerText();
   await page.locator('#setup-close').click();await openSetup();
   assert.deepEqual(await tiles.allTextContents(),[first]);
   for(let i=1;i<total;i++)await page.locator('#setup-reveal').click();
   assert.equal(await tiles.count(),total);assert.match(await note.innerText(),/시작 더미 0개/);
   assert.equal(await page.locator('#setup-reveal').isVisible(),false);
  }
  await page.locator('#setup-close').click();rows.push({width,height,dpr,target:'base-region-setup',players:[2,3,4],hidden:true,stepwise:true,retained:true});
  for(const target of ['board','station']){
   if(!(await page.locator('#function-panel').isVisible()))await page.locator('#all-functions').click();
   await page.locator('#'+target).click();await page.waitForTimeout(250);
   await page.mouse.move(rect.x+rect.width*.5,rect.y+rect.height*.4);
   await page.evaluate(()=>window.detailDraws=[]);await page.mouse.wheel(0,-1800);
   await page.waitForFunction(()=>Number(document.querySelector('#table').dataset.planeDetail)>0,{},{timeout:20000});
   const detailBytes=Number(await canvas.getAttribute('data-plane-detail-bytes'));
   assert.ok(detailBytes>0&&detailBytes<=4194304,'detail budget');
   assert.ok(Number(await canvas.getAttribute('data-plane-texture-bytes'))<=24*1024*1024,'plane texture budget');
   await canvas.screenshot({path:'physical-results/'+width+'-'+dpr+'-'+target+'.png'});
   rows.push({width,height,dpr,target,planeMode,detailBytes});
  }
  await page.locator('#book-toggle').click();assert.ok(await page.locator('#book-menu').isVisible());await page.locator('#hand-toggle').click();assert.ok(await page.locator('#hand-content').isVisible());assert.ok(!(await page.locator('#book-menu').isVisible()));await page.locator('#hand-close').click();assert.ok(!(await page.locator('#hand-content').isVisible()));
  await page.locator('#fit').click();await page.waitForTimeout(500);
  const frames=await canvas.evaluate(async c=>{const r=c.getBoundingClientRect(),rows=[];for(let i=0;i<8;i++){c.dispatchEvent(new WheelEvent('wheel',{clientX:r.left+r.width/2,clientY:r.top+r.height/2,deltaY:i%2?8:-8,bubbles:true,cancelable:true}));await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);rows.push({planes:+c.dataset.planeCount,copies:+c.dataset.planeCopies,uploads:+c.dataset.planeUploads,mode:c.dataset.planeRender})}return rows});
  if(frames.every(x=>x.mode==='gpu-continuous')){assert.ok(frames.every(x=>x.copies<x.planes/3),'batch copy count');assert.ok(frames.slice(2).reduce((n,x)=>n+x.uploads,0)<=2,'warm texture reuse')};rows.push({width,height,dpr,target:'warm-plane-cache',frames});
  await page.screenshot({path:'physical-results/'+width+'-'+dpr+'-65deg-full.png'});await page.locator('#undo').click();await page.locator('#redo').click();
  assert.equal(errors.length,0,errors.join('\n'));await page.close();
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));await writeFile('physical-results/report.json',JSON.stringify({rows,limits:'Headless Chromium: actual mount and detail draw, not human visual acceptance or physical device performance'},null,2))}
