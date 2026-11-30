
'use strict';
const GAME=globalThis.HELPER_GAME;
if(!GAME?.id||!GAME?.manifest||!GAME?.widgetTypes||!GAME?.defaults)throw new Error('게임 설정을 불러오지 못했습니다.');
const manifest=GAME.manifest;
const KEY=GAME.storageKey,clone=x=>JSON.parse(JSON.stringify(x)),defaults=GAME.defaults;
const $=id=>document.getElementById(id);let model=clone(defaults),pageIndex=0,editing=false,selected=null,openFolder=null,nameMode=null;
function valid(m){if(!m||!Array.isArray(m.pages)||!m.pages.length||!Array.isArray(m.folders)||!Array.isArray(m.dock)||m.dock.length>4)return false;const ids=new Set();for(const c of [...m.pages,...m.folders]){if(typeof c.id!=='string'||typeof c.name!=='string'||!Array.isArray(c.items)||ids.has(c.id))return false;ids.add(c.id)}const fids=new Set(m.folders.map(f=>f.id)),seen=new Set();for(const p of m.pages)for(const id of p.items){if(!(Object.hasOwn(manifest,id)||fids.has(id))||seen.has(id))return false;seen.add(id)}for(const f of m.folders){if(!seen.has(f.id)||f.items.some(id=>!Object.hasOwn(manifest,id)||seen.has(id)))return false;for(const id of f.items){if(seen.has(id))return false;seen.add(id)}}return m.dock.every(id=>Object.hasOwn(manifest,id))&&new Set(m.dock).size===m.dock.length&&Object.keys(manifest).every(id=>seen.has(id)||m.dock.includes(id))}
// Preserve user placement across manifest additions/removals.
function reconcileLayout(saved){
 if(!saved||!Array.isArray(saved.pages)||!saved.pages.length||!Array.isArray(saved.folders)||!Array.isArray(saved.dock))return null;
 if(saved.pages.some(p=>!p||!Array.isArray(p.items))||saved.folders.some(f=>!f||!Array.isArray(f.items)))return null;
 const m=clone(saved),fids=new Set(m.folders.map(f=>f.id));
 for(const p of m.pages)p.items=p.items.filter(id=>Object.hasOwn(manifest,id)||fids.has(id));
 for(const f of m.folders)f.items=f.items.filter(id=>Object.hasOwn(manifest,id));
 m.dock=m.dock.filter(id=>Object.hasOwn(manifest,id));
 const placed=new Set([...m.pages.flatMap(p=>p.items),...m.folders.flatMap(f=>f.items),...m.dock]);
 const missing=Object.keys(manifest).filter(id=>!placed.has(id));
 if(missing.length){let page=m.pages.find(p=>p.id==='launcher-new-icons');if(!page){page={id:'launcher-new-icons',name:'추가 아이콘',originalName:'추가 아이콘',items:[]};m.pages.push(page)}page.items.push(...missing)}
 return valid(m)?m:null
}
try{const saved=reconcileLayout(JSON.parse(localStorage.getItem(KEY)||'null'));if(saved){model=saved;model.names=cleanNames(saved.names);for(const c of [...model.pages,...model.folders]){const base=[...defaults.pages,...defaults.folders].find(x=>x.id===c.id);c.originalName=base?.name||c.originalName||c.name}}}catch{}
function cleanNames(names){const out={};if(names&&typeof names==='object')for(const id of Object.keys(manifest)){const v=Object.hasOwn(names,id)?names[id]:null;if(typeof v==='string'&&v.trim()&&v.trim().length<=24&&v.trim()!==manifest[id][0])out[id]=v.trim()}return out}
function originalName(id){const f=folder(id);return manifest[id]?.[0]||f?.originalName||defaults.folders.find(x=>x.id===id)?.name||f?.name||''}
function displayName(id){return folder(id)?.name||model.names?.[id]||manifest[id]?.[0]||''}
function setItemName(id,value){const name=value.trim();if(!name||name.length>24)return false;const f=folder(id);if(f){f.originalName=originalName(id);f.name=name}else if(Object.hasOwn(manifest,id)){model.names??={};if(name===originalName(id))delete model.names[id];else model.names[id]=name}else return false;return true}
function save(){syncAllSlots();try{localStorage.setItem(KEY,JSON.stringify(model));$('storageWarning').hidden=true}catch{$('storageWarning').hidden=false;$('status').textContent='배치를 기기에 저장하지 못했습니다.'}}
function folder(id){return model.folders.find(f=>f.id===id)}
// Home posit --- TRUNCATED --- 38,562 chars