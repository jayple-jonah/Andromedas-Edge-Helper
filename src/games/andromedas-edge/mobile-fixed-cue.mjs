/* AE fixed-view presentation adapter. Uses pinned common clock/layout/renderer.
 * All geometry is CSS pixels; only Canvas drawing converts to backing pixels.
 * Never changes camera, world state, piece dimensions, selection or receipts. */
import {fixedCueFrame,fixedCueTiming} from '../../engine/fixed-view-cue.mjs';
import {planAnchorPanel} from '../../engine/anchor-layout.mjs';
const valid=r=>r&&[r.x,r.y,r.w,r.h].every(Number.isFinite)&&r.w>=0&&r.h>=0;
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const contains=(a,b)=>b.x>=a.x&&b.y>=a.y&&b.x+b.w<=a.x+a.w&&b.y+b.h<=a.y+a.h;
const pad=(r,n)=>({x:r.x-n,y:r.y-n,w:r.w+2*n,h:r.h+2*n});
const union=(a,b)=>({x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.max(a.x+a.w,b.x+b.w)-Math.min(a.x,b.x),h:Math.max(a.y+a.h,b.y+b.h)-Math.min(a.y,b.y)});
const scaleRect=(r,s)=>({x:r.x+r.w*(1-s)/2,y:r.y+r.h*(1-s)/2,w:r.w*s,h:r.h*s});
export function boundedScale(target,safe,obstacles=[],max=2.35){
 if(!valid(target)||!valid(safe)||target.w<=0||target.h<=0||!contains(safe,target))return 1;
 const limit=Math.max(1,Math.min(max,Math.max(1,(max>2.35?56:44)/Math.max(target.w,target.h))));
 // Baseline overlaps (e.g. a piece seated on its printed slot) must not grow.
 if(obstacles.some(o=>valid(o)&&overlap(target,o)))return 1;
 let lo=1,hi=limit;
 for(let i=0;i<12;i++){const m=(lo+hi)/2,r=pad(scaleRect(target,m),3);if(contains(safe,r)&&!obstacles.some(o=>valid(o)&&overlap(r,o)))lo=m;else hi=m}
 return lo;
}
export function protectedRoute(bounds){const a=bounds.filter(valid);return a.length?pad(a.reduce(union),6):null}
// Enumerate obstacle-edge positions as well as the shared eight directions.
 // This finds empty space beside the action instead of jumping to a corner.
