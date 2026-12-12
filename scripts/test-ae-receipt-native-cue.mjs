import * as N from '../src/games/andromedas-edge/receipt-native-cue.mjs';
// Synthetic receipt coordinates and mocked Canvas/HUD; not live browser validation.
const run=()=>{
let checks=0;const ok=(v,m)=>{checks++;if(!v)throw Error(m)},leg=(id,kind,delay,duration,from,to,extra={})=>({id,kind,delay,duration,from,to,...extra}),pt=(x,y,asset)=>({x,y,asset}),cases=[
 ['launch',{shipId:'transport-1',legs:[leg('transport-1',null,700,1000,pt(90,340),pt(120,160)),leg('resource-ice','gain',2400,800,pt(260,150,'ice'),pt(90,340,'ice'))]}],
 ['recall',{legs:[leg('transport-1','activate',800,1000,pt(75,170),pt(140,340),{module:'shipwright'}),leg('cruiser','activate',800,1000,pt(240,170),pt(240,340),{module:'reactor'}),leg('resource-energy','energy',2400,800,pt(250,250,'energy'),pt(230,380,'energy'),{module:'reactor'})]}],
 ['recall',{energyId:'resource-energy',legs:[leg('fighter',null,700,1000,pt(100,160),pt(100,350)),leg('transport-1',null,700,1000,pt(180,160),pt(180,350)),leg('damage-1',null,1900,400,pt(200,350),pt(250,350)),leg('resource-energy',null,2500,800,pt(100,350),pt(250,250))]}],
 ['free-bonus',{legs:[leg('resource-ice','gain',700,1000,pt(90,160,'ice'),pt(90,350,'ice')),leg('resource-ice-2','gain',700,1000,pt(230,160,'ice'),pt(230,350,'ice'))]}],
 ['free-development',{legs:[leg('resource-credit','pay',700,1000,pt(100,350,'credit'),pt(240,250,'credit')),leg('resource-energy','gain',2500,800,pt(230,250,'energy'),pt(110,350,'energy'))]}],
 ['free-discard',{legs:[leg('resource-credit','gain',700,1000,pt(220,220,'credit'),pt(110,350,'credit'))]}],
 ['construction',{legs:[leg('resource-ice','pay',700,1000,pt(100,350,'ice'),pt(230,250,'ice')),leg('development-factory','mount',2400,1000,pt(250,350),pt(130,160))]}],
 ['battle-damage',{legs:[leg('transport-1','scrap',700,1000,pt(100,160),pt(220,250)),leg('damage-1','shield',2400,800,pt(210,250),pt(100,350)),leg('raider-1','raider-return',3600,800,pt(130,180),pt(220,350))]}]
 ];let labels=0;const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
for(const [kind,r] of cases){r.end=Math.max(...r.legs.map(l=>l.delay+l.duration))+1200;const frozen=JSON.stringify(r),frame=N.receiptSceneFrame(r,()=>({x:60,y:120,w:230,h:280}));ok(frame&&r.legs.every(l=>[l.from,l.to].every(p=>p.x>=frame.x&&p.y>=frame.y&&p.x<=frame.x+frame.w&&p.y<=frame.y+frame.h)),'frame endpoints');
 const groups=N.receiptGroups(kind,r);ok(groups.flatMap(g=>g.legs).length===r.legs.length,'no dropped legs');
 for(const [w,h] of [[320,568],[390,844],[844,390],[1280,900]])for(const ratio of [1,2]){const scale=Math.min(w/320,h/568),x0=(w-320*scale)/2,y0=(h-568*scale)/2,project=p=>({x:(x0+p.x*scale),y:(y0+p.y*scale)}),view={screenBounds(row){const p=project(row);return {x:(p.x-8)*ratio,y:(p.y-8)*ratio,w:16*ratio,h:16*ratio}}},canvas={dataset:{},getBoundingClientRect:()=>({left:0,top:0,width:w,height:h})},hud={left:0,top:0,width:w,height:45},ink={x:w-45,y:65,w:35,h:50},trace=[];let last;
 const ctx={save(){},restore(){},setTransform(){},beginPath(){},ellipse(){},stroke(){},fill(){},moveTo(){},lineTo(){},roundRect(x,y,w,h){last={x,y,w,h};trace.push(last)},strokeText(){},fillText(t,x,y){labels++;ok(last&&x>=last.x&&y>=last.y&&y<last.y+last.h,'text inside')},measureText:t=>({width:[...t].length*11})};
 const cue=N.createReceiptNativeCue({kind,receipt:r,cameraKey:()=>kind,obstacles:()=>[hud],printed:()=>[ink]});
 for(const t of [...new Set([0,...r.legs.flatMap(l=>[l.delay-1,l.delay+1,l.delay+l.duration]),r.end])].sort((a,b)=>a-b)){const items=r.legs.map(l=>{const u=Math.max(0,Math.min(1,(t-l.delay)/l.duration));return {id:l.id,projection:'sprite',w:16,h:16,x:l.from.x+(l.to.x-l.from.x)*u,y:l.from.y+(l.to.y-l.from.y)*u}}),state={time:t,complete:t===r.end};trace.length=0;cue.draw({ctx,view,camera:{},items,state,canvas,cssRatio:ratio});const phase=N.receiptCuePhase(groups,t),d=cue.decorate(items,state);ok(d.every((p,i)=>p.x===items[i].x&&p.y===items[i].y&&p.w===items[i].w&&(p.presentationScale??1)<=2.5),'visual only');ok(phase.mode!=='move'||trace.length===0,'movement labels suppressed');for(let i=0;i<trace.length;i++){const q=trace[i];ok(q.x>=8&&q.y>=8&&q.x+q.w<=w-8&&q.y+q.h<=h-8,'bounds');ok(!ov(q,ink)&&!ov(q,{x:0,y:0,w,h:45}),'HUD/print');ok(!trace.slice(0,i).some(p=>ov(p,q)),'parallel labels');} }cue.clear();}
 ok(JSON.stringify(r)===frozen,'receipt immutable');
}
// Actual launch receipt shape: jump cost precedes ship departure; a later energy reward is not a payment.
const cost={id:'resource-energy-1',from:{asset:'energy'},delay:600,duration:1250},ship={id:'transport-1',delay:2350,duration:1500},gain={...cost,delay:5100},jump={shipId:ship.id,verdict:{energyCost:1},legs:[cost,ship,gain]};
ok(N.receiptActionLabel('launch',jump,cost,1,false)==='에너지 1개 지불','jump cost departure');
ok(N.receiptActionLabel('launch',jump,cost,1,true)==='에너지 1개 지불 완료','jump cost arrival');
ok(N.receiptActionLabel('launch',jump,gain,1,true)==='에너지 1개 획득','post-launch energy reward');
ok(N.receiptActionLabel('free-development',{}, {...cost,kind:'pay'},2,true)==='에너지 2개 지불 완료','development cost');
ok(N.receiptActionLabel('construction',{}, {...cost,kind:'mount'},1,true)==='시설 결합 완료','construction arrival');
// Stationary reference effects: exact authored boundaries, not physical card/track movements.
const effect={id:'resource-energy',kind:'gain',delay:1100,duration:1500,from:{asset:'energy',x:150,y:150},to:{asset:'energy',x:180,y:180}};
const construction={legs:[effect],referenceBenefits:true,shipId:'ship',facilityId:'facility',effectEnd:5400,leadersPaid:2,card:1,track:'상업',progress:1,score:4};
const refCases=[
 ['recall',{chapter:'architect',legs:[effect]},2599,null],
 ['recall',{chapter:'architect',legs:[effect]},2600,'전술 카드 뽑기'],
 ['recall',{chapter:'architect',legs:[effect]},5400,'예시 전술 카드 +1'],
 ['recall',{chapter:'customs',legs:[effect]},5750,'예시 상업 진보 +1|도착 칸 보너스 확인'],
 ['recall',{chapter:'oxygen',legs:[effect]},3500,'예시 승점 +1'],
 ['free-development',{legs:[effect],flipAt:3150},3149,null],
 ['free-development',{legs:[effect],flipAt:3150},3150,'예시 카드 사용 완료|전투 주사위 보너스 유지'],
 ['construction',construction,2600,'지도자 2명 배정|참고 수량'],
 ['construction',construction,5400,'수송선 영구 배정|일반 회수·재건조 제외'],
 ['construction',construction,6300,'예시 개발 카드 +1|예시 상업 진보 +1|예시 승점 +4'],
 ['launch',{legs:[effect],partial:true,shipId:'ship',activation:{kind:'moon'}},2600,'맨 위 위성 1개|실물 확인'],
 ['free-bonus',{legs:[effect],remaining:2},2600,'미선택·불가 자원|2개 유지']
];
for(const [k,r,t,want] of refCases)ok((N.receiptReferenceCue(k,r,t)?.lines.join('|')??null)===want,'stationary reference '+k+' '+t);
ok(N.receiptReferenceCue('recall',{chapter:'customs',legs:[{...effect,id:'customs-energy',kind:'energy-use'},{...effect,id:'credit-pay',kind:'pay'}]},5750).id==='customs-energy','customs effect stays at customs energy, not payment supply');
{
 const control={left:110,top:650,width:152,height:48},canvas={dataset:{},getBoundingClientRect:()=>({left:0,top:0,width:390,height:844})},view={screenBounds:row=>({x:row.x-8,y:row.y-8,w:16,h:16})},items=[{id:effect.id,x:180,y:180,w:16,h:16,projection:'sprite'}],boxes=[];
 const ctx={save(){},restore(){},setTransform(){},beginPath(){},ellipse(){},stroke(){},fill(){},moveTo(){},lineTo(){},roundRect(x,y,w,h){boxes.push({x,y,w,h})},strokeText(){},fillText(){},measureText:t=>({width:[...t].length*10})};
 const cue=N.createReceiptNativeCue({kind:'free-development',receipt:{legs:[effect],flipAt:3150,end:6000},obstacles:()=>[control],referenceTarget:()=>control});
 const draw=t=>cue.draw({ctx,canvas,view,camera:{},items,state:{time:t,complete:false}});
 draw(1500);ok(canvas.dataset.nativeReceiptReference==='','no reference during movement');
 boxes.length=0;draw(3500);ok(canvas.dataset.nativeReceiptReferenceShown==='true'&&canvas.dataset.nativeReceiptLabels.includes('예시 카드 사용 완료'),'neutral compact summary near controls');
 ok(boxes.every(b=>!ov(b,{x:control.left,y:control.top,w:control.width,h:control.height})),'summary does not cover controls');
}
// Shared receipt emphasis: simultaneous enlarged pieces cannot collide.
{
 const safe={x:0,y:0,w:320,h:568},a={x:100,y:100,w:16,h:16},b={x:131,y:100,w:16,h:16},scales=N.receiptJointScales([{id:'a',b:a},{id:'b',b:b}],safe);
 ok(scales.get('a')>1,'first piece can enlarge');ok(8*(scales.get('a')+scales.get('b'))<=31,'joint enlargement does not collide');
 const tail=N.receiptMotionTail({x:10,y:108},a,safe);
 ok(tail&&tail.length<=30&&tail.head.x<a.x,'short trail behind silhouette');
 ok(N.receiptMotionTail({x:10,y:108},a,safe,[{x:75,y:100,w:10,h:16}])===null,'protected piece blocks trail');
 ok(N.receiptMotionTail({x:108,y:108},a,safe)===null,'no trail at rest');
 ok(N.receiptMotionTail({x:0,y:108},{x:5,y:100,w:16,h:16},safe)===null,'edge clipping prevents overflow');
}
// Explicitly attributed module causes: do not manufacture links from timing.
{
 const make=(id,module,kind,delay,duration)=>({id,module,kind,delay,duration,from:{x:100,y:100},to:{x:150,y:200}}),
  a=make('cruiser','reactor','activate',1100,1550),b=make('fighter','treasury','activate',1100,1550),c=make('transport-1','shipwright','activate',1100,1550),e=make('energy-1','reactor','energy',4000,1450),e2={...e,id:'energy-2'},cr=make('credit-1','treasury','credit',4000,1450),repair=make('science','shipwright','repair',4000,1250),unlinked=make('other',undefined,'credit',4000,1450);
 const r={legs:[a,b,c,e,e2,cr,repair,unlinked]};
 ok(N.receiptCauseLinks('recall',r,2649).length===0,'no reward cause before activation');
 const cs=N.receiptCauseLinks('recall',r,2650);ok(cs.length===3,'all three real activations');ok(cs[0].effects.join(',')==='energy-1,energy-2','two energy tokens belong to reactor');ok(cs[1].effects.join(',')==='credit-1','treasury only its own credit');ok(cs[2].effects.join(',')==='science','shipwright only repair');
 ok(new Set(cs.map(x=>x.color)).size===3,'distinct module colors');ok([a,e,e2].every(l=>N.receiptCueColor('recall',r,l)===cs[0].color),'reactor consistent color');ok([b,cr].every(l=>N.receiptCueColor('recall',r,l)===cs[1].color),'treasury consistent color');ok([c,repair].every(l=>N.receiptCueColor('recall',r,l)===cs[2].color),'shipwright consistent color');
 ok(N.receiptCauseLinks('recall',r,4000).length===3,'cause persists through concurrent moves');ok(N.receiptCauseLinks('recall',r,6151).length===0,'cause ends after arrival hold');ok(!N.receiptCauseLinks('free-development',r,4000).length,'unrelated action no attribution');
 const rr={shipId:a.id,legs:[{...a,kind:'ship'},e,e2]};ok(N.receiptCauseLinks('reactor',rr,4000)[0].effects.length===2,'standalone reactor matched');ok(N.receiptCueColor('reactor',rr,{...e,kind:'pay'})!==cs[0].color,'payments not reward-colored');
}
// Pre-reward causal pulse: actual attribution, fixed window, clipped light.
{
 const a={id:'ship',kind:'activate',module:'reactor',delay:100, duration:900},b={id:'energy-a',kind:'energy',module:'reactor',delay:2000,duration:500},c={...b,id:'energy-b'},r={legs:[a,b,c]};
 ok(N.receiptTransferWindow('recall',r,1299).length===0,'no premature transfer');
 const p=N.receiptTransferWindow('recall',r,1650);ok(p.length===1&&p[0].source==='ship'&&p[0].target==='energy-a'&&p[0].progress===.5,'deduplicated actual reward pulse');
 ok(N.receiptTransferWindow('recall',r,2000).length===0,'no transfer while reward moves');
 ok(!N.receiptTransferWindow('free-bonus',r,1650).length,'no inferred cause');
 const safe={x:0,y:0,w:320,h:568},s={x:20,y:90,w:20,h:20},t={x:220,y:90,w:20,h:20};
 const q=N.receiptTransferSegments(s,t,safe,[],.5);ok(q.length===1&&q[0].length<=44&&q[0].from.x>=34,'short forward pulse');
 const obstacle={x:95,y:90,w:15,h:20},clipped=N.receiptTransferSegments(s,t,safe,[obstacle],.5);
 ok(clipped.length>0&&clipped.every(seg=>seg.to.x<=91||seg.from.x>=114),'light clips around protected object');
 ok(!N.receiptTransferSegments(s,t,safe,[{x:40,y:80,w:170,h:40}],.5).length,'fully occluded pulse suppressed');
 ok(!N.receiptTransferSegments(s,{x:330,y:90,w:20,h:20},safe,[],.5).length,'offscreen target rejected');
 ok(!N.receiptTransferSegments(s,s,safe,[],.5).length,'same position no pulse');
 ok(!N.receiptTransferSegments(s,t,safe,[],0).length,'starts without flash');
}
ok(labels>0,'labels rendered');ok(N.receiptSceneFrame({legs:[]})===null,'empty receipt');return {checks,labels,scenarios:cases.length,viewports:8};
};
console.log(JSON.stringify(run()));
