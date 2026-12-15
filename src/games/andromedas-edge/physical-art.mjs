import {createSurfaceDetail} from './surface-detail.mjs';
import {createAssetProvider} from '../../engine/asset-provider.mjs';
// Rasterize each actual component once per declared size, then share across every instance.
// Source masters remain independently editable SVG.
import {selectPbr65Assets} from './pbr65-assets.mjs';
import {raiderGeometry} from './raider-catalog.mjs';
async function fetchArt(url,type){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);try{const r=await fetch(String(url),{signal:controller.signal});if(!r.ok)throw Error('asset '+r.status+' '+url);return await r[type]()}finally{clearTimeout(timer)}}
async function decodeBake(url,loadBlob=u=>fetchArt(u,'blob')){const blob=await loadBlob(url);if(typeof createImageBitmap==='function')return createImageBitmap(blob);const u=URL.createObjectURL(blob);try{const im=new Image();im.src=u;await im.decode();return im}finally{URL.revokeObjectURL(u)}}
// Encoded bytes only; decoded bitmap lifetime is independent. Bound the
// optional session cache so repeated closeups do not require another fetch.
export function createEncodedArtCache({budget=2*1024*1024,load=url=>fetchArt(url,'blob')}={}){
 if(!Number.isSafeInteger(budget)||budget<0)throw Error('invalid encoded art budget');
 const ready=new Map(),pending=new Map();let bytes=0,closed=false,hits=0,loads=0,evictions=0;
 function get(url){
  if(closed)return Promise.reject(Error('encoded art cache disposed'));
  const key=String(url),old=ready.get(key);
  if(old){hits++;ready.delete(key);ready.set(key,old);return Promise.resolve(old)}
  if(pending.has(key)){hits++;return pending.get(key)}
  loads++;const p=Promise.resolve().then(()=>load(url)).then(blob=>{
   if(!closed&&Number.isSafeInteger(blob?.size)&&blob.size>0&&blob.size<=budget){
    for(const [k,b] of ready){if(bytes+blob.size<=budget)break;ready.delete(k);bytes-=b.size;evictions++}
    ready.set(key,blob);bytes+=blob.size;
   }return blob;
  }).finally(()=>pending.delete(key));
  pending.set(key,p);return p;
 }
 return {get,stats:()=>({bytes,budget,hits,loads,evictions,entries:ready.size,pending:pending.size}),dispose(){closed=true;ready.clear();pending.clear();bytes=0}};
}
// Each shared atlas is retained only until its last declared consumer
// finishes cropping, not until unrelated PNG/SVG assets finish loading.
export function createTransientAtlasPool(ids,assets,decode=decodeBake){
 const remaining=new Map(),entries=new Map();let closed=false;
 for(const id of new Set(ids)){const a=assets[id];if(!a?.bakeFrame||a.directBake)continue;const key=String(a.url);remaining.set(key,(remaining.get(key)||0)+1)}
 function get(url){
  if(closed)return Promise.reject(Error('atlas pool disposed'));
  const key=String(url);if(!entries.has(key))entries.set(key,Promise.resolve().then(()=>decode(url)));return entries.get(key);
 }
 function release(url){
  const key=String(url),n=remaining.get(key);if(!n)return;
  if(n>1){remaining.set(key,n-1);return}
  remaining.delete(key);const p=entries.get(key);entries.delete(key);if(p)p.then(im=>im.close?.(),()=>{});
 }
 return {get,release,stats:()=>({atlases:entries.size,remaining:remaining.size}),dispose(){closed=true;remaining.clear();for(const p of entries.values())p.then(im=>im.close?.(),()=>{});entries.clear()}};
}
function isolateSvgSymbol(svg,svgAsset,width,height){
  if(svgAsset.symbol){const def=svg.match(/<defs>([\s\S]*?)<\/defs>/)?.[1],symbols=[...(def||'').matchAll(/<symbol\s+id="([^"]+)"\s+viewBox="([^"]+)">[\s\S]*?<\/symbol>/g)],symbol=symbols.find(s=>s[1]===svgAsset.symbol);if(!symbol)throw Error('symbol '+svgAsset.symbol+' missing');
   const shared=def.replace(/<symbol\b[\s\S]*?<\/symbol>/g,''),[x,y,w,h]=symbol[2].split(/\s+/).map(Number);
   svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="'+symbol[2]+'"><defs>'+shared+symbol[0]+'</defs><use href="#'+svgAsset.symbol+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/></svg>';
  }
 return svg;
}

