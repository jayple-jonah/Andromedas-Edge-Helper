import {baseSetupReference} from './setup-reference.mjs';
// Manual checklist, independent of the example board checkpoint.
export const setupProgressKey='bgh.ae.setup-progress.v1';
const ids=baseSetupReference(2,'short').groups.flatMap(([,steps])=>steps.map(s=>s[0]));
const byPlayers=new Set(['event','regions','moons','raiders','leaders','first']);
const fresh=()=>({version:1,edition:'base',players:2,length:'short',checked:[],current:ids[0]});
const valid=s=>s?.version===1&&s.edition==='base'&&!!baseSetupReference(s.players,s.length)&&Array.isArray(s.checked)&&new Set(s.checked).size===s.checked.length&&s.checked.every(id=>ids.includes(id))&&ids.includes(s.current);
export function createSetupProgress({getStorage=()=>localStorage}={}){
 let s=fresh(),notice='';
 try{const raw=getStorage().getItem(setupProgressKey);if(raw!==null){const v=JSON.parse(raw);if(valid(v))s={...v,checked:[...v.checked]};else notice='준비 저장본 형식이 달라 새로 시작합니다.'}}catch{notice='준비 저장본을 읽을 수 없습니다.'}
 const save=()=>{try{getStorage().setItem(setupProgressKey,JSON.stringify(s));notice='';return true}catch{notice='현재 세션에만 준비 상태가 유지됩니다.';return false}};
 const select=id=>{if(!ids.includes(id))return false;s.current=id;save();return true};
 return {
  view:()=>({...s,checked:[...s.checked],notice,total:ids.length}),
  select,
  check(id,value){if(!ids.includes(id)||typeof value!=='boolean')return false;const set=new Set(s.checked);if(value)set.add(id);else set.delete(id);s.checked=ids.filter(i=>set.has(i));save();return true},
  advance(direction=1){return select(ids[Math.max(0,Math.min(ids.length-1,ids.indexOf(s.current)+(direction<0?-1:1)))])},
  // Confirm exactly the currently displayed step. On the last step, resume
  // any unchecked earlier step rather than implying that setup is complete.
  confirmAndAdvance(id){
   if(id!==s.current||!ids.includes(id))return {ok:false,complete:false};
   const set=new Set([...s.checked,id]),checked=ids.filter(i=>set.has(i)),index=ids.indexOf(id);
   const next=ids.slice(index+1).find(i=>!set.has(i))??ids.find(i=>!set.has(i))??null;
   s={...s,checked,current:next??id};const saved=save();
   return {ok:true,complete:next===null,next,saved,remaining:ids.length-checked.length};
  },
  invalidateRegionLayout(){
   const affected=new Set(['regions','moons','leaders']),removed=s.checked.filter(i=>affected.has(i));
   s={...s,checked:s.checked.filter(i=>!affected.has(i))};const saved=save();
   return {removed,saved};
  },
  configure(players,length){if(!baseSetupReference(players,length))return {ok:false,removed:[]};const changedPlayers=players!==s.players,changedLength=length!==s.length;const removed=s.checked.filter(i=>changedPlayers&&byPlayers.has(i)||changedLength&&i==='terminus');s={...s,players,length,checked:s.checked.filter(i=>!removed.includes(i))};if(removed.length)s.current=removed[0];save();return {ok:true,removed,changedPlayers,changedLength}},
  reset(){s={...fresh(),players:s.players,length:s.length};save()}
 };
}
