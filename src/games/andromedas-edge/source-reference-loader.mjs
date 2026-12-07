// Public catalogue only. No world, hand, stack or player state is read.
import {sourceReferenceMeta} from './source-reference-meta.mjs';
const pending=new Map();
function read(key){
 if(!pending.has(key)){
  const promise=(key==='base'?import('./source-reference-base.mjs'):key==='appendix'?import('./source-reference-appendix.mjs'):key==='icons'?import('./source-reference-icons.mjs'):import('./source-reference-extra.mjs')).catch(e=>{pending.delete(key);throw e});
  pending.set(key,promise)
 }
 return pending.get(key);
}
export {sourceReferenceMeta};
export async function getPublicSource(id){
 if(typeof id!=='string')return null;
 if(id.startsWith('component-')||id.startsWith('term-')){
  const extra=await read('extra');
  const row=id.startsWith('component-')?extra.componentRows.find(x=>'component-'+x.id===id):extra.glossaryRows.find(x=>x.id===id);
  return row?{kind:id.startsWith('component-')?'component':'term',row}:null;
 }
 const key=/^[BEGR]\d/.test(id)?'base':/^A\d/.test(id)?'appendix':/^I\d/.test(id)?'icons':null;
 if(!key)return null;
 const row=(await read(key)).sourceRows.find(x=>x.id===id);
 return row?{kind:'rule',row}:null;
}
export function sourceProfile(row,id){
 if(!row?.profiles||!Object.hasOwn(row.profiles,id))return null;
 const [n,applicable]=row.profiles[id];const v=row.variants[n];
 return v?{...v,applicable:!!applicable}:null;
}
export async function getPublicFigures(id){return (await read('extra')).figureRows.filter(f=>f.rule===id)}
