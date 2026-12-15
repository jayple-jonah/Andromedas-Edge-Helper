/* AE receipt-native presentation. Original receipts, timings and world state are read-only. */
import {boundedScale,planNearCue} from './mobile-fixed-cue.mjs';
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const rect=r=>valid(r)&&Number.isFinite(r.w)&&Number.isFinite(r.h)&&r.w>0&&r.h>0;
const pad=(r,n)=>({x:r.x-n,y:r.y-n,w:r.w+2*n,h:r.h+2*n});
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const within=(a,b)=>b.x>=a.x&&b.y>=a.y&&b.x+b.w<=a.x+a.w&&b.y+b.h<=a.y+a.h;
const end=l=>l.delay+l.duration;
// Allocate enlargement against the previously enlarged silhouettes, not just
// their original dimensions. The original positions are never changed.
export function receiptJointScales(rows,safe,obstacles=[],max=2.5){
 const scales=new Map(),allocated=[];
 for(const {id,b} of rows){const guard=[...obstacles,...rows.filter(o=>o.id!==id).map(o=>o.b),...allocated];const cap=boundedScale(b,safe,guard,max);scales.set(id,cap);allocated.push(pad({x:b.x-b.w*(cap-1)/2,y:b.y-b.h*(cap-1)/2,w:b.w*cap,h:b.h*cap},3))}
 return scales
}
// Short light tail behind the actual moving silhouette. No invented route
// or free-moving labels; skip when it would cross a protected rectangle.
export function receiptMotionTail(origin,current,safe,obstacles=[],limit=30){
 if(!valid(origin)||!rect(current)||!rect(safe))return null;
 const c={x:current.x+current.w/2,y:current.y+current.h/2},dx=c.x-origin.x,dy=c.y-origin.y,d=Math.hypot(dx,dy);
 if(d<9)return null;const ux=dx/d,uy=dy/d,edge=Math.min(Math.abs(ux)>1e-6?current.w/2/Math.abs(ux):Infinity,Math.abs(uy)>1e-6?current.h/2/Math.abs(uy):Infinity)+3;
 const length=Math.min(limit,d-edge);if(length<5)return null;
 const head={x:c.x-ux*edge,y:c.y-uy*edge},tail={x:head.x-ux*length,y:head.y-uy*length},box=pad({x:Math.min(head.x,tail.x),y:Math.min(head.y,tail.y),w:Math.abs(head.x-tail.x),h:Math.abs(head.y-tail.y)},3);
 if(!within(safe,box)||obstacles.some(o=>rect(o)&&hit(box,o)))return null;return {head,tail,length}
}
export function receiptSceneFrame(receipt,frame,items=[]){
 const legs=receipt?.legs??[];if(!legs.length||legs.some(l=>!valid(l.from)||!valid(l.to)||!Number.isFinite(l.delay)||!Number.isFinite(l.duration)||l.duration<0))return null;
 const byId=new Map(items.map(r=>[r.id,r])),points=[];
 for(const l of legs){const r=byId.get(l.id),w=Math.max(30,r?.w||0),h=Math.max(30,r?.h||0);for(const p of [l.from,l.to])points.push({x:p.x-w/2,y:p.y-h/2},{x:p.x+w/2,y:p.y+h/2})}
 // Existing frame functions encode non-moving related modules, targets and
 // printed results. Include their full extent, but never follow them in play.
 const times=[0,...legs.flatMap(l=>[l.delay,end(l)]),receipt.end].filter(Number.isFinite).sort((a,b)=>a-b);
 for(const t of [...times,...times.slice(1).map((t,i)=>(t+times[i])/2)]){const f=frame?.(t);if(rect(f))points.push({x:f.x,y:f.y},{x:f.x+f.w,y:f.y+f.h})}
 const x=Math.min(...points.map(p=>p.x)),y=Math.min(...points.map(p=>p.y)),right=Math.max(...points.map(p=>p.x)),bottom=Math.max(...points.map(p=>p.y));
 const mx=Math.max(85,(right-x)*.12),my=Math.max(90,(bottom-y)*.15);return {x:x-mx,y:y-my,w:right-x+mx*2,h:bottom-y+my*2};
}
const moduleNames={reactor:'주 반응로',treasury:'재무부',shipwright:'조선공',oxygen:'산소 분출구',architect:'설계자',customs:'세관'};
const moduleColors=Object.freeze({reactor:'#a7ed9a',treasury:'#f4d27c',shipwright:'#83cfff'});
const recallFamilyColors=Object.freeze({oxygen:'#a4e5a0',architect:'#a9ceff',customs:'#f3d18a'});
// Explicit receipt attribution only: never infer an effect from proximity or
// temporal order alone. Extra/reference-only modules retain their own cues.
export function receiptCauseLinks(kind,r,t){
 const legs=r?.legs??[],out=[];
 const sources=kind==='recall'?legs.filter(l=>l.kind==='activate'&&Object.hasOwn(moduleColors,l.module)):kind==='reactor'?legs.filter(l=>l.id===r.shipId&&l.kind==='ship'):[];
 for(const source of sources){const module=kind==='reactor'?'reactor':source.module;
  const effects=legs.filter(l=>l.id!==source.id&&l.delay>=end(source)&&(kind==='reactor'?l.kind==='energy':l.module===module&&['energy','credit','repair'].includes(l.kind)));
  if(!effects.length)continue;
  const start=end(source),finish=Math.max(...effects.map(end));if(t<start||t>finish+700)continue;
  out.push({id:source.id,module,color:moduleColors[module],effects:effects.map(l=>l.id),start,finish})
 }
 if(kind==='recall'&&Object.hasOwn(recallFamilyColors,r.chapter)&&Array.isArray(r.causeLinks))for(const c of r.causeLinks){
  if(typeof c.source!=='string'||!Number.isFinite(c.start)||!Array.isArray(c.effects)||!c.effects.length)continue;
  const effects=legs.filter(l=>c.effects.includes(l.id)&&l.id!==c.source&&l.delay>=c.start);if(effects.length!==c.effects.length)continue;
  const finish=Math.max(...effects.map(end));if(t<c.start||t>finish+700)continue;
  out.push({id:c.source,module:r.chapter,color:recallFamilyColors[r.chapter],effects:effects.map(l=>l.id),start:c.start,finish});
 }
 return out
}
// Only the final 700ms before a recorded reward departs. This is a
// visual association, not a resource transaction or an extra timeline step.
export function receiptTransferWindow(kind,r,t){
 const legs=r?.legs??[],out=[];
 for(const c of receiptCauseLinks(kind,r,t)){
  const pending=legs.filter(l=>c.effects.includes(l.id)&&t<l.delay&&t>=Math.max(c.start,l.delay-700));
  if(!pending.length)continue;
  // One pulse per simultaneous effect group, not one per identical token.
  const targets=(kind==='recall'&&Object.hasOwn(recallFamilyColors,c.module))?[...new Map(pending.map(l=>[l.kind,l])).values()]:[pending[0]];
  for(const first of targets){const start=Math.max(c.start,first.delay-700);out.push({source:c.id,target:first.id,module:c.module,color:c.color,progress:(t-start)/Math.max(1,first.delay-start)})}
 }
 return out
}
// Clip a short moving light segment to the free portions of the line.
// Slab intersection is precise for diagonal paths, unlike an enclosing box.
export function receiptTransferSegments(source,target,safe,obstacles=[],progress=0){
 if(!rect(source)||!rect(target)||!rect(safe)||!Number.isFinite(progress))return [];
 const a={x:source.x+source.w/2,y:source.y+source.h/2},b={x:target.x+target.w/2,y:target.y+target.h/2},dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<20)return [];
 const ux=dx/d,uy=dy/d,edge=r=>Math.min(Math.abs(ux)>1e-8?r.w/2/Math.abs(ux):Infinity,Math.abs(uy)>1e-8?r.h/2/Math.abs(uy):Infinity)+4;
 const from=edge(source),to=d-edge(target);if(to-from<8)return [];
 const point=q=>({x:a.x+ux*q,y:a.y+uy*q}),interval=r=>{let lo=-Infinity,hi=Infinity;for(const [v,u,min,max] of [[a.x,ux,r.x,r.x+r.w],[a.y,uy,r.y,r.y+r.h]]){if(Math.abs(u)<1e-8){if(v<min||v>max)return null;continue}const p=(min-v)/u,q=(max-v)/u;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));if(lo>hi)return null}return [lo,hi]};
 const clip=interval({x:safe.x+3,y:safe.y+3,w:safe.w-6,h:safe.h-6});if(!clip||clip[0]>from||clip[1]<to)return [];
 const p=Math.max(0,Math.min(1,progress)),head=from+(to-from)*p,tail=Math.max(from,head-44);
 let runs=[[tail,head]];
 for(const o of obstacles.filter(rect)){const q=interval(pad(o,4));if(!q)continue;runs=runs.flatMap(([l,h])=>q[1]<=l||q[0]>=h?[[l,h]]:[[l,Math.min(h,q[0])],[Math.max(l,q[1]),h]].filter(([x,y])=>y-x>=5))}
 return runs.filter(([l,h])=>h-l>=5).map(([l,h])=>({from:point(l),to:point(h),length:h-l}))
}
export function receiptCueColor(kind,r,l){
 if(kind==='recall'&&Object.hasOwn(recallFamilyColors,r.chapter))return recallFamilyColors[r.chapter];
 if(l.kind==='pay'||l.kind==='scrap'||l.kind==='shield'||l.kind==='energy-use')return '#ffd092';
 if(kind==='reactor'||(kind==='recall'&&Object.hasOwn(moduleColors,l.module)))return moduleColors[kind==='reactor'?'reactor':l.module];
 if(l.kind==='vp'||l.kind==='progress')return '#d7b4ff';if(l.kind==='energy')return moduleColors.reactor;if(l.kind==='credit'||kind==='battle-tactical')return moduleColors.treasury;
 return '#a4ffe0'
}
const resources={energy:'에너지',ice:'얼음',credit:'크레딧',titanium:'티타늄',nanocarbon:'나노카본'};
function resource(l){const a=l.from?.asset??l.to?.asset??l.asset??l.id;return typeof a==='string'?(Object.keys(resources).find(k=>a===k||a.startsWith('resource-'+k))||null):null}
export function receiptActionLabel(kind,r,l,count,arrived){
 const k=l.kind, res=resource(l),rn=res?resources[res]:'자원',n=count>1?' '+count+'개':'';
 if(kind==='launch'){if(l.id===r.shipId)return arrived?'발사 완료':'함선 발사';if(l.id.startsWith('raider-'))return arrived?'공습 도착':'약탈자 공습';if(l.caption)return l.caption;const ship=r.legs?.find(p=>p.id===r.shipId);if(res==='energy'&&r.verdict?.energyCost&&ship&&end(l)<=ship.delay)return '에너지 '+count+'개 '+(arrived?'지불 완료':'지불');return res?rn+' '+count+'개 '+(arrived?'획득':'이동'):'이동 확인'}
 if(kind==='recall'){if(k==='activate')return moduleNames[l.module]??'모듈 배치';if(k==='energy'||k==='credit'||k==='ice')return (resources[k]??rn)+' '+(arrived?'+':'')+count+'개';if(k==='repair')return arrived?'수리 완료':'과학선 수리';if(k==='ship')return arrived?'설계자 배치':'과학선 배치';if(k==='vp')return arrived?'예시 승점 +1':'승점 표식 이동';if(k==='progress')return arrived?'상업 진보 +1':'상업 진보 1칸';if(k==='energy-use')return '세관 에너지 1개';if(k==='pay')return '크레딧 1개 지불';if(l.id===r.energyId)return '사용 에너지 반환';if(l.id==='damage-1')return '방패 피해 제거';return '함선 '+count+'기 '+(arrived?'복귀':'회수')}
 if(kind==='free-bonus')return rn+' '+count+'개 '+(arrived?'획득':'선택');
 if(kind==='free-development')return k==='pay'?rn+' '+count+'개 '+(arrived?'지불 완료':'지불'):k==='repair'?'함선 '+count+'기 '+(arrived?'수리 완료':'수리'):rn+' '+count+'개 '+(arrived?'획득':'이동');
 if(kind==='free-discard')return rn+' '+count+'개 '+(arrived?'획득':'보상');
 if(kind==='construction')return k==='mount'?(arrived?'시설 결합 완료':'시설 결합'):rn+' '+count+'개 '+(arrived?'지불 완료':'지불');
 if(kind==='reactor')return l.id===r.shipId?(arrived?'주 반응로 배치 완료':'중순양함 배치'):rn+' '+count+'개 '+(arrived?'획득':'공급처 → 정거장');
 if(kind==='battle-tactical')return '크레딧 '+count+'개 '+(arrived?'획득':'전술 보상');
 if(kind==='battle-damage')return k==='scrap'?'함선 '+count+'기 '+(arrived?'폐기 완료':'폐기'):k==='shield'?(arrived?'방패 피해 적용':'방패 피해 표시'):k==='raider-return'?(arrived?'약탈자 복귀 완료':'약탈자 복귀'):'피해 처리';
 return '이동 확인';
}
// Non-moving effects use the same authoritative stage boundaries as the practice modules.
 // Reference-only counts must never be presented as a physical token movement.
