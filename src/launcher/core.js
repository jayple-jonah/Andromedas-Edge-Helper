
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
// Home positions are separate from the compact rule ID list; legacy layouts migrate in place.
const MIN_SLOTS=16,MAX_SLOT=512;
function pageById(id){return model.pages.find(p=>p.id===id)}
const WIDGET_TYPES=GAME.widgetTypes;
const WIDGET_SIZES=['2x2','4x2','4x3'];
function widgetDims(size){return WIDGET_SIZES.includes(size)?size.split('x').map(Number):[2,2]}
function rectCells(slot,size){const [w,h]=widgetDims(size);if(!Number.isInteger(slot)||slot<0||slot%4+w>4||slot+(h-1)*4+w>MAX_SLOT)return null;return Array.from({length:h},(_,dy)=>Array.from({length:w},(_,dx)=>slot+dy*4+dx)).flat()}
function reservedCells(p,except=null){const cells=new Set();for(const w of p.widgets||[]){if(w.id===except)continue;for(const c of rectCells(w.slot,w.size)||[])cells.add(c)}return cells}
function widgetsOf(p){if(!Array.isArray(p.widgets))p.widgets=[];const seen=new Set(),reserved=new Set();p.widgets=p.widgets.filter(w=>{if(!w||typeof w.id!=='string'||seen.has(w.id)||!Object.hasOwn(WIDGET_TYPES,w.type)||!WIDGET_SIZES.includes(w.size))return false;const cells=rectCells(w.slot,w.size);if(!cells||cells.some(c=>reserved.has(c)))return false;seen.add(w.id);cells.forEach(c=>reserved.add(c));w.name=typeof w.name==='string'&&w.name.trim()&&w.name.length<=24?w.name:WIDGET_TYPES[w.type].name;return true});return p.widgets}
function syncSlots(p){widgetsOf(p);const reserved=reservedCells(p);const old=Array.isArray(p.slots)?p.slots.slice(0,MAX_SLOT):[],allowed=new Set(p.items),seen=new Set();const slots=old.map((v,i)=>{if(reserved.has(i)||!allowed.has(v)||seen.has(v))return null;seen.add(v);return v});for(const id of p.items){if(seen.has(id))continue;let i=0;while(i<slots.length&&(slots[i]!=null||reserved.has(i)))i++;while(reserved.has(i))i++;while(slots.length<=i)slots.push(null);slots[i]=id;seen.add(id)}while(slots.length&&slots.at(-1)==null)slots.pop();p.slots=slots;return slots}
function syncAllSlots(){for(const p of model.pages)syncSlots(p)}
function setSlot(p,id,index){if(!p||!p.items.includes(id)||!Number.isInteger(index)||index<0||index>=MAX_SLOT||reservedCells(p).has(index))return false;const slots=syncSlots(p);const from=slots.indexOf(id);const occupant=slots[index];if(from===index)return true;while(slots.length<=index)slots.push(null);slots[index]=id;if(from>=0)slots[from]=occupant||null;p.items=slots.filter(Boolean);syncSlots(p);return true}
function reorderSlots(p){const slots=syncSlots(p),indices=slots.map((v,i)=>v==null?-1:i).filter(i=>i>=0);indices.forEach((i,j)=>slots[i]=p.items[j]);p.slots=slots}
function gridCount(p){const reserved=[...reservedCells(p)];return Math.min(MAX_SLOT,Math.max(MIN_SLOTS,Math.ceil((Math.max(p.slots?.length||0,(reserved.length?Math.max(...reserved)+1:0))+1)/4)*4))}
function homeCells(p){const slots=syncSlots(p),count=gridCount(p),reserved=reservedCells(p),cells=[];for(let i=0;i<count;i++){if(reserved.has(i))continue;const cell=document.createElement('div');cell.className='home-slot';cell.dataset.slot=String(i);cell.dataset.pageIdSlot=p.id;cell.dataset.empty=String(!slots[i]);cell.style.gridColumn=String(i%4+1);cell.style.gridRow=String(Math.floor(i/4)+1);if(slots[i])cell.append(tile(slots[i],p.id));else if(editing){const b=document.createElement('button');b.className='empty-slot-button';b.type='button';b.textContent='＋';b.setAttribute('aria-label',(Math.floor(i/4)+1)+'행 '+(i%4+1)+'열 빈 칸에 배치');b.onclick=()=>{if(Date.now()>=suppressUntil)openSlotPicker(p.id,i)};cell.append(b)}else cell.setAttribute('aria-hidden','true');cells.push(cell)}for(const w of widgetsOf(p))cells.push(widgetCard(w,p));return cells}
function widgetFits(p,slot,size,except=null){const cells=rectCells(slot,size);if(!cells)return false;const occupied=reservedCells(p,except);return cells.every(i=>!occupied.has(i)&&!p.slots?.[i])}
function findWidgetSlot(p,size,except=null,preferred=null){if(preferred!==null&&widgetFits(p,preferred,size,except))return preferred;for(let i=0;i<MAX_SLOT;i++)if(widgetFits(p,i,size,except))return i;return -1}
function locateWidget(id){for(const p of model.pages){const w=widgetsOf(p).find(w=>w.id===id);if(w)return {p,w}}return null}
function addWidget(type,pageId,size='4x2'){if(!Object.hasOwn(WIDGET_TYPES,type)||!WIDGET_SIZES.includes(size))return false;const p=pageById(pageId);if(!p)return false;syncSlots(p);const slot=findWidgetSlot(p,size);if(slot<0)return false;const w={id:'w-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),type,name:WIDGET_TYPES[type].name,size,slot};p.widgets.push(w);return w.id}
function moveWidget(id,pageId,size,slot=null){const src=locateWidget(id),dest=pageById(pageId);if(!src||!dest||!WIDGET_SIZES.includes(size))return false;syncSlots(dest);const next=slot===null?findWidgetSlot(dest,size,id,src.p===dest?src.w.slot:null):slot;if(next<0||!widgetFits(dest,next,size,id))return false;const w={...src.w,size,slot:next};src.p.widgets=src.p.widgets.filter(x=>x.id!==id);dest.widgets.push(w);return true}
function removeWidget(id){const src=locateWidget(id);if(!src)return false;src.p.widgets=src.p.widgets.filter(w=>w.id!==id);return true}
function widgetCard(w,p){const data=WIDGET_TYPES[w.type],card=document.createElement('article'),[width,height]=widgetDims(w.size);card.className='home-widget';card.dataset.widgetSize=w.size;card.dataset.widgetId=w.id;card.dataset.widgetPage=p.id;card.style.gridColumn=(w.slot%4+1)+' / span '+width;card.style.gridRow=(Math.floor(w.slot/4)+1)+' / span '+height;const head=document.createElement('button');head.className='widget-handle';head.type='button';head.setAttribute('aria-label',w.name+' 편집 또는 이동');const label=document.createElement('span');label.textContent=w.name;const handle=document.createElement('span');handle.textContent='⋮⋮';const count=document.createElement('small');count.className='widget-count';count.textContent=String(data.rows.length);count.setAttribute('aria-label',data.rows.length+'개 항목');head.append(label,count,handle);head.onclick=()=>editWidget(w.id);const note=document.createElement('p');note.className='widget-note';note.textContent=data.note;const list=document.createElement('div');list.className='widget-list';list.setAttribute('role','region');list.setAttribute('aria-label',w.name+' 규칙 목록');for(const [label,route] of data.rows){const b=document.createElement('button'),t=document.createElement('span'),arrow=document.createElement('span');t.textContent=label;arrow.textContent='›';b.append(t,arrow);b.onclick=()=>editing?editWidget(w.id):openRule(route);list.append(b)}card.append(head,note,list);return card}
let selectedWidget=null;
function editWidget(id){const src=locateWidget(id);if(!src)return;selectedWidget=id;$('widgetName').value=src.w.name;$('widgetOriginal').textContent='원래 이름: '+WIDGET_TYPES[src.w.type].name;$('widgetSize').value=src.w.size;$('widgetPage').replaceChildren(...model.pages.map(p=>{const o=document.createElement('option');o.value=p.id;o.textContent=p.name;o.selected=p.id===src.p.id;return o}));$('widgetEditor').showModal()}
function showWidgetPicker(){$('widgetChoices').replaceChildren(...Object.entries(WIDGET_TYPES).map(([type,data])=>{const b=document.createElement('button');b.className='widget-choice';b.textContent=data.name;const small=document.createElement('small');small.textContent=data.rows.length+'개 규칙 바로가기 · '+data.note;b.append(small);b.onclick=()=>{const id=addWidget(type,model.pages[pageIndex].id);if(!id){alert('공간이 부족합니다. 화면을 추가해 주세요.');return}$('widgetPicker').close();save();render();document.querySelector('[data-widget-id="'+id+'"]')?.scrollIntoView({block:'nearest'})};return b}));$('widgetPicker').showModal()}
$('addWidget').onclick=showWidgetPicker;$('quickWidget').onclick=showWidgetPicker;$('closeWidgetPicker').onclick=()=>$('widgetPicker').close();$('closeWidgetEditor').onclick=()=>$('widgetEditor').close();
$('widgetRestore').onclick=()=>{const src=locateWidget(selectedWidget);if(src)$('widgetName').value=WIDGET_TYPES[src.w.type].name};
$('widgetSave').onclick=()=>{const name=$('widgetName').value.trim(),dest=$('widgetPage').value;if(!name||name.length>24)return;if(!moveWidget(selectedWidget,dest,$('widgetSize').value)){alert('위젯을 배치할 공간이 없습니다.');return}locateWidget(selectedWidget).w.name=name;pageIndex=model.pages.findIndex(p=>p.id===dest);$('widgetEditor').close();save();render()};
$('widgetRemove').onclick=()=>{if(confirm('위젯만 삭제합니다. 규칙과 아이콘은 유지됩니다.')&&removeWidget(selectedWidget)){$('widgetEditor').close();save();render()}};
function drawIconVisual(node,id){const data=manifest[id];if(!data)return;const group=GAME.iconGroups?.[id];if(group)node.dataset.iconGroup=group;if(data[3]){const img=document.createElement('img');img.src=GAME.assetBase+data[3];img.alt='';img.draggable=false;img.onerror=()=>{node.replaceChildren(document.createTextNode(data[1]))};node.append(img)}else node.textContent=data[1]}
function tile(id,origin){const f=folder(id),data=manifest[id],b=document.createElement('button');b.type='button';b.className='tile';b.dataset.edit=String(editing);b.dataset.itemId=id;b.dataset.origin=origin;const symbol=document.createElement('span');symbol.className='symbol'+(f?' folder':'');symbol.setAttribute('aria-hidden','true');if(f){for(const child of f.items.slice(0,4)){const i=document.createElement('i');drawIconVisual(i,child);symbol.append(i)}}else drawIconVisual(symbol,id);const label=document.createElement('span');label.textContent=displayName(id);b.title=displayName(id)===originalName(id)?displayName(id):displayName(id)+' · 원래 이름: '+originalName(id);b.setAttribute('aria-label',b.title);b.append(symbol,label);b.onclick=()=>editing?editItem(id,origin):f?showFolder(id):openRule(data[2]);return b}
let lastRenderedPage=null;const scrollPositions=new Map();
function render(){pageIndex=Math.max(0,Math.min(pageIndex,model.pages.length-1));const p=model.pages[pageIndex],page=$('page'),changed=lastRenderedPage!==p.id;if(lastRenderedPage&&changed)scrollPositions.set(lastRenderedPage,page.scrollTop);const top=changed?(scrollPositions.get(p.id)||0):page.scrollTop;$('pageTitle').textContent=p.name;$('tiles').replaceChildren(...homeCells(p));page.scrollTop=top;if(lastRenderedPage!==p.id&&!$('shell').classList.contains('is-dragging')){const el=$('tiles');el.classList.remove('page-enter');void el.offsetWidth;el.classList.add('page-enter')}lastRenderedPage=p.id;try{localStorage.setItem(KEY+'.page',p.id)}catch{}$('shell').classList.toggle('is-editing',editing);$('dock').replaceChildren(...model.dock.map(id=>tile(id,'dock')));$('pages').replaceChildren(...model.pages.map((x,i)=>{const b=document.createElement('button');b.textContent=String(i+1);b.title=x.name;b.dataset.pageId=x.id;b.setAttribute('aria-label',x.name);b.setAttribute('aria-current',String(i===pageIndex));b.onclick=()=>{pageIndex=i;render()};return b}));$('pages').querySelector('[aria-current=true]')?.scrollIntoView?.({block:'nearest',inline:'nearest'});$('actions').hidden=!editing;$('homeSearchInput').disabled=editing;$('homeSearch').querySelector('button').disabled=editing;$('legacyOpen').disabled=editing;$('deletePage').disabled=model.pages.length<=1;$('edit').textContent=editing?'완료':'편집';$('edit').setAttribute('aria-pressed',String(editing));if(openFolder&&$('folder').open)drawFolder();$('status').textContent=p.name+' '+(pageIndex+1)+' / '+model.pages.length}
function showFolder(id){openFolder=id;drawFolder();if(!$('folder').open)$('folder').showModal()}function drawFolder(){const f=folder(openFolder);if(!f)return;$('folderTitle').textContent=f.name;$('emptyFolder').hidden=f.items.length>0;$('folderTiles').replaceChildren(...f.items.map(id=>tile(id,f.id)))}
$('closeFolder').onclick=()=>$('folder').close();$('folderSettings').onclick=()=>{const p=model.pages.find(p=>p.items.includes(openFolder));if(p)editItem(openFolder,p.id)};$('folder').addEventListener('close',()=>{if(!$('folder').open)openFolder=null});
function container(id){return id==='dock'?model.dock:([...model.pages,...model.folders].find(c=>c.id===id)||{}).items}
function editItem(id,origin){selected={id,origin};$('inside').hidden=!folder(id);$('dissolveFolder').hidden=!folder(id);$('editorTitle').textContent=displayName(id)+' 편집';$('iconName').value=displayName(id);$('originalName').textContent='원래 이름: '+originalName(id);$('restoreIconName').disabled=displayName(id)===originalName(id);const options=[...model.pages.map(p=>[p.id,p.name]),...(!folder(id)?model.folders.map(f=>[f.id,'폴더 · '+f.name]):[]),...(!folder(id)?[['dock','고정 즐겨찾기']]:[])];$('destination').replaceChildren(...options.map(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;o.selected=v===origin;return o}));$('editor').showModal()}
function dissolveFolder(id){
 const prior=clone(model),f=folder(id),p=model.pages.find(p=>p.items.includes(id));if(!f||!p)return false;
 const slots=syncSlots(p),index=slots.indexOf(id);p.items.splice(p.items.indexOf(id),1,...f.items);slots[index]=null;
 // Keep the first shortcut at the folder's former position; place the rest in available cells.
 if(f.items.length)slots[index]=f.items[0];p.slots=slots;model.folders=model.folders.filter(x=>x.id!==id);syncSlots(p);
 if(!valid(model)||p.slots.length>MAX_SLOT){model=prior;return false}return true
}
$('dissolveFolder').onclick=()=>{const id=selected?.id,f=folder(id);if(!f)return;if(!confirm('「'+f.name+'」 폴더를 해체할까요? 내부 아이콘은 홈 화면에 남습니다.'))return;if(!dissolveFolder(id)){alert('폴더를 해체할 공간이 부족합니다. 다른 화면으로 아이콘을 옮겨 주세요.');return;}$('editor').close();if($('folder').open)$('folder').close();openFolder=null;save();render()};
function applyMove(){if(!selected)return;const prior=clone(model);const {id,origin}=selected,to=$('destination').value,a=container(origin),b=container(to);if(!a||!b||to===origin){$('editor').close();return}if(to==='dock'){if(b.includes(id)){alert('이미 고정된 항목입니다.');return}if(b.length>=4){alert('즐겨찾기는 최대 4개입니다. 먼저 기존 항목을 다른 화면으로 이동하세요.');return}b.push(id);/* pin without removing home copy */}else{if(b.includes(id)){if(origin==='dock')a.splice(a.indexOf(id),1);else{alert('이미 같은 항목이 있습니다.');return}}else if(origin==='dock'){const existing=[...model.pages,...model.folders].find(c=>c.items.includes(id));if(existing){existing.items.splice(existing.items.indexOf(id),1)}a.splice(a.indexOf(id),1);b.push(id)}else{a.splice(a.indexOf(id),1);b.push(id)}}syncAllSlots();if(!valid(model)||model.pages.some(p=>p.slots.length>MAX_SLOT)){model=prior;alert('이동할 공간이 부족하거나 배치가 올바르지 않습니다.');return}save();$('editor').close();render()}
function reorder(delta){const a=container(selected.origin),i=a.indexOf(selected.id),j=i+delta;if(j>=0&&j<a.length){[a[i],a[j]]=[a[j],a[i]];const p=pageById(selected.origin);if(p)reorderSlots(p);save();render()}$('editor').close()}
function commitItemName(value){if(!selected||!setItemName(selected.id,value)){alert('이름을 1~24자로 입력하세요.');return}save();$('editor').close();render()}
$('saveIconName').onclick=()=>commitItemName($('iconName').value);$('restoreIconName').onclick=()=>commitItemName(originalName(selected.id));$('iconName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commitItemName($('iconName').value)}});
$('inside').onclick=()=>{const id=selected.id;$('editor').close();showFolder(id)};$('move').onclick=applyMove;$('earlier').onclick=()=>reorder(-1);$('later').onclick=()=>reorder(1);$('cancel').onclick=()=>$('editor').close();$('edit').onclick=()=>{editing=!editing;render()};
function pageOriginal(p){return p.originalName||defaults.pages.find(x=>x.id===p.id)?.name||p.name}
function nameDialog(mode){nameMode=mode;const p=model.pages[pageIndex],rename=mode==='renamePage';$('nameTitle').textContent=rename?'화면 이름 변경':mode==='page'?'새 화면':'새 폴더';$('nameInput').value=rename?p.name:'';$('nameSave').textContent=rename?'저장':'추가';$('restorePageName').hidden=!rename;$('restorePageName').disabled=!rename||p.name===pageOriginal(p);$('namer').showModal();$('nameInput').focus()}
function commitPageName(value){const name=value.trim();if(!name||name.length>24){alert('이름을 1~24자로 입력하세요.');return}if(nameMode==='renamePage'){const p=model.pages[pageIndex];p.originalName=pageOriginal(p);p.name=name}else{const id=(nameMode==='page'?'p-':'f-')+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);if(nameMode==='page'){model.pages.push({id,name,originalName:name,items:[]});pageIndex=model.pages.length-1}else{model.folders.push({id,name,originalName:name,items:[]});model.pages[pageIndex].items.push(id)}}save();$('namer').close();render()}
function movePage(id,delta){const i=model.pages.findIndex(p=>p.id===id),j=i+delta;if(i<0||j<0||j>=model.pages.length)return false;const active=model.pages[pageIndex].id;[model.pages[i],model.pages[j]]=[model.pages[j],model.pages[i]];pageIndex=model.pages.findIndex(p=>p.id===active);return true}
function drawPageManager(){const rows=model.pages.map((p,i)=>{const row=document.createElement('div');row.className='manager-row';const open=document.createElement('button');open.className='manager-open';const n=document.createElement('span');n.className='manager-number';n.textContent=String(i+1);const copy=document.createElement('span');copy.className='drawer-copy';const name=document.createElement('strong');name.textContent=p.name;const meta=document.createElement('small');meta.textContent=p.items.length+'개 항목'+(i===pageIndex?' · 현재 화면':'');copy.append(name,meta);open.append(n,copy);open.onclick=()=>{pageIndex=i;$('pageManager').close();render()};row.append(open);for(const [delta,label] of [[-1,'↑'],[1,'↓']]){const b=document.createElement('button');b.className='manager-arrow';b.textContent=label;b.disabled=i+delta<0||i+delta>=model.pages.length;b.setAttribute('aria-label',p.name+(delta<0?' 앞으로':' 뒤로'));b.onclick=()=>{if(movePage(p.id,delta)){save();render();drawPageManager()}};row.append(b)}return row});$('pageManagerList').replaceChildren(...rows)}
$('managePages').onclick=()=>{drawPageManager();$('pageManager').showModal()};$('closeManager').onclick=()=>$('pageManager').close();$('managerAdd').onclick=()=>{$('pageManager').close();nameDialog('page')};
function deleteCurrentPage(){if(model.pages.length<=1)return false;const p=model.pages[pageIndex],destination=model.pages[pageIndex===0?1:pageIndex-1];if(!confirm('「'+p.name+'」 화면을 삭제할까요? 아이콘과 폴더는 「'+destination.name+'」 화면으로 이동합니다.'))return false;const prior=clone(model);destination.items.push(...p.items);syncSlots(destination);if(destination.slots.length>MAX_SLOT){model=prior;alert('아이콘을 이동할 공간이 부족합니다.');return false}for(const w of [...widgetsOf(p)]){if(!moveWidget(w.id,destination.id,w.size)){model=prior;alert('위젯을 이동할 공간이 부족합니다.');return false}}model.pages.splice(pageIndex,1);pageIndex=model.pages.indexOf(destination);save();render();return true}
$('addPage').onclick=()=>nameDialog('page');$('addFolder').onclick=()=>nameDialog('folder');$('renamePage').onclick=()=>nameDialog('renamePage');$('deletePage').onclick=deleteCurrentPage;$('nameCancel').onclick=()=>$('namer').close();$('nameSave').onclick=()=>commitPageName($('nameInput').value);$('restorePageName').onclick=()=>commitPageName(pageOriginal(model.pages[pageIndex]));$('nameInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commitPageName($('nameInput').value)}});
$('reset').onclick=()=>{if(confirm('홈 화면 배치와 변경한 이름을 모두 초기화하시겠습니까? 규칙과 게임 설정은 유지됩니다.')){try{localStorage.setItem(KEY+'.beforeImport',JSON.stringify(makeLayoutBackup()))}catch{alert('현재 배치의 복구용 저장에 실패했습니다. 먼저 백업 파일을 저장하세요.');return}model=clone(defaults);pageIndex=0;scrollPositions.clear();lastRenderedPage=null;save();render()}};

// All-apps directory remains independent of user labels and positions.
function iconLocation(id){const p=model.pages.find(x=>x.items.includes(id)),f=model.folders.find(x=>x.items.includes(id)),pin=model.dock.includes(id);const parent=f?model.pages.find(x=>x.items.includes(f.id)):null;return {origin:p?.id||f?.id||(pin?'dock':null),text:[p?.name,f?(parent?.name||'홈 화면')+' / '+f.name:null,pin?'즐겨찾기':null].filter(Boolean).join(' · ')}}
function findIcons(query){const q=query.trim().toLocaleLowerCase('ko-KR');return Object.keys(manifest).filter(id=>[displayName(id),originalName(id),iconLocation(id).text].some(x=>x.toLocaleLowerCase('ko-KR').includes(q))).sort((a,b)=>displayName(a).localeCompare(displayName(b),'ko-KR'))}
function drawDrawer(){const ids=findIcons($('appSearch').value);$('drawerCount').textContent=ids.length+' / '+Object.keys(manifest).length+'개 아이콘';$('drawerList').replaceChildren(...ids.map(id=>{const row=document.createElement('div');row.className='drawer-row';const open=document.createElement('button');open.className='drawer-open';const sym=document.createElement('span');sym.className='drawer-symbol';drawIconVisual(sym,id);sym.setAttribute('aria-hidden','true');const copy=document.createElement('span');copy.className='drawer-copy';const name=document.createElement('strong');name.textContent=displayName(id);const detail=document.createElement('small');const loc=iconLocation(id);detail.textContent=(displayName(id)!==originalName(id)?'원래 이름: '+originalName(id)+' · ':'')+loc.text;copy.append(name,detail);open.append(sym,copy);open.onclick=()=>{$('appDrawer').close();if(editing){if(loc.origin)editItem(id,loc.origin)}else openRule(manifest[id][2])};const place=document.createElement('button');place.className='drawer-place';place.textContent='배치';place.setAttribute('aria-label',displayName(id)+' 배치 편집');place.onclick=()=>{if(!loc.origin)return;$('appDrawer').close();editItem(id,loc.origin)};row.append(open,place);return row}))}
$('allApps').onclick=()=>{$('appSearch').value='';drawDrawer();$('appDrawer').showModal()};$('closeDrawer').onclick=()=>$('appDrawer').close();$('appSearch').oninput=drawDrawer;

// Keep one same-origin game document alive. Other games may opt out via their manifest.
let nativeStack=[],nativeRoute=null;
const RULE_BASE=GAME.ruleBase;let returnFolder=null,returnFocus=null,ruleUrl='',pendingSearch='',session=0,nav=null,requestedRoute='',loadingTimer=null;
const SESSION_KEY='__helperLauncherSession',HOME_GUARD='__helperLauncherHomeGuard';
function guardBrowserBack(){try{if(history.state?.[HOME_GUARD])return;history.pushState({...history.state,[HOME_GUARD]:true},'',location.href)}catch{}}
window.addEventListener('popstate',e=>{if(!$('rulePane').hidden&&!e.state?.[HOME_GUARD])returnHome()});
function ruleTarget(route){return RULE_BASE+(route?'#'+encodeURIComponent(route):'')}
function showRuleStatus(message){const node=$('ruleSearchStatus');node.textContent=message;node.hidden=!message}
function clearRuleTimer(){if(loadingTimer!==null){clearTimeout(loadingTimer);loadingTimer=null}}
function showLoading(){clearRuleTimer();$('ruleLoading').hidden=false;loadingTimer=setTimeout(()=>{if(!$('rulePane').hidden){$('ruleLoading').hidden=true;showRuleStatus('규칙 화면을 불러오지 못했다면 별도 창에서 열어 주세요.')}},15000)}
function stateWithSession(state,token,depth){return {...(state&&typeof state==='object'?state:{}),[SESSION_KEY]:{token,depth}}}
function sessionDepth(state,token){const mark=state?.[SESSION_KEY];return mark?.token===token&&Number.isInteger(mark.depth)&&mark.depth>=0?mark.depth:null}
function syncRuleLink(){try{const href=nav?.win.location.href;if(href&&new URL(href).origin===location.origin)$('externalRule').href=href}catch{}}
function installNavigation(frame){
 if(!GAME.navigation?.readySelector)return null;
 try{
  const win=frame.contentWindow,doc=frame.contentDocument;if(!win||!doc?.querySelector(GAME.navigation.readySelector)||win.location.origin!==location.origin)return null;
  if(nav?.doc===doc)return nav;
  const push=win.history.pushState.bind(win.history),replace=win.history.replaceState.bind(win.history);
  const bridge={win,doc,replace,token:session};nav=bridge;
  win.history.pushState=function(state,title,url){const d=sessionDepth(win.history.state,bridge.token);const result=push(stateWithSession(state,bridge.token,(d??0)+1),title,url);syncRuleLink();return result};
  win.history.replaceState=function(state,title,url){const d=sessionDepth(win.history.state,bridge.token);const result=replace(stateWithSession(state,bridge.token,d??0),title,url);syncRuleLink();return result};
  win.addEventListener('popstate',()=>{if(nav!==bridge||$('rulePane').hidden)return;if(sessionDepth(win.history.state,bridge.token)===null){returnHome();return}syncRuleLink()});
  win.addEventListener('keydown',e=>{if(e.key==='Escape'&&!doc.querySelector('dialog[open]')&&!$('rulePane').hidden&&!e.defaultPrevented&&doc.activeElement?.tagName!=='INPUT'){e.preventDefault();returnHome()}});
  return bridge;
 }catch{return null}
}
function markEntry(bridge){bridge.token=session;bridge.replace(stateWithSession(bridge.win.history.state,session,0),'',bridge.win.location.href)}
function reuseRule(bridge,route){
 try{
  const win=bridge.win,doc=bridge.doc;
  if($('ruleFrame').contentDocument!==doc||win.location.origin!==location.origin)return false;
  for(const dialog of doc.querySelectorAll('dialog[open]'))dialog.close();
  bridge.token=session;
  const target=new URL(ruleTarget(route),location.href);
  if(target.pathname!==win.location.pathname)return false;
  bridge.replace(stateWithSession({scroll:0,readingScroll:0},session,0),'',target.href);
  win.dispatchEvent(new win.PopStateEvent('popstate',{state:win.history.state}));
  doc.querySelector('#reading')?.scrollTo?.(0,0);win.scrollTo(0,0);syncRuleLink();
  return true;
 }catch{return false}
}
function updatePlatformBar(active){$('edit').hidden=active;$('ruleBack').hidden=!active;$('homeReturn').hidden=!active}
function openRule(route,searchText=''){
 if(!searchText&&BGH_SCREENS.has(GAME.id,route)){openNativeRule(route);return}
 resetNativeView();
 guardBrowserBack();pendingSearch=searchText;requestedRoute=route||GAME.navigation?.defaultRoute||'';session++;showRuleStatus('');
 returnFocus=document.activeElement;returnFolder=$('folder').open?openFolder:null;if($('folder').open)$('folder').close();
 ruleUrl=ruleTarget(requestedRoute);$('externalRule').href=ruleUrl;$('rulePane').hidden=false;$('shell').inert=true;document.body.classList.add('rule-open');updatePlatformBar(true);
 if(nav&&reuseRule(nav,requestedRoute)){onRuleReady();}else{nav=null;showLoading();$('ruleFrame').src=ruleUrl;}
 $('homeReturn').focus();
}
function closeRuleDialog(all=false){try{const doc=nav?.doc||$('ruleFrame').contentDocument;const dialogs=[...(doc?.querySelectorAll('dialog[open]')||[])];if(!dialogs.length)return false;const ordered=dialogs.reverse();if(all){for(const d of ordered)d.close()}else{const focused=doc.activeElement?.closest('dialog[open]');(focused||ordered[0]).close()}return true}catch{return false}}
function returnHome(){
 if($('rulePane').hidden)return;try{if(location.pathname.startsWith('/g/'+GAME.id+'/r/'))history.replaceState({...history.state,bghNativeRoute:null},'', '/')}catch{}resetNativeView();nativeStack=[];closeRuleDialog(true);pendingSearch='';clearRuleTimer();showRuleStatus('');$('ruleLoading').hidden=true;$('rulePane').hidden=true;$('shell').inert=false;document.body.classList.remove('rule-open');updatePlatformBar(false);
 if(!nav)$('ruleFrame').src='about:blank';
 if(returnFolder&&folder(returnFolder))showFolder(returnFolder);else if(returnFocus?.isConnected)returnFocus.focus();else $('edit').focus();returnFolder=null
}
function ruleBack(){
 if($('rulePane').hidden)return;
 if($('nativeDialog').open){$('nativeDialog').close();return}if(!$('nativeScreen').hidden){nativeBack();return}if(closeRuleDialog())return;
 try{if(nav&&sessionDepth(nav.win.history.state,nav.token)>0){nav.win.history.back();return}}catch{}
 if(nativeStack.length){const last=nativeStack.pop();showNative(last.route,last.scroll);return}returnHome()
}
function forwardRuleSearch(frame,selector,query){
 try{const doc=frame.contentDocument,field=doc?.querySelector(selector);if(!field||!frame.contentWindow)return false;field.value=query;field.dispatchEvent(new frame.contentWindow.Event('input',{bubbles:true}));return true}catch{return false}
}
function onRuleReady(){
 clearRuleTimer();$('ruleLoading').hidden=true;
 if(!pendingSearch)return;
 const query=pendingSearch;pendingSearch='';
 if(!forwardRuleSearch($('ruleFrame'),GAME.search.selector,query))showRuleStatus('자동 검색 연결을 사용할 수 없습니다. 규칙 화면 검색창에 직접 입력하세요: '+query);
}
function onRuleLoad(){
 if($('rulePane').hidden||!$('nativeScreen').hidden)return;
 const frame=$('ruleFrame');
 try{if(frame.contentWindow.location.href==='about:blank')return}catch{}
 const bridge=installNavigation(frame);
 if(bridge){try{markEntry(bridge);syncRuleLink()}catch{nav=null}}
 onRuleReady();
}
$('ruleFrame').addEventListener('load',onRuleLoad);
if(GAME.search?.selector&&GAME.search.route){
 $('homeSearch').hidden=false;
 $('homeSearch').addEventListener('submit',e=>{e.preventDefault();if(editing){$('status').textContent='편집을 완료한 후 검색해 주세요.';$('edit').focus();return}const q=$('homeSearchInput').value.trim();if(!q){$('homeSearchInput').focus();return}const matches=globalThis.AE_NATIVE_RECALL_SEARCH?.find(q)||[];const exact=matches.filter(m=>m.terms.some(t=>t.replace(/\s/g,'').toLowerCase()===q.replace(/\s/g,'').toLowerCase()));if(exact.length===1){openNativeRule(exact[0].route);nativePopup(exact[0].terms[0],body=>{const p=document.createElement('p');p.textContent=exact[0].answer||'해당 단계의 규칙을 확인하세요.';body.append(p)});return}openRule(GAME.search.route,q)});
}
$('ruleBack').onclick=ruleBack;$('homeReturn').onclick=returnHome;$('legacyOpen').onclick=()=>{if(!editing)openRule('')};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('rulePane').hidden&&!document.querySelector('dialog[open]')){e.preventDefault();ruleBack()}});