// Only reduce resident raster resolution when the compact inventory would
// otherwise prevent the entire table from opening. Preserve SVG/bake sources,
// world geometry, reference faces, core board textures and detail reserves.
export function fitCompactBaseBudget(ids,assets,budget=32*1024*1024){
 const unique=[...new Set(ids)],bytes=a=>a.width*a.height*4;
 const total=()=>unique.filter(id=>assets[id]?.cacheTier!=='detail-resident').reduce((n,id)=>n+bytes(assets[id]),0);
 const before=total();let current=before;
 if(current<=budget||!unique.some(id=>id.startsWith('compact-')))return {assets,before,after:current,adjusted:[]};
 const result={...assets},adjusted=[];
 const eligible=unique.filter(id=>{const a=assets[id];return a?.cacheTier!=='detail-resident'&&id.startsWith('compact-')&&Math.max(a.width,a.height)>180&&!a.bakeFrame;});
 const region=unique.filter(id=>{const a=assets[id];return a?.cacheTier!=='detail-resident'&&a.detailPlane&&/^(planet-|base-|quasar-|vortex-)/.test(id)&&Math.max(a.width,a.height)>240;});
 for(const [rows,min] of [[eligible,180],[region,240]]){
  if(current<=budget)break;
  for(const id of rows.sort((a,b)=>bytes(result[b])-bytes(result[a])||a.localeCompare(b))){
   if(current<=budget)break;
   const a=result[id],long=Math.max(a.width,a.height),floor=Math.min(long,min);
   const scale=Math.max(floor/long,Math.sqrt(Math.max(0,(bytes(a)-(current-budget))/bytes(a))));
   const width=Math.max(1,Math.floor(a.width*scale)),height=Math.max(1,Math.floor(a.height*scale));
   if(width===a.width&&height===a.height)continue;
   result[id]={...a,width,height};current-=bytes(a)-bytes(result[id]);adjusted.push({id,width,height});
  }
 }
 return {assets:result,before,after:current,adjusted};
}