export function chooseCuePanel({safe,target,sizes,obstacles=[],previous}){
 if(!valid(target)||!valid(safe))return null;
 const cx=target.x+target.w/2,cy=target.y+target.h/2;
 const guards=[target,...obstacles.filter(valid)].filter(r=>overlap(r,safe));
 for(const size of sizes){if(!size||!Number.isFinite(size.w)||!Number.isFinite(size.h)||size.w<=0||size.h<=0||size.w>safe.w||size.h>safe.h)continue;
  const {w,h}=size,clamp=(n,l,u)=>Math.max(l,Math.min(u,n)),xs=new Set(),ys=new Set();
  const pushX=x=>xs.add(clamp(x,safe.x,safe.x+safe.w-w)),pushY=y=>ys.add(clamp(y,safe.y,safe.y+safe.h-h));
  [cx-w/2,target.x-w-8,target.x+target.w+8,safe.x,safe.x+safe.w-w].forEach(pushX);
  [cy-h/2,target.y-h-8,target.y+target.h+8,safe.y,safe.y+safe.h-h].forEach(pushY);
  for(const g of guards){pushX(g.x-w-4);pushX(g.x+g.w+4);pushY(g.y-h-4);pushY(g.y+g.h+4)}
  if(previous){pushX(previous.x);pushY(previous.y)}
  const cost=r=>Math.hypot(clamp(cx,r.x,r.x+w)-cx,clamp(cy,r.y,r.y+h)-cy)+Math.hypot(r.x+w/2-cx,r.y+h/2-cy)*.06+(previous?Math.hypot(r.x-previous.x,r.y-previous.y)*.10:0);
  let best=planAnchorPanel({safe,target,size,obstacles,previous,gap:8}),bestCost=best?cost(best):Infinity;
  for(const x of xs)for(const y of ys){const r={x,y,w,h};if(guards.some(o=>overlap(r,o)))continue;const n=cost(r);if(n<bestCost){best=r;bestCost=n}}
  if(best){const end={x:clamp(cx,best.x,best.x+w),y:clamp(cy,best.y,best.y+h)},start={x:clamp(end.x,target.x,target.x+target.w),y:clamp(end.y,target.y,target.y+target.h)};return {...best,variant:size.variant,link:{start,end}}}
 }
 return null;
}
// Stationary labels have a hard proximity contract. Their distance is measured
// between visible edges (not centres); never route a label to a remote corner.
export const cueEdgeGap=(a,b)=>Math.hypot(Math.max(a.x-b.x-b.w,b.x-a.x-a.w,0),Math.max(a.y-b.y-b.h,b.y-a.y-a.h,0));
export function planNearCue({safe,target,sizes,obstacles=[],preferred=['left','right','top','bottom'],minGap=6,maxGap=32}){
 if(!valid(safe)||!valid(target))return null;
 const cx=target.x+target.w/2,cy=target.y+target.h/2,guards=obstacles.filter(valid).map(o=>pad(o,2)),candidates=[];
 for(let n=0;n<sizes.length;n++){const size=sizes[n];if(!valid({x:0,y:0,...size})||size.w<=0||size.h<=0||size.w>safe.w||size.h>safe.h)continue;const {w,h}=size;
  for(const gap of [8,10,12,16,18,24,28,32])for(const side of preferred){
   const horizontal=side==='left'||side==='right',fixed=side==='left'?target.x-w-gap:side==='right'?target.x+target.w+gap:side==='top'?target.y-h-gap:target.y+target.h+gap;
   const align=horizontal?[cy-h/2,target.y,target.y+target.h-h]:[cx-w/2,target.x,target.x+target.w-w];
   for(const o of guards)align.push(horizontal?o.y-h-1:o.x-w-1,horizontal?o.y+o.h+1:o.x+o.w+1);
   for(const v of align){const x=horizontal?fixed:Math.max(safe.x,Math.min(safe.x+safe.w-w,v)),y=horizontal?Math.max(safe.y,Math.min(safe.y+safe.h-h,v)):fixed,r={x,y,w,h};if(!contains(safe,pad(r,2))||overlap(r,target)||guards.some(o=>overlap(r,o)))continue;
    const d=cueEdgeGap(target,r);if(d<minGap||d>maxGap)continue;
    const clamp=(n,l,u)=>Math.max(l,Math.min(u,n)),end={x:clamp(cx,x,x+w),y:clamp(cy,y,y+h)},start={x:clamp(end.x,target.x,target.x+target.w),y:clamp(end.y,target.y,target.y+target.h)};
    // A short leader must not cross another printed area. Its endpoint may touch
    // a protected slot containing the current token, but not traverse other ink.
    const linkBox={x:Math.min(start.x,end.x)-1,y:Math.min(start.y,end.y)-1,w:Math.abs(start.x-end.x)+2,h:Math.abs(start.y-end.y)+2};
    const leaderClear=!guards.some(o=>!overlap(o,target)&&overlap(o,linkBox));
    const score=Math.abs(d-10)+Math.max(0,d-18)*2+n*4+preferred.indexOf(side)*.4+Math.hypot((x+w/2)-cx,(y+h/2)-cy)*.015;
    candidates.push({...r,variant:size.variant,lines:size.lines,gap:d,side,link:leaderClear?{start,end}:null,score});
   }
  }
 }
 return candidates.sort((a,b)=>a.score-b.score)[0]??null;
}
export const mobileCueRead=2500;
export const mobileCueHold=fixedCueTiming.arrival+mobileCueRead;
export const moonCueRead=4000,moonCueHold=fixedCueTiming.arrival+moonCueRead;
export function mobileCueFrame(time,moveEnd,reduced=false,read=mobileCueRead){
 const f=fixedCueFrame(time,moveEnd,reduced);
 if(time>=moveEnd+fixedCueTiming.arrival&&time<moveEnd+fixedCueTiming.arrival+read)return {...f,phase:'result',complete:false,scale:1,strength:0};
 return f;
}
export function createMobileFixedCue({origin,leg,moveEnd,departureLabel,moveLabel,arrivalLabel,relatedLabel,color='#d7b4ff',obstacles=()=>[],cameraKey=()=>'',reduced=()=>false,placeControls=()=>true,onBlocked=()=>{},resetControls=()=>{},protectedSurfaceIds=[],compactLabels=false,localLabelObstacles=null}){
 if(!leg?.id||!leg.from||!leg.to||!Number.isFinite(moveEnd))throw Error('invalid mobile cue');
 let cache=null,placement=null,last=null,beam=null;
 const clearBeam=()=>{beam?.remove();beam=null};
 function clear(){clearBeam();cache=null;placement=null;last=null;resetControls()}
 const frame=s=>mobileCueFrame(s.time,moveEnd,reduced(),compactLabels?moonCueRead:mobileCueRead);
 function project(view,camera,row,ratio){const b=view.screenBounds(row,camera);return {x:b.x/ratio,y:b.y/ratio,w:b.w/ratio,h:b.h/ratio}}
 function geometry({view,camera,items,canvas,cssRatio}){
  const ratio=cssRatio||1,rect=canvas.getBoundingClientRect(),safe={x:8,y:8,w:Math.max(0,rect.width-16),h:Math.max(0,rect.height-16)},row=items.find(r=>r.id===leg.id);
  if(!row)return null;
  const key=cameraKey()+'|'+rect.width+'|'+rect.height+'|'+ratio;
  // The moving receipt is straight in world space with sinusoidal lift.
  // Conservative union of sampled projected silhouettes covers the path;
  // a padded current-frame bound is added again during drawing.
  if(!cache||cache.key!==key){
   const samples=[];for(let i=0;i<=32;i++){const t=i/32,u=t*t*(3-2*t);const angle=Number.isFinite(leg.from.angle)&&Number.isFinite(leg.to.angle)?leg.from.angle+(leg.to.angle-leg.from.angle)*u:row.angle;
    samples.push(project(view,camera,{...row,x:leg.from.x+(leg.to.x-leg.from.x)*u,y:leg.from.y+(leg.to.y-leg.from.y)*u,angle,lift:t>0&&t<1?Math.sin(Math.PI*t)*9:0},ratio))}
   if(samples.some(r=>!valid(r)))return null;
   const route=protectedRoute(samples),start=samples[0],end=samples[32];
   const near=items.filter(r=>r.id!==leg.id&&r.visible!==false&&r.pickVisibility!=='hidden'&&r.projection==='sprite').map(r=>project(view,camera,r,ratio)).filter(r=>valid(r)&&overlap(pad(route,65),r));
   const surfaces=items.filter(r=>protectedSurfaceIds.includes(r.id)).map(r=>project(view,camera,r,ratio)).filter(valid);
   const controlRoute=protectedRoute([route,scaleRect(start,boundedScale(start,safe,near,compactLabels?2.5:2.35)),scaleRect(end,boundedScale(end,safe,near,compactLabels?2.5:2.35))]);
   const localGuards=localLabelObstacles?.().filter(valid).map(r=>({...r,x:r.x-rect.left,y:r.y-rect.top}))??null;
   cache={key,safe,route,start,end,near,surfaces,localGuards,controlRoute,controlsReady:contains(safe,route)&&placeControls({safe,route:controlRoute,near:[...near,...surfaces],rect})};placement=null;
   if(!cache.controlsReady)onBlocked();
  }
  // UI rectangles are measured once per phase/viewport or explicit invalidation.
  return {cache,rect,row,ratio};
 }
 function hudRects(rect){return obstacles().filter(Boolean).map(r=>({x:r.left-rect.left,y:r.top-rect.top,w:r.width,h:r.height})).filter(valid)}
 function paintBeam(a,b,u,rect,opacity=1){
  if(typeof document==='undefined')return;
  const ns='http://www.w3.org/2000/svg',node=tag=>document.createElementNS(ns,tag);
  if(!beam){beam=node('svg');beam.setAttribute('aria-hidden','true');beam.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000';for(const tag of ['path','path','circle'])beam.append(node(tag));document.body.append(beam)}
  beam.setAttribute('viewBox','0 0 '+innerWidth+' '+innerHeight);const k=u*u*(3-2*u),x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k,d=compactLabels?'M '+a.x+' '+a.y+' L '+x+' '+y:'M '+a.x+' '+a.y+' Q '+((a.x+x)/2)+' '+((a.y+y)/2-12)+' '+x+' '+y;
  for(const [el,w,o] of [[beam.children[0],7,.18],[beam.children[1],1.5,.85]]){el.setAttribute('d',d);el.setAttribute('fill','none');el.setAttribute('stroke',w===7?color:'#fff');el.setAttribute('stroke-width',w);el.setAttribute('opacity',o*opacity);el.setAttribute('stroke-linecap','round')}
  const head=beam.children[2];head.setAttribute('cx',x);head.setAttribute('cy',y);head.setAttribute('r',3);head.setAttribute('fill',color);head.setAttribute('opacity',opacity);
 }
 return {clear,frame,invalidate(){cache=null;placement=null},
  decorate(items,s){const f=frame(s),g=cache;if(!g||!g.controlsReady||!g.key.startsWith(cameraKey()+'|')||!f.strength||reduced())return items;
   const cap=f.phase==='arrival'?g.endScale:g.startScale;if(!Number.isFinite(cap)||cap<=1)return items;
   return items.map(r=>r.id===leg.id&&r.projection==='sprite'?{...r,presentationScale:1+(cap-1)*f.strength,presentationGlow:color}:r)},
  draw(args){const {ctx,view,camera,items,state,canvas}=args,f=frame(state);if(f.complete){clear();return}
   const g=geometry(args);if(!g){clearBeam();return}const {cache:c,rect,row,ratio}=g;if(!c.controlsReady){clearBeam();return}
   if(last!==f.phase||!c.hud){c.hud=hudRects(rect);c.startScale=boundedScale(c.start,c.safe,[...c.hud,...c.near],compactLabels?2.5:2.35);c.endScale=boundedScale(c.end,c.safe,[...c.hud,...c.near],compactLabels?2.5:2.35);placement=null;last=f.phase}
   const current=project(view,camera,row,ratio);if(!valid(current))return;
   const start=pad(scaleRect(c.start,c.startScale),4),end=pad(scaleRect(c.end,c.endScale),4),target=f.phase==='arrival'||f.phase==='result'?end:start;
   const point={x:current.x+current.w/2,y:current.y+current.h/2};
   const dest={x:c.end.x+c.end.w/2,y:c.end.y+c.end.h/2};
   const inside=contains(c.safe,current)&&contains(c.safe,c.route);
   const core=[c.route,start,end,pad(current,6),...c.near,...c.hud],blocked=[...core,...c.surfaces];
   const label=!inside?'화면 밖 · 위치 직접 확인':f.phase==='beam'||f.phase==='departure'?departureLabel:f.phase==='move'?moveLabel:arrivalLabel;
   ctx.save();ctx.setTransform(ratio,0,0,ratio,0,0);ctx.font='600 14px system-ui,sans-serif';
   const isRule=compactLabels&&f.phase==='result'&&inside&&relatedLabel;
   const full=isRule?['패배 시','카드 1장','또는 위성 보상']:f.phase==='result'&&inside&&relatedLabel?[label,relatedLabel]:[label];
   // Use measured ink widths with enough line height for the font, outline and descenders.
   const inset=compactLabels?14:22,lineH=compactLabels?20:20;
   const makeSize=(lines,variant)=>({w:Math.ceil(Math.max(...lines.map(t=>{const m=ctx.measureText(t);return Math.max(m.width,(m.actualBoundingBoxLeft||0)+(m.actualBoundingBoxRight||0))}))+inset),h:lines.length*lineH+10,variant,lines});
   const sizes=[makeSize(full,'full')];
   if(compactLabels&&!isRule&&label.includes(' '))sizes.push(makeSize(label.split(' '),'wrapped'));
   if(isRule){sizes.push(makeSize(['패배 시','카드 1장 또는','위성 보상'],'wrapped'));sizes.push(makeSize(['패배 시','카드 1장','또는','위성 보상'],'narrow'))}
   else if(full.length>1)sizes.push(makeSize([label],'short'));
   const rulePart=isRule&&state.time>=moveEnd+fixedCueTiming.arrival+moonCueRead/2?1:0;
   const labelKey=f.phase+'|'+full.join('|')+'|'+rulePart;
   if(c.labelPlanKey!==labelKey||(placement&&overlap(placement,pad(current,6)))){
    if(compactLabels){
     // Only the stationary active object needs the enlarged guard. The swept
     // route is protected during movement, when labels are deliberately absent.
     const stationary=[start,end,pad(current,6),...c.near,...c.hud],specific=c.localGuards??c.surfaces;
     const nearArgs={safe:c.safe,target,obstacles:[...stationary,...specific]};
     placement=label&&inside?planNearCue({...nearArgs,sizes}):null;
     if(isRule&&!placement){const parts=[['패배 시','카드 1장'],['또는','위성 보상']],both=parts.map(lines=>makeSize(lines,'split')),size={w:Math.max(...both.map(s=>s.w)),h:Math.max(...both.map(s=>s.h)),variant:'split',lines:parts[rulePart]};placement=planNearCue({...nearArgs,sizes:[size]})}
     canvas.dataset.moonCueGap=placement?String(Math.round(placement.gap)):'none';canvas.dataset.moonCuePhase=f.phase;canvas.dataset.moonCueScale=String(Math.max(c.startScale,c.endScale).toFixed(2));canvas.dataset.moonCueText=placement?.lines?.join(' / ')??'';
    }else placement=label?chooseCuePanel({safe:c.safe,target,sizes,obstacles:blocked,previous:placement}):null;
    c.labelPlanKey=labelKey;
   }
   if(inside&&f.phase==='beam'&&!reduced()){const from=compactLabels?(placement?.link?{x:placement.link.end.x+rect.left,y:placement.link.end.y+rect.top}:null):origin;if(from){const to=compactLabels?placement.link.start:point;paintBeam(from,{x:to.x+rect.left,y:to.y+rect.top},f.beamProgress,rect)}else clearBeam()}
   else if(inside&&f.phase==='result'&&placement&&!reduced()&&state.time<moveEnd+fixedCueTiming.arrival+650&&(!compactLabels||placement.link)){
    const t=(state.time-moveEnd-fixedCueTiming.arrival)/650,from=compactLabels?placement.link.start:dest,to=compactLabels?placement.link.end:{x:placement.x+placement.w/2,y:placement.y+placement.h/2};paintBeam({x:from.x+rect.left,y:from.y+rect.top},{x:to.x+rect.left,y:to.y+rect.top},t,rect,1-t*.45);
   }else clearBeam();
   if(inside&&(f.phase==='departure'||f.phase==='arrival')){const p=f.phase==='arrival'?dest:point;ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.globalAlpha=.28+.65*f.strength;ctx.beginPath();ctx.ellipse(p.x,p.y,Math.max(7,(f.phase==='arrival'?end.w:current.w)/2),Math.max(5,(f.phase==='arrival'?end.h:current.h)/2),0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1}
   if(placement){const {x,y,w,h,variant}=placement,lines=placement.lines??(variant==='full'?full:[label]);
    if(compactLabels&&placement.link){const {start:a,end:b}=placement.link;ctx.strokeStyle=color;ctx.lineWidth=1;ctx.globalAlpha=.78;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalAlpha=1}
    ctx.fillStyle='rgba(7,9,10,0.5)';ctx.strokeStyle=color;ctx.lineWidth=1;ctx.shadowColor=color;ctx.shadowBlur=4;ctx.beginPath();ctx.roundRect(x,y,w,h,7);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
    ctx.fillStyle='#fff';ctx.textBaseline='middle';ctx.shadowColor='#000';ctx.shadowBlur=2;ctx.lineWidth=2.5;ctx.strokeStyle='rgba(0,0,0,.85)';for(let i=0;i<lines.length;i++){ctx.strokeText?.(lines[i],x+inset/2,y+5+lineH/2+i*lineH);ctx.fillText(lines[i],x+inset/2,y+5+lineH/2+i*lineH)}ctx.shadowBlur=0;
   }
   ctx.restore();
  }};
}
