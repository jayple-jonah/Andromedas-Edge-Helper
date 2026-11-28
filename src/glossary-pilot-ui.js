// AE pilot only: source modules embedded into current app HTML; no production deployment.
function installGlossaryPilot(pilot,createGlossaryIndex,normalizeTerm,findInlineTerms){
 const search=$('termSearch'),out=$('searchResults'),reading=$('reading'),e=esc;
 const sourceRules=new Map(ALL_RULES.map(r=>[r.id,r]));
 const equivalentTargets={'B04-03':'term-region','B05-02':'term-first-launch','B06-01':'term-activate-region','B06-05':'term-monolith','B06-06':'term-trade-hub','B06-07':'term-maximus','B06-08':'term-odessa','B06-09':'term-shipyard','B06-10':'term-development-office','I01-06':'term-range','I01-35':'term-moon'};
 const equivalents=new Set(Object.keys(equivalentTargets));
 const pilotRows=pilot.map(r=>({...r,kind:'pilot',aliases:[...new Set([...r.aliases,...Object.keys(equivalentTargets).filter(id=>equivalentTargets[id]===r.id)])],relatedIds:[]}));
 const routeDefs=[['appendix-factions','세력',['진영','Faction']],['appendix-unity','연합지휘관',['연합 지휘관','유니티 지휘관','Unity Commander']],['appendix-raiders','약탈자',['Raider']],['appendix-events','이벤트',['Event']],['appendix-modules','모듈',['Module']],['appendix-tactics','전술카드',['전술 분쟁 카드','Tactics','Conflict']]];
 const legacy=ALL_RULES.filter(r=>!equivalents.has(r.id)).map(r=>({id:r.id,name:r.title,en:r.id.startsWith('A08-')?'':r.en,aliases:[r.id],category:r.appendixCard?'부록':r.scope||'규칙',kind:'rule'}));
 const routeGroups=new Map();
 const routes=routeDefs.flatMap(([id,name,aliases])=>{
   const groups=[...new Set(ALL_RULES.filter(r=>r.appendixCard&&id===({'A01':'appendix-factions','A02':'appendix-unity','A03':'appendix-raiders','A04':'appendix-events','A05':'appendix-modules','A06':'appendix-tactics','A07':'appendix-tactics'}[r.id.slice(0,3)])).map(r=>r.appendixGroup).filter(Boolean))];
   return [{id,name,aliases,kind:'route',category:'부록 목록'},...groups.map((group,i)=>{const key=id+'-group-'+i;routeGroups.set(key,{id,group});return {id:key,name:group,aliases:[name+' '+group],kind:'route',category:'부록 분류 · '+name};})];
 });
 const index=createGlossaryIndex([...pilotRows,...legacy,...routes]);
 const pilotIndex=createGlossaryIndex(pilotRows);
 const inlineRows=pilotRows.filter(r=>!['term-region','term-planet','term-launch','term-return'].includes(r.id)).map(r=>r.id==='term-attack'?{...r,name:'공격 능력',aliases:[]}:r);
 const dialog=document.createElement('dialog');dialog.id='aeGlossaryPilotDialog';dialog.setAttribute('aria-labelledby','aeGlossaryPilotTitle');document.body.append(dialog);
 let selected=null,returnContext=null,opener=null,parentDialog=null;
 const refs=r=>r.source.map(x=>'<div>'+e(x.document)+' · p.'+e(x.page)+' · '+e(x.section)+'</div>').join('');
 const related=r=>r.relatedRules.map(id=>sourceRules.get(id)).filter(Boolean).map(x=>'<button type="button" class="menu" data-ae-gloss-rule="'+e(x.id)+'">'+e(x.title)+' ›</button>').join('');
 const termButton=r=>'<button type="button" class="menu ae-gloss-result" data-ae-gloss-term="'+e(r.id)+'"'+(selected===r.id?' aria-current="true"':'')+'><strong>'+e(r.name)+'</strong><small>'+e(r.en||r.category||'')+'</small></button>';
 const resultButton=r=>r.kind==='pilot'?termButton(r):'<button type="button" class="menu ae-gloss-result" data-ae-gloss-'+(r.kind==='route'?'route':'rule')+'="'+e(r.id)+'"><strong>'+e(r.name)+'</strong><small>'+e(r.kind==='route'?r.category:(sourceRules.has(r.id)&&!active(sourceRules.get(r.id))?'참고 · 현재 설정 미적용 · ':'')+(r.en||r.category))+'</small></button>';
 const figure=r=>r.image?'<figure class="ae-gloss-figure"><img src="'+e(r.image)+'" alt="'+e(r.name)+' 관련 원본 그림"><figcaption>관련 원본 그림</figcaption></figure>':'';
 function openTerm(id,button){
   const r=pilotIndex.get(id);if(!r)return;
   opener=button;parentDialog=button?.closest('dialog')||null;
   dialog.innerHTML='<div class="dialog-bar"><strong id="aeGlossaryPilotTitle">'+e(r.name)+'</strong><button type="button" data-ae-gloss-close>닫기 ×</button></div><p class="ae-gloss-meta">'+e(r.en)+' · '+e(r.category)+'</p><p class="ae-gloss-summary">'+e(r.summary)+'</p>'+figure(r)+'<h4>꼭 알아둘 점</h4><p>'+e(r.detail)+'</p><div class="source">'+refs(r)+'</div><button type="button" class="ae-gloss-primary" data-ae-gloss-detail="'+e(r.id)+'">용어에서 자세히 보기 ›</button>';
   if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
 }
 function openRule(id,button){
   const r=sourceRules.get(id);if(!r)return;
   if(/^I01-\d{2}$/.test(id)){if(dialog.open)dialog.close();const trigger=document.createElement('button');trigger.type='button';trigger.dataset.aeIcon=id.slice(4);trigger.hidden=true;document.body.append(trigger);trigger.click();trigger.remove();return;}
   if(active(r)){if(dialog.open)dialog.close();go(id);return;}
   opener=button;parentDialog=button?.closest('dialog')||null;
   dialog.innerHTML='<div class="dialog-bar"><strong id="aeGlossaryPilotTitle">'+e(r.title)+'</strong><button type="button" data-ae-gloss-close>닫기 ×</button></div><p>현재 설정에 적용되지 않는 규칙입니다. 게임 설정은 변경하지 않습니다.</p><p>'+e(r.en)+'</p><div class="source">'+r.refs.map(x=>'<div>'+e(x.join(' · '))+'</div>').join('')+'</div>';
   if(!dialog.open)dialog.showModal();
 }
 function drawTerms(){
   const list=pilotIndex.list();const r=pilotIndex.get(selected);
   const section=document.createElement('section');section.id='aeGlossaryPilotTerms';
   section.innerHTML='<h3>통합 용어 · 시범 '+list.length+'개</h3><p class="ae-gloss-meta">발사·지역 활성화 · 기존 규칙 색인은 아래에 유지됩니다.</p>'+(r?'<button type="button" data-ae-gloss-return>‹ 이전 화면</button><article class="ae-gloss-detail" tabindex="-1"><h2>'+e(r.name)+'</h2><p class="ae-gloss-meta">'+e(r.en)+' · '+e(r.category)+'</p><p class="ae-gloss-summary">'+e(r.summary)+'</p>'+figure(r)+'<h3>상세 설명</h3><p>'+e(r.detail)+'</p><h3>관련 규칙</h3>'+related(r)+'<div class="source"><strong>원문 근거</strong>'+refs(r)+'</div></article>':'')+'<details '+(r?'':'open')+'><summary>시범 용어 목록 '+list.length+'개</summary><div class="ae-gloss-list">'+list.map(termButton).join('')+'</div></details>';
   const old=main.querySelector('h2');if(old)old.insertAdjacentElement('afterend',section);else main.prepend(section);
 }
 function showDetail(id){
   if(!pilotIndex.get(id))return;
   const route=location.hash.slice(1)||'play';
   if(route!=='terms'){
     const p=parentDialog&&parentDialog!==dialog?parentDialog:null;
     returnContext={route,scroll:reading.scrollTop,parent:p,parentScroll:p?.scrollTop||0,query:search.value,details:[...main.querySelectorAll('details')].map(d=>d.open),openerKey:p?null:opener?.dataset.aeGlossTerm};
     if(dialog.open)dialog.close();if(p?.open)p.close();
   }else if(dialog.open)dialog.close();
   selected=id;go('terms');main.querySelector('.ae-gloss-detail')?.focus({preventScroll:true});reading.scrollTop=0;
 }
 function goBack(){
   const c=returnContext;returnContext=null;selected=null;
   if(!c){go('terms');return;}
   go(c.route);
   requestAnimationFrame(()=>{[...main.querySelectorAll('details')].forEach((d,i)=>{if(i<c.details.length)d.open=c.details[i];});reading.scrollTop=c.scroll;if(c.parent?.isConnected&&!c.parent.open){try{c.parent.showModal();c.parent.scrollTop=c.parentScroll;}catch{}}else if(c.openerKey){[...main.querySelectorAll('[data-ae-gloss-term]')].find(b=>b.dataset.aeGlossTerm===c.openerKey)?.focus({preventScroll:true});}if(c.query){search.value=c.query;drawSearch();}});
 }
 function draw(){
   const q=search.value.trim();out.hidden=!q;if(!q){out.innerHTML='';return;}
   const result=index.search(q,{limit:60});out.innerHTML=result.hits.length?result.hits.map(x=>resultButton(x.record)).join(''):'<p class="muted">용어명·규칙명 검색 결과가 없습니다.</p>';
   out.insertAdjacentHTML('beforeend','<button type="button" class="menu" data-ae-gloss-body>본문에서 언급된 항목 찾기 ›</button>');
 }
 function bodySearch(){
   const q=normalizeTerm(search.value);if(!q)return;
   const rows=ALL_RULES.filter(active).filter(r=>{try{return [r.core(cfg),...r.details(cfg)].some(t=>normalizeTerm(t).includes(q));}catch{return false;}});
   out.innerHTML='<p class="ae-gloss-meta">본문 언급 '+rows.length+'건 · 용어 검색과 별도</p>'+rows.slice(0,80).map(r=>resultButton({id:r.id,name:r.title,en:r.en,kind:'rule'})).join('')+'<button class="menu" type="button" data-ae-gloss-names>‹ 용어명 검색으로</button>';
 }
 const pilotRoute=()=>/^(?:launch|region|B05-0[1-5]|B06-(?:0[1-9]|10))$/.test(location.hash.slice(1));
 function annotate(root){
   for(const p of root.querySelectorAll('p,li')){
     if(p.closest('.source,figure,button,a,summary,#aeGlossaryPilotTerms,#aeGlossaryPilotDialog')||p.querySelector('p,li'))continue;
     const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),nodes=[];let n;while(n=walker.nextNode())if(!n.parentElement.closest('button,a,label,summary,script,style,.source'))nodes.push(n);
     const seen=new Set([...p.querySelectorAll('[data-ae-gloss-term]')].map(x=>x.dataset.aeGlossTerm));
     for(const node of nodes){const spans=findInlineTerms(node.data,inlineRows).filter(x=>!seen.has(x.id));if(!spans.length)continue;
       const f=document.createDocumentFragment();let pos=0;for(const x of spans){seen.add(x.id);f.append(document.createTextNode(node.data.slice(pos,x.start)));const b=document.createElement('button');b.type='button';b.className='ae-gloss-inline';b.dataset.aeGlossTerm=x.id;b.textContent=node.data.slice(x.start,x.end);b.setAttribute('aria-haspopup','dialog');f.append(b);pos=x.end;}f.append(document.createTextNode(node.data.slice(pos)));node.replaceWith(f);
     }
   }
 }
 function annotateCurrent(){if(!pilotRoute())return;annotate(main);for(const d of document.querySelectorAll('dialog.ae-setup-dialog[open]'))annotate(d);}
 let pending=false;const observer=new MutationObserver(()=>{if(pending||!pilotRoute())return;pending=true;queueMicrotask(()=>{pending=false;observer.disconnect();try{annotateCurrent();}finally{observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});}});});
 document.addEventListener('click',ev=>{
   // Existing main/dialog handlers run before this delegated document listener.
   if(pilotRoute()&&ev.target.closest('[data-setup-open],[data-play-related],[data-setup-action="previous"]'))annotateCurrent();
   const b=ev.target.closest('[data-ae-gloss-term],[data-ae-gloss-detail],[data-ae-gloss-close],[data-ae-gloss-return],[data-ae-gloss-rule],[data-ae-gloss-route],[data-ae-gloss-body],[data-ae-gloss-names]');if(!b)return;
   if(b.hasAttribute('data-ae-gloss-term'))openTerm(b.dataset.aeGlossTerm,b);
   else if(b.hasAttribute('data-ae-gloss-detail'))showDetail(b.dataset.aeGlossDetail);
   else if(b.hasAttribute('data-ae-gloss-close'))dialog.close();
   else if(b.hasAttribute('data-ae-gloss-return'))goBack();
   else if(b.hasAttribute('data-ae-gloss-rule'))openRule(b.dataset.aeGlossRule,b);
   else if(b.hasAttribute('data-ae-gloss-route')){
     const target=b.dataset.aeGlossRoute,group=routeGroups.get(target);go(group?.id||target);
     if(group){const buttons=[...main.querySelectorAll('[data-ae-ap-group]')];const chosen=buttons.find(x=>x.dataset.aeApGroup===group.group);if(chosen&&chosen.getAttribute('aria-pressed')!=='true')chosen.click();}
   }
   else if(b.hasAttribute('data-ae-gloss-body'))bodySearch();
   else if(b.hasAttribute('data-ae-gloss-names'))draw();
 });
 dialog.addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true});});
 const prior=render;render=function(){prior();if(location.hash==='#terms')drawTerms();else if(pilotRoute())annotateCurrent();};
 window.addEventListener('popstate',()=>{if(returnContext&&location.hash==='#'+returnContext.route){const c=returnContext;returnContext=null;selected=null;requestAnimationFrame(()=>{[...main.querySelectorAll('details')].forEach((d,i)=>{if(i<c.details.length)d.open=c.details[i];});reading.scrollTop=c.scroll;if(c.parent?.isConnected&&!c.parent.open){try{c.parent.showModal();c.parent.scrollTop=c.parentScroll;}catch{}}if(c.query){search.value=c.query;drawSearch();}});}});
 drawSearch=draw;search.oninput=draw;observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});render();
}
