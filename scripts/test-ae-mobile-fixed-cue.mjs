import * as M from '../src/games/andromedas-edge/mobile-fixed-cue.mjs';
const run=()=>{
let count=0,draws=0;const ok=(v,m)=>{count++;if(!v)throw Error(m)};
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
for(const [w,h] of [[320,568],[360,740],[360,800],[390,844],[844,390],[1280,900]]){
 const safe={x:8,y:8,w:w-16,h:h-16},source={x:w*.28,y:h*.28,w:18,h:18},dest={x:w*.48,y:h*.68,w:18,h:18},route=M.protectedRoute([source,dest]),hud=[{x:0,y:0,w,h:65},{x:w-145,y:75,w:145,h:130},{x:0,y:h-56,w,h:56}];let previous=null;
 for(let i=0;i<=100;i++){const t=i/100,target={x:source.x+(dest.x-source.x)*t,y:source.y+(dest.y-source.y)*t,w:18,h:18},q=M.chooseCuePanel({safe,target,sizes:[{w:144,h:52,variant:'full'},{w:100,h:32,variant:'short'}],obstacles:[route,...hud],previous});if(q){ok(q.x>=safe.x&&q.y>=safe.y&&q.x+q.w<=safe.x+safe.w&&q.y+q.h<=safe.y+safe.h,'bounds');ok(![target,route,...hud].some(r=>overlap(r,q)),'occlusion');previous=q}else ok(true,'safe omission')}
 const scale=M.boundedScale(source,safe,hud);ok(scale>=1&&scale<=2.35,'scale');ok(M.boundedScale(source,safe,[source])===1,'baseline overlap');ok(M.chooseCuePanel({safe,target:source,sizes:[{w:100,h:32}],obstacles:[safe]})===null,'blocked');ok(M.chooseCuePanel({safe,target:source,sizes:[{w:w+1,h:30}]})===null,'oversized');
}
const end=2200;for(let t=0;t<=end+M.mobileCueHold;t+=25){const f=M.mobileCueFrame(t,end);ok(Number.isFinite(f.scale)&&f.scale>=1,'finite');if(t>=end+800&&t<end+M.mobileCueHold)ok(f.phase==='result'&&!f.complete,'read hold');const red=M.mobileCueFrame(t,end,true);ok(red.strength===0&&red.scale===1,'reduced')}
ok(M.mobileCueFrame(end+M.mobileCueHold,end).complete,'complete');ok(M.mobileCueFrame(1000,end).phase==='departure','departure');ok(M.mobileCueFrame(1700,end).phase==='move','move');
const leg={id:'moon',from:{x:80,y:130},to:{x:160,y:300},delay:1350,duration:850};let textRects=[];const ctx={save(){},restore(){},setTransform(){},beginPath(){},ellipse(){},stroke(){},fill(){},roundRect(x,y,w,h){textRects.push({x,y,w,h})},fillText(){draws++},measureText(s){return {width:s.length*14}}};
for(const ratio of [1,2]){
 const view={screenBounds(r){return {x:(r.x-9)*ratio,y:(r.y-9)*ratio,w:18*ratio,h:18*ratio}}},canvas={width:390*ratio,height:844*ratio,getBoundingClientRect(){return {left:0,top:0,width:390,height:844}}};let key='a',blocked=0,allowed=true,placed=0,resets=0;
 const cue=M.createMobileFixedCue({origin:{x:320,y:80},leg,moveEnd:end,departureLabel:'위성',moveLabel:'이동',arrivalLabel:'장착 완료',relatedLabel:'실제 보상 없음',cameraKey:()=>key,obstacles:()=>[{left:0,top:0,width:390,height:65}],placeControls:g=>{placed++;ok(g.route.w>0&&g.route.h>0,'control route');return allowed},onBlocked:()=>blocked++,resetControls:()=>resets++});
 const items=[{id:'moon',x:80,y:130,w:18,h:18,projection:'sprite'}];
 for(const t of [0,650,1000,1350,1700,2200,2600,3100,4800,5500]){const state={time:t},d=cue.decorate(items,state);ok(d[0].x===items[0].x&&d[0].w===items[0].w,'world invariant');cue.draw({ctx,view,camera:{},items,state,canvas,cssRatio:ratio})}
 key='b';ok(cue.decorate(items,{time:1000})===items,'camera cache invalidation');allowed=false;const before=draws;cue.draw({ctx,view,camera:{},items,state:{time:1000},canvas,cssRatio:ratio});ok(blocked===1,'block callback');ok(draws===before,'no unsafe draw');ok(cue.decorate(items,{time:1000})===items,'no unsafe scale');allowed=true;key='c';cue.draw({ctx,view,camera:{},items,state:{time:1000},canvas,cssRatio:ratio});ok(placed>=3&&draws>before,'manual reframe recovers');cue.clear();ok(resets>=1,'clear controls');
}
ok(draws>0&&textRects.every(r=>r.x>=8&&r.y>=8&&r.x+r.w<=382&&r.y+r.h<=836),'mock canvas layout');return {checks:count,draws};
};
console.log(JSON.stringify(run()));