export async function preparePhysicalArt(ids,assets,{material='original',progressive=false,optimized=true,highDetail=false}={}){
 if(material==='pbr65')assets=selectPbr65Assets(assets,import.meta.url,{optimized,highDetail});
 else if(material!=='original')throw Error('unknown miniature material');
 const fitted=fitCompactBaseBudget(ids,assets);assets=fitted.assets;
 const texts=new Map(),encoded=createEncodedArtCache(),atlases=createTransientAtlasPool(ids,assets);
 const failedOptimized=new Set();
 async function decodeDirect(url,originalUrl){
  if(!originalUrl)return decodeBake(url,encoded.get);
  const key=String(url);if(failedOptimized.has(key))return decodeBake(originalUrl,encoded.get);
  try{return await decodeBake(url,encoded.get)}catch(e){failedOptimized.add(key);return decodeBake(originalUrl,encoded.get)}
 }
 // Reserve static dice from the existing 8 MiB detail envelope, never enlarge total decoded budgets.
 const fixedDetailBytes=[...new Set(ids)].filter(id=>assets[id]?.cacheTier==='detail-resident').reduce((n,id)=>n+assets[id].width*assets[id].height*4,0);
 if(fixedDetailBytes>512*1024)throw Error('fixed detail reserve exceeds 512 KiB cap');
 const warm=createWarmRaiderCache(ids,assets,{budget:8*1024*1024-fixedDetailBytes}),raiders=createRaiderDetail({assets,source,warm,decodeDirect});
 async function loadBake(a,signal,id){
  const f=a.bakeFrame;let im,c,b;
  try{im=await (a.directBake?decodeDirect(a.url,a.originalBakeUrl):atlases.get(a.url));if(signal.aborted)throw Error('asset cancelled');if(f.x<0||f.y<0||f.x+f.w>im.width||f.y+f.h>im.height)throw Error('baked frame outside atlas');
   c=document.createElement('canvas');c.width=a.width;c.height=a.height;const ctx=c.getContext('2d');if(!ctx)throw Error('Canvas unavailable');ctx.imageSmoothingQuality='high';ctx.drawImage(im,f.x,f.y,f.w,f.h,0,0,a.width,a.height);
   if(typeof createImageBitmap==='function')b=await createImageBitmap(c);if(signal.aborted){b?.close();throw Error('asset cancelled')}if(a.directBake)warm.seed(id,im,f);return {value:b||c,bytes:a.width*a.height*4};
  }finally{if(a.directBake)im?.close?.();else atlases.release(a.url);if(c&&(b||signal.aborted))c.width=c.height=1}
 }

 async function source(url){const key=String(url);if(!texts.has(key))texts.set(key,fetchArt(key,'text'));return texts.get(key)}
 // One existing provider/queue; separate explicit base and fixed-detail accounting.
 const baseBytes=[...new Set(ids)].filter(id=>assets[id]?.cacheTier!=='detail-resident').reduce((n,id)=>n+assets[id].width*assets[id].height*4,0);
 if(baseBytes>32*1024*1024)throw Error('base asset budget exhausted');
 const provider=createAssetProvider({budget:32*1024*1024+fixedDetailBytes,concurrency:progressive?4:2,disposeValue:v=>{if(typeof v.close==='function')v.close();else if(v instanceof HTMLCanvasElement)v.width=v.height=1},load:async(spec,signal)=>{
  const a=assets[spec.id];if(a.bakeFrame){try{return await loadBake(a,signal,spec.id)}catch(e){if(signal.aborted||!a.fallback)throw e;console.warn('baked miniature fallback',e)}}
  const svgAsset=a.bakeFrame?a.fallback:a;let svg=await source(svgAsset.url);
  svg=isolateSvgSymbol(svg,svgAsset,a.width,a.height);
  if(signal.aborted)throw Error('asset cancelled');
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));let bitmap,canvas;
  try{const im=new Image();im.src=url;await im.decode();if(signal.aborted)throw Error('asset cancelled');canvas=document.createElement('canvas');canvas.width=a.width;canvas.height=a.height;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');ctx.drawImage(im,0,0,a.width,a.height);
   if(typeof createImageBitmap==='function'){bitmap=await createImageBitmap(canvas);canvas.width=canvas.height=1}
   if(signal.aborted){bitmap?.close();if(canvas)canvas.width=canvas.height=1;throw Error('asset cancelled')}
   return {value:bitmap||canvas,bytes:a.width*a.height*4}
  }finally{URL.revokeObjectURL(url)}
 }});
 // Prioritize the actual game board. Remaining art is independent of the
 // world state, and can become visible incrementally without blocking input.
 const loaded=new Map(),leases=[],failed=new Map(),listeners=new Set();let closed=false;
 const progress=()=>({ready:loaded.size,failed:failed.size,total:ids.length,done:loaded.size+failed.size===ids.length,errors:[...failed.keys()]});
 const notify=()=>{for(const fn of listeners)try{fn(progress())}catch(e){console.warn('asset progress listener',e)}};
 const priority=id=>id==='board'?0:id==='station'?1:/^planet-|^base-|^region-|^nebula/.test(id)?2:['transport','fighter','science','cruiser','energy','titanium','ice','nanocarbon','credit','event','scrapyard'].includes(id)?3:assets[id].directBake?6:4;
 const requests=new Map(ids.map(id=>{const a=assets[id];const request=provider.acquire({game:'andromedas-edge',master:a.master,id,px:Math.max(a.width,a.height),palette:'original',format:'rgba',version:'1',bytes:a.width*a.height*4},{priority:progressive?priority(id):1}).then(l=>{if(closed){l.release();return}leases.push(l);loaded.set(id,l.value);notify()},e=>{if(!closed){failed.set(id,e);notify()}});return [id,request]}));
 const all=Promise.all(requests.values()).then(()=>{atlases.dispose();return progress()});
 const detail=createSurfaceDetail({assets,source,onError:e=>console.warn('surface detail fallback',e)});
 const lease={artStats:()=>({encoded:encoded.stats(),atlases:atlases.stats(),base:provider.stats(),budgetSplit:{baseBytes,originalBaseBytes:fitted.before,adjustedBaseAssets:fitted.adjusted,fixedDetailBytes,dynamicDetailBudget:8*1024*1024-fixedDetailBytes,totalBaseAndDetailBudget:40*1024*1024}}),get:id=>loaded.get(id),isReady:id=>loaded.has(id),progress,subscribe(fn){listeners.add(fn);fn(progress());return ()=>listeners.delete(fn)},ready:all,updateDetail(...args){detail.update(...args);raiders.update(...args)},drawDetail:detail.draw,getDetail:r=>raiders.get(r)||detail.get(r),release(){if(closed)return;closed=true;listeners.clear();detail.dispose();raiders.dispose();loaded.clear();leases.forEach(l=>l.release());provider.dispose();encoded.dispose()}};
 if(progressive){const first=ids.includes('board')?'board':ids[0];if(first)await requests.get(first);if(first&&failed.has(first)){const err=failed.get(first);lease.release();throw err}}
 else{await all;if(failed.size){const err=failed.values().next().value;lease.release();throw err}}
 return lease;
}