export function receiptReferenceCue(kind,r,t){
 const legs=r.legs??[],last=legs.at(-1),target=last?.id, cue=(id,lines)=>({id:id??null,lines});
 if(kind==='launch'&&r.partial&&t>=Math.max(0,...legs.map(end))){
  if(r.activation?.kind==='moon')return cue(r.shipId,['맨 위 위성 1개','실물 확인']);
  if(r.sceneId==='launch-nebula')return cue(r.shipId,['남은 위성 획득','이벤트 덱 2장 확인','실물 확인']);
  if(r.activation?.kind==='monolith')return cue(r.shipId,['전술 카드 3장','실물 확인']);
 }
 if(kind==='recall'){
  if(r.chapter==='oxygen'&&t>=3500)return {...cue(null,['에너지 +1 · 얼음 +1','예시 승점 +1']),summary:true};
  if(r.chapter==='architect'&&t>=2600)return cue(target,t>=5400?['예시 전술 카드 +1']:['전술 카드 뽑기']);
  if(r.chapter==='customs'){
   const progress=legs.find(l=>l.kind==='progress');
   if(progress&&t>=end(progress))return cue(progress.id,['예시 상업 진보 +1','도착 칸 보너스 확인']);
  }
  // Return cleanup has no linked physical tactic card instances. Show an
  // explicitly unlinked reference at the controls after the actual energy return.
  const used=legs.find(l=>l.id===r.energyId);
  if(!r.chapter&&used&&Number.isFinite(end(used))&&t>=end(used))return cue(null,['예시 지속 카드 버림','새 일반 카드 유지']);

 }
 if(kind==='free-development'){
  if(Number.isFinite(r.flipAt)&&t>=r.flipAt){const paid=legs.filter(l=>l.kind==='pay').length,gained=legs.filter(l=>l.kind==='gain').length,repaired=legs.filter(l=>l.kind==='repair').length;return cue(null,[...(paid?['지불 '+paid+'개 · 획득 '+gained+'개']:repaired?['함선 '+repaired+'기 수리']:gained?['자원 '+gained+'개 획득']:[]),'예시 카드 사용 완료','전투 주사위 보너스 유지'])}
  const pays=legs.filter(l=>l.kind==='pay'),gains=legs.filter(l=>l.kind==='gain');if(pays.length&&gains.length&&t>=Math.max(...pays.map(end))&&t<Math.min(...gains.map(l=>l.delay)))return cue(null,['비용 '+pays.length+'개 지불 완료','자원 '+gains.length+'개 획득 예정'])
 }
 if(kind==='free-discard'&&r.mode==='reward'&&r.referenceOnly&&legs.length&&Number.isFinite(r.effectEnd)&&t>=r.effectEnd)return cue(null,['예시 토큰 1개 버림',(resources[r.asset]??'자원')+' '+r.amount+'개 획득','동일 토큰 재사용 불가']);
 if(kind==='construction'&&r.referenceBenefits){
  if(t>=6300)return cue(r.facilityId,['예시 개발 카드 +'+r.card,'예시 '+r.track+' 진보 +'+r.progress,'예시 승점 +'+r.score]);
  if(t>=r.effectEnd)return cue(r.facilityId,['수송선 영구 배정','일반 회수·재건조 제외']);
  if(t>=2600&&t<3800)return cue(r.shipId,['지도자 '+r.leadersPaid+'명 배정','참고 수량']);
 }
 if(kind==='reactor'&&r.timing){if(t>=r.timing.energyEnd)return cue(r.shipId,['주 반응로 활성화 완료','에너지 2개 획득']);if(t>=r.timing.reactorEnd&&t<r.timing.energyStart)return cue(legs[1]?.id,['공급처 에너지 2개']);if(t>=r.timing.shipEnd&&t<r.timing.reactorEnd)return cue(r.shipId,['주 반응로 활성화','에너지 2개'])}
 if(kind==='battle-damage'){if(t>=r.effectEnd)return cue('cruiser',['방패 피해 적용 · 생존','중순양함 지역 유지','즉시 재전투 없음'])}
 if(kind==='free-bonus'&&legs.length&&Number.isFinite(r.remaining)&&Number.isFinite(r.selected)&&t>=Math.max(...legs.map(end)))return cue(null,['선택 자원 '+r.selected+'개 획득','미선택·불가 '+r.remaining+'개 유지','함선 이동 없음']);
 return null;
}
// Reference-only effects take priority over repeated arrival text for these
// examples, but never interrupt actual movement or hide its outline.
export function receiptReferencePriority(kind,reference){return !!reference&&((kind==='recall'&&reference.summary===true)||['construction','battle-damage','free-development','free-discard','free-bonus'].includes(kind))}
export function receiptReferenceVariants(kind,reference){const lines=reference?.lines??[];if(!receiptReferencePriority(kind,reference))return [lines];
 const wrap=line=>{const words=line.split(' ');if(words.length<2)return [line];let best=[line],score=Infinity;for(let i=1;i<words.length;i++){const a=words.slice(0,i).join(' '),b=words.slice(i).join(' '),cost=Math.max(a.length,b.length);if(cost<score){best=[a,b];score=cost}}return best};
 const compact=lines.flatMap(wrap);return compact.join('|')===lines.join('|')?[lines]:[lines,compact]
}
function groupKey(kind,r,l){if(kind==='recall'&&l.module)return l.module+'|'+l.kind;if(kind==='launch')return l.id===r.shipId?'ship':l.caption??l.id;if(kind==='recall'&&!l.kind)return l.id===r.energyId?'energy':l.id==='damage-1'?'damage':'ship';return (l.kind??'')+'|'+(resource(l)??'')}
export function receiptGroups(kind,r){const out=new Map();for(const l of r.legs){const key=[l.delay,end(l),groupKey(kind,r,l)].join('|');if(!out.has(key))out.set(key,{key,delay:l.delay,end:end(l),legs:[]});out.get(key).legs.push(l)}return [...out.values()].sort((a,b)=>a.delay-b.delay)}
export function receiptCuePhase(groups,t){const active=groups.filter(g=>t>=g.delay&&t<g.end);if(active.length)return {mode:'move',groups:active};const done=groups.filter(g=>g.end<=t),next=groups.filter(g=>g.delay>t);if(done.length){const last=Math.max(...done.map(g=>g.end));if(!next.length||t-last<600)return {mode:'arrival',groups:done.filter(g=>g.end>=last-250)}}if(next.length){const first=next[0].delay;return {mode:'prepare',groups:next.filter(g=>g.delay===first)}}return {mode:'arrival',groups:done}}
export function createReceiptNativeCue({kind,receipt,obstacles=()=>[],printed=()=>[],referenceTarget=()=>null,reduced=()=>false,cameraKey=()=>''}){
 const groups=receiptGroups(kind,receipt);let cache=null;
 const phaseAt=t=>{if(kind==='reactor'&&t>=receipt.timing?.energyEnd){const energy=groups.filter(g=>g.legs.every(l=>l.id!==receipt.shipId));if(energy.length)return {mode:'arrival',groups:[{key:'reactor-energy-complete',delay:Math.min(...energy.map(g=>g.delay)),end:Math.max(...energy.map(g=>g.end)),legs:energy.flatMap(g=>g.legs)}]}}return receiptCuePhase(groups,t)};
 const project=(view,camera,row,ratio)=>{const b=view.screenBounds(row,camera);return {x:b.x/ratio,y:b.y/ratio,w:b.w/ratio,h:b.h/ratio}};
 const color=l=>receiptCueColor(kind,receipt,l);
 function decorate(items,state){if(!cache||reduced()||state.complete)return items;const phase=phaseAt(state.time);if(phase.mode==='move')return items;const selected=new Map(phase.groups.flatMap(g=>g.legs.map(l=>[l.id,{l,g}])));return items.map(row=>{const q=selected.get(row.id);if(!q||row.projection!=='sprite')return row;const cap=cache.scales.get(row.id)??1,t=phase.mode==='prepare'?Math.max(0,Math.min(1,1-(q.g.delay-state.time)/700)):Math.max(0,Math.min(1,(state.time-q.g.end)/700)),pulse=Math.sin(Math.PI*t)**2;return {...row,presentationScale:1+(cap-1)*pulse,presentationGlow:color(q.l)}})}
 // A crowded board can leave no safe corridor for a transfer stroke.
 // Use a brief matched pulse at whichever physical endpoints are unobscured.
 function drawBlockedTransfer(ctx,source,target,progress,color,safe,guard){
  const endpoints=[[source,1-progress],[target,progress]];
  let count=0;
  for(const [endpoint,weight] of endpoints){
   if(!endpoint||weight<.1)continue;
   const b=pad(endpoint.b,5+weight*3);
   if(!within(safe,b)||guard.some(o=>hit(o,b)))continue;
   ctx.beginPath();
   ctx.ellipse(b.x+b.w/2,b.y+b.h/2,b.w/2,b.h/2,0,0,2*Math.PI);
   ctx.strokeStyle=color;
   ctx.lineWidth=2;
   ctx.globalAlpha=.4+weight*.55;
   ctx.stroke();
   count++;
  }
  ctx.globalAlpha=1;
  return count;
 }
 function draw({ctx,view,camera,items,state,canvas,cssRatio=1}){
  const ratio=cssRatio,cr=canvas.getBoundingClientRect(),safe={x:8,y:8,w:cr.width-16,h:cr.height-16},phase=phaseAt(state.time),reference=phase.mode==='move'?null:receiptReferenceCue(kind,receipt,state.time),causes=receiptCauseLinks(kind,receipt,state.time),causeIds=new Set(causes.map(c=>c.id)),transfers=phase.mode!=='move'&&!state.complete&&!reduced()?receiptTransferWindow(kind,receipt,state.time):[],transferIds=new Set(transfers.map(c=>c.target)),key=cameraKey()+'|'+phase.mode+'|'+phase.groups.map(g=>g.key).join(',')+'|'+(reference?reference.id+reference.lines.join('|'):'')+'|'+causes.map(c=>c.id).join(',')+'|'+cr.width+'|'+cr.height+'|'+ratio+'|'+!!state.complete;
  const visible=items.filter(r=>r.visible!==false&&r.pickVisibility!=='hidden'&&(r.opacity??1)>0),active=new Set(phase.groups.flatMap(g=>g.legs.map(l=>l.id)));
  const bounds=(cache?.key!==key?visible:visible.filter(row=>active.has(row.id)||causeIds.has(row.id)||transferIds.has(row.id)||row.id===reference?.id)).map(row=>({row,b:project(view,camera,row,ratio)})).filter(o=>rect(o.b)&&hit(safe,o.b));
  if(cache?.key!==key){const hud=obstacles().filter(Boolean).map(r=>({x:r.left-cr.left,y:r.top-cr.top,w:r.width,h:r.height})).filter(rect),ink=printed().filter(rect).map(r=>({...r,x:r.x-cr.left,y:r.y-cr.top})),other=bounds.filter(o=>!active.has(o.row.id)&&o.row.projection==='sprite').map(o=>o.b),scales=receiptJointScales(bounds.filter(o=>active.has(o.row.id)).map(o=>({id:o.row.id,b:o.b})),safe,[...hud,...other]);
   cache={key,hud,ink,other,otherRows:bounds.filter(o=>!active.has(o.row.id)&&o.row.projection==='sprite'),scales,labels:[],referenceShown:false,fallbackLabels:[],omittedLabels:[]};ctx.save();ctx.font='600 14px system-ui,sans-serif';
   if(phase.mode!=='move'&&!receiptReferencePriority(kind,reference))for(const g of phase.groups){const targets=g.legs.map(l=>bounds.find(o=>o.row.id===l.id)).filter(Boolean);if(!targets.length)continue;const guard=targets.map(o=>{const cap=scales.get(o.row.id)??1,b=o.b;return pad({x:b.x-b.w*(cap-1)/2,y:b.y-b.h*(cap-1)/2,w:b.w*cap,h:b.h*cap},3)});const text=receiptActionLabel(kind,receipt,g.legs[0],g.legs.length,phase.mode==='arrival'),words=text.split(' '),variants=[[text]];if(words.length>1)for(let i=1;i<words.length;i++)variants.push([words.slice(0,i).join(' '),words.slice(i).join(' ')]);const cause=causes.find(c=>g.legs.every(l=>c.effects.includes(l.id)));if(cause&&phase.mode==='prepare')variants.unshift([moduleNames[cause.module],text]);const sizes=variants.map(lines=>({lines,w:Math.ceil(Math.max(...lines.map(t=>{const m=ctx.measureText(t);return Math.max(m.width,(m.actualBoundingBoxLeft||0)+(m.actualBoundingBoxRight||0))})))+14,h:lines.length*20+10}));
    const otherActive=bounds.filter(o=>active.has(o.row.id)&&!targets.includes(o)).map(o=>{const b=o.b,s=scales.get(o.row.id)??1;return pad({x:b.x-b.w*(s-1)/2,y:b.y-b.h*(s-1)/2,w:b.w*s,h:b.h*s},3)});const obstacles=[...hud,...ink,...other,...guard,...otherActive,...cache.labels];let p=guard.map(target=>planNearCue({safe,target,sizes,obstacles})).filter(Boolean).sort((a,b)=>Number(!a.link)-Number(!b.link)||a.score-b.score)[0];
    // Core simultaneous module labels must remain identifiable even where
    // the local printed board / adjacent silhouettes leave no safe label slot.
    // A neutral, unlinked fallback beside controls cannot imply a false position.
    if(!p&&kind==='recall'){const r=referenceTarget(),target=r?{x:r.left-cr.left,y:r.top-cr.top,w:r.width,h:r.height}:null;if(rect(target)){p=planNearCue({safe,target,sizes,obstacles});if(p){p={...p,link:null};cache.fallbackLabels.push(text)}}}
    if(p)cache.labels.push({...p,color:color(g.legs[0])});else cache.omittedLabels.push(text);
   }
   if(reference){
    const guard=o=>{const b=o.b,c=scales.get(o.row.id)??1;return pad({x:b.x-b.w*(c-1)/2,y:b.y-b.h*(c-1)/2,w:b.w*c,h:b.h*c},3)};
    const o=bounds.find(o=>o.row.id===reference.id),guards=bounds.filter(p=>p.row.projection==='sprite').map(guard),lines=reference.lines;
    const sizes=receiptReferenceVariants(kind,reference).map(lines=>({lines,w:Math.ceil(Math.max(...lines.map(t=>{const m=ctx.measureText(t);return Math.max(m.width,(m.actualBoundingBoxLeft||0)+(m.actualBoundingBoxRight||0))})))+14,h:lines.length*20+10}));
    const avoid=[...hud,...ink,...guards,...cache.labels];
    let p=o?planNearCue({safe,target:guard(o),sizes,obstacles:avoid}):null;
    if(!p){const r=referenceTarget(),target=r?{x:r.left-cr.left,y:r.top-cr.top,w:r.width,h:r.height}:null;if(rect(target)){p=planNearCue({safe,target,sizes,obstacles:avoid});if(p)p={...p,link:null}}}
    if(p){cache.labels.push({...p,color:'#d7b4ff'});cache.referenceShown=true}else if(kind==='recall'||receiptReferencePriority(kind,reference))cache.omittedLabels.push(lines.join(' / '))
   }
   ctx.restore();
  }
  ctx.save();ctx.setTransform(ratio,0,0,ratio,0,0);let tails=0;if(phase.mode==='move'&&!reduced())for(const g of phase.groups)for(const l of g.legs){const o=bounds.find(o=>o.row.id===l.id);if(!o)continue;const start=project(view,camera,{...o.row,...l.from,lift:0},ratio),origin={x:start.x+start.w/2,y:start.y+start.h/2};const tail=receiptMotionTail(origin,o.b,safe,[...cache.hud,...cache.other,...bounds.filter(p=>p.row.id!==l.id).map(p=>p.b)]);if(!tail)continue;tails++;ctx.lineCap='round';for(const [width,alpha] of [[5,.16],[2,.55]]){ctx.beginPath();ctx.moveTo(tail.tail.x,tail.tail.y);ctx.lineTo(tail.head.x,tail.head.y);ctx.lineWidth=width;ctx.strokeStyle=color(l);ctx.globalAlpha=alpha;ctx.stroke()}ctx.globalAlpha=1}let transferCount=0,endpointPulseCount=0;for(const tr of transfers){const a=bounds.find(o=>o.row.id===tr.source),b=bounds.find(o=>o.row.id===tr.target);
 const guard=[...cache.hud,...cache.ink,...cache.labels,...cache.otherRows.filter(o=>o.row.id!==tr.source&&o.row.id!==tr.target).map(o=>o.b),...bounds.filter(o=>o.row.id!==tr.source&&o.row.id!==tr.target&&active.has(o.row.id)).map(o=>{const k=cache.scales.get(o.row.id)??1,b=o.b;return {x:b.x-b.w*(k-1)/2,y:b.y-b.h*(k-1)/2,w:b.w*k,h:b.h*k}})];
 const segments=receiptTransferSegments(a?.b,b?.b,safe,guard,tr.progress);
 if(!segments.length)endpointPulseCount+=drawBlockedTransfer(ctx,a,b,tr.progress,tr.color,safe,[...cache.hud,...cache.labels]);
 for(const seg of segments){transferCount++;ctx.lineCap='round';for(const [width,alpha] of [[6,.20],[2,.88]]){ctx.strokeStyle=tr.color;ctx.lineWidth=width;ctx.globalAlpha=alpha;ctx.beginPath();ctx.moveTo(seg.from.x,seg.from.y);ctx.lineTo(seg.to.x,seg.to.y);ctx.stroke()}ctx.globalAlpha=1}
 }let causeRings=0;for(const c of causes){if(active.has(c.id))continue;const o=bounds.find(b=>b.row.id===c.id);if(!o)continue;const b=pad(o.b,5);if(!within(safe,b)||cache.hud.some(h=>hit(h,b)))continue;causeRings++;ctx.strokeStyle=c.color;ctx.lineWidth=2;ctx.globalAlpha=.8;ctx.beginPath();ctx.ellipse(b.x+b.w/2,b.y+b.h/2,b.w/2,b.h/2,0,0,2*Math.PI);ctx.stroke();ctx.globalAlpha=1}for(const g of (kind!=='recall'&&receiptReferencePriority(kind,reference)?[]:phase.groups))for(const l of g.legs){const o=bounds.find(o=>o.row.id===l.id);if(!o||!within(safe,o.b))continue;const b=o.b;ctx.strokeStyle=color(l);ctx.lineWidth=1.5;ctx.globalAlpha=.85;ctx.beginPath();ctx.ellipse(b.x+b.w/2,b.y+b.h/2,Math.max(6,b.w/2+3),Math.max(5,b.h/2+3),0,0,2*Math.PI);ctx.stroke();ctx.globalAlpha=1}
  if(receiptReferencePriority(kind,reference)){const o=bounds.find(o=>o.row.id===reference.id);if(o){const b=pad(o.b,4);if(within(safe,b)&&!cache.hud.some(h=>hit(h,b))){ctx.strokeStyle='#d7b4ff';ctx.lineWidth=2;ctx.globalAlpha=.85;ctx.beginPath();ctx.ellipse(b.x+b.w/2,b.y+b.h/2,b.w/2,b.h/2,0,0,2*Math.PI);ctx.stroke();ctx.globalAlpha=1}}}
  for(const p of cache.labels){if(p.link){ctx.beginPath();ctx.strokeStyle=p.color;ctx.lineWidth=1;ctx.moveTo(p.link.start.x,p.link.start.y);ctx.lineTo(p.link.end.x,p.link.end.y);ctx.stroke()}ctx.beginPath();ctx.roundRect(p.x,p.y,p.w,p.h,6);ctx.fillStyle='rgba(7,9,10,.50)';ctx.strokeStyle=p.color;ctx.lineWidth=1;ctx.fill();ctx.stroke();ctx.font='600 14px system-ui,sans-serif';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.strokeStyle='#000';ctx.lineWidth=2.5;for(const [i,t] of p.lines.entries()){ctx.strokeText(t,p.x+7,p.y+15+i*20);ctx.fillText(t,p.x+7,p.y+15+i*20)}}
  ctx.restore();canvas.dataset.nativeReceiptFallbackLabels=cache.fallbackLabels.join('|');canvas.dataset.nativeReceiptOmittedLabels=cache.omittedLabels.join('|');canvas.dataset.nativeReceiptTransfers=String(transferCount);canvas.dataset.nativeReceiptEndpointPulses=String(endpointPulseCount);canvas.dataset.nativeReceiptTails=String(tails);canvas.dataset.nativeReceiptCauses=causes.map(c=>c.module).join(',');canvas.dataset.nativeReceiptCauseRings=String(causeRings);canvas.dataset.nativeReceiptPhase=phase.mode;canvas.dataset.nativeReceiptLabels=cache.labels.map(p=>p.lines.join(' ')).join('|');canvas.dataset.nativeReceiptReference=reference?.lines.join(' / ')??'';canvas.dataset.nativeReceiptReferenceShown=String(cache.referenceShown);
 }
 return {decorate,draw,clear(){cache=null}};
}
