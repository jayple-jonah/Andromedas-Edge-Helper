import { chromium } from 'playwright';
import { PNG } from 'pngjs';
function metrics(a,b){if(a.width!==b.width||a.height!==b.height)return {sameDimensions:false,pass:false};let changed=0,max=0,sum=0;for(let i=0;i<a.data.length;i+=4){let diff=0;for(let k=0;k<4;k++){const d=Math.abs(a.data[i+k]-b.data[i+k]);diff=Math.max(diff,d);sum+=d}if(diff)changed++;max=Math.max(max,diff)}const pixels=a.width*a.height;return {sameDimensions:true,pixels,changed,maxChannelDelta:max,meanRGBA:sum/(pixels*4),pass:max<=1&&changed/pixels<=0.0001}}
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const url=process.env.BGH_LAB_URL || 'https://14589627.bgh-lab.pages.dev/ae-launch';
if(!/^https:\/\/[a-z0-9-]+\.bgh-lab\.pages\.dev\/ae-launch$/.test(url)&&url!=='https://bgh-lab.pages.dev/ae-launch')throw Error('Unexpected lab URL');
await mkdir('browser-results',{recursive:true});
const browser=await chromium.launch({headless:true});
const reports=[];
const hash=b=>createHash('sha256').update(b).digest('hex');
try{
 for(const viewport of [{width:390,height:844},{width:1280,height:900}]){
  const name=viewport.width===390?'mobile-layout':'desktop-layout',ctx=await browser.newContext({viewport,deviceScaleFactor:1,acceptDownloads:true});
  const page=await ctx.newPage(),errors=[],requests=[],report={name,viewport,url,errors,requests,visual:[],checks:[]};reports.push(report);
  const check=(ok,label)=>{report.checks.push({label,ok:!!ok});if(!ok)throw Error(label)};
  page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>requests.push({url:r.url().slice(0,250),error:r.failure()?.errorText}));
  try{
   await page.goto(url,{waitUntil:'domcontentloaded',timeout:25000});
   await page.locator('#verify:enabled').waitFor({timeout:25000});
   const root=page.locator('#mount .ae-launch-film');
   check(await root.count()===1,'launch root exists');
   const initial=await root.evaluate(n=>n.__labCapture());
   await page.locator('#verify').click();
   await page.locator('#verify-save:enabled').waitFor({timeout:100000});
   const downloadPromise=page.waitForEvent('download');
   await page.locator('#verify-save').click();
   const download=await downloadPromise, path='browser-results/'+name+'-checks.json';
   await download.saveAs(path);
   const result=JSON.parse(await readFile(path,'utf8'));report.browserCheck=result;
   const restored=await root.evaluate(n=>n.__labCapture());
   check(restored.index===initial.index&&restored.selected===initial.selected&&restored.sharedMode===initial.sharedMode&&restored.paint===initial.paint&&restored.ships===initial.ships,'state restored');
   if(result.error)throw Error(result.error);
   // Continue with representative pixel comparison even if browser self-check reports differences.
   for(const idx of Array.from({length:14},(_,i)=>i)){
    for(const stage of ['mid','end']){
     const shot=async optimized=>{
      await root.evaluate((n,{idx,stage,optimized})=>{n.__labChoose(idx);n.__labSeek(0);n.__labSetMode(optimized);n.__labSetPaintMode(optimized);n.__labSeek(stage==='end'?n.__labDuration():Math.round(n.__labDuration()/2))},{idx,stage,optimized});
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
      return root.screenshot({animations:'disabled',timeout:15000});
     };
     const a=await shot(false),b=await shot(true),same=a.equals(b);
     await writeFile('browser-results/'+name+'-'+idx+'-'+stage+'-baseline.png',a);
     if(!same)await writeFile('browser-results/'+name+'-'+idx+'-'+stage+'-optimized.png',b);
     report.visual.push({idx,stage,same,baseline:hash(a),optimized:hash(b),metrics:metrics(PNG.sync.read(a),PNG.sync.read(b))});
    }
   }
   check(result.rows?.length===14&&!result.aborted&&result.failures?.length===0,'all browser checks passed');
   report.strictScreenshotPass=report.visual.every(x=>x.same);
   check(report.visual.every(x=>x.metrics.pass),'all scene pixel tolerance gate');
   check(requests.length===0,'no failed requests');
   check(errors.length===0,'no uncaught browser errors');
   // Desktop Chromium performance sample, never physical phone approval.
   await root.evaluate(n=>{n.__labChoose(8);n.__labSeek(0)});
   const perf=[];for(let rep=0;rep<3;rep++){
    await page.locator('#bench').click();
    await page.locator('#bench:enabled').waitFor({timeout:30000});
    const promise=page.waitForEvent('download',{timeout:10000});await page.locator('#bench-save').click();const d=await promise;const path='browser-results/'+name+'-perf-'+rep+'.json';await d.saveAs(path);const data=JSON.parse(await readFile(path,'utf8'));check(data.results?.length===2&&data.results.every(r=>r.samples===120&&!r.aborted),'benchmark complete '+rep);perf.push(data.results.map(r=>({mode:r.mode,cpuP95:r.cpuP95,frameP95:r.frameP95,styleWrites:r.style.writes})));
   }report.performance=perf;
   check(errors.length===0&&requests.length===0,'no errors after benchmarks');
  }catch(e){report.error=e.message;await page.screenshot({path:'browser-results/'+name+'-failure.png',fullPage:true,timeout:8000}).catch(()=>{})}
  finally{await ctx.close()}
 }
}finally{await browser.close();await writeFile('browser-results/report.json',JSON.stringify(reports,null,2));console.log('BGH_BROWSER_RESULT '+JSON.stringify(reports.map(r=>({name:r.name,error:r.error,checks:r.checks,sceneCount:r.browserCheck?.rows?.length,failures:r.browserCheck?.failures?.slice(0,20),assets:r.browserCheck?.assets?.failed,strictScreenshotPass:r.strictScreenshotPass,visual:r.visual.map(v=>({idx:v.idx,stage:v.stage,same:v.same,metrics:v.metrics})),performance:r.performance,pageErrors:r.errors,requestFailures:r.requests.slice(0,10)}))))}
if(reports.some(r=>r.error||r.checks.some(c=>!c.ok)))process.exitCode=1;