// Resident middle tier: reuse the existing decode, reserve within detail budget.
export function createWarmRaiderCache(ids,assets,{budget=8*1024*1024,limit=5*1024*1024,geometryFor=raiderGeometry,referenceZoom=4,makeCanvas=()=>document.createElement('canvas')}={}){
 const specs=new Map(),ready=new Map();let reserved=0,closed=false;
 const candidates=[];
 for(const id of new Set(ids)){
  const a=assets[id];if(!id.startsWith('raider-')||!a?.directBake||!a.bakeFrame)continue;
  const g=geometryFor(id),base=Math.max(a.width,a.height),desired=Math.max(g?.w,g?.h)*referenceZoom*1.25;
  if(!Number.isFinite(desired)||desired<=base)continue;
  candidates.push({id,a,base,desired});
 }
 // Allocate proportionally across all types, not first-come-first-served.
 // Quantize to 32 pixels and respect native source dimensions and the budget.
 const plan=ratio=>candidates.map(({id,a,base,desired})=>{
  const f=a.bakeFrame,target=Math.max(base,Math.ceil(desired*ratio/32)*32),scale=Math.min(target/base,f.w/a.width,f.h/a.height);
  const w=Math.max(1,Math.round(a.width*scale)),h=Math.max(1,Math.round(a.height*scale));
  return {id,w,h,px:Math.max(w,h),bytes:scale>1?w*h*4:0};
 }).filter(r=>r.bytes>0);
 const cap=Math.max(0,Math.min(limit,budget)),sum=rows=>rows.reduce((n,r)=>n+r.bytes,0);
 let lo=0,hi=1;for(let i=0;i<24;i++){const mid=(lo+hi)/2;if(sum(plan(mid))<=cap)lo=mid;else hi=mid}
 const allocation=sum(plan(1))<=cap?plan(1):plan(lo);
 for(const r of allocation){specs.set(r.id,r);reserved+=r.bytes}
 function seed(id,im,f){if(closed||ready.has(id)||!specs.has(id))return false;const r=specs.get(id);let canvas;
  try{canvas=makeCanvas();canvas.width=r.w;canvas.height=r.h;const ctx=canvas.getContext('2d');if(!ctx)throw Error('warm canvas unavailable');ctx.imageSmoothingQuality='high';ctx.drawImage(im,f.x,f.y,f.w,f.h,0,0,r.w,r.h);ready.set(id,{...r,canvas,sprite:true});return true}catch(e){if(canvas)canvas.width=canvas.height=1;return false}
 }
 return {seed,get:id=>ready.get(id),floor:id=>ready.get(id)?.px||0,reserved,remaining:budget-reserved,dispose(){closed=true;for(const r of ready.values())r.canvas.width=r.canvas.height=1;ready.clear()}};
}

