import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=resolve('src'), server=createServer(async(req,res)=>{
 try{
  const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!path.startsWith(root+sep))throw Error('invalid path');
  const data=await readFile(path);
  res.setHeader('Content-Type',({'.mjs':'text/javascript','.html':'text/html','.svg':'image/svg+xml','.png':'image/png'})[extname(path)]||'application/octet-stream');
  res.end(data);
 }catch{res.statusCode=404;res.end()}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
let browser;
const output=[];let browserVersion=null;
const url='http://127.0.0.1:'+server.address().port+'/games/andromedas-edge/table.html';
const outDir=resolve('physical-results');
const methodology='Headless Chromium: software WebGL; navigation to first board draw submission, then 12 wheel events via requestAnimationFrame. Cold is first zoom after base assets load, repeat uses the same in-page cache. Milliseconds and backing pixels; no device or visual acceptance claims.';

try{
 const executablePath=process.env.AE_CHROMIUM_EXECUTABLE;
 browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 browserVersion=browser.version();
 for(const [width,height,dpr] of [[390,844,2],[1280,900,1]])for(const target of ['cruiser','raider-mortality-sphere-1','board-surface']){
 const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr});
 p.setDefaultTimeout(25000);const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(/fallback|failed assets/.test(m.text()))errors.push(m.text())});
 await p.route('**/table.html',async r=>{const v=await r.fetch();const html=(await v.text()).replace('ui.focus(areas.board);{const p=ui.assetProgress()','window.benchApp={ui,world};ui.focus(areas.board);{const p=ui.assetProgress()');if(!html.includes('window.benchApp'))throw Error('table hook');await r.fulfill({response:v,body:html})});
 await p.route('**/perspective-board-view.mjs',async r=>{const v=await r.fetch();const m=(await v.text()).replace('const refined=getDetail?.(r);','const refined=getDetail?.(r);window.__probe?.(r,im,refined,p.s);').replace('planes.draw(ctx,camera,r,im,getDetail?.(r)??null);','const detail=getDetail?.(r)??null;planes.draw(ctx,camera,r,im,detail);window.__probe?.(r,im,detail,camera.z);');if(!m.includes('window.__probe'))throw Error('draw hook');await r.fulfill({response:v,body:m})});
 await p.route('**/board-table.mjs',async r=>{
  const response=await r.fetch(),code=await response.text(),needle='renderer.draw(camera,items,{selection});';
  if(!code.includes(needle))throw Error('frame timing hook');
  await r.fulfill({response,body:code.replace(needle,'const renderStart=performance.now();'+needle+'window.activeProbe?.renderMs.push(performance.now()-renderStart);')});
 });
 await p.addInitScript(()=>{window.firstBoard=null;window.activeProbe=null;window.__probe=(r,im,detail,scale)=>{const now=performance.now();if(r.asset==='board'&&window.firstBoard===null)window.firstBoard=now;const a=window.activeProbe;if(!a||r.id!==a.target)return;const image=detail?.canvas??im,natural=Math.max(image.width,image.height);const projected=Math.round(Math.max(r.w,r.h)*scale);a.draws.push({t:now,s:scale,kind:detail?(detail.sprite?'sprite':'patch'):'base',natural,projected});}});
 await p.goto(url);
 await p.waitForFunction(()=>window.benchApp&&window.firstBoard!==null&&window.benchApp.ui.assetProgress().done);
 const result=await p.evaluate(async target=>{
 const {ui,world}=benchApp,canvas=document.querySelector('#table'),rect=canvas.getBoundingClientRect(),scale=canvas.width/rect.width;
 const item=world.displayList().find(a=>a.id===target);if(!item)throw Error('missing item '+target+' '+world.displayList().filter(i=>i.asset==='cruiser'||i.asset==='board-surface').map(i=>i.id));
 const assetProgress=ui.assetProgress();
 const setup=()=>ui.restoreCamera({x:item.x,y:item.y,zoomCss:(target==='board-surface'?.35:target.startsWith('raider')?.4:1.15)/scale});
 const delay=ms=>new Promise(r=>setTimeout(r,ms)),raf=()=>new Promise(requestAnimationFrame);
 const percentile=(xs,q)=>xs.length?[...xs].sort((a,b)=>a-b)[Math.min(xs.length-1,Math.ceil(xs.length*q)-1)]:null;
 const round=n=>n===null?null:Math.round(n*10)/10;
 const runs=[];
 for(const pass of ['cold','repeat']){
  window.activeProbe=null;setup();await delay(230);
  const rec={target,draws:[],renderMs:[]};window.activeProbe=rec;
  const frames=[],time0=performance.now();let lastWheel=time0;
  for(let k=0;k<12;k++){
    frames.push(await raf());
    lastWheel=performance.now();
    canvas.dispatchEvent(new WheelEvent('wheel',{clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2,deltaY:-(target==='board-surface'?220:target.startsWith('raider')?210:155),bubbles:true,cancelable:true}));
  }
  const duringInput=rec.renderMs.length;await delay(820);
  const draw=rec.draws,atFinal=draw.filter(x=>x.t>=lastWheel),final=atFinal.at(-1);
  const firstFull=target==='board-surface'?null:atFinal.find(x=>x.natural>=x.projected);
  const firstRefined=atFinal.find(x=>x.kind!=='base');
  const intervals=frames.slice(1).map((t,i)=>t-frames[i]);
  runs.push({pass,totalInputMs:round(lastWheel-time0),finalToFirstDraw:atFinal.length?round(atFinal[0].t-lastWheel):null,finalToDetail:round(firstRefined?firstRefined.t-lastWheel:null),finalToPixelCoverage:round(firstFull?firstFull.t-lastWheel:null),frameP95:round(percentile(intervals,.95)),drawCpuP95:round(percentile(rec.renderMs.slice(0,duringInput),.95)),planeMode:canvas.dataset.planeRender,drawCount:draw.length,final:final?{tier:final.kind,textureLongEdgePx:final.natural,wholeItemProjectedLongEdgePx:final.projected}:null});
 }
 window.activeProbe=null;return {firstBoardMs:round(window.firstBoard),assetProgress,runs};
 },target);
 output.push({target,width,height,dpr,...result,errors});console.log(JSON.stringify(output.at(-1)));
 if(errors.length||result.assetProgress.failed||result.runs.some(r=>!r.final))throw Error('zoom measurement incomplete');
 await p.close();
 }
}finally{await browser?.close();await new Promise(ok=>server.close(ok));await mkdir(outDir,{recursive:true});await writeFile(resolve(outDir,'zoom-measurements.json'),JSON.stringify({methodology,browserVersion,rows:output},null,2)+'\n')}