// Move operations are transactional: never lose a rule shortcut.
function dragMove(id,origin,to,targetId=null,after=false,slot=null){
 if(Number.isInteger(slot)&&pageById(to)){
   const prior=clone(model),dest=pageById(to),source=pageById(origin);
   if(!container(origin)?.includes(id)||slot<0||slot>=MAX_SLOT||reservedCells(dest).has(slot))return false;
   syncSlots(dest);
   if(source===dest){if(!setSlot(dest,id,slot)||!valid(model)){model=prior;return false}return true}
   // Occupied cells on another page swap positions when both shortcuts are on pages.
   const occupant=dest.slots[slot];
   if(occupant&&source){const sourceSlots=syncSlots(source),from=sourceSlots.indexOf(id);if(from<0)return false;source.items[source.items.indexOf(id)]=occupant;dest.items[dest.items.indexOf(occupant)]=id;source.slots[from]=occupant;dest.slots[slot]=id;if(!valid(model)){model=prior;return false}return true}
   if(!dragMove(id,origin,to,null,false,null)){model=prior;return false}
   if(!setSlot(dest,id,slot)||!valid(model)){model=prior;return false}return true
 }
 const prior=clone(model),a=container(origin),b=container(to);
 if(!a||!b||!a.includes(id)||id===targetId||(folder(id)&&(to==='dock'||folder(to))))return false;
 const place=(arr,v,target,after)=>{const i=arr.indexOf(target);arr.splice(i<0?arr.length:i+(after?1:0),0,v)};
 if(origin===to){if(!targetId)return false;a.splice(a.indexOf(id),1);place(a,id,targetId,after)}
 else if(to==='dock'){if(b.includes(id)){b.splice(b.indexOf(id),1);place(b,id,targetId,after)}
   else if(b.length<4)place(b,id,targetId,after);
   else if(targetId&&b.includes(targetId)){const idx=b.indexOf(targetId);b[idx]=id;const elsewhere=[...model.pages,...model.folders].find(c=>c.items.includes(targetId));if(!elsewhere)a.push(targetId)}
   else return false;
 }else if(origin==='dock'){const existing=[...model.pages,...model.folders].find(c=>c.items.includes(id));if(existing)existing.items.splice(existing.items.indexOf(id),1);a.splice(a.indexOf(id),1);place(b,id,targetId,after)}
 else{a.splice(a.indexOf(id),1);place(b,id,targetId,after)}
 if(!valid(model)){model=prior;return false}syncAllSlots();if(model.pages.some(p=>p.slots.length>MAX_SLOT)){model=prior;return false}if(origin===to&&pageById(to))reorderSlots(pageById(to));return true
}
function mergeIntoFolder(id,origin,targetId,targetPage){
 const prior=clone(model),a=container(origin),p=pageById(targetPage);
 if(!a||!p||origin==='dock'||id===targetId||!Object.hasOwn(manifest,id)||!Object.hasOwn(manifest,targetId)||!a.includes(id)||!p.items.includes(targetId))return false;
 const slots=syncSlots(p),slot=slots.indexOf(targetId);const fid='f-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
 a.splice(a.indexOf(id),1);p.items[p.items.indexOf(targetId)]=fid;p.slots[slot]=fid;model.folders.push({id:fid,name:'새 폴더',originalName:'새 폴더',items:[targetId,id]});
 if(!valid(model)){model=prior;return false}syncAllSlots();return fid
}
function finishMove(g,to,target,after,slot=null,merge=false){const result=merge?mergeIntoFolder(g.id,g.origin,target,to):dragMove(g.id,g.origin,to,target,after,slot);if(!result)return false;const i=model.pages.findIndex(p=>p.id===to);if(i>=0){pageIndex=i;if($('folder').open)$('folder').close()}save();render();if(merge&&typeof result==='string'){showFolder(result)}return true}
let gesture=null,suppressUntil=0;
function hint(t){$('dragHint').hidden=!t;$('dragHint').textContent=t}
function clearTarget(){document.querySelectorAll('.drop-target,.folder-ready').forEach(el=>el.classList.remove('drop-target','folder-ready'));document.querySelectorAll('.widget-drop-mark').forEach(el=>el.remove())}
function findDrop(g,x,y){const hit=document.elementFromPoint(x,y);if(!hit)return null;if(hit.closest('.home-widget'))return null;const tile=hit.closest('.tile:not(.drag-ghost)');const cell=hit.closest('.home-slot');
 if(tile&&tile.dataset.itemId!==g.id){const id=tile.dataset.itemId,origin=tile.dataset.origin,rect=tile.querySelector('.symbol').getBoundingClientRect(),center=x>rect.left+rect.width*.15&&x<rect.right-rect.width*.15&&y>rect.top+rect.height*.12&&y<rect.bottom-rect.height*.12;
 if(folder(id)&&!folder(g.id)&&center)return {to:id,target:null,el:tile};
 if(cell)return {to:origin,target:id,slot:Number(cell.dataset.slot),candidate:center&&g.origin!=='dock'&&!folder(g.id)&&!folder(id),el:tile};
 return {to:origin,target:id,after:x>tile.getBoundingClientRect().left+tile.getBoundingClientRect().width/2,el:tile}}
 if(cell)return {to:cell.dataset.pageIdSlot,target:null,slot:Number(cell.dataset.slot),el:cell};
 const page=hit.closest('[data-page-id]');if(page)return {to:page.dataset.pageId,target:null,el:page};
 if(hit.closest('#folderDrop'))return {to:model.pages[pageIndex].id,target:null,el:$('folderDrop')};
 if(hit.closest('#folderTiles')&&openFolder)return {to:openFolder,target:null,el:$('folderTiles')};
 if(hit.closest('#dock'))return {to:'dock',target:null,el:$('dock')};
 if(hit.closest('#page'))return {to:model.pages[pageIndex].id,target:null,el:$('tiles')};
 return null
}
function beginDrag(g){if(g.widget){const r=g.node.getBoundingClientRect();g.widgetOffsetX=Math.max(0,Math.min(r.width-1,g.x-r.left));g.widgetOffsetY=Math.max(0,Math.min(r.height-1,g.y-r.top))}g.drag=true;g.node.classList.remove('is-held');g.node.classList.add('drag-source');g.ghost=g.node.cloneNode(true);g.ghost.classList.add('drag-ghost');if(g.widget)g.ghost.classList.add('widget-ghost');g.ghost.classList.remove('drag-source');g.ghost.removeAttribute('id');g.ghost.setAttribute('aria-hidden','true');const surface=$('folder').open?$('folder'):$('shell');try{surface.setPointerCapture(g.pid)}catch{};($('folder').open?$('folder'):document.body).append(g.ghost);$('shell').classList.add('is-dragging');if($('folder').open)$('folderDrop').classList.add('active');hint('빈 칸 · 아이콘 · 화면 번호로 이동')}
function cancelHover(g){clearTimeout(g.hoverTimer);g.hoverKey=null;g.merge=false}
function setDrop(g,x,y){clearTarget();if(g.widget){g.drop=widgetDrop(g,x,y);return}const d=findDrop(g,x,y),key=d?.candidate?d.to+':'+d.target:null;
 if(key!==g.hoverKey){cancelHover(g);if(key){g.hoverKey=key;g.hoverTimer=setTimeout(()=>{if(gesture!==g||g.hoverKey!==key)return;g.merge=true;g.drop?.el.classList.add('folder-ready');hint('손을 떼면 새 폴더 생성')},580)}else hint('빈 칸 · 아이콘 · 화면 번호로 이동')}
 if(d){d.el.classList.add('drop-target');if(g.merge&&key)d.el.classList.add('folder-ready')}g.drop=d
}
function widgetDrop(g,x,y){const src=locateWidget(g.id),pageButton=document.elementFromPoint(x,y)?.closest('[data-page-id]');if(src&&pageButton){const dest=pageById(pageButton.dataset.pageId);if(dest)syncSlots(dest);const slot=dest?findWidgetSlot(dest,src.w.size,g.id,src.p===dest?src.w.slot:null):-1;if(slot>=0){pageButton.classList.add('drop-target');return {to:dest.id,slot}}return null}const p=model.pages[pageIndex],grid=$('tiles'),r=grid.getBoundingClientRect();if(!src||x<r.left||x>r.right||y<r.top||y>r.bottom)return null;const [w,h]=widgetDims(src.w.size),style=getComputedStyle(grid),colGap=parseFloat(style.columnGap)||7,rowGap=parseFloat(style.rowGap)||12,cw=(r.width-colGap*3)/4,rh=88+rowGap,col=Math.max(0,Math.min(4-w,Math.floor((x-r.left-(g.widgetOffsetX||0)+(cw+colGap)/2)/(cw+colGap)))),row=Math.max(0,Math.floor((y-r.top-(g.widgetOffsetY||0)+rh/2)/rh)),slot=row*4+col,ok=widgetFits(p,slot,src.w.size,g.id);const mark=document.createElement('div');mark.className='widget-drop-mark'+(ok?'':' invalid');mark.style.left=col*(cw+colGap)+'px';mark.style.top=row*rh+'px';mark.style.width=w*cw+(w-1)*colGap+'px';mark.style.height=h*88+(h-1)*rowGap+'px';grid.append(mark);return ok?{to:p.id,slot}:null}
function edgeDirection(x){if($('folder').open)return 0;const rect=$('shell').getBoundingClientRect();if(x<rect.left+26&&pageIndex>0)return -1;if(x>rect.right-26&&pageIndex<model.pages.length-1)return 1;return 0}
function updateEdge(g){const dir=edgeDirection(g.lastX);if(dir===g.edgeDir)return;clearTimeout(g.edgeTimer);g.edgeDir=dir;if(!dir)return;g.edgeTimer=setTimeout(()=>{if(gesture!==g||!g.drag||edgeDirection(g.lastX)!==dir)return;cancelHover(g);pageIndex+=dir;render();g.drop=null;setDrop(g,g.lastX,g.lastY);hint('화면 '+(pageIndex+1)+' · 놓을 위치 선택');g.edgeDir=0;updateEdge(g)},720)}
function updateVerticalDrag(g){if($('folder').open)return;const page=$('page'),r=page.getBoundingClientRect(),y=g.lastY;const dir=y>r.bottom-30&&y<r.bottom+15?1:y<r.top+30&&y>r.top-15?-1:0;if(dir===g.scrollDir)return;clearInterval(g.scrollTimer);g.scrollDir=dir;if(dir)g.scrollTimer=setInterval(()=>{if(gesture!==g||!g.drag){clearInterval(g.scrollTimer);return}const old=page.scrollTop;page.scrollTop+=dir*20;if(old!==page.scrollTop){cancelHover(g);setDrop(g,g.lastX,g.lastY)}},65)}
function moveGhost(g,x,y){g.lastX=x;g.lastY=y;g.ghost.style.left=x+'px';g.ghost.style.top=y+'px';setDrop(g,x,y);updateEdge(g);updateVerticalDrag(g)}
function finishGesture(e,cancel=false){const g=gesture;if(!g||e.pointerId!==g.pid)return;if(g.drag&&!cancel&&Number.isFinite(e.clientX)&&Number.isFinite(e.clientY)&&Math.hypot(e.clientX-g.lastX,e.clientY-g.lastY)>2)setDrop(g,e.clientX,e.clientY);gesture=null;clearTimeout(g.timer);clearTimeout(g.hoverTimer);clearTimeout(g.edgeTimer);clearInterval(g.scrollTimer);$('shell').classList.remove('is-dragging');g.node?.classList.remove('is-held','drag-source');g.ghost?.remove();clearTarget();$('folderDrop').classList.remove('active');hint('');if(cancel){if(g.node||g.moved||g.drag)suppressUntil=Date.now()+500;if(g.drag&&g.startPage!==pageIndex){pageIndex=g.startPage;render()}if(g.drag&&g.scrollSurface)g.scrollSurface.scrollTop=g.scrollStart;return}
 if(g.drag){suppressUntil=Date.now()+500;const d=g.drop;if(d&&g.widget){const src=locateWidget(g.id);if(src&&moveWidget(g.id,d.to,src.w.size,d.slot)){pageIndex=model.pages.findIndex(p=>p.id===d.to);save();render()}}else if(d)finishMove(g,d.to,d.target,d.after,d.slot,g.merge&&d.candidate);return}
 if(g.held&&g.node){suppressUntil=Date.now()+500;if(g.widget)editWidget(g.id);else editItem(g.id,g.origin);return}
 if(g.moved)suppressUntil=Date.now()+500;if(g.intent==='horizontal'&&g.canSwipe){const dx=e.clientX-g.x,dy=e.clientY-g.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.2){const next=Math.max(0,Math.min(model.pages.length-1,pageIndex+(dx<0?1:-1)));if(next!==pageIndex){pageIndex=next;render()}}}
}
// Lock the gesture to one intention until release; do not turn scrolling into a drag.
function gestureIntent(dx,dy){if(Math.hypot(dx,dy)<=10)return null;if(Math.abs(dx)>Math.abs(dy)*1.2)return 'horizontal';if(Math.abs(dy)>Math.abs(dx)*1.2)return 'vertical';return null}
document.addEventListener('pointerdown',e=>{
 if(gesture&&e.pointerId!==gesture.pid){finishGesture({pointerId:gesture.pid},true);return}
 if(!e.isPrimary||e.button!==0||gesture||!$('rulePane').hidden)return;
 suppressUntil=0;
 const handle=e.target.closest('.widget-handle'),widget=handle?.closest('.home-widget'),tileNode=e.target.closest('.tile'),node=widget||tileNode,inPage=e.target.closest('#page');
 if(e.target.closest('.home-widget')&&!handle)return;
 if(!node&&!inPage)return;if(tileNode&&!tileNode.dataset.itemId)return;
 const scrollSurface=tileNode?.closest('#folder')?$('folder'):inPage?$('page'):null;
 const g={pid:e.pointerId,x:e.clientX,y:e.clientY,startPage:pageIndex,node,id:widget?widget.dataset.widgetId:node?.dataset.itemId,origin:widget?widget.dataset.widgetPage:node?.dataset.origin,widget:!!widget,held:false,drag:false,intent:null,canSwipe:!!inPage&&!$('folder').open,manualScroll:!!node&&e.pointerType==='touch'&&!!scrollSurface,scrollSurface,scrollStart:scrollSurface?.scrollTop||0};
 gesture=g;
 if(node){try{(handle||node).setPointerCapture(e.pointerId)}catch{}g.timer=setTimeout(()=>{if(gesture!==g||g.moved)return;g.held=true;node.classList.add('is-held');hint('손을 떼면 편집 · 움직이면 이동');try{navigator.vibrate?.(20)}catch{}},420)}
});
document.addEventListener('pointermove',e=>{
 const g=gesture;if(!g||e.pointerId!==g.pid)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y,dist=Math.hypot(dx,dy);
 if(g.node&&(g.held||editing)&&dist>9&&!g.drag&&!g.intent){clearTimeout(g.timer);beginDrag(g)}
 if(g.drag){e.preventDefault();moveGhost(g,e.clientX,e.clientY);return}
 if(dist>10&&!g.held){clearTimeout(g.timer);g.moved=true;if(!g.intent)g.intent=gestureIntent(dx,dy);
  if(g.intent==='vertical'&&g.manualScroll){e.preventDefault();g.scrollSurface.scrollTop=g.scrollStart-dy}
  if(g.intent==='horizontal'&&g.canSwipe){e.preventDefault()}
 }
},{passive:false});
document.addEventListener('pointerup',e=>finishGesture(e));document.addEventListener('pointercancel',e=>finishGesture(e,true));
window.addEventListener('blur',()=>{if(gesture)finishGesture({pointerId:gesture.pid},true)});
document.addEventListener('click',e=>{if(Date.now()<suppressUntil&&e.target.closest('.tile,.widget-handle')){e.preventDefault();e.stopImmediatePropagation();suppressUntil=0}},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest('.tile,.widget-handle'))e.preventDefault()});
$('gameTitle').textContent=GAME.title;$('buildVersion').textContent='홈 화면 · '+GAME.version;document.title=GAME.title+' · 홈 화면';$('ruleFrame').title=GAME.title+' 규칙';
try{const savedPage=localStorage.getItem(KEY+'.page'),i=model.pages.findIndex(p=>p.id===savedPage);if(i>=0)pageIndex=i}catch{}
render();