// Raider sprites are rasterized again from their unmodified SVG masters at the
// actual projected backing-pixel size. Separate 8 MiB resident cache.
export function planRaiderDetail(items,camera,view,assets,budget=8*1024*1024,floorFor=()=>0){
 const wanted=new Map();
 for(const r of items){
  const a=assets[r.asset],plane=r.projection!=='sprite';
  if(!a||r.opacity===0||r.pickVisibility==='hidden'||!view.visible(r,camera))continue;
  if(plane?!a.detailPlane:(!r.asset.startsWith('raider-')&&!a.directBake&&!a.detailSprite))continue;
  let pose,need;
  if(plane){
   if(!view.screen)continue;
   const angle=r.angle||0,co=Math.cos(angle),si=Math.sin(angle),y=r.y-(r.lift||0);
   const points=[[-r.w/2,-r.h/2],[r.w/2,-r.h/2],[r.w/2,r.h/2],[-r.w/2,r.h/2]].map(([x,v])=>view.screen(camera,{x:r.x+x*co-v*si,y:y+x*si+v*co}));
   if(points.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)))continue;
   const lengths=points.map((p,i)=>Math.hypot(p.x-points[(i+1)%4].x,p.y-points[(i+1)%4].y)),aspect=a.width/a.height;
   need=Math.max(lengths[0],lengths[2],lengths[1]*aspect,lengths[3]*aspect)/Math.min(1,aspect);
   pose=view.screen(camera,{x:r.x,y});
  }else{
   if(!view.spritePose)continue;pose=view.spritePose(r,camera);if(!Number.isFinite(pose.s)||pose.s<=0)continue;
   need=Math.max(r.w,r.h)*pose.s;
  }
  const floor=Math.max(a.width,a.height,floorFor(r.asset));if(!Number.isFinite(need)||need<=floor*1.10)continue;
  const cap=a.directBake?Math.max(a.bakeFrame.w,a.bakeFrame.h):a.detailMax??1024;
  const highCap=a.detailBake?Math.min(1024,Math.max(a.detailBake.width,a.detailBake.height)):cap;
  const extended=highCap>cap&&need>cap;
  const minimum=a.detailFast?128:256;
  const px=extended?Math.min(highCap,Math.ceil(need*1.05/32)*32):Math.min(cap,1024,Math.max(minimum,2**Math.ceil(Math.log2(need*1.15))));
  if(px<=floor)continue;
  const distance=Math.hypot((pose.x-view.width/2)/Math.max(1,view.width),(pose.y-view.height/2)/Math.max(1,view.height));
  const priority=Number.isFinite(distance)?distance:0;
  const prev=wanted.get(r.asset);if(!prev)wanted.set(r.asset,{id:r.asset,px,priority,floor,cap,extended,minimum});else{prev.px=Math.max(px,prev.px);prev.priority=Math.min(priority,prev.priority);prev.extended=prev.extended||extended}
 }
 const shape=(id,px)=>{const a=assets[id],aspect=a.width/a.height,w=Math.max(1,Math.round(px*Math.min(1,aspect))),h=Math.max(1,Math.round(px*Math.min(1,1/aspect)));return {id,px,w,h,bytes:w*h*4}};
 const sorted=[...wanted.values()].sort((a,b)=>a.priority-b.priority||a.id.localeCompare(b.id));
 // First ensure every visible raider type gets refinement. Then upgrade
 // centered pieces one tier at a time, without exceeding the memory cap.
 const out=new Map();let left=budget;
 // At extreme zoom, reserve the centered, oversized piece first. Every other
 // piece still has its normal/warm texture. Never exceed the existing cap.
 const center=sorted[0];
 if(center?.extended&&center.priority<=.45){
  for(let px=center.px;px>center.cap;px=Math.floor((px-1)/32)*32){
   const n=shape(center.id,px);if(n.bytes<=left){out.set(center.id,n);left-=n.bytes;break}
  }
 }
 for(const r of sorted){if(out.has(r.id))continue;const tier=[128,256,512,1024].filter(t=>t>=r.minimum).map(t=>Math.min(t,r.cap)).find(t=>t>r.floor&&t<=r.px);if(!tier)continue;const n=shape(r.id,tier);if(n.bytes>left)continue;out.set(r.id,n);left-=n.bytes}
 for(const tier of [256,512,1024])for(const r of sorted){const p=out.get(r.id),target=Math.min(tier,r.cap,r.px);if(!p||target<=p.px)continue;const n=shape(r.id,target),cost=n.bytes-p.bytes;if(cost<=left){out.set(r.id,n);left-=cost}}
 // Additional high-resolution requests only use the remaining budget.
 for(const r of sorted){
  if(!r.extended)continue;
  const old=out.get(r.id),min=Math.max(r.cap,old?.px||r.floor);
  for(let px=r.px;px>min;px=Math.floor((px-1)/32)*32){
   const n=shape(r.id,px),cost=n.bytes-(old?.bytes||0);
   if(cost<=left){out.set(r.id,n);left-=cost;break}
  }
 }
 return [...out.values()];
}
export function createRaiderDetail({assets,source,warm=createWarmRaiderCache([],assets),rasterize,decodeDirect=decodeBake,schedule=fn=>setTimeout(fn,0),cancelSchedule=id=>clearTimeout(id)}){
 const ready=new Map(),failed=new Map();let desired=new Map(),timer=null,closed=false,running=false,notify=()=>{};
 const release=p=>{if(p?.canvas)p.canvas.width=p.canvas.height=1};
 const drop=id=>{const p=ready.get(id);if(p){release(p);ready.delete(id)}};
 const bytes=()=>[...ready.values()].reduce((n,p)=>n+p.bytes,0);
 async function rasterDefault(r){
  const a=assets[r.id];
  if(a.directBake){
   const cap=Math.max(a.bakeFrame.w,a.bakeFrame.h);let im,actual=r;
   if(a.detailBake&&r.px>cap){
    try{
     im=await decodeDirect(a.detailBake.url);
     if(im.width!==a.detailBake.width||im.height!==a.detailBake.height)throw Error('detail bake dimensions');
    }catch(e){
     im?.close?.();im=null;
     const scale=cap/r.px,w=Math.max(1,Math.round(r.w*scale)),h=Math.max(1,Math.round(r.h*scale));
     actual={...r,px:cap,w,h,bytes:w*h*4};
    }
   }
   if(!im)im=await decodeDirect(a.url,a.originalBakeUrl);
   try{const canvas=document.createElement('canvas');canvas.width=actual.w;canvas.height=actual.h;const ctx=canvas.getContext('2d');if(!ctx)throw Error('miniature detail canvas unavailable');ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,actual.w,actual.h);return {...actual,canvas,sprite:true}}finally{im.close?.()}
  }
  let svg=isolateSvgSymbol(await source(a.url),a,r.w,r.h);
  // Decode at target intrinsic resolution, not the original 128/160 px cache.
  svg=svg.replace(/<svg\b[^>]*>/,tag=>tag.replace(/\s(?:width|height)="[^"]*"/g,'').replace('<svg','<svg width="'+r.w+'" height="'+r.h+'"'));
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  try{const im=new Image();im.src=url;await im.decode();const canvas=document.createElement('canvas');canvas.width=r.w;canvas.height=r.h;const ctx=canvas.getContext('2d');if(!ctx)throw Error('raider detail canvas unavailable');ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,r.w,r.h);return {...r,canvas,sprite:true}}finally{URL.revokeObjectURL(url)}
 }

 const raster=rasterize||rasterDefault;
 // At most one expensive refinement at a time. Camera changes replace the
 // demand, not the in-flight decode. Accept useful results and retain recent
 // detail until there is actual cache pressure.
 function next(){
  for(const r of desired.values())if((ready.get(r.id)?.px||0)<r.px&&failed.get(r.id)!==r.px)return r;
  return null;
 }
 function kick(){
  if(closed||running||timer!==null||!next())return;
  timer=schedule(()=>{timer=null;return run()});
 }
 async function run(){
  if(closed||running)return;
  const r=next();if(!r)return;running=true;let p;
  try{
   p=await raster(r);
   if(!closed&&p.px<r.px)failed.set(r.id,r.px);
   const wanted=desired.get(r.id),old=ready.get(r.id);
   if(closed||!wanted||p.px<=(old?.px||0)){release(p);return}
   // Prefer unused cached entries; only displace a lower priority active
   // entry if its retained resolution exceeds the current allocation.
   const extra=()=>bytes()-(ready.get(r.id)?.bytes||0)+p.bytes-warm.remaining;
   const order=[...desired.keys()],rank=order.indexOf(r.id);
   for(const id of ready.keys()){if(extra()<=0)break;if(id!==r.id&&!desired.has(id))drop(id)}
   // Do not evict a demanded entry merely to regenerate it again. Its
   // lower tier may be regenerated on a later demand change, not this one.
   if(extra()>0){
    for(const id of order.slice(rank+1).reverse()){
     const q=ready.get(id),target=desired.get(id);if(extra()<=0)break;
     if(q&&target&&q.px>target.px){drop(id)}
    }
   }
   if(extra()>0){release(p);failed.set(r.id,r.px);return}
   drop(r.id);ready.set(r.id,p);notify();
  }catch(e){release(p);if(!closed){failed.set(r.id,r.px);console.warn('miniature detail fallback',e)}}
  finally{running=false;if(!closed)kick()}
 }
 return {update(items,camera,view,invalidate,{interactive=false}={}){
  if(closed)return;notify=invalidate;
  // Baked PNG work can start during a pinch; complex SVG remains deferred
  // until settling. The existing warm tier stays drawable throughout.
  const candidates=interactive?items.filter(r=>assets[r.asset]?.directBake||assets[r.asset]?.detailFast):items;
  const rows=planRaiderDetail(candidates,camera,view,assets,warm.remaining,warm.floor);
  const nextDemand=new Map(rows.map(r=>[r.id,r]));
  for(const [id,px] of failed)if(nextDemand.get(id)?.px!==px)failed.delete(id);
  desired=nextDemand;kick();
 },get:r=>{const p=ready.get(r.asset)??warm.get(r.asset)??null;if(!p||!assets[r.asset]?.detailPlane||r.projection==='sprite')return p;const a=assets[r.asset];return {...p,sprite:false,x:0,y:0,w:a.width,h:a.height,sourceW:a.width,sourceH:a.height,pw:p.canvas.width,ph:p.canvas.height};},
 dispose(){closed=true;if(timer!==null)cancelSchedule(timer);timer=null;desired.clear();failed.clear();for(const id of ready.keys())drop(id);warm.dispose()}};
}
