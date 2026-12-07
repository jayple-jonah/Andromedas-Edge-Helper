// Existing dice-tray renderer: source-referenced player resin candidate.
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {chromium} from 'playwright';
import {playerDieMesh,dicePose,upwardFace,diceDuration,dicePalettes,resolveDicePalette} from '../src/games/andromedas-edge/dice-tray-presentation.mjs';
import {standardDieWorld,standardDieMm} from '../src/games/andromedas-edge/art/physical-scale.mjs';
assert.equal(standardDieMm,12);
const out='production-evidence-results/dice';mkdirSync(out,{recursive:true});
assert.deepEqual(Object.keys(dicePalettes),['purple','blue','green','yellow','white','raider']);assert.equal(resolveDicePalette('invalid'),dicePalettes.purple);assert.equal(resolveDicePalette('blue',true),dicePalettes.raider);
assert.equal(playerDieMesh.length,54);assert.equal(playerDieMesh.filter(q=>q.flat).length,6);
for(const q of playerDieMesh){assert.ok(Math.abs(Math.hypot(...q.normal)-1)<1e-9);assert.ok(q.p.every(v=>v.every(n=>Number.isFinite(n)&&Math.abs(n)<=1.000000001)));}
const state={count:6,target:4,values:[1,2,3,4,5,6]},replay={before:Array(6).fill(null),after:state.values,indices:[0,1,2,3,4,5]};
const finished=dicePose(state,replay,diceDuration);
assert.deepEqual(finished.map(d=>upwardFace(d.rx,d.ry,d.rz)),state.values);assert.ok(finished.every(d=>Math.abs(d.z-standardDieWorld/2-1.2)<1e-8));
for(const t of [0,100,500,1000,1650])assert.ok(dicePose(state,replay,t).every(d=>[d.x,d.y,d.z,d.rx,d.ry,d.rz].every(Number.isFinite)));
const path='src/games/andromedas-edge/dice-tray-presentation.mjs',bytes=readFileSync(path);
const server=createServer((req,res)=>{if(req.url==='/dice.mjs'){res.setHeader('Content-Type','text/javascript');res.end(bytes);}else if(req.url==='/art/physical-scale.mjs'){res.setHeader('Content-Type','text/javascript');res.end(readFileSync('src/games/andromedas-edge/art/physical-scale.mjs'));}else{res.setHeader('Content-Type','text/html; charset=utf-8');res.end('<!doctype html><html lang="ko"><meta charset="utf-8"><body style="margin:0;background:#152126;color:white"><canvas id="c"></canvas></body></html>');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;const results=[];
try{
 browser=await chromium.launch({headless:true});
 for(const [width,height] of [[390,844],[1280,900]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const data=await page.evaluate(async({width,height,state,replay})=>{
   const {drawDiceTray,diceDuration}=await import('/dice.mjs');const c=document.querySelector('#c');c.width=width;c.height=height;
   const ctx=c.getContext('2d'),s=Math.min((width-20)/600,1.6),project=p=>({x:10+(p.x-1780)*s,y:40+(p.y-910)*s*Math.sin(65*Math.PI/180)});
   const paint=(t,raider=false,color='purple')=>{ctx.clearRect(0,0,width,height);drawDiceTray(ctx,project,state,replay,t,{title:raider?'약탈자':'플레이어',raider,color});return ctx.getImageData(0,0,width,height).data;};
   let a=paint(500),moving=a.some((v,i)=>i%4===3&&v>0);a=paint(diceDuration);
   const purple=Array.from({length:a.length/4},(_,j)=>j*4).reduce((n,i)=>n+Number(a[i]>40&&a[i+2]>a[i+1]+12&&a[i]>a[i+1]+15&&a[i+3]>0),0);
   const white=Array.from({length:a.length/4},(_,j)=>j*4).reduce((n,i)=>n+Number(a[i]>180&&a[i+1]>180&&a[i+2]>175&&a[i+3]>0),0);
   const palettes=['purple','blue','green','yellow','white','raider'];const images=[];for(const color of palettes){paint(500,color==='raider',color);paint(diceDuration,color==='raider',color);images.push(c.toDataURL());}paint(diceDuration);return {moving,purple,white,distinctPalettes:new Set(images).size};
  },{width,height,state,replay});
  assert.ok(data.moving&&data.purple>50&&data.white>20&&data.distinctPalettes===6);assert.equal(errors.length,0,errors.join(';'));
  const file='dice-'+width+'.png';await page.screenshot({path:out+'/'+file});results.push({width,height,...data,file,sha256:createHash('sha256').update(readFileSync(out+'/'+file)).digest('hex')});await page.close();
 }
 writeFileSync(out+'/manifest.json',JSON.stringify({status:'automated-candidate-render-pass',asset:{path,blob:createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')},results,limitations:['Isolated renderer capture, not full game board screenshot','Product photo visual comparison and exact dimensions remain pending','Six candidate palettes; white expansion pip colors not physically confirmed','Roll rules unchanged']},null,2));
 console.log('Player dice mesh, all six settled values and actual candidate renders passed');
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