// Installation remains optional and never clears the game settings or layout.
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
window.addEventListener('appinstalled',()=>{installPrompt=null;$('installLauncher').hidden=true});
$('closeInstallHelp').onclick=()=>$('installHelp').close();
$('installLauncher').onclick=async()=>{if(installPrompt){const prompt=installPrompt;installPrompt=null;try{await prompt.prompt();await prompt.userChoice;return}catch{}}if(!$('installHelp').open)$('installHelp').showModal()};
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)$('installLauncher').hidden=true;
if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('/sw.js',{scope:'/'}).then(()=>{$('installStatus').textContent='오프라인 저장을 준비합니다. 처음 열지 않은 그림은 인터넷이 필요할 수 있습니다.'}).catch(()=>{$('installStatus').textContent='오프라인 등록 실패: 인터넷 연결 후 새로고침해 주세요.'})}

// Portable, game-specific home layout; no game configuration or secrets exported.
const BACKUP_KEY=KEY+'.beforeImport',BACKUP_LIMIT=1024*1024;
function makeLayoutBackup(){syncAllSlots();return {format:'boardgame-helper-layout',schema:1,game:GAME.id,version:GAME.version,activePage:model.pages[pageIndex]?.id,layout:clone(model)}}
function validateLayoutBackup(data){
 if(!data||data.format!=='boardgame-helper-layout'||data.schema!==1||data.game!==GAME.id)throw Error('이 게임의 배치 백업 파일이 아닙니다.');
 const input=data.layout;if(!input||!Array.isArray(input.pages)||input.pages.length>128||!Array.isArray(input.folders)||input.folders.length>512||!Array.isArray(input.dock))throw Error('배치 파일 구조가 올바르지 않습니다.');
 const checkName=x=>typeof x==='string'&&x.trim().length>0&&x.length<=24;
 const checkId=x=>typeof x==='string'&&x.length>0&&x.length<=128;
 for(const p of [...input.pages,...input.folders])if(!p||!checkId(p.id)||!checkName(p.name)||!Array.isArray(p.items)||p.items.length>MAX_SLOT||p.items.some(id=>!checkId(id)))throw Error('잘못된 화면 또는 폴더입니다.');
 const candidate=reconcileLayout(input);if(!candidate)throw Error('중복되거나 손상된 아이콘 배치입니다.');
 candidate.names=cleanNames(candidate.names);
 const widgetIds=new Set();
 for(const p of candidate.pages){
  if(p.widgets!==undefined&&!Array.isArray(p.widgets))throw Error('위젯 데이터가 손상되었습니다.');
  const reserved=new Set();
  for(const w of p.widgets||[]){if(!w||!checkId(w.id)||widgetIds.has(w.id)||!checkName(w.name)||!Object.hasOwn(WIDGET_TYPES,w.type)||!WIDGET_SIZES.includes(w.size))throw Error('잘못된 위젯입니다.');const cells=rectCells(w.slot,w.size);if(!cells||cells.some(c=>reserved.has(c)))throw Error('위젯 배치가 겹칩니다.');widgetIds.add(w.id);cells.forEach(c=>reserved.add(c))}
  if(p.slots!==undefined&&(!Array.isArray(p.slots)||p.slots.length>MAX_SLOT))throw Error('화면 배치가 너무 큽니다.');
  syncSlots(p);if(p.slots.length>MAX_SLOT)throw Error('화면에 배치할 공간이 부족합니다.');
 }
 if(!valid(candidate))throw Error('배치 파일 검증에 실패했습니다.');
 return {model:candidate,page:checkId(data.activePage)?data.activePage:candidate.pages[0].id};
}
function restoreLayoutBackup(data,keepUndo=true){
 const next=validateLayoutBackup(data),previous=makeLayoutBackup();
 const oldUndo=localStorage.getItem(BACKUP_KEY);
 if(keepUndo)localStorage.setItem(BACKUP_KEY,JSON.stringify(previous));
 // Persist before replacing the in-memory model; restore the undo record if the write fails.
 try{localStorage.setItem(KEY,JSON.stringify(next.model))}catch(e){if(keepUndo){try{if(oldUndo===null)localStorage.removeItem(BACKUP_KEY);else localStorage.setItem(BACKUP_KEY,oldUndo)}catch{}}throw e}
 model=next.model;pageIndex=Math.max(0,model.pages.findIndex(p=>p.id===next.page));editing=false;scrollPositions.clear();lastRenderedPage=null;render();return true
}
function backupStatus(message){$('backupStatus').textContent=message;try{$('undoImport').hidden=!localStorage.getItem(BACKUP_KEY)}catch{$('undoImport').hidden=true}}
$('backupLayout').onclick=()=>{backupStatus('');$('layoutBackup').showModal()};
$('closeBackup').onclick=()=>$('layoutBackup').close();
$('exportLayout').onclick=()=>{try{const blob=new Blob([JSON.stringify(makeLayoutBackup(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=GAME.id+'-layout.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);backupStatus('백업 파일 저장을 요청했습니다.')}catch(e){backupStatus('백업 실패: '+e.message)}};
$('importLayout').onclick=()=>$('layoutFile').click();
$('layoutFile').onchange=async()=>{const file=$('layoutFile').files?.[0];$('layoutFile').value='';if(!file)return;try{if(file.size>BACKUP_LIMIT)throw Error('백업 파일은 1MB 이하만 지원합니다.');const data=JSON.parse(await file.text());validateLayoutBackup(data);if(!confirm('현재 홈 배치를 백업 파일의 배치로 바꿀까요? 게임 설정은 유지됩니다.'))return;restoreLayoutBackup(data);backupStatus('배치를 복원했습니다.')}catch(e){backupStatus('복원 실패: '+e.message)}};
$('undoImport').onclick=()=>{try{const data=JSON.parse(localStorage.getItem(BACKUP_KEY)||'null');if(!data||!confirm('복원 직전 배치로 돌아갈까요?'))return;restoreLayoutBackup(data,false);localStorage.removeItem(BACKUP_KEY);backupStatus('이전 배치를 복원했습니다.')}catch(e){backupStatus('복원 실패: '+e.message)}};
// An update is offered, not forced while a game is being played.
if('serviceWorker' in navigator){let controlled=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(controlled)$('launcherUpdate').hidden=false;controlled=true});$('launcherUpdate').onclick=()=>{if(confirm('새 버전을 적용하기 위해 홈 화면을 다시 열까요? 저장된 배치는 유지됩니다.'))location.reload()};window.addEventListener('focus',()=>{navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{})})}

// Existing shared links such as /#B08-01 still open the exact rule after the launcher is introduced.
function legacyRoute(hash){try{const id=decodeURIComponent(hash.replace(/^#/,''));return /^[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/.test(id)?id:null}catch{return null}}

function resetNativeView(){const d=$('nativeDialog');if(d.open)d.close();$('nativeScreen').hidden=true;$('ruleFrame').hidden=false;$('legacyStatus').hidden=false;nativeRoute=null}
function nativePopup(title,fill){const d=$('nativeDialog'),body=$('nativeDialogBody');$('nativeDialogTitle').textContent=title;body.replaceChildren();fill(body);if(!d.open)d.showModal();body.scrollTop=0}
function showNative(route,scroll=0){try{history.replaceState({...history.state,bghNativeRoute:route},'', '/g/'+GAME.id+'/r/'+encodeURIComponent(route))}catch{}closeRuleDialog(true);if($('nativeDialog').open)$('nativeDialog').close();clearRuleTimer();$('ruleLoading').hidden=true;showRuleStatus('');$('rulePane').hidden=false;$('shell').inert=true;document.body.classList.add('rule-open');updatePlatformBar(true);$('ruleFrame').hidden=true;$('legacyStatus').hidden=true;const el=$('nativeScreen');el.hidden=false;nativeRoute=route;el.replaceChildren(BGH_SCREENS.render(GAME.id,route,{go:nativeGo,popup:nativePopup}));el.scrollTop=scroll;el.focus({preventScroll:true})}
function openNativeRule(route){if($('rulePane').hidden){guardBrowserBack();returnFocus=document.activeElement;returnFolder=$('folder').open?openFolder:null;if($('folder').open)$('folder').close();nativeStack=[]}showNative(route)}
function nativeGo(route){if($('nativeDialog').open)$('nativeDialog').close();if(nativeRoute)nativeStack.push({route:nativeRoute,scroll:$('nativeScreen').scrollTop});if(BGH_SCREENS.has(GAME.id,route))showNative(route);else{const savedFocus=returnFocus,savedFolder=returnFolder;openRule(route);returnFocus=savedFocus;returnFolder=savedFolder}}
function nativeBack(){if(nativeStack.length){const prev=nativeStack.pop();showNative(prev.route,prev.scroll)}else returnHome()}
$('closeNativeDialog').onclick=()=>$('nativeDialog').close();

function followSharedRule(){const route=legacyRoute(location.hash);if(!route)return false;
 // Consume the incoming fragment once, so returning home or refreshing home does not reopen it.
 try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
 if(!$('rulePane').hidden)returnHome();openRule(route);return true
}
if(GAME.navigation?.legacyHashLinks){window.addEventListener('hashchange',followSharedRule);followSharedRule()}

/* Edit-mode exact-cell placement, without requiring a drag. */
let slotDestination=null;
function placeIconInSlot(id,pageId,slot){
 const p=pageById(pageId),loc=iconLocation(id);if(!p||!loc.origin||!Object.hasOwn(manifest,id))return false;
 syncSlots(p);if(!Number.isInteger(slot)||slot<0||slot>=MAX_SLOT||reservedCells(p).has(slot)||p.slots[slot])return false;
 const prior=clone(model);
 if(loc.origin==='dock'){p.items.push(id);if(!setSlot(p,id,slot)||!valid(model)){model=prior;return false}}
 else if(!dragMove(id,loc.origin,pageId,null,false,slot))return false;
 save();return true
}
function openSlotPicker(pageId,slot){const p=pageById(pageId);if(!editing||!p)return;syncSlots(p);if(reservedCells(p).has(slot)||p.slots[slot])return;slotDestination={pageId,slot};$('slotTitle').textContent=p.name+' · '+(Math.floor(slot/4)+1)+'행 '+(slot%4+1)+'열';$('slotSearch').value='';$('slotStatus').textContent='';drawSlotChoices();$('slotPicker').showModal()}
function drawSlotChoices(){if(!slotDestination)return;const {pageId,slot}=slotDestination,p=pageById(pageId),q=$('slotSearch').value.trim();if(!p)return;
 const items=findIcons(q).map(id=>{const b=document.createElement('button');b.className='widget-choice';b.type='button';b.dataset.slotIcon=id;b.textContent=displayName(id);const small=document.createElement('small');small.textContent=iconLocation(id).text;b.append(small);b.onclick=()=>{if(!placeIconInSlot(id,pageId,slot)){$('slotStatus').textContent='이 칸에 배치할 수 없습니다.';return}$('slotPicker').close();render()};return b});$('slotChoices').replaceChildren(...items);$('slotStatus').textContent=items.length?'':'검색 결과가 없습니다.';
 $('slotWidgetSize').replaceChildren(...WIDGET_SIZES.filter(size=>widgetFits(p,slot,size)).map(size=>{const o=document.createElement('option');o.value=size;o.textContent=size.replace('x',' × ');return o}));
 $('slotWidgetType').replaceChildren(...Object.entries(WIDGET_TYPES).map(([type,w])=>{const o=document.createElement('option');o.value=type;o.textContent=w.name;return o}));$('slotAddWidget').disabled=!$('slotWidgetSize').options.length;
}
$('slotSearch').oninput=drawSlotChoices;$('closeSlotPicker').onclick=()=>$('slotPicker').close();
$('slotAddWidget').onclick=()=>{const p=pageById(slotDestination?.pageId),slot=slotDestination?.slot,type=$('slotWidgetType').value,size=$('slotWidgetSize').value;if(!p||!Object.hasOwn(WIDGET_TYPES,type)||!WIDGET_SIZES.includes(size)||!widgetFits(p,slot,size)){$('slotStatus').textContent='선택한 크기를 배치할 수 없습니다.';return}p.widgets.push({id:'w-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),type,name:WIDGET_TYPES[type].name,size,slot});$('slotPicker').close();save();render()};
