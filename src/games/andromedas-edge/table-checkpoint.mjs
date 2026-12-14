import {migrateMechaphageTokens} from './art/mechaphage-catalog.mjs';
import {migrateBasicMarkers} from './art/track-marker-catalog.mjs';
import {migrateExampleStacks} from './example-stacks.mjs';
import {migrateResourceInventory} from './resource-trays.mjs';
import {stationPoint,eventWorldSize,scrapyardWorldSize} from './art/physical-scale.mjs';
export const checkpointKey='bgh.ae.physical-table.placement.v2';
const legacyKey='bgh.ae.physical-table.placement.v1';
const schemaVersion=2, game='andromedas-edge', scope='physical-table-example';
const labels={
 unavailable:'이 브라우저에 저장할 수 없습니다.',
 empty:'이 기기에 저장한 배치가 없습니다.',
 corrupt:'저장본이 손상되었거나 현재 배치 형식과 다릅니다.',
};
export function createTableCheckpoint({world,getStorage,now=()=>new Date(),compact=false}){
 const baseline=world.snapshot();
 const activeKey=compact?'bgh.ae.physical-table.placement.compact.v1':checkpointKey;
 const migrate=board=>{
  if(!board||typeof board!=='object'||Array.isArray(board))return board;
  const next={};
  for(const [id,a] of Object.entries(board)){
   const b=baseline[id];if(!a||!b||typeof a!=='object'||!Number.isFinite(a.x)||!Number.isFinite(a.y)){next[id]=a;continue}
   let p={x:a.x,y:a.y};
   if(a.anchor!==null&&a.anchor===b.anchor)p={x:b.x,y:b.y};
   else if(a.x>=0&&a.x<=970&&a.y>=1230&&a.y<=1897)p=stationPoint(a.x,a.y-1230);
   else for(const [x,y,w,h,size] of [[980,18,350,338.5,eventWorldSize],[980,380,350,338.15,scrapyardWorldSize]])if(a.x>=x&&a.x<=x+w&&a.y>=y&&a.y<=y+h){p={x:x+(a.x-x)*size[0]/w,y:y+(a.y-y)*size[1]/h};break}
   next[id]={...a,...p};
  }return next;
 };
 const load=()=>{
  try{
   const storage=getStorage(),current=storage.getItem(activeKey),legacy=!compact&&current===null,raw=legacy?storage.getItem(legacyKey):current;
   if(raw===null)return {ok:false,reason:labels.empty};
   if(typeof raw!=='string'||raw.length>(compact?600000:180000))return {ok:false,reason:labels.corrupt};
   const data=JSON.parse(raw);
   if(data?.schemaVersion!==(legacy?1:schemaVersion)||data.game!==game||data.scope!==scope||
      typeof data.savedAt!=='string'||!Number.isFinite(Date.parse(data.savedAt))||!data.board)
    return {ok:false,reason:labels.corrupt};
   if(compact){for(const [id,a] of Object.entries(data.board)){const b=baseline[id];if(/^compact-g-shrine-stack-piece-[1-6]$/.test(id)&&a?.asset==='compact-g-shrine'&&b?.asset?.startsWith('compact-shrine-')){if(a.containerId==='compact-g-shrine-stack'&&a.anchor==='compact-g-shrine-stack'&&a.x===2502&&a.y===2085){Object.assign(a,{asset:b.asset,anchor:b.anchor,x:b.x,y:b.y,containerId:b.containerId,stackOrder:b.stackOrder,angle:b.angle});}else if(a.containerId===null&&a.stackOrder===null){a.asset=b.asset;}if(b.face!==undefined&&a.asset===b.asset)a.face=b.face;}if(id.startsWith('compact-e-moon-stack-piece-')&&a?.asset==='compact-e-moon'&&a.containerId==='compact-e-moon-stack'&&a.anchor===b?.anchor&&a.x===1947&&a.y===2085){a.x=b.x;a.y=b.y;}if(id==='compact-e-nethervoid-stack-piece-1'&&a?.asset==='compact-e-nethervoid'&&a.containerId==='compact-e-nethervoid-stack'&&a.anchor===b?.anchor&&a.x===1836&&a.y===2085){a.x=b.x;a.y=b.y;}}const check=world.restoreSnapshot(data.board,{validateOnly:true});return check.ok?{ok:true,data}:check;}
   if(legacy)data.board=migrate(data.board);
   // Only untouched old reserve home coordinates are relocated; user moves remain intact.
   const formerRows={factory:1100,spaceport:1190,city:1300,obelisk:1430};
   for(const [id,oldY] of Object.entries(formerRows))for(let i=1;i<=3;i++){const key=id+'-'+i,a=data.board[key],b=baseline[key];if(a&&b&&a.anchor===b.anchor&&a.x===b.x&&a.y===oldY)a.y=b.y;}
   if(!migrateExampleStacks(data.board,baseline))return {ok:false,reason:labels.corrupt};
   if(!migrateResourceInventory(data.board,baseline))return {ok:false,reason:labels.corrupt};
   if(!migrateMechaphageTokens(data.board,baseline))return {ok:false,reason:labels.corrupt};
   // Backfill only the precisely recognized pre-raider inventory (one old Saucerian). Never overwrite user moves.
   const missing=Object.keys(baseline).filter(id=>!Object.hasOwn(data.board,id));
   if(missing.length===21&&missing.every(id=>id.startsWith('raider-'))&&Object.keys(data.board).length===Object.keys(baseline).length-21&&data.board['raider-saucerian-1']?.asset==='raider-saucerian'){
    const old=data.board['raider-saucerian-1'],now=baseline['raider-saucerian-1'];if(old.anchor===now.anchor&&old.x===1454&&old.y===120)Object.assign(old,{x:now.x,y:now.y});
    for(const id of missing)data.board[id]={...baseline[id]};
   }
   if(!migrateBasicMarkers(data.board,baseline))return {ok:false,reason:labels.corrupt};
   const check=world.restoreSnapshot(data.board,{validateOnly:true});
   return check.ok?{ok:true,data}:check;
  }catch(e){return {ok:false,reason:e instanceof SyntaxError?labels.corrupt:labels.unavailable}}
 };
 return {
  describe(){const v=load();return v.ok?{ok:true,savedAt:v.data.savedAt}:v;},
  save(){
   try{
    const board=world.snapshot(),check=world.restoreSnapshot(board,{validateOnly:true});if(!check.ok)return check;
    const savedAt=now().toISOString();
    getStorage().setItem(activeKey,JSON.stringify({schemaVersion,game,scope,savedAt,board}));
    return {ok:true,savedAt};
   }catch{return {ok:false,reason:labels.unavailable}}
  },
  restore(){const v=load();return v.ok?world.restoreSnapshot(v.data.board):v;},
 };
}
