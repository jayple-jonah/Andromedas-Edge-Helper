import {expansionSetup} from './expansion-setup.mjs';
import {inspectExpansionAction} from './expansion-decisions.mjs';
const key='bgh.ae.expansion-preparation.v1';
const defaults={players:2,length:'medium',escalation:false,genesis:false,unity:false,voidDeck:false,ancient:false,shrines:false,stars:false,swamp:false,hub:false,cosmicDebris:false,exotech:false,developmentCards:false,persistence:false};
const labels={escalation:'에스컬레이션',genesis:'제네시스',unity:'유니티',voidDeck:'공허의 그림자 덱',ancient:'고대 위성',shrines:'신전',stars:'오염된 별',swamp:'우주 늪',hub:'혁신 기지',cosmicDebris:'우주 잔해 변형',exotech:'엑소테크 카드',developmentCards:'신규 개발 카드',persistence:'기억의 지속 이벤트'};
export function mountExpansionSetup(host,storage){
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
 let config={...defaults},checked=new Set(),notice='';
 try{const saved=JSON.parse(storage?.getItem(key)||'null');if(saved?.version===1&&saved.config&&Array.isArray(saved.checked)){
  const candidate={...defaults};for(const k of Object.keys(defaults))if(typeof saved.config[k]===typeof defaults[k])candidate[k]=saved.config[k];
  const plan=expansionSetup(candidate);if(plan.ok){config=candidate;checked=new Set(saved.checked.filter(id=>plan.rows.some(r=>r.id===id)))}
 }}catch{notice='확장 준비 저장본을 읽지 못했습니다.'}
 function save(){try{if(!storage)throw Error();storage.setItem(key,JSON.stringify({version:1,config,checked:[...checked]}));notice=''}catch{notice='확장 준비는 현재 세션에만 유지됩니다.'}}
 const settings=el('div'),out=el('div'),status=el('p');status.setAttribute('role','status');host.append(settings,status,out);
 function render(){
  settings.replaceChildren();out.replaceChildren();
  function select(label,k,options){const line=el('label',label+' '),s=el('select');for(const [v,t] of options){const o=el('option',t);o.value=String(v);s.append(o)}s.value=String(config[k]);s.onchange=()=>change(k,k==='players'?Number(s.value):s.value);line.append(s);settings.append(line)}
  select('실제 인원','players',[1,2,3,4,5].map(n=>[n,n+'명']));select('길이','length',[['short','짧게'],['medium','보통'],['long','길게']]);
  for(const [k,label] of Object.entries(labels)){const line=el('label'),b=el('input');b.type='checkbox';b.checked=config[k];b.onchange=()=>change(k,b.checked);line.append(b,el('span',label));settings.append(line)}
  const plan=expansionSetup(config);
  status.textContent=notice||(plan.ok?'확장 확인 '+checked.size+' / '+plan.rows.length:plan.reason);
  if(!plan.ok){out.append(el('p','선택을 수정하면 준비 안내를 표시합니다.'));return}
  out.append(el('small','기본판 준비와 별도로 확인합니다. 실물 배치는 직접 진행하세요.'));
  for(const r of plan.rows){const section=el('section'),label=el('label'),b=el('input');b.type='checkbox';b.checked=checked.has(r.id);b.onchange=()=>{if(b.checked)checked.add(r.id);else checked.delete(r.id);save();status.textContent=notice||'확장 확인 '+checked.size+' / '+plan.rows.length};label.append(b,el('strong',r.title));const a=el('a','공식 규칙서');a.href=r.source;a.target='_blank';a.rel='noopener noreferrer';section.append(label,el('p',r.text),a);out.append(section)}
 }
 function change(k,v){config={...config,[k]:v};checked.clear();save();render()}
 render();
}

// Explicit manual facts for an isolated rules lookup. No board mutation.
export function mountExpansionDecisions(host){
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
 const select=el('select'),fields=el('div'),result=el('div');select.setAttribute('aria-label','특수 지역');result.setAttribute('role','status');
 for(const [id,label] of [['nethervoid','네더보이드'],['swamp','우주 늪'],['corrupted','오염된 별'],['shrine','신전']]){const o=el('option',label);o.value=id;select.append(o)}
 host.append(select,fields,result);
 let q={};
 function update(){const verdict=inspectExpansionAction(q);result.replaceChildren(el('strong',({allowed:'가능',blocked:'불가',unknown:'미확인'})[verdict.status]),el('p',verdict.reason));if(verdict.steps){const list=el('ol');for(const s of verdict.steps)list.append(el('li',s));result.append(list)}}
 function render(){q={region:select.value};fields.replaceChildren();
  function choice(key,label,options){const line=el('label',label+' '),s=el('select');for(const [v,t] of [['','미확인'],...options]){const o=el('option',t);o.value=v;s.append(o)}s.onchange=()=>{q[key]=s.value===''?undefined:key==='die'||key==='damage'?Number(s.value):s.value==='true';update()};line.append(s);fields.append(line)}
  const yes=[['true','예'],['false','아니요']];
  choice('launched','함선 발사',yes);
  if(['nethervoid','swamp'].includes(q.region))choice('die','선택한 눈',[1,2,3,4,5,6].map(n=>[String(n),String(n)]));
  else {choice('restored','복원 완료',yes);choice('unity','유니티',yes);
   if(q.region==='corrupted'){choice('energyReady','에너지 확보',yes);choice('damage','남은 피해',[1,2,3,4].map(n=>[String(n),String(n)]))}
   else {choice('costReady','비용 지불 가능',yes);choice('leaderAvailable','지도자 확보',yes);choice('trackEligible','진보 트랙 조건 충족',yes)}
  }update();
 }
 select.onchange=render;render();
}
