// Visible-region SVG refinement. Camera coordinates are backing-canvas pixels.
export function planSurfaceDetail(items,camera,view,assets,budget=4*1024*1024,{padding=0,bucket=false}={}){
 const v=view.viewport?view.viewport(camera):{x:camera.x-view.width/2/camera.z,y:camera.y-view.height/2/camera.z,w:view.width/camera.z,h:view.height/camera.z};
 const rows=[];
 for(const r of items){
  const a=assets[r.asset];if(!a||!['board','station','event','scrapyard'].includes(r.asset)||r.angle||r.lift||r.opacity===0)continue;
  const ox=r.x-r.w/2,oy=r.y-r.h/2,sx=a.width/r.w,sy=a.height/r.h;
  if(camera.z<=Math.min(sx,sy)*1.15)continue;
  const step=bucket?32:1,px=v.w*padding,py=v.h*padding;
  const x=Math.max(0,Math.floor((v.x-ox-px)*sx/step)*step),y=Math.max(0,Math.floor((v.y-oy-py)*sy/step)*step),right=Math.min(a.width,Math.ceil((v.x+v.w-ox+px)*sx/step)*step),bottom=Math.min(a.height,Math.ceil((v.y+v.h-oy+py)*sy/step)*step);
  if(right<=x||bottom<=y)continue;
  rows.push({id:r.asset,x,y,w:right-x,h:bottom-y,scale:bucket?Math.pow(1.5,Math.ceil(Math.log(camera.z/Math.min(sx,sy))/Math.log(1.5))):camera.z/Math.min(sx,sy),worldW:r.w,worldH:r.h,sourceW:a.width,sourceH:a.height});
 }
 const pixels=rows.reduce((n,r)=>n+r.w*r.h*r.scale*r.scale,0),ratio=Math.min(1,Math.sqrt(budget/4/Math.max(1,pixels)));
 return rows.map(r=>({...r,pw:Math.max(1,Math.floor(r.w*r.scale*ratio)),ph:Math.max(1,Math.floor(r.h*r.scale*ratio))})).filter(r=>r.pw>r.w*1.05&&r.ph>r.h*1.05);
}
export function createSurfaceDetail({assets,source,budget=4*1024*1024,delay=0,onError=()=>{},rasterize,schedule=(fn,ms)=>setTimeout(fn,ms),cancelSchedule=id=>clearTimeout(id)}){
 let timer=null,closed=false,epoch=0,key='',ready=new Map(),running=false,pending=null,suspended=false;
 const release=m=>{for(const p of m.values())p.canvas.width=p.canvas.height=1;m.clear()};
 const covers=(p,r)=>p&&p.x<=r.x&&p.y<=r.y&&p.x+p.w>=r.x+r.w&&p.y+p.h>=r.y+r.h&&p.pw/p.w>=r.pw/r.w*.78&&p.ph/p.h>=r.ph/r.h*.78;
 async function rasterDefault(r){
  const a=assets[r.id],svg=(await source(a.url)).replace(/^\s*<\?xml[^?]*\?>\s*/,'');
  const outer='<svg xmlns="http://www.w3.org/2000/svg" width="'+r.pw+'" height="'+r.ph+'" viewBox="'+[r.x,r.y,r.w,r.h].join(' ')+'" preserveAspectRatio="none">'+svg+'</svg>';
  const url=URL.createObjectURL(new Blob([outer],{type:'image/svg+xml'}));
  try{const im=new Image();im.src=url;await im.decode();const canvas=document.createElement('canvas');canvas.width=r.pw;canvas.height=r.ph;const ctx=canvas.getContext('2d');if(!ctx)throw Error('detail canvas unavailable');ctx.drawImage(im,0,0,r.pw,r.ph);return {...r,canvas}}finally{URL.revokeObjectURL(url)}
 }
 const raster=rasterize||rasterDefault;
 const bytes=p=>p.pw*p.ph*4;
 async function run(){
  if(closed||running||!pending)return;
  const job=pending;pending=null;running=true;
  try{
   for(const r of job.rows){
    if(closed||job.epoch!==epoch)break;
    if(covers(ready.get(r.id),r))continue;
    const p=await raster(r);
    if(closed||job.epoch!==epoch){p.canvas.width=p.canvas.height=1;break}
    const old=ready.get(r.id),used=()=>[...ready.values()].reduce((n,v)=>n+bytes(v),0)-(old?bytes(old):0)+bytes(p);
    // Reuse cached patches across zoom-out and neighboring views. Evict
    // only as necessary, and prefer surfaces outside the requested view.
    const active=new Set(job.rows.map(v=>v.id));
    for(const [id,q] of ready){
     if(used()<=budget)break;
     if(id!==r.id&&!active.has(id)){q.canvas.width=q.canvas.height=1;ready.delete(id)}
    }
    if(used()>budget){
     for(const [id,q] of ready){
      if(used()<=budget)break;
      const target=job.rows.find(v=>v.id===id);
      if(id!==r.id&&target&&!covers(q,target)){q.canvas.width=q.canvas.height=1;ready.delete(id)}
     }
    }
    if(used()>budget){p.canvas.width=p.canvas.height=1;continue}
    if(old)old.canvas.width=old.canvas.height=1;
    ready.set(r.id,p);job.invalidate();
   }
  }catch(e){if(!closed&&job.epoch===epoch){onError(e)}}finally{running=false;if(pending&&!closed)run()}
 }
 function update(items,camera,view,invalidate,{interactive=false}={}){
  if(closed)return;
  if(interactive){if(!suspended){suspended=true;epoch++;if(timer!==null)cancelSchedule(timer);timer=null;pending=null;key=''}return}
  suspended=false;
  const visible=planSurfaceDetail(items,camera,view,assets,budget),covered=visible.length>0&&visible.every(r=>covers(ready.get(r.id),r));
  if(covered||!visible.length){if(key||pending||timer!==null){epoch++;if(timer!==null)cancelSchedule(timer);timer=null;pending=null;key=''}return}
  const padded=planSurfaceDetail(items,camera,view,assets,budget,{padding:.12,bucket:true});
  const rows=visible.length&&!padded.length?visible:padded,k=JSON.stringify(rows);
  if(k===key)return;key=k;epoch++;if(timer!==null)cancelSchedule(timer);timer=null;pending=null;
  if(!rows.length)return;
  const job={rows,epoch,invalidate};timer=schedule(()=>{timer=null;pending=job;return run()},delay);
 }
 function draw(ctx,r){const p=ready.get(r.asset);if(!p)return;ctx.drawImage(p.canvas,-r.w/2+p.x/p.sourceW*r.w,-r.h/2+p.y/p.sourceH*r.h,p.w/p.sourceW*r.w,p.h/p.sourceH*r.h)}
 return {update,draw,get:r=>ready.get(r.asset)??null,dispose(){closed=true;epoch++;if(timer!==null)cancelSchedule(timer);timer=null;pending=null;release(ready)}};
}
