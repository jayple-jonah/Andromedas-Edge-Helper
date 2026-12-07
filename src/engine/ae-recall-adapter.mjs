/* Recall v99 schedule bridge. Preserve the authored SVG curve/ease and rule state.
 * Each leg is an independent normalized clock, not a geometric straight-line approximation. */
export function compileRecallSchedule(B, {ships,tokens,glows,scenes,duration}){
 if(!Number.isFinite(duration)||duration<=0||!scenes.length)throw Error('invalid recall duration');
 const assets=[{id:'clock',variants:[{px:1,url:'logical:recall-clock'}]}],pieces=[],tracks=[],windows=new Map();
 for(const [kind,group] of Object.entries({ships,tokens,glows}))for(const [id,legs] of Object.entries(group)){
  let prior=-1;
  if(!legs.length)throw Error('empty recall track '+id);
  legs.forEach(([start,end],i)=>{
   if(!Number.isFinite(start)||!Number.isFinite(end)||start<prior||end<=start||end>duration)throw Error('invalid recall leg '+id);
   prior=end;const key=kind+':'+id+':'+i;windows.set(key,[start,end]);
   pieces.push({id:key,asset:'clock',x:0,y:0,w:1,h:1});
   tracks.push({target:key,start,end,to:{x:1},ease:'linear'});
  });
 }
 let prior=0;
 for(const [i,s] of scenes.entries()){
  if(s.begin!==prior||!(s.end>s.begin)||s.end>duration)throw Error('invalid recall chapter '+i);
  prior=s.end;
 }
 if(prior!==duration)throw Error('recall duration mismatch');
 const compiled=B.compile({schema:1,bounds:{x:0,y:0,w:1,h:1},camera:{x:0,y:0,zoom:1},duration,assets,pieces,tracks,events:scenes.map((s,i)=>({at:s.begin,type:'chapter',index:i})),captions:scenes.map(s=>({at:s.begin,text:s.label})),initialState:{index:0}},(state,e)=>({...state,index:e.index}));
 const original=(key,t)=>{const w=windows.get(key);if(!w)throw Error('unknown recall leg '+key);return Math.max(0,Math.min(1,(t-w[0])/(w[1]-w[0])));};
 return {windows,original,sample(t){const s=compiled.sample(t);return {index:s.state.index,progress:new Map(s.pieces.map(p=>[p.id,p.x]))}},verify(step=50){
  const times=new Set([0,duration]);for(let t=0;t<duration;t+=step)times.add(t);
  for(const [a,b] of windows.values())for(const t of [a-.01,a,a+.01,b-.01,b,b+.01])if(t>=0&&t<=duration)times.add(t);
  for(const s of scenes)for(const t of [s.begin-.01,s.begin,s.begin+.01,s.end-.01,s.end,s.end+.01])if(t>=0&&t<=duration)times.add(t);
  let samples=0,comparisons=0,maxDelta=0;const ordered=[...times].sort((a,b)=>a-b);
  for(const t of [...ordered,...ordered.slice().reverse()]){const s=this.sample(t),expected=Math.max(0,scenes.findLastIndex(v=>t>=v.begin));if(s.index!==expected)throw Error('chapter mismatch '+t);samples++;for(const k of windows.keys()){const d=Math.abs(s.progress.get(k)-original(k,t));maxDelta=Math.max(maxDelta,d);comparisons++;if(d!==0)throw Error('clock mismatch '+k+' '+t);}}
  return {samples,comparisons,windows:windows.size,scenes:scenes.length,duration,maxDelta};
 }};
}
