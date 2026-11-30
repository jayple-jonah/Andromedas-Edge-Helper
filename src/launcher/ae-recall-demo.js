/* Instructional examples only: explicit rule states, no live game mutation. */
(()=>{'use strict';
const ship=(id,zone,label='함선')=>({id,zone,label,asset:'fighter-01.webp'}),energy=(id,zone,label='에너지')=>({id,zone,label,asset:'energy-01.webp'}),mark=(id,zone,label,kind='marker')=>({id,zone,label,kind}),frame=(caption,tokens,active=[],blocked=[])=>({caption,tokens,active,blocked});
const scenes={
 activate:{name:'함선 → 에너지',source:'기본판 p.12 · 같은 줄 활성화',zones:['지도·수리 바지선','보관 에너지','같은 줄 · 모듈 A','같은 줄 · 모듈 B'],result:'함선으로 먼저 활성화한 줄에서 에너지 사용 가능',frames:[
 frame('시작: 지도 또는 수리 바지선의 함선과 보관한 에너지.',[ship('s',0),energy('e',1)]),
 frame('함선 1기를 모듈 A에 놓고 표시된 효과를 처리합니다.',[ship('s',2),energy('e',1)],[2]),
 frame('같은 줄의 모듈 B에 에너지 1개를 놓고 효과를 처리합니다.',[ship('s',2),energy('e',3)],[2,3])]},
 blocked:{name:'활성화 불가',source:'기본판 p.12 · 활성화 제한',zones:['이미 점유된 모듈','피해 모듈','빈 입력 위성 슬롯','폐기장 위쪽'],result:'일반 규칙상 네 상황 모두 사용할 수 없음',frames:[
 frame('네 가지 금지 조건을 비교합니다.',[ship('s',0),mark('d',1,'피해 표식'),mark('m',2,'빈 입력','empty'),ship('x',3)]),
 frame('점유·피해·빈 입력 모듈은 활성화 불가. 폐기장 위쪽 함선도 사용 불가.',[ship('s',0),mark('d',1,'피해 표식'),mark('m',2,'빈 입력','empty'),ship('x',3)],[],[0,1,2,3])]},
 science:{name:'과학 줄',source:'기본판 p.12–13 · 주 반응로',zones:['지도·수리 바지선','주 반응로','공급처','보관 에너지','과학 모듈 A','과학 모듈 B'],result:'함선으로 주 반응로 작동 → 에너지 2개 및 활성화 가능한 과학 모듈 효과',frames:[
 frame('주 반응로를 함선으로 활성화합니다. 과학 모듈에는 개별 기물을 놓지 않습니다.',[ship('s',0),energy('e1',2),energy('e2',2)]),
 frame('함선을 주 반응로에 놓습니다.',[ship('s',1),energy('e1',2),energy('e2',2)],[1]),
 frame('에너지 2개를 얻고, 활성화 가능한 과학 모듈을 원하는 만큼 처리합니다. 예시는 A와 B를 선택합니다.',[ship('s',1),energy('e1',3),energy('e2',3)],[1,4,5])]},
 repair:{name:'수리한 함선 사용',source:'기본판 p.12,23 · 수리 바지선',zones:['폐기장 위쪽','수리 바지선','활성화할 모듈','수리 행동'],result:'수리 바지선에 옮긴 함선은 이번 회수 턴에도 사용 가능',frames:[
 frame('폐기장 위쪽 함선은 아직 사용할 수 없습니다.',[ship('s',0)],[],[0]),
 frame('수리 행동으로 함선 1기를 수리 바지선에 옮깁니다.',[ship('s',1)],[1,3]),
 frame('수리한 함선을 모듈에 놓아 효과를 처리합니다.',[ship('s',2)],[2])]},
 moon:{name:'입력 위성',source:'기본판 p.12,16 · 위성 입력',zones:['빈 입력 슬롯','장착된 입력 위성','보관 자원','모듈 도킹 영역','지도·수리 바지선'],result:'입력 위성을 장착하고 표시 자원 비용을 지불해야 활성화 가능',frames:[
 frame('입력 슬롯이 비어 있는 모듈은 활성화할 수 없습니다.',[mark('slot',0,'빈 입력','empty'),ship('s',4,'사용 가능 함선')],[],[0]),
 frame('입력 위성이 장착된 상황입니다. 표시 자원 비용을 확인합니다.',[mark('moon',1,'입력 위성','empty'),mark('cost',2,'표시 자원','empty'),ship('s',4,'사용 가능 함선')]),
 frame('표시 자원을 지불하고 함선을 도킹하여 효과를 처리합니다.',[mark('moon',1,'입력 위성','empty'),ship('s',3,'사용 가능 함선')],[3])]},
 half:{name:'산업 반쪽 슬롯',source:'기본판 p.16 · 산업 위성 슬롯',zones:['지도·수리 바지선','보관 에너지','산업 모듈 A','산업 모듈 B','완성된 위성 슬롯','위성 보상'],result:'양쪽 모듈이 활성화되면 완성된 위성 슬롯 보상 획득',frames:[
 frame('두 산업 모듈이 완성된 위성 슬롯을 공유하는 예시입니다.',[ship('s',0),energy('e',1),mark('m',4,'장착 위성','empty')]),
 frame('함선으로 산업 모듈 A를 활성화합니다. 아직 위성 보상은 얻지 않습니다.',[ship('s',2),energy('e',1),mark('m',4,'장착 위성','empty')],[2]),
 frame('같은 줄의 B도 활성화합니다. 두 모듈이 활성화되어 위성 보상을 얻습니다.',[ship('s',2),energy('e',3),mark('m',4,'장착 위성','empty'),mark('reward',5,'위성 보상','empty')],[2,3,4,5])]},
 return:{name:'모든 함선 복귀',source:'기본판 p.13 · 모든 함선 회수',zones:['지도','정거장 모듈','폐기장 위쪽','수리 바지선','발사 구역','개발시설'],result:'자기 함선 전부 복귀 · 방패 피해 표식 제거 · 영구 배정 수송선 유지',frames:[
 frame('모듈 활성화 종료: 예시 함선 4기가 각 위치에 있습니다.',[{id:'s1',zone:0,label:'방패 함선',asset:'cruiser-01.webp'},ship('s2',1),ship('s3',2),ship('s4',3),{id:'d',zone:0,label:'방패 피해',asset:'damage-01.webp'},{id:'t',zone:5,label:'영구 배정 수송선',asset:'transport-01.webp'}]),
 frame('지도·모듈·폐기장·수리 바지선의 자기 함선을 모두 발사 구역으로 옮깁니다.',[{id:'s1',zone:4,label:'방패 함선',asset:'cruiser-01.webp'},ship('s2',4),ship('s3',4),ship('s4',4),{id:'d',zone:4,label:'방패 피해',asset:'damage-01.webp'},{id:'t',zone:5,label:'영구 배정 수송선',asset:'transport-01.webp'}],[4]),
 frame('방패 피해 표식을 제거합니다. 영구 배정 수송선은 회수하지 않습니다.',[{id:'s1',zone:4,label:'방패 함선',asset:'cruiser-01.webp'},ship('s2',4),ship('s3',4),ship('s4',4),{id:'t',zone:5,label:'영구 배정 수송선',asset:'transport-01.webp'}],[4])]},
 discard:{name:'사용한 에너지·지속 카드',source:'기본판 p.13–14 · 공식 부록 p.24',zones:['모듈 위 사용 에너지','공급처','보관 미사용 에너지','정거장 지속 카드','공개 버림 더미'],result:'사용한 에너지만 반환 · 미사용 에너지 유지 · 지속 카드 버림',frames:[
 frame('예시: 모듈에 에너지 2개, 보관 공간에 1개, 지속 카드 1장.',[energy('e1',0),energy('e2',0),energy('e3',2,'미사용'),mark('c',3,'지속 카드','card')]),
 frame('사용한 에너지만 공급처로 반환합니다.',[energy('e1',1),energy('e2',1),energy('e3',2,'미사용'),mark('c',3,'지속 카드','card')],[1,2]),
 frame('지속 카드를 공개 버림 더미로 옮깁니다. 이번 턴 사용한 지속 카드도 턴 종료 시 효과 종료.',[energy('e1',1),energy('e2',1),energy('e3',2,'미사용'),mark('c',4,'지속 카드','card')],[2,4])]}
};
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
function button(text,fn){const b=el('button','ae-demo-button',text);b.type='button';b.onclick=fn;return b}
function render(ids){const root=el('section','ae-demo');root.dataset.demo='recall';const heading=el('div','ae-demo-heading');heading.append(el('strong','','기물 이동 시연'),el('span','ae-demo-sub','예시 · 실제 게임 상태는 변경되지 않습니다'));const chooser=el('div','ae-demo-tabs');const board=el('div','ae-demo-board'),status=el('p','ae-demo-status'),outcome=el('div','ae-demo-outcome'),controls=el('div','ae-demo-controls'),progress=el('span','ae-demo-progress'),src=el('p','native-source');status.setAttribute('role','status');let key=ids[0],index=0,playing=false,timer=null,epoch=0;const tokens=new Map();let zones=[],observer=null;
 const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const cancel=()=>{epoch++;playing=false;clearTimeout(timer);timer=null;observer?.disconnect();play.textContent='▶ 재생';for(const n of tokens.values())n.getAnimations?.().forEach(a=>a.cancel())};
 function token(t){const n=el('span','ae-demo-token');n.dataset.token=t.id;if(t.asset){const img=el('img');img.src='/components/'+t.asset;img.alt='';n.append(img)}else{n.classList.add('ae-demo-'+t.kind);n.append(el('span','ae-demo-glyph',t.kind==='card'?'지속':t.kind==='empty'?'□':'!'))}n.append(el('span','ae-demo-token-label',t.label));return n}
 function draw(animate=false){const s=scenes[key],f=s.frames[index],old=new Map();for(const [id,n] of tokens){if(n.isConnected)old.set(id,n.getBoundingClientRect());n.getAnimations?.().forEach(a=>a.cancel())}for(const [id,n] of tokens){if(!f.tokens.some(t=>t.id===id)){n.remove();tokens.delete(id)}}for(const t of f.tokens){let n=tokens.get(t.id);if(!n){n=token(t);tokens.set(t.id,n)}zones[t.zone].querySelector('.ae-demo-pieces').append(n);n.dataset.zone=String(t.zone)}
 zones.forEach((z,i)=>{z.classList.toggle('active',f.active.includes(i));z.classList.toggle('blocked',f.blocked.includes(i));z.querySelector('.ae-demo-zone-state').textContent=f.blocked.includes(i)?'× 불가':f.active.includes(i)?'✓ 처리':''});
 if(animate&&motion())for(const [id,n] of tokens){const a=old.get(id),b=n.getBoundingClientRect();if(a&&(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>2))n.animate([{transform:'translate('+(a.x-b.x)+'px,'+(a.y-b.y)+'px)',zIndex:4},{transform:'translate(0,0)',zIndex:4}],{duration:480,easing:'ease-in-out'})}
 status.textContent=f.caption;progress.textContent=(index+1)+' / '+s.frames.length;root.dataset.frame=String(index);root.dataset.scene=key;prev.disabled=index===0;next.disabled=index===s.frames.length-1;outcome.textContent='결과 · '+s.result;src.textContent=s.source}
 function select(k){cancel();key=k;index=0;tokens.clear();board.replaceChildren();zones=scenes[k].zones.map((name,i)=>{const z=el('div','ae-demo-zone');z.dataset.zone=String(i);const h=el('div','ae-demo-zone-title');h.append(el('strong','',name),el('span','ae-demo-zone-state'));z.append(h,el('div','ae-demo-pieces'));board.append(z);return z});chooser.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===k)));draw()}
 function step(delta){cancel();index=Math.max(0,Math.min(scenes[key].frames.length-1,index+delta));draw(true)}
 function tick(run){if(!root.isConnected||epoch!==run){if(epoch===run)cancel();return}if(index>=scenes[key].frames.length-1){cancel();return}index++;draw(true);timer=setTimeout(()=>tick(run),950)}
 const prev=button('‹ 이전',()=>step(-1)),next=button('다음 ›',()=>step(1)),play=button('▶ 재생',()=>{if(playing){cancel();return}cancel();index=0;draw();playing=true;play.textContent='Ⅱ 정지';observer=new MutationObserver(records=>{if(records.some(r=>[...r.removedNodes].some(n=>n===root||n.contains?.(root)))||!root.isConnected||root.closest('dialog:not([open])'))cancel()});observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});const run=epoch;timer=setTimeout(()=>tick(run),650)}),reset=button('처음',()=>{cancel();index=0;draw()});
 for(const id of ids){const b=button(scenes[id].name,()=>select(id));b.dataset.scene=id;chooser.append(b)}controls.append(reset,prev,progress,next,play);root.append(heading,chooser,board,status,controls,outcome,src);select(key);return root}
 globalThis.AE_RECALL_DEMOS=Object.freeze({render,scenes:Object.freeze(scenes)});
})();
