/* One continuous board scene, with component-specific illustrated miniatures.
 * Original board/tile imagery is retained; the station crop and pieces are schematic redraws.
 * Rule basis: base rulebook p.13 (Return All Ships), p.15 (ship classes), p.17 (development).
 * No game data is mutated. No automatic loop. */
(()=>{'use strict';
const duration=7800,chapters=[0,900,2100,3300,4500,5700,6800,7800];
const parts=[
 {id:'cruiser',type:'cruiser',start:900,end:2050,path:'M92 109 C100 228 329 212 345 365',origin:'map'},
 {id:'fighter',type:'fighter',start:2100,end:3250,path:'M355 505 C420 460 267 285 169 365',origin:'module'},
 {id:'science',type:'science',start:3300,end:4450,path:'M351 111 C405 201 312 268 257 365',origin:'scrap'},
 {id:'transport',type:'transport',start:4500,end:5650,path:'M351 166 C316 259 103 235 81 365',origin:'barge'}];
const captions=[
 [0,'회수 시작','모듈 활성화를 끝냈습니다. 회수할 자기 함선 4기를 확인합니다.'],
 [900,'지도 → 발사 구역','방패 피해를 가진 중순양함도 돌아옵니다.'],
 [2100,'모듈 → 발사 구역','모듈에 놓았던 전투기를 돌려놓습니다.'],
 [3300,'폐기장 → 발사 구역','폐기장 위쪽의 과학선을 회수합니다.'],
 [4500,'수리 바지선 → 발사 구역','수리한 수송선도 발사 구역으로 돌아옵니다.'],
 [5700,'방패 피해 제거','함선 회수 후 방패 피해 표식을 제거합니다.'],
 [6800,'회수 완료','함선 4기 복귀 · 피해 표식 제거 · 개발시설의 수송선 유지.']];
const ns='http://www.w3.org/2000/svg',clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=x=>x*x*(3-2*x);
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function button(label,fn){const b=el('button','ae-film-button',label);b.type='button';b.onclick=fn;return b}
function shipArt(type){
 const common='stroke="#105e63" stroke-width="1.1" stroke-linejoin="round"';
 if(type==='fighter')return '<path d="M0 -22 L5 -7 6 17 0 21 -6 17 -5 -7Z M-6 -7 -13 -17 -16 1 -13 18 -7 12Z M6 -7 13 -17 16 1 13 18 7 12Z" fill="url(#piece)" '+common+'/><path d="M0 -18V16 M-12 -9V12 M12 -9V12" stroke="#b4fff0" stroke-width="1.2"/><path d="M-4 12 0 17 4 12" fill="#146e73"/>';
 if(type==='cruiser')return '<path d="M0 -23 C-8 -23 -10 -14 -10 -7 L-6 0 -6 8 -12 4 -16 12 -15 22 -5 19 0 22 5 19 15 22 16 12 12 4 6 8 6 0 10 -7 10 -14 C10 -20 5 -23 0 -23Z" fill="url(#piece)" '+common+'/><path d="M-5 -16H5L7 -8 0 -2 -7 -8Z M-9 10 -6 16 0 12 6 16 9 10" fill="#238e8b" stroke="#b4fff0" stroke-width=".8"/><path d="M0 -20V-3 M-12 13V19 M12 13V19" stroke="#d1fff3" stroke-width="1.2"/>';
 if(type==='science')return '<path d="M0 -23 C-19 -23 -20 -4 -12 4 L-6 3 -5 10 -13 11 -15 20 -7 23 -4 14 4 14 7 23 15 20 13 11 5 10 6 3 12 4 C20 -4 19 -23 0 -23Z" fill="url(#piece)" '+common+'/><path d="M0 -19C-12 -14 -12 -4 0 5C12 -4 12 -14 0 -19Z" fill="#269d93" stroke="#c1fff0" stroke-width="1.2"/><path d="M0 -18V4 M-14 -8 -10 -17 M14 -8 10 -17" stroke="#d3fff8" stroke-width="1"/>';
 return '<path d="M0 23 -7 10 -9 4 -24 -2 -27 -17 -16 -13 -9 -7 -7 -16 7 -16 9 -7 16 -13 27 -17 24 -2 9 4 7 10Z" fill="url(#piece)" '+common+'/><path d="M-6 -10H6L9 0 0 12 -9 0Z" fill="#238f8b" stroke="#c4fff0" stroke-width="1.1"/><path d="M-24 -13 -11 -3 M24 -13 11 -3 M0 -10V8" stroke="#d4fff6" stroke-width="1.2"/>';
}
function model(type,id,scale=1){return '<g data-piece="'+id+'"><ellipse cy="17" rx="17" ry="7" fill="#000" opacity=".55"/><g transform="scale('+scale+')" filter="url(#shadow)">'+shipArt(type)+'</g></g>'}
const sceneRefs=new Set();let sceneObserver=null;function watchScene(controller){const ref=typeof WeakRef==='function'?new WeakRef(controller):{deref:()=>controller};sceneRefs.add(ref);if(!sceneObserver){const scan=()=>{for(const r of sceneRefs){const c=r.deref();if(c)c.refresh();else sceneRefs.delete(r)}};sceneObserver=new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1)))scan()});sceneObserver.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']});document.addEventListener('visibilitychange',scan)}controller.refresh()}
function loopScene(root,screen,duration,draw,{chapters=[],speed=1,endGap=1600,paceAt=null}={}){let t=0,raf=0,last=0,visible=false,userPaused=false,attached=false,observed=false;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const gap=endGap;const label=el('span','ae-film-touch-label');screen.append(label);screen.tabIndex=0;screen.setAttribute('role','button');screen.setAttribute('aria-label','시연 화면: 누르면 정지 또는 재개');function state(){root.dataset.playing=String(!userPaused&&visible&&attached&&!document.hidden&&!reduced);const msg=reduced?'터치 · 다음 장면':userPaused?'Ⅱ 일시정지 · 터치하여 재개':'터치 · 일시정지';if(label.textContent!==msg)label.textContent=msg;screen.setAttribute('aria-pressed',String(userPaused))}function stop(){cancelAnimationFrame(raf);raf=0;last=0;state()}function isActive(){const modal=document.querySelector('dialog[open]');return root.isConnected&&!root.closest('dialog:not([open])')&&!root.closest('[hidden]')&&(!modal||modal.contains(root))}function sync(){attached=isActive();if(attached&&visible&&!document.hidden&&!userPaused&&!reduced){if(!raf)raf=requestAnimationFrame(tick)}else stop();state()}function tick(now){raf=0;if(!isActive()||!visible||document.hidden||userPaused){sync();return}if(last)t+=Math.min(now-last,80)*speed*(paceAt?paceAt(t):1);last=now;if(t>=duration+gap)t=0;draw(Math.min(t,duration));raf=requestAnimationFrame(tick)}function toggle(){if(reduced){const next=chapters.find(v=>v>t+1);t=next??0;draw(t);return}userPaused=!userPaused;sync()}screen.onclick=toggle;screen.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle()}};const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.15});const controller={refresh(){if(root.isConnected&&!observed){observed=true;io.observe(screen)}else if(!root.isConnected&&observed){observed=false;visible=false;io.unobserve(screen)}sync()}};root.__filmController=controller;draw(0);watchScene(controller);state();return {pause:()=>{userPaused=true;sync()},seekTime(value){userPaused=true;t=clamp(Number(value)||0,0,duration);draw(t);sync()},seekChapter(dir){userPaused=true;const pos=Math.max(0,chapters.findLastIndex(v=>v<=t+1));const i=Math.max(0,Math.min(chapters.length-1,pos+dir));t=chapters[i]??0;draw(t);sync()},toggle};}
let filmSerial=0;function namespaceSvg(svg){const prefix='ae-film-'+(++filmSerial)+'-';for(const n of svg.querySelectorAll('defs [id]')){const old=n.id;n.id=prefix+old;for(const e of svg.querySelectorAll('*'))for(const a of [...e.attributes])if(a.value.includes('url(#'+old+')'))e.setAttribute(a.name,a.value.replaceAll('url(#'+old+')','url(#'+prefix+old+')'))}}
function render(){const root=el('section','ae-film');root.dataset.film='return';const top=el('div','ae-film-top');top.append(el('span','','실제 구성물 기반 축소 장면 · 회수 예시'));const screen=el('div','ae-film-screen');
screen.innerHTML=`<svg viewBox="0 0 420 540" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="지도, 폐기장, 수리 바지선과 정거장 사이에서 함선이 이동하는 회수 시연">
<defs>
 <linearGradient id="space" x2="1" y2="1"><stop stop-color="#081522"/><stop offset="1" stop-color="#183446"/></linearGradient>
 <linearGradient id="metal" x2="0" y2="1"><stop stop-color="#40535b"/><stop offset=".45" stop-color="#253238"/><stop offset="1" stop-color="#17272e"/></linearGradient>
 <linearGradient id="piece" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#dbfff2"/><stop offset=".28" stop-color="#8af3d7"/><stop offset=".65" stop-color="#38c5b5"/><stop offset="1" stop-color="#147c83"/></linearGradient>
 <radialGradient id="damage"><stop stop-color="#ffd8dc"/><stop offset=".32" stop-color="#ff7588"/><stop offset=".8" stop-color="#de315c"/><stop offset="1" stop-color="#951c44"/></radialGradient>
 <filter id="shadow" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="1" dy="2" stdDeviation="1.4" flood-color="#000" flood-opacity=".75"/></filter>
 <filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.5"/></filter>
 <clipPath id="scrapclip"><path d="M284 28H406V247H284Z"/></clipPath>
 <clipPath id="stationclip"><path d="M24 282H398L413 298V518L397 533H17L7 520V304Z"/></clipPath>
 <pattern id="stars" width="49" height="41" patternUnits="userSpaceOnUse"><circle cx="8" cy="12" r=".8" fill="#b7d8ee"/><circle cx="31" cy="34" r=".5" fill="#95bed7"/><circle cx="44" cy="6" r=".4" fill="#ebf4ff"/></pattern>
</defs>
<rect width="420" height="540" rx="11" fill="url(#space)"/><rect width="420" height="540" rx="11" fill="url(#stars)" opacity=".4"/>
<!-- Real region tiles, not an artificial grid. -->
<text x="16" y="22" class="film-label">은하 지도</text>
<g opacity=".94"><image href="/components/region-planet-01.webp" x="18" y="36" width="147" height="113"/><image href="/components/region-base-02.webp" x="127" y="94" width="147" height="113"/><image href="/components/region-planet-02.webp" x="18" y="150" width="147" height="113"/></g>
<path d="M92 109 L199 153 L92 204" fill="none" stroke="#8aadc4" stroke-width="1.5" stroke-dasharray="3 4" opacity=".45"/>
<image href="/components/city-01.webp" x="60" y="170" width="56" height="65" preserveAspectRatio="xMidYMid meet"/>
<g transform="translate(154 237)"><rect x="-47" y="-12" width="112" height="24" rx="5" fill="#142d39" stroke="#8fcdb7"/><text x="9" y="4" text-anchor="middle" class="film-small" fill="#b9ebd5">개발시설 · 유지</text></g>
<!-- Official scrapyard artwork with two distinct locations. -->
<text x="345" y="22" text-anchor="middle" class="film-label">폐기장</text>
<rect x="282" y="27" width="126" height="222" rx="7" fill="#213743" stroke="#89a4ab"/>
<image href="/components/board-scrap-01.webp" x="284" y="65" width="122" height="118" preserveAspectRatio="xMidYMid meet" clip-path="url(#scrapclip)"/>
<rect x="288" y="47" width="114" height="23" rx="4" fill="#0d242d" opacity=".92"/><text x="345" y="63" text-anchor="middle" class="film-small">폐기장 위쪽</text>
<rect x="288" y="197" width="114" height="23" rx="4" fill="#0d242d" opacity=".92"/><text x="345" y="213" text-anchor="middle" class="film-small">수리 바지선</text>
<path d="M285 141H405" stroke="#def0ed" stroke-width="2"/>
<!-- Station recreated from the real mat: four type-specific launch bays above, resources and modules below/right. -->
<path d="M24 282H398L413 298V518L397 533H17L7 520V304Z" fill="url(#metal)" stroke="#8aa1a9" stroke-width="1.4"/>
<path d="M18 305L36 289H388L403 304V519H20Z" fill="#14252c" stroke="#526d71"/>
<text x="25" y="305" class="film-label" fill="#dbf0dc">자기 정거장</text><text x="393" y="305" text-anchor="end" class="film-small" fill="#b0e9b7">발사 구역</text>
<path d="M32 317H389" stroke="#7ab77a" stroke-width="3"/>
${[[81,'수송선','#a4d576'],[169,'전투기','#e4a674'],[257,'과학선','#a0dbe1'],[345,'중순양함','#c9bfdc']].map(([x,label,color],i)=>'<g data-bay="'+i+'"><path d="M'+(x-37)+' 330H'+(x+37)+'L'+(x+42)+' 341V397L'+(x+33)+' 405H'+(x-33)+'L'+(x-42)+' 397V341Z" fill="#101e25" stroke="#617a80" stroke-width="1.3"/><path d="M'+(x-31)+' 394H'+(x+31)+'" stroke="'+color+'" stroke-width="4" stroke-linecap="round"/><g opacity=".23" transform="translate('+x+' 365) scale(.72)">'+shipArt(['transport','fighter','science','cruiser'][i])+'</g><text x="'+x+'" y="420" text-anchor="middle" class="film-small" fill="'+color+'">'+label+'</text></g>').join('')}
<path d="M32 430H389" stroke="#627a76" stroke-width="1.2"/><path d="M25 444H268V514H25Z" fill="#152c32" stroke="#46636b"/><text x="37" y="460" class="film-small" fill="#8baab5">자원 보관 공간</text><circle cx="55" cy="487" r="14" fill="none" stroke="#6b838b"/><circle cx="90" cy="487" r="14" fill="none" stroke="#6b838b"/><path d="M122 474H243V503H122Z" fill="#1c3840" stroke="#4d6870"/>
<g><text x="348" y="445" class="film-small" text-anchor="middle">정거장 모듈</text><rect x="301" y="452" width="94" height="67" rx="5" fill="#253640" stroke="#8da7a8"/><image href="/components/module-05.webp" x="321" y="448" width="68" height="70" preserveAspectRatio="xMidYMid meet"/></g>
<g data-maintained="" transform="translate(123 210) scale(.63)">${model('transport','permanent')}</g>
<g data-halo="permanent" transform="translate(123 210)"><circle r="24" fill="none" stroke="#b9e8cf" stroke-width="1.4" stroke-dasharray="4 3"/></g>
<g data-paths="">${parts.map(p=>'<path data-trail="'+p.id+'" d="'+p.path+'" fill="none" stroke="#b9f2da" stroke-width="2.8" stroke-dasharray="5 5" stroke-linecap="round" opacity="0"/>').join('')}</g>
<g data-fleet="">${parts.map(p=>model(p.type,p.id,.84)).join('')}</g>
<g data-shield=""><ellipse rx="21" ry="22" fill="none" stroke="#72d8ff" stroke-width="1.4" stroke-dasharray="4 2"/><g data-damage=""><circle cx="15" cy="-17" r="8" fill="url(#damage)" stroke="#ffe4e8" stroke-width="1.2"/></g></g>
<g data-complete="" opacity="0"><rect x="33" y="319" width="354" height="110" rx="10" fill="none" stroke="#c0f3c9" stroke-width="2.5"/><circle cx="394" cy="324" r="13" fill="#1b6a48"/><path d="M387 324L392 329 401 319" stroke="#f2fff8" fill="none" stroke-width="2.4" stroke-linecap="round"/></g>
</svg>`;
const svg=screen.querySelector('svg');namespaceSvg(svg);const status=el('div','ae-film-caption'),title=el('strong'),description=el('span');status.setAttribute('aria-live','polite');status.append(title,description);
let t=0,lastCaption=-1;const paths=Object.fromEntries(parts.map(p=>[p.id,svg.querySelector('[data-trail="'+p.id+'"]')]));const pieces=Object.fromEntries(parts.map(p=>[p.id,svg.querySelector('[data-piece="'+p.id+'"]')]));
function draw(time){t=clamp(time,0,duration);root.dataset.time=String(Math.round(t));let count=0,cruiser;
for(const p of parts){const path=paths[p.id],progress=clamp((t-p.start)/(p.end-p.start)),point=path.getPointAtLength(path.getTotalLength()*ease(progress));const moving=progress>0&&progress<1;const selected=t>=p.start-250&&t<p.end;pieces[p.id].setAttribute('transform','translate('+point.x+' '+point.y+')'+(moving?' scale(1.1)':''));pieces[p.id].classList.toggle('film-selected',selected);pieces[p.id].dataset.arrived=String(progress===1);path.setAttribute('opacity',moving?'.85':progress===1?'.12':'0');if(progress===1)count++;if(p.id==='cruiser')cruiser=point}
const shield=svg.querySelector('[data-shield]');shield.setAttribute('transform','translate('+cruiser.x+' '+cruiser.y+')');const loss=clamp((t-5750)/850);const damage=shield.querySelector('[data-damage]');damage.setAttribute('transform','translate('+(loss*23)+' '+(-loss*29)+') scale('+(1-loss*.4)+')');damage.setAttribute('opacity',String(1-loss));svg.querySelector('[data-complete]').setAttribute('opacity',String(clamp((t-6650)/300)));root.dataset.returned=String(count);root.dataset.damage=loss===1?'removed':'present';let ci=0;for(let i=0;i<captions.length;i++)if(t>=captions[i][0])ci=i;if(ci!==lastCaption){lastCaption=ci;title.textContent=captions[ci][1];description.textContent=captions[ci][2]}}
root.append(top,screen,status,el('p','ae-film-note','예시 배치 · 기물 수와 이동 경로는 설명용입니다.'),el('p','native-source','기본판 규칙서 p.13,15,17 · 회수 / 함선 / 개발시설'));loopScene(root,screen,duration,draw,{chapters});return root}
function renderFull(openDetail=null){const root=el('section','ae-film ae-full-recall');root.dataset.film='full-recall';const screen=el('div','ae-film-screen');const tmax=20700;const stationShift=38;const liftY=y=>y>=218?y+stationShift:y;const liftPath=d=>d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,(_,x,y)=>x+' '+liftY(+y));const supplyPoint={e1:[247,235],e2:[266,235],e3:[285,235],ice:[313,235],credit:[401,235]};const tokenPoint=(id,p)=>p[1]===367?(supplyPoint[id]||[247,235]):[p[0],liftY(p[1])];
const tracks=[
{id:'cruiser',type:'cruiser',legs:[[1000,2000,'M77 77 C124 135 123 244 158 351'],[14200,15000,'M158 351 Q110 263 343 267']]},
{id:'fighter',type:'fighter',legs:[[3700,4650,'M151 124 C160 208 70 287 158 433'],[15000,15800,'M158 433 Q165 346 169 267']]},
{id:'transport',type:'transport',legs:[[7100,8050,'M348 115 C380 220 125 305 158 392'],[15800,16600,'M158 392 Q50 320 82 267']]},
{id:'science',type:'science',legs:[[8200,9100,'M348 65 Q370 90 348 115'],[9700,10600,'M348 115 C275 240 125 390 158 474'],[16600,17400,'M158 474 Q205 406 256 267']]}];
const beats=[
 {
  "from": 0,
  "to": 0,
  "ms": 4100,
  "phase": 1,
  "title": "회수 시작",
  "effect": "회수 시작",
  "desc": "발사 구역이 비어 있으므로 회수해야 합니다.",
  "kind": "zone",
  "id": "launch",
  "short": "발사 구역이 비어 있으므로 회수해야 합니다."
 },
 {
  "from": 1000,
  "to": 1000,
  "ms": 3400,
  "phase": 1,
  "title": "주 반응로",
  "effect": "활성화할 모듈",
  "desc": "지도 함선 1기로 주 반응로를 활성화합니다.",
  "kind": "module",
  "id": "reactor",
  "short": "지도 함선 1기로 주 반응로를 작동합니다."
 },
 {
  "from": 1000,
  "to": 2000,
  "ms": 2100,
  "phase": 1,
  "title": "주 반응로",
  "effect": "주 반응로 활성화",
  "desc": "지도 함선 1기를 주 반응로에 놓습니다.",
  "kind": "piece",
  "id": "cruiser",
  "short": "지도 함선 1기를 주 반응로에 놓습니다.",
  "motionMs": 750,
  "leadMs": 1000
 },
 {
  "from": 2000,
  "to": 2000,
  "ms": 2900,
  "phase": 1,
  "title": "주 반응로",
  "effect": "에너지 +2",
  "desc": "주 반응로 효과로 에너지 2개를 얻습니다.",
  "kind": "module",
  "id": "reactor",
  "short": "주 반응로의 효과: 에너지 2개."
 },
 {
  "from": 2000,
  "to": 2800,
  "ms": 2300,
  "phase": 1,
  "title": "주 반응로",
  "effect": "에너지 2개 획득",
  "desc": "주 반응로 효과로 에너지 2개를 가져와 보관합니다.",
  "kind": "pieces",
  "id": "e1,e2",
  "short": "주 반응로 효과로 에너지 2개를 가져와 보관합니다.",
  "motionMs": 750,
  "leadMs": 1200
 },
 {
  "from": 2800,
  "to": 2800,
  "ms": 2700,
  "phase": 1,
  "title": "주 반응로",
  "effect": "에너지 +2",
  "desc": "에너지 2개를 정거장에 보관합니다.",
  "kind": "zone",
  "id": "energy",
  "short": "에너지 2개를 보관합니다."
 },
 {
  "from": 2900,
  "to": 2900,
  "ms": 4700,
  "phase": 1,
  "title": "산소 분출구",
  "effect": "과학 모듈 활성화",
  "desc": "주 반응로를 사용했으므로 산소 분출구를 선택합니다.",
  "kind": "module",
  "id": "science",
  "short": "주 반응로를 사용했으므로 산소 분출구를 선택합니다."
 },
 {
  "from": 2900,
  "to": 3100,
  "ms": 2200,
  "phase": 1,
  "title": "산소 분출구",
  "effect": "에너지 1개 추가",
  "desc": "산소 분출구 효과로 보관 에너지가 3개가 됩니다.",
  "kind": "piece",
  "id": "e3",
  "short": "산소 분출구 효과로 보관 에너지가 3개가 됩니다.",
  "motionMs": 750,
  "leadMs": 1100
 },
 {
  "from": 3100,
  "to": 3100,
  "ms": 2500,
  "phase": 1,
  "title": "산소 분출구",
  "effect": "에너지 +1",
  "desc": "보관 에너지가 3개가 되었습니다.",
  "kind": "zone",
  "id": "energy",
  "short": "보관 에너지 3개."
 },
 {
  "from": 3100,
  "to": 3100,
  "ms": 4300,
  "phase": 1,
  "title": "산소 분출구",
  "effect": "자기 도시 보상",
  "desc": "자기 도시 1개당 얼음 1개와 승점 1점을 얻습니다.",
  "kind": "zone",
  "id": "city",
  "short": "자기 도시 1개당 얼음 1개와 승점 1점."
 },
 {
  "from": 3100,
  "to": 3500,
  "ms": 2100,
  "phase": 1,
  "title": "산소 분출구",
  "effect": "도시 보상 획득",
  "desc": "자기 도시 1개당 얼음 1개와 승점 1점. 이 예시는 도시 1개입니다.",
  "kind": "piece",
  "id": "ice",
  "short": "자기 도시 1개당 얼음 1개와 승점 1점. 이 예시는 도시 1개입니다.",
  "motionMs": 1800,
  "leadMs": 1000
 },
 {
  "from": 3350,
  "to": 3350,
  "ms": 2700,
  "phase": 1,
  "title": "산소 분출구",
  "effect": "얼음 +1",
  "desc": "얼음은 자원 공간에 보관합니다.",
  "kind": "zone",
  "id": "resource",
  "short": "자원 공간에 보관합니다."
 },
 {
  "from": 3350,
  "to": 3500,
  "ms": 2500,
  "phase": 1,
  "title": "산소 분출구",
  "effect": "승점 +1",
  "desc": "같은 도시 보상으로 승점 1점도 얻습니다.",
  "kind": "zone",
  "id": "vp",
  "short": "자기 도시 1개 → 승점 표식 1칸 전진.",
  "motionMs": 650,
  "leadMs": 250
 },
 {
  "from": 3700,
  "to": 3700,
  "ms": 3100,
  "phase": 1,
  "title": "재무부",
  "effect": "활성화할 모듈",
  "desc": "지도 함선 1기로 재무부를 활성화합니다.",
  "kind": "module",
  "id": "treasury",
  "short": "지도 함선으로 재무부를 작동합니다."
 },
 {
  "from": 3700,
  "to": 4650,
  "ms": 2100,
  "phase": 1,
  "title": "재무부",
  "effect": "재무부 활성화",
  "desc": "지도 함선 1기를 재무부에 놓습니다.",
  "kind": "piece",
  "id": "fighter",
  "short": "지도 함선 1기를 재무부에 놓습니다.",
  "motionMs": 750,
  "leadMs": 1000
 },
 {
  "from": 4650,
  "to": 4650,
  "ms": 2500,
  "phase": 1,
  "title": "재무부",
  "effect": "크레딧 +1",
  "desc": "재무부 효과로 크레딧 1개를 얻습니다.",
  "kind": "module",
  "id": "treasury",
  "short": "재무부 효과: 크레딧 1개."
 },
 {
  "from": 4650,
  "to": 5100,
  "ms": 2400,
  "phase": 1,
  "title": "재무부",
  "effect": "크레딧 1개 획득",
  "desc": "재무부 효과로 크레딧 1개를 얻어 이후 모듈 비용에 사용합니다.",
  "kind": "piece",
  "id": "credit",
  "short": "재무부 효과로 크레딧 1개를 얻어 이후 모듈 비용에 사용합니다.",
  "motionMs": 750,
  "leadMs": 1300
 },
 {
  "from": 5100,
  "to": 5100,
  "ms": 3000,
  "phase": 1,
  "title": "재무부",
  "effect": "크레딧 +1",
  "desc": "보관한 자원은 이후 모듈의 비용에 쓸 수 있습니다.",
  "kind": "zone",
  "id": "resource",
  "short": "나중에 모듈 비용으로 사용합니다."
 },
 {
  "from": 7100,
  "to": 7100,
  "ms": 4500,
  "phase": 1,
  "title": "조선공",
  "effect": "수리 선택",
  "desc": "수리 바지선의 함선으로 조선공을 활성화해 수리를 선택합니다.",
  "kind": "module",
  "id": "repair",
  "short": "수리 바지선 함선으로 조선공을 작동합니다."
 },
 {
  "from": 7100,
  "to": 8050,
  "ms": 2400,
  "phase": 1,
  "title": "조선공",
  "effect": "조선공 활성화",
  "desc": "수리 바지선의 함선 1기를 조선공에 놓고 수리를 선택합니다.",
  "kind": "piece",
  "id": "transport",
  "short": "수리 바지선의 함선 1기를 조선공에 놓고 수리를 선택합니다.",
  "motionMs": 750,
  "leadMs": 1300
 },
 {
  "from": 8200,
  "to": 8200,
  "ms": 3100,
  "phase": 1,
  "title": "조선공",
  "effect": "수리 대상",
  "desc": "폐기장 위쪽의 과학선을 수리합니다.",
  "kind": "zone",
  "id": "scrap",
  "short": "폐기장 위쪽의 과학선을 수리합니다."
 },
 {
  "from": 8200,
  "to": 9100,
  "ms": 2300,
  "phase": 1,
  "title": "조선공",
  "effect": "과학선 수리",
  "desc": "폐기장 위쪽 과학선을 수리 바지선으로 옮깁니다. 이번 턴에도 사용 가능합니다.",
  "kind": "piece",
  "id": "science",
  "short": "폐기장 위쪽 과학선을 수리 바지선으로 옮깁니다. 이번 턴에도 사용 가능합니다.",
  "motionMs": 750,
  "leadMs": 1200
 },
 {
  "from": 9100,
  "to": 9100,
  "ms": 4600,
  "phase": 1,
  "title": "조선공",
  "effect": "수리 완료",
  "desc": "수리 바지선의 함선은 이번 턴에도 모듈에 사용할 수 있습니다.",
  "kind": "zone",
  "id": "barge",
  "short": "이번 턴에도 수리한 함선을 사용할 수 있습니다."
 },
 {
  "from": 9700,
  "to": 9700,
  "ms": 3500,
  "phase": 1,
  "title": "설계자",
  "effect": "활성화할 모듈",
  "desc": "방금 수리한 함선으로 설계자를 활성화합니다.",
  "kind": "module",
  "id": "architect",
  "short": "방금 수리한 함선으로 설계자를 작동합니다."
 },
 {
  "from": 9700,
  "to": 10600,
  "ms": 2400,
  "phase": 1,
  "title": "설계자",
  "effect": "설계자 활성화",
  "desc": "방금 수리한 과학선을 설계자에 놓습니다.",
  "kind": "piece",
  "id": "science",
  "short": "방금 수리한 과학선을 설계자에 놓습니다.",
  "motionMs": 750,
  "leadMs": 1300
 },
 {
  "from": 10600,
  "to": 10600,
  "ms": 4200,
  "phase": 1,
  "title": "설계자",
  "effect": "전술 카드 +1",
  "desc": "개발시설 건설 대신 전술 카드 1장 획득을 선택합니다.",
  "kind": "module",
  "id": "architect",
  "short": "개발 대신 전술 카드 1장을 선택합니다."
 },
 {
  "from": 10600,
  "to": 11400,
  "ms": 2550,
  "phase": 1,
  "title": "설계자",
  "effect": "전술 카드 1장 획득",
  "desc": "개발시설 건설 대신 전술 카드 1장을 뽑아 손패에 보관합니다.",
  "kind": "piece",
  "id": "card",
  "short": "개발시설 건설 대신 전술 카드 1장을 뽑아 손패에 보관합니다.",
  "motionMs": 1650,
  "leadMs": 550
 },
 {
  "from": 11400,
  "to": 11400,
  "ms": 2600,
  "phase": 1,
  "title": "설계자",
  "effect": "손패 +1",
  "desc": "새 전술 카드를 손패에 보관합니다.",
  "kind": "zone",
  "id": "hand",
  "short": "새 전술 카드를 보관합니다."
 },
 {
  "from": 11500,
  "to": 11500,
  "ms": 5400,
  "phase": 1,
  "title": "세관",
  "effect": "같은 문명 줄",
  "desc": "설계자에 함선을 놓았으므로 같은 문명 줄의 세관을 에너지로 활성화할 수 있습니다.",
  "kind": "module",
  "id": "customs",
  "short": "설계자에 함선이 있어 같은 문명 줄 세관에 에너지를 쓸 수 있습니다."
 },
 {
  "from": 11500,
  "to": 12400,
  "ms": 2500,
  "phase": 1,
  "title": "세관",
  "effect": "세관 활성화",
  "desc": "설계자에 함선이 있어 같은 문명 줄 세관에 에너지 1개를 놓을 수 있습니다.",
  "kind": "piece",
  "id": "e1",
  "short": "설계자에 함선이 있어 같은 문명 줄 세관에 에너지 1개를 놓을 수 있습니다.",
  "motionMs": 750,
  "leadMs": 1400
 },
 {
  "from": 12400,
  "to": 12400,
  "ms": 2500,
  "phase": 1,
  "title": "세관",
  "effect": "활성화 완료",
  "desc": "이제 세관의 효과를 처리합니다.",
  "kind": "module",
  "id": "customs",
  "short": "세관 효과를 처리합니다."
 },
 {
  "from": 12500,
  "to": 12500,
  "ms": 4100,
  "phase": 1,
  "title": "세관",
  "effect": "크레딧 1 지불",
  "desc": "세관 효과를 사용하려면 자원 1개를 지불해야 합니다. 이 예시는 크레딧입니다.",
  "kind": "zone",
  "id": "resource",
  "short": "자원 1개 지불. 이 예시는 크레딧."
 },
 {
  "from": 12500,
  "to": 12950,
  "ms": 2400,
  "phase": 1,
  "title": "세관",
  "effect": "자원 1개 지불",
  "desc": "세관 효과 비용으로 자원 1개를 반환합니다. 이 예시는 크레딧입니다.",
  "kind": "piece",
  "id": "credit",
  "short": "세관 효과 비용으로 자원 1개를 반환합니다. 이 예시는 크레딧입니다.",
  "motionMs": 750,
  "leadMs": 1300
 },
 {
  "from": 12950,
  "to": 12950,
  "ms": 2500,
  "phase": 1,
  "title": "세관",
  "effect": "상업 진보 +1",
  "desc": "자원 지불로 공용 보드판의 상업 진보 트랙을 1칸 전진합니다.",
  "kind": "zone",
  "id": "commerce",
  "short": "상업 진보 트랙 1칸 전진."
 },
 {
  "from": 12950,
  "to": 13400,
  "ms": 2300,
  "phase": 1,
  "title": "세관",
  "effect": "상업 진보 +1",
  "desc": "상업 진보 표식을 한 칸 전진합니다. 도착 칸의 보너스가 있다면 처리합니다.",
  "kind": "zone",
  "id": "commerce",
  "short": "상업 진보 표식을 한 칸 전진합니다. 도착 칸의 보너스가 있다면 처리합니다.",
  "motionMs": 750,
  "leadMs": 1200
 },
 {
  "from": 13400,
  "to": 13400,
  "ms": 4100,
  "phase": 1,
  "title": "세관",
  "effect": "진보 완료",
  "desc": "도착한 칸의 보너스가 있다면 처리합니다.",
  "kind": "zone",
  "id": "commerce",
  "short": "도착 칸의 보너스가 있다면 처리합니다."
 },
 {
  "from": 13500,
  "to": 13500,
  "ms": 4900,
  "phase": 1,
  "title": "활성화 종료",
  "effect": "모듈 활성 종료",
  "desc": "피해·점유·빈 입력 모듈은 활성화할 수 없습니다.",
  "kind": "none",
  "id": null,
  "short": "피해·점유·빈 입력 모듈은 활성화할 수 없습니다."
 },
 {
  "from": 14200,
  "to": 14200,
  "ms": 5400,
  "phase": 2,
  "title": "모든 함선 회수",
  "effect": "발사 구역",
  "desc": "모듈·지도·폐기장의 자기 함선을 발사 구역으로 돌려놓습니다.",
  "kind": "zone",
  "id": "launch",
  "short": "모듈·지도·폐기장 함선을 발사 구역으로 돌려놓습니다."
 },
 {
  "from": 14200,
  "to": 17400,
  "ms": 1700,
  "phase": 2,
  "title": "함선 회수",
  "effect": "함선 4기 회수",
  "desc": "모듈·지도·폐기장의 자기 함선을 발사 구역으로 돌려놓습니다.",
  "kind": "pieces",
  "id": "cruiser,fighter,transport,science",
  "short": "모듈·지도·폐기장의 자기 함선을 발사 구역으로 돌려놓습니다.",
  "motionMs": 3840,
  "leadMs": 350
 },
 {
  "from": 15000,
  "to": 15800,
  "ms": 1700,
  "phase": 2,
  "title": "함선 회수",
  "effect": "전투기",
  "desc": "전투기를 회수합니다.",
  "kind": "piece",
  "id": "fighter",
  "short": "전투기 복귀",
  "motionMs": 650,
  "leadMs": 350
 },
 {
  "from": 15800,
  "to": 16600,
  "ms": 1700,
  "phase": 2,
  "title": "함선 회수",
  "effect": "수송선",
  "desc": "수송선을 회수합니다.",
  "kind": "piece",
  "id": "transport",
  "short": "수송선 복귀",
  "motionMs": 650,
  "leadMs": 350
 },
 {
  "from": 16600,
  "to": 17400,
  "ms": 1700,
  "phase": 2,
  "title": "함선 회수",
  "effect": "과학선",
  "desc": "과학선을 회수합니다.",
  "kind": "piece",
  "id": "science",
  "short": "과학선 복귀",
  "motionMs": 650,
  "leadMs": 350
 },
 {
  "from": 17400,
  "to": 17400,
  "ms": 2600,
  "phase": 2,
  "title": "함선 회수",
  "effect": "함선 4기 복귀",
  "desc": "모든 회수 대상 함선이 발사 구역에 돌아왔습니다.",
  "kind": "zone",
  "id": "launch",
  "short": "회수 대상 함선 4기 복귀."
 },
 {
  "from": 17400,
  "to": 18100,
  "ms": 2600,
  "phase": 2,
  "title": "방패 피해 제거",
  "effect": "방패 피해 제거",
  "desc": "방패 함선의 피해 표식을 제거합니다.",
  "kind": "zone",
  "id": "cruiserBay",
  "short": "방패 함선의 피해 표식을 제거합니다.",
  "motionMs": 1200,
  "leadMs": 1050
 },
 {
  "from": 18100,
  "to": 18100,
  "ms": 4300,
  "phase": 2,
  "title": "개발시설",
  "effect": "개발시설 유지",
  "desc": "개발시설에 배치된 수송선은 회수하지 않습니다.",
  "kind": "zone",
  "id": "city",
  "short": "개발시설에 배치된 수송선은 회수하지 않습니다."
 },
 {
  "from": 18400,
  "to": 18400,
  "ms": 4300,
  "phase": 3,
  "title": "사용 에너지 정리",
  "effect": "사용한 에너지만",
  "desc": "세관에 놓아 사용한 에너지만 반환합니다.",
  "kind": "piece",
  "id": "e1",
  "short": "세관에 쓴 에너지만 반환합니다."
 },
 {
  "from": 18400,
  "to": 18900,
  "ms": 2300,
  "phase": 3,
  "title": "사용 에너지 정리",
  "effect": "사용 에너지 반환",
  "desc": "세관에 쓴 에너지만 반환합니다. 미사용 에너지 2개는 유지합니다.",
  "kind": "piece",
  "id": "e1",
  "short": "세관에 쓴 에너지만 반환합니다. 미사용 에너지 2개는 유지합니다.",
  "motionMs": 750,
  "leadMs": 1200
 },
 {
  "from": 18900,
  "to": 18900,
  "ms": 4400,
  "phase": 3,
  "title": "사용 에너지 정리",
  "effect": "미사용 에너지 유지",
  "desc": "사용하지 않은 에너지 2개는 정거장에 남습니다.",
  "kind": "zone",
  "id": "energy",
  "short": "미사용 에너지 2개는 유지합니다."
 },
 {
  "from": 18900,
  "to": 18900,
  "ms": 3100,
  "phase": 3,
  "title": "지속 카드 정리",
  "effect": "지속 전술 카드",
  "desc": "정거장에 놓인 지속 전술 카드를 정리합니다.",
  "kind": "zone",
  "id": "sustained",
  "short": "지속 전술 카드를 정리합니다."
 },
 {
  "from": 18900,
  "to": 19700,
  "ms": 2700,
  "phase": 3,
  "title": "지속 카드 정리",
  "effect": "지속 전술 카드 정리",
  "desc": "지속 전술 카드를 버림 더미로 옮깁니다.",
  "kind": "piece",
  "id": "sustain",
  "short": "지속 전술 카드를 버림 더미로 옮깁니다.",
  "motionMs": 750,
  "leadMs": 1600
 },
 {
  "from": 19700,
  "to": 19700,
  "ms": 2900,
  "phase": 3,
  "title": "지속 카드 정리",
  "effect": "버리기 완료",
  "desc": "지속 카드가 별도 버림 더미에 놓였습니다.",
  "kind": "zone",
  "id": "discard",
  "short": "버림 더미에 놓였습니다."
 },
 {
  "from": 20700,
  "to": 20700,
  "ms": 6500,
  "phase": 3,
  "title": "회수 완료",
  "effect": "회수 완료",
  "desc": "함선 4기 · 에너지 2개 · 얼음 1개 · 승점 1점 · 새 전술 카드 유지.",
  "kind": "none",
  "id": null,
  "short": "함선 4기 · 에너지 2개 · 얼음 1개 · 승점 1점 · 새 전술 카드 유지."
 }
];
const detailSteps=[0,2,4,6,7,10,14,16,19,21,24,26,29,32,34,36,38,43,44,46,49,51];
let elapsed=0;for(const b of beats){b.start=elapsed;elapsed+=b.ms;b.end=elapsed}const playbackDuration=elapsed;
const groups=[['시작',0],['주 반응로',2],['산소 분출구',6],['재무부',14],['조선공',19],['설계자',24],['세관',29],['활성 종료',36],['함선 회수',38],['피해 제거',43],['개발시설',44],['에너지 정리',46],['카드 정리',49],['완료',51]];
const groupAt=i=>Math.max(0,groups.findLastIndex(g=>g[1]<=i));
const indexAt=time=>time>=playbackDuration?beats.length-1:Math.max(0,beats.findIndex(b=>time<b.end));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let mode='overview',overviewFinished=false,detailIndex=0,renderMode='',raf=0,last=0,elapsedScene=0,job=null,visible=false,observed=false;
let overviewDuration=21000;const overviewGap=1000,focusLead=950,focusArrival=900,recognitionHold=350,noteIgnition=140,relayNearMs=780,relayFarMs=580;
const landing={4:'energy',7:'energy',10:'resource',16:'resource',21:'barge',26:'hand',32:'supply',34:'commerce',38:'cruiserBay',39:'fighterBay',40:'transportBay',41:'scienceBay',43:'cruiserBay',46:'supply',49:'discard'};
const mod=(x,y,name,sub,color,id)=>'<g data-module="'+id+'"><rect x="'+x+'" y="'+y+'" width="138" height="36" rx="4" fill="#101d24" stroke="'+color+'" stroke-width="1.4"/><path d="M'+(x+4)+' '+(y+2)+'H'+(x+134)+'" stroke="'+color+'" stroke-width="4"/><text x="'+(x+7)+'" y="'+(y+14)+'" class="film-small">'+name+'</text><text x="'+(x+7)+'" y="'+(y+29)+'" class="film-mini">'+sub+'</text>'+'</g>';
const tokenArt=(id,type)=>'<g data-token="'+id+'">'+(['energy','ice','credit'].includes(type)?'<image href="/components/'+type+'-01.webp" x="-12" y="-12" width="24" height="24" preserveAspectRatio="xMidYMid meet"/>':'<rect x="-10" y="-14" width="20" height="28" rx="3" fill="'+(type==='sustain'?'#347452':'#a84550')+'" stroke="#f7d6c6" stroke-width="1.2"/><path d="M-6 -7H6M-6 -3H6M-6 6H6" stroke="#f5e9e2" stroke-width="1.5"/>')+'</g>';
const defs="<defs>\n <linearGradient id=\"space\" x2=\"1\" y2=\"1\"><stop stop-color=\"#081522\"/><stop offset=\"1\" stop-color=\"#183446\"/></linearGradient>\n <linearGradient id=\"metal\" x2=\"0\" y2=\"1\"><stop stop-color=\"#40535b\"/><stop offset=\".45\" stop-color=\"#253238\"/><stop offset=\"1\" stop-color=\"#17272e\"/></linearGradient>\n <linearGradient id=\"piece\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#dbfff2\"/><stop offset=\".28\" stop-color=\"#8af3d7\"/><stop offset=\".65\" stop-color=\"#38c5b5\"/><stop offset=\"1\" stop-color=\"#147c83\"/></linearGradient>\n <radialGradient id=\"damage\"><stop stop-color=\"#ffd8dc\"/><stop offset=\".32\" stop-color=\"#ff7588\"/><stop offset=\".8\" stop-color=\"#de315c\"/><stop offset=\"1\" stop-color=\"#951c44\"/></radialGradient>\n <filter id=\"shadow\" x=\"-60%\" y=\"-60%\" width=\"220%\" height=\"220%\"><feDropShadow dx=\"1\" dy=\"2\" stdDeviation=\"1.4\" flood-color=\"#000\" flood-opacity=\".75\"/></filter>\n <filter id=\"glow\" x=\"-60%\" y=\"-60%\" width=\"220%\" height=\"220%\"><feGaussianBlur stdDeviation=\"2.5\"/></filter>\n <clipPath id=\"scrapclip\"><path d=\"M284 28H406V247H284Z\"/></clipPath>\n <clipPath id=\"stationclip\"><path d=\"M24 282H398L413 298V518L397 533H17L7 520V304Z\"/></clipPath>\n <pattern id=\"stars\" width=\"49\" height=\"41\" patternUnits=\"userSpaceOnUse\"><circle cx=\"8\" cy=\"12\" r=\".8\" fill=\"#b7d8ee\"/><circle cx=\"31\" cy=\"34\" r=\".5\" fill=\"#95bed7\"/><circle cx=\"44\" cy=\"6\" r=\".4\" fill=\"#ebf4ff\"/></pattern>\n</defs>";
screen.innerHTML=`<svg viewBox="0 0 420 603" xmlns="http://www.w3.org/2000/svg" aria-label="회수 전 과정 예시: 지도에서 모듈 활성화, 보상, 함선 회수 및 정리">${defs}<rect width="420" height="603" rx="10" fill="url(#space)"/><rect width="420" height="603" fill="url(#stars)" opacity=".35"/>
<!-- Shared board: galaxy tiles and five separate progress tracks. Only example cells are shown. -->
<g data-zone="main-board"><rect x="4" y="4" width="280" height="210" rx="7" fill="#122b3a" fill-opacity=".42" stroke="#678b9f" stroke-width="1.2"/><text x="12" y="17" class="film-label">은하 지도</text>
<image href="/components/region-planet-01.webp" x="8" y="24" width="115" height="89"/><image href="/components/region-base-02.webp" x="95" y="76" width="115" height="89"/><image href="/components/region-planet-02.webp" x="8" y="111" width="115" height="89"/>
<image href="/components/city-01.webp" x="42" y="137" width="48" height="54"/><g transform="translate(104 165) scale(.57)">${model('transport','permanent')}</g><text x="69" y="207" class="film-mini" text-anchor="middle">개발시설 · 유지</text>
<g data-zone="progress-tracks"><rect x="210" y="24" width="69" height="184" rx="5" fill="#0e202c" stroke="#6b8c9b"/>
<text x="244.5" y="38" class="film-small" text-anchor="middle">진보 트랙</text>
${[['과학','#83cd75'],['산업','#d9ab6e'],['패권','#d47782'],['상업','#e1c65b'],['문명','#82c8dc']].map(([name,color],i)=>{const y=53+i*29;return '<g data-track="'+name+'"><rect x="214" y="'+(y-9)+'" width="61" height="25" rx="3" fill="#21313e" stroke="'+color+'" stroke-opacity=".65"/><text x="218" y="'+(y+1)+'" class="film-mini" style="fill:'+color+'">'+name+'</text><path d="M239 '+(y+9)+'H270" stroke="'+color+'" stroke-width="1.5"/>'+[241,254,267].map(x=>'<rect x="'+(x-4)+'" y="'+(y+5)+'" width="8" height="8" rx="1.5" fill="#15252e" stroke="'+color+'"/>').join('')+(name==='상업'?'<g data-progress="" transform="translate(241 '+(y+9)+')"><rect x="-5" y="-5" width="10" height="10" rx="2" fill="#79d1ad" stroke="#e1ffed" stroke-width="1.4"/></g>':'')+'</g>'}).join('')}
<text x="244.5" y="201" class="film-mini" text-anchor="middle">일부 칸 · 예시</text></g></g>
<!-- Other shared spaces: scrapyard and tactical cards, outside the station and main board. -->
<g data-zone="scrapyard"><rect x="289" y="4" width="126" height="138" rx="7" fill="#172c39" stroke="#89a4ab"/><text x="352" y="17" class="film-label" text-anchor="middle">폐기장</text><image href="/components/board-scrap-01.webp" x="293" y="23" width="118" height="115" preserveAspectRatio="none"/><path d="M293 88H411" stroke="#e2f0e9" stroke-width="1.5"/><text x="352" y="40" class="film-mini" text-anchor="middle">폐기장 위쪽</text><text x="352" y="101" class="film-mini" text-anchor="middle">수리 바지선</text></g>
<g data-zone="tactics"><rect x="289" y="147" width="126" height="67" rx="7" fill="#202c3d" stroke="#8b9db9"/><text x="352" y="161" class="film-small" text-anchor="middle">전술 카드 구역</text>
<g data-zone="tactics-deck"><rect x="294" y="165" width="56" height="44" rx="4" fill="#151f31" stroke="#8298b3"/><rect x="311" y="171" width="16" height="23" rx="2" fill="#58343f" stroke="#9b6473"/><rect x="314" y="169" width="16" height="23" rx="2" fill="#a84550" stroke="#f7d6c6"/><path d="M318 177L326 184M326 177L318 184" stroke="#e7bac1"/><text x="322" y="205" class="film-mini" text-anchor="middle">덱</text></g>
<g data-zone="tactics-discard"><rect x="354" y="165" width="56" height="44" rx="4" fill="#151f31" stroke="#8298b3" stroke-dasharray="3 2"/><rect x="374" y="169" width="16" height="23" rx="2" fill="#263747" stroke="#738da1" stroke-dasharray="2 2"/><text x="382" y="205" class="film-mini" text-anchor="middle">버림 더미</text></g></g>
<g data-zone="shared-strip">
<g data-zone="score-track">
<rect x="5" y="218" width="194" height="34" rx="3" fill="#091119" stroke="#667a88"/>
<path d="M9 221H195M9 249H195" stroke="#3d596c" stroke-width=".8"/>
<text x="12" y="231" class="film-mini" style="font-size:10px">승점</text><text x="12" y="243" class="film-mini" style="font-size:8px">트랙 일부</text>
<g data-score-art="board-inspired-vector">
<rect x="52" y="221" width="140" height="28" rx="2.5" fill="#080d12" stroke="#7e8e97" stroke-width=".7"/>
${Array.from({length:6},(_,n)=>{const x=54+n*23,light=false;const d=light?'M'+x+' 223H'+(x+21)+'V244L'+(x+10.5)+' 247L'+x+' 244Z':'M'+x+' 223H'+(x+21)+'V245H'+x+'Z';return '<g data-score-cell="'+n+'"><path d="'+d+'" fill="'+(light?'#f0f3f3':'#151c22')+'" stroke="'+(light?'#c5d0d5':'#5b6770')+'" stroke-width=".8"/><path d="M'+(x+2)+' 225H'+(x+19)+'" stroke="'+(light?'#fff':'#35434c')+'" stroke-width=".7"/><text x="'+(x+10.5)+'" y="232" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" font-weight="800" fill="'+(light?'#172028':'#f5f8fa')+'">'+n+'</text></g>'}).join('')}
</g><g data-score-marker="" transform="translate(65 239)"><image href="/components/vp-marker-01.webp" x="-6.5" y="-6.5" width="13" height="13" preserveAspectRatio="xMidYMid meet"/></g></g>
<g data-zone="supply">
<rect x="203" y="218" width="212" height="34" rx="5" fill="#09151e" stroke="#8196a3" stroke-width="1.1"/>
<rect x="205" y="220" width="208" height="30" rx="4" fill="#415361" stroke="#a1b3bc" stroke-width=".65"/>
<path d="M209 248H409" stroke="#111f28" stroke-width="2" stroke-linecap="round"/>
<text x="210" y="230" class="film-mini" style="font-size:9px">공용</text><text x="210" y="242" class="film-mini" style="font-size:9px">공급처</text>
${[[236,58,'energy',[[240,225],[250,228],[261,224],[273,229],[282,225]]],[296,36,'ice',[[299,226],[310,229],[316,224]]],[334,29,'nanocarbon',[[335,227],[345,224],[349,231]]],[365,23,'titanium',[[365,226],[374,230]]],[390,21,'credit',[[390,225],[398,229]]]].map(([x,w,id,pile])=>'<g data-tray-bin="'+id+'"><rect x="'+x+'" y="222" width="'+w+'" height="25" rx="3" fill="#172630" stroke="#8295a0" stroke-width=".7"/><path d="M'+(x+2)+' 225V244H'+(x+w-2)+'" fill="none" stroke="#0a131a" stroke-width="1.4"/>'+pile.map(([px,py],i)=>'<image href="/components/'+id+'-01.webp" x="'+px+'" y="'+py+'" width="14" height="14" preserveAspectRatio="xMidYMid meet" transform="rotate('+([-10,8,-5,13,0][i%5])+' '+(px+7)+' '+(py+7)+')" opacity=".96"/>').join('')+'</g>').join('')}
</g></g>
<g data-zone="station" transform="translate(0 38)"><path d="M16 218H401L413 230V548L399 560H16L6 548V230Z" fill="url(#metal)" stroke="#829ba1"/><path d="M20 225H400V552H20Z" fill="#13262d" stroke="#527277"/>
<text x="28" y="239" class="film-label">자기 정거장</text><text x="392" y="239" text-anchor="end" class="film-small">발사 구역</text>
${[[82,'수송선','#a4d576'],[169,'전투기','#e4a674'],[256,'과학선','#a0dbe1'],[343,'중순양함','#c9bfdc']].map(([x,label,color],i)=>'<g><rect x="'+(x-36)+'" y="245" width="72" height="49" rx="5" fill="#0b1a21" stroke="'+color+'"/><g opacity=".18" transform="translate('+x+' 267) scale(.55)">'+shipArt(['transport','fighter','science','cruiser'][i])+'</g><text x="'+x+'" y="307" class="film-mini" text-anchor="middle">'+label+'</text></g>').join('')}
<text x="22" y="324" class="film-label">모듈 4개 줄</text>
${mod(50,330,'주 반응로','+ 에너지 2','#83cd75','reactor')}${mod(50,371,'조선공','건조 / 수리 1','#d9ab6e','repair')}${mod(50,412,'재무부','+ 크레딧 1','#e1c65b','treasury')}${mod(50,453,'설계자','전술 카드 / 개발','#82c8dc','architect')}
<text x="26" y="353" class="film-mini" fill="#9cdb9e">과학</text><text x="26" y="394" class="film-mini">산업</text><text x="26" y="435" class="film-mini">상업</text><text x="26" y="476" class="film-mini">문명</text>
<g data-module="science"><rect x="198" y="330" width="100" height="36" rx="4" fill="#132e24" stroke="#7bcf76"/><image href="/components/appendix-module-31.webp" x="200" y="332" width="32" height="32"/><text x="264" y="344" class="film-mini" text-anchor="middle">산소 분출구</text><text x="264" y="359" class="film-mini" text-anchor="middle" style="font-size:9px">에너지·도시 보상</text></g>
<g data-module="customs"><rect x="198" y="453" width="100" height="36" rx="4" fill="#17333d" stroke="#82c8dc"/><image href="/components/appendix-module-11.webp" x="200" y="455" width="32" height="32"/><text x="263" y="467" class="film-mini" text-anchor="middle">세관 · 문명</text><text x="244" y="482" class="film-mini" text-anchor="middle" style="font-size:8px">진보+1</text></g>
<g data-module-example="damaged" data-module-state="blocked"><rect x="198" y="371" width="100" height="36" rx="4" fill="#302b2d" stroke="#9b7775"/><image href="/components/appendix-module-04.webp" x="200" y="373" width="32" height="32"/><image href="/components/damage-01.webp" x="219" y="389" width="14" height="14"/><text x="265" y="385" class="film-mini" text-anchor="middle">모듈 조립기</text><text x="265" y="400" class="film-mini" text-anchor="middle" style="fill:#f4b8b8;font-size:9px">손상 · 활성 불가</text></g>
<g data-module-example="empty" data-module-state="blocked"><rect x="198" y="412" width="100" height="36" rx="4" fill="#302d20" stroke="#b9a65f"/><image href="/components/appendix-module-02.webp" x="200" y="414" width="32" height="32"/><text x="265" y="426" class="film-mini" text-anchor="middle">차원문</text><text x="265" y="441" class="film-mini" text-anchor="middle" style="font-size:9px">빈 입력 · 활성 불가</text></g><g data-module-example="moon" data-module-state="idle"><rect x="307" y="330" width="94" height="36" rx="4" fill="#25382a" stroke="#85b669"/><image href="/components/appendix-module-13.webp" x="309" y="332" width="32" height="32"/><g data-moon="slotted" transform="translate(325 359)"><image href="/components/moon-planet-11.webp" x="-5" y="-5" width="10" height="10"/></g><text x="370" y="344" class="film-mini" text-anchor="middle">원소 구체</text><text x="370" y="359" class="film-mini" text-anchor="middle" style="font-size:9px">위성 · 미사용</text></g><rect x="26" y="497" width="368" height="49" rx="5" fill="#162f36" stroke="#5b747c"/><text x="36" y="509" class="film-mini">보관 에너지</text><text x="133" y="509" class="film-mini">자원</text><text x="224" y="509" class="film-mini">손패</text><text x="316" y="509" class="film-mini">지속 효과</text>
</g><g data-trails="">${tracks.flatMap(p=>p.legs.map((l,i)=>'<path data-trail="'+p.id+'-'+i+'" d="'+liftPath(l[2])+'" fill="none" stroke="#c5f5d9" stroke-width="2.7" stroke-dasharray="5 4" opacity="0"/>')).join('')}</g>
<g>${tracks.map(p=>model(p.type,p.id,.64)).join('')}</g><g data-shield=""><circle cx="13" cy="-13" r="6" fill="url(#damage)" stroke="#ffe4e8"/></g>
${tokenArt('e1','energy')}${tokenArt('e2','energy')}${tokenArt('e3','energy')}${tokenArt('ice','ice')}${tokenArt('credit','credit')}${tokenArt('card','card')}${tokenArt('sustain','sustain')}
<g data-focus-overlay="" pointer-events="none" aria-hidden="true"></g>
</svg>`;
const svg=screen.querySelector('svg');namespaceSvg(svg);const cap=el('div','ae-film-caption'),ttl=el('strong'),desc=el('span'),head=el('div','ae-cue-head'),effect=el('span','ae-cue-effect');head.append(ttl,effect);cap.append(head,desc);cap.classList.add('ae-film-sr-caption');cap.setAttribute('aria-live','off');const stepbar=el('div','ae-full-stepbar');for(const [i,name] of ['모듈 활성화','함선 회수','정리'].entries()){if(openDetail){const b=button(name+' ›',()=>openDetail('B08-0'+(i+1)));b.dataset.route='B08-0'+(i+1);b.setAttribute('aria-label',name+' 상세 설명');stepbar.append(b)}else stepbar.append(el('span','',name))}let ci=-1;
// One semantic cue per stage. Source is gold, result is cyan; completed modules are quiet teal.
const liftRect=([x,y,w,h])=>[x,liftY(y),w,h];const moduleRects={reactor:[50,330,138,36],repair:[50,371,138,36],treasury:[50,412,138,36],architect:[50,453,138,36],science:[198,330,100,36],customs:[198,453,100,36]};for(const id of Object.keys(moduleRects))moduleRects[id]=liftRect(moduleRects[id]);
const completedAt={reactor:2800,science:3500,treasury:5100,repair:9100,architect:11400,customs:13400};
const moduleByTitle={'주 반응로':'reactor','산소 분출구':'science','재무부':'treasury','조선공':'repair','설계자':'architect','세관':'customs'};
const activeModule=beat=>beat.phase===1?moduleByTitle[beat.title]||null:null;
const focusRects={launch:[44,243,336,65],cruiserBay:[307,244,72,51],city:[41,135,72,58],supply:[203,218,212,34],energy:[29,499,93,45],resource:[124,499,85,45],hand:[211,499,87,45],sustained:[300,499,92,45],vp:[5,218,194,34],barge:[292,89,120,50],scrap:[292,23,120,65],deck:[294,165,56,44],discard:[354,165,56,44],commerce:[214,131,61,25],customs:[198,453,100,36],fighterBay:[133,245,72,49],transportBay:[46,245,72,49],scienceBay:[220,245,72,49]};for(const id of Object.keys(focusRects))if(id!=='vp'&&id!=='supply')focusRects[id]=liftRect(focusRects[id]);
const overlay=svg.querySelector('[data-focus-overlay]');const makeSvg=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
const boxes={};for(const [key,[x,y,w,h]] of Object.entries(focusRects)){const q=makeSvg('rect',{x:x+1,y:y+1,width:w-2,height:h-2,rx:4,fill:'none',stroke:'#f4fbff','stroke-width':1.8,'stroke-dasharray':'4 2',visibility:'hidden','data-cue-target':key});overlay.append(q);boxes[key]=q}
const marks={};for(const [id,[x,y,w,h]] of Object.entries(moduleRects)){const group=svg.querySelector('[data-module="'+id+'"]');const ring=makeSvg('rect',{x:x+.5,y:y+.5,width:w-1,height:h-1,rx:4,fill:'none',stroke:'#ffd278','stroke-width':2.7,visibility:'hidden'});const check=makeSvg('path',{d:'M'+(x+w-12)+' '+(y+8)+'l3 3 5-6',fill:'none',stroke:'#a5dacb','data-module-completed':'','stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round',visibility:'hidden'});overlay.append(ring,check);marks[id]={group,ring,check};}
// In-scene narration: one quiet card positioned in inactive space, away from the target or entire moving path.
const cueCard=makeSvg('foreignObject',{x:198,y:367,width:202,height:90,'data-scene-note':'','pointer-events':'none','aria-hidden':'true'});
const note=document.createElementNS('http://www.w3.org/1999/xhtml','div');note.setAttribute('class','ae-scene-note');const noteTitle=document.createElementNS('http://www.w3.org/1999/xhtml','strong'),noteBody=document.createElementNS('http://www.w3.org/1999/xhtml','span');note.append(noteTitle,noteBody);cueCard.append(note);overlay.append(cueCard);
const candidates=[[198,367,202],[198,409,202],[198,218,202],[8,218,202],[8,9,194],[8,116,194],[198,116,202],[8,325,194],[8,412,194],[198,24,202],[8,240,194],[198,310,202],[105,175,202],[198,270,202]].map(([x,y,w])=>[x,liftY(y),w]);
const warningRects={damaged:liftRect([198,371,100,36]),empty:liftRect([198,412,100,36])};const occupied=[liftRect([307,330,94,36]),...Object.values(moduleRects),focusRects.launch,focusRects.energy,focusRects.resource,focusRects.hand,focusRects.sustained,focusRects.city,focusRects.scrap,focusRects.barge,focusRects.deck,focusRects.discard,focusRects.commerce,focusRects.supply,focusRects.vp,liftRect([198,371,100,36]),liftRect([198,412,100,36]),[8,24,195,180]];
const overlap=(a,b)=>Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));
const pieceBox=(x,y,r=24)=>[x-r,y-r,r*2,r*2];
const tokenLegs={e1:[[2000,2800,351,367,48,530],[11500,12400,48,530,277,479],[18400,18900,277,479,340,367]],e2:[[2000,2800,351,367,77,530]],e3:[[2900,3100,351,367,106,530]],ice:[[3100,3350,351,367,183,530]],credit:[[4650,5100,351,367,151,530],[12500,12950,151,530,351,367]],card:[[10600,11400,322,181,246,530]],sustain:[[18900,19700,342,530,382,181]]};
function protectedRects(beat){if(beat===beats[36])return Object.values(warningRects);
 if(beat.kind==='module')return [moduleRects[beat.id]];
 if(beat.kind==='zone')return [focusRects[beat.id]];
 if(beat.kind!=='piece'&&beat.kind!=='pieces')return [];
 const result=[];if(beat===beats[10])result.push(focusRects.vp,focusRects.city);for(const id of beat.id.split(',')){
 const tr=tracks.find(p=>p.id===id);
 if(tr){const leg=tr.legs.findIndex(l=>l[0]<beat.to&&l[1]>beat.from);if(leg>=0){const path=svg.querySelector('[data-trail="'+id+'-'+leg+'"]');const len=path.getTotalLength();for(let n=0;n<=10;n++){const p=path.getPointAtLength(len*n/10);result.push(pieceBox(p.x,p.y,23));}continue}}
 const legs=tokenLegs[id]||[];const leg=legs.find(l=>l[0]<beat.to&&l[1]>beat.from);if(leg){const [x,y]=tokenPoint(id,[leg[2],leg[3]]),[X,Y]=tokenPoint(id,[leg[4],leg[5]]);for(let n=0;n<=10;n++)result.push(pieceBox(x+(X-x)*n/10,y+(Y-y)*n/10,18));continue}
 const item=svg.querySelector('[data-piece="'+id+'"],[data-token="'+id+'"]');const m=item?.getAttribute('transform')?.match(/translate\(([-.\d]+)[ ,]+([-.\d]+)/);if(m)result.push(pieceBox(+m[1],+m[2],23));
 }
 return result;
}
function placeNote(beat){
 const moving=beat.from!==beat.to;
 note.dataset.layout='detail';noteTitle.textContent=beat.effect;noteBody.textContent=beat.short;
 note.dataset.kind=beat.kind;note.dataset.warning=String(beats.indexOf(beat)===36);note.dataset.moving=String(moving);
 const bodyLines=Math.max(1,Math.ceil([...beat.short].reduce((n,c)=>n+(/[\u3130-\uD7A3]/.test(c)?1:.55),0)/11.0));
 cueCard.setAttribute('width','194');cueCard.setAttribute('height','160');const measured=note.offsetHeight||0;const height=Math.max(moving?54:66,42+bodyLines*21,measured+5);
 const blocked=protectedRects(beat).filter(Boolean);const owner=activeModule(beat);if(owner&&beat.kind!=='module')blocked.push(moduleRects[owner]);const center=blocked.length?blocked[Math.floor(blocked.length/2)]:[198,367,202,60];
 let best=null;for(const [x,y,w] of candidates){if(y+height>592)continue;const rect=[x,y,w,height];const collision=blocked.reduce((n,b)=>n+overlap(rect,b),0);const clutter=occupied.reduce((n,b)=>n+overlap(rect,b),0);const dist=Math.hypot(x+w/2-center[0]-center[2]/2,y+height/2-center[1]-center[3]/2);const previous=cueCard.getAttribute('x')==x&&cueCard.getAttribute('y')==y;const score=collision*10000+clutter*.11+dist*2.7-(previous?45:0);if(!best||score<best.score)best={rect,score,collision};}
 const [x,y,w,h]=best?.rect||[198,367,202,height];for(const [k,v] of Object.entries({x,y,width:w,height:h}))cueCard.setAttribute(k,v);root.dataset.noteOverlap=String(best?.collision||0);root.dataset.noteText=beat.short;root.dataset.notePosition=x+','+y;
}
function applyCues(beat,t,changed,part,clock){
 const current=activeModule(beat),activationAt={reactor:2000,science:2900,treasury:4650,repair:8050,architect:10600,customs:12400};for(const [id,m] of Object.entries(marks)){const handoff=detailHandoffs[beats.indexOf(beat)];const receiving=handoff?.[1]===id&&part==='arrival'&&clock-(job?.lead||focusLead)-(job?.duration||1200)<(job?.handoff||relayNearMs)*.65;const ready=t>=activationAt[id]&&!receiving&&!(id==='science'&&beat.id==='science'&&part==='focus'&&clock<(job?.travel||650));const state=id===current&&ready?'current':id!==current&&t>=completedAt[id]?'used':'idle';if(m.group.dataset.moduleState!==state){m.group.dataset.moduleState=state;m.group.classList.toggle('ae-cue-current',state==='current');m.group.classList.toggle('ae-cue-used',state==='used');m.check.setAttribute('visibility',state==='used'?'visible':'hidden');}m.ring.setAttribute('visibility',state==='current'||id===current&&beat.kind==='module'?'visible':'hidden');}
 for(const [id,m] of Object.entries(marks)){const primary=id===current&&beat.kind==='module'&&m.group.dataset.moduleState==='current';m.group.classList.toggle('ae-cue-primary',primary);m.ring.setAttribute('stroke-width',primary?'2.2':'1.8');m.ring.setAttribute('stroke','#eef7ff');}
 if(!changed)return;
 root.dataset.focusModule=current||'';root.dataset.focusEffect=beat.effect;root.dataset.focusKind=beat.kind;root.dataset.focusTarget=beat.id||'';for(const [id,box] of Object.entries(boxes))box.setAttribute('visibility',mode==='detail'&&beat.kind==='zone'&&beat.id===id?'visible':'hidden');
 const activePieces=mode==='detail'&&(beat.kind==='piece'||beat.kind==='pieces')?beat.id.split(','):[];for(const item of svg.querySelectorAll('[data-piece],[data-token]')){const active=activePieces.includes(item.dataset.piece||item.dataset.token);item.classList.toggle('ae-cue-piece',active);item.classList.remove('ae-cue-flash');if(active&&!reduced)item.classList.add('ae-cue-flash')}
}
// Cache immutable SVG path geometry, especially stationary endpoints.
const pathGeometry=new WeakMap(),trailNodes=new Map();
function trail(id,i){const key=id+'-'+i;let p=trailNodes.get(key);if(!p){p=svg.querySelector('[data-trail="'+key+'"]');trailNodes.set(key,p)}return p}
function point(path,p){let g=pathGeometry.get(path);if(!g){const length=path.getTotalLength();g={length,first:path.getPointAtLength(0),last:path.getPointAtLength(length)};pathGeometry.set(path,g)}return p<=0?g.first:p>=1?g.last:path.getPointAtLength(g.length*ease(p))}
function writeAttr(node,key,value){value=String(value);if(node.getAttribute(key)!==value)node.setAttribute(key,value)}
function writeText(node,value){if(node.textContent!==value)node.textContent=value}

function move(id,from,to,start,end,t,show=true,alpha=null){const fs=from[1]===367?.67:1,ts=to[1]===367?.67:1;from=tokenPoint(id,from);to=tokenPoint(id,to);const g=focusNodeMap[id],p=ease(clamp((t-start)/(end-start))),scale=fs+(ts-fs)*p;writeAttr(g,'transform','translate('+(from[0]+(to[0]-from[0])*p)+' '+(from[1]+(to[1]-from[1])*p)+')'+(scale===1?'':' scale('+scale+')'));writeAttr(g,'opacity',alpha===null?(show?'1':'0'):String(alpha));}
function draw(idx,t,part='hold',sceneClock=null){const beat=beats[idx];root.dataset.mode=mode;root.dataset.readingPart=part;root.dataset.time=String(Math.round(t));root.dataset.beat=String(idx);root.dataset.playTime=String(Math.round(t));let count=0;for(const tr of tracks){let p;for(let i=0;i<tr.legs.length;i++){const [a,b]=tr.legs[i],path=trail(tr.id,i);writeAttr(path,'opacity',t>a&&t<b?'.85':'0');if(!p||t>=a)p=point(path,(t-a)/(b-a));}const g=focusNodeMap[tr.id];writeAttr(g,'transform','translate('+p.x+' '+p.y+')');if(tr.id==='cruiser'){const sh=svg.querySelector('[data-shield]');writeAttr(sh,'transform','translate('+p.x+' '+p.y+')');writeAttr(sh,'opacity',String(1-clamp((t-17400)/700)))}if(t>=tr.legs.at(-1)[1])count++}
const e1=t<11500?[[351,367],[48,530],2000,2800]:t<18400?[[48,530],[277,479],11500,12400]:[[277,479],[340,367],18400,18900];move('e1',...e1,t,t>=2000);
move('e2',[351,367],[77,530],2000,2800,t,t>=2000);move('e3',[351,367],[106,530],2900,3100,t,t>=2900);move('ice',[351,367],[183,530],3100,3350,t,t>=3100);svg.querySelector('[data-score-marker]').setAttribute('transform','translate('+(65+23*ease(clamp((t-3350)/150)))+' 239)');const credit=t<12500?[[351,367],[151,530],4650,5100]:[[151,530],[351,367],12500,12950];move('credit',...credit,t,t>=4650&&(t<12950||idx===32&&part!=='hold'));
move('card',[322,181],[246,530],10600,11400,t,t>=10600);move('sustain',[342,530],[382,181],18900,19700,t,true);svg.querySelector('[data-progress]').setAttribute('transform','translate('+(241+13*ease(clamp((t-12950)/450)))+' 149)');svg.querySelector('[data-track="상업"]').classList.toggle('ae-cue-result',beat.kind==='zone'&&beat.id==='commerce');
if(mode==='detail'){const ids=beat.kind==='piece'||beat.kind==='pieces'?beat.id.split(','):[];for(const item of overviewPieces){const key=item.dataset.piece||item.dataset.token;const active=ids.includes(key)||item.hasAttribute('data-score-marker')&&(idx===10||idx===12)||item.hasAttribute('data-progress')&&idx===34;item.classList.toggle('ae-detail-glow',active);item.classList.remove('ae-detail-bright');const moving=beat.from!==beat.to;const strength=!active?0:reduced?.28:sceneClock===null||part==='hold'?.28:moving?Math.max(.28,glowEnvelope(job?.lead||focusLead,(job?.lead||focusLead)+(job?.duration||1200),sceneClock)):.28;setGlow(item,detailHandoffs[idx]?.[0]===key&&part==='hold'?0:strength);}detailRelay(beat,idx,part,sceneClock);}updateTimeline(idx);const changed=idx!==ci||renderMode!==mode;applyCues(beat,t,changed,part,sceneClock);if(changed){if(mode==='detail'){cueCard.setAttribute('visibility','visible');placeNote(beat)}else cueCard.setAttribute('visibility','hidden');ci=idx;renderMode=mode;ttl.textContent=beat.title;effect.textContent=beat.effect;desc.textContent=beat.desc;cap.dataset.focusKind=beat.kind;[...stepbar.children].forEach((x,k)=>x.classList.toggle('active',k+1===beat.phase));root.dataset.phase=String(beat.phase)}if(mode==='detail'&&landing[idx]){const targets=idx===38?['launch']:idx===10?['resource','vp']:[landing[idx]];for(const id of targets){const target=boxes[id];if(target)target.setAttribute('visibility',part==='hold'||part==='arrival'||beat.kind==='zone'&&beat.id===id?'visible':'hidden')}}root.dataset.returned=String(count);root.dataset.energyUsed=t>=12400&&t<18900?'1':'0';root.dataset.damage=t>=18100?'removed':'present';}
const timeline=el('div','ae-stage-timeline'),overviewBtn=button('전체흐름',()=>startOverview()),stageStrip=el('div','ae-stage-strip');overviewBtn.className='ae-overview-button';overviewBtn.setAttribute('aria-label','전체 흐름 반복 보기');stageStrip.setAttribute('role','group');stageStrip.setAttribute('aria-label','회수 단계 선택');const stageButtons=groups.map(([name,start],i)=>{const b=button(name,()=>selectStep(start));b.className='ae-stage-button';b.dataset.stageIndex=String(i);b.dataset.beatStart=String(start);stageStrip.append(b);return b});timeline.append(overviewBtn,stageStrip);
const nav=el('div','ae-scene-navigation');const prev=button('‹ 이전',()=>go(-1)),next=button('다음 ›',()=>go(1)),position=el('span','ae-stage-position');nav.append(prev,position,next);
const touchLabel=el('span','ae-film-touch-label');touchLabel.hidden=true;screen.append(touchLabel);screen.tabIndex=0;screen.setAttribute('role','button');screen.setAttribute('aria-label','화면을 누르면 다음 장면을 한 번 재생합니다.');
const overviewLabel=el('span','ae-overview-label');overviewLabel.hidden=true;screen.append(overviewLabel);const overviewNoteRect={x:306,y:410,width:96,height:115};
let lastGroup=-1,lastMode='';
function updateTimeline(idx){const group=groupAt(idx),change=group!==lastGroup||mode!==lastMode;writeAttr(overviewBtn,'aria-pressed',mode==='overview');if(change){lastGroup=group;lastMode=mode;for(let i=0;i<stageButtons.length;i++){const b=stageButtons[i];b.classList.toggle('current',mode==='detail'&&i===group);b.classList.toggle('past',i<group||overviewFinished&&mode==='overview');b.setAttribute('aria-current',mode==='detail'&&i===group?'step':'false');}if(mode==='detail'){const b=stageButtons[group];const br=b.getBoundingClientRect(),sr=stageStrip.getBoundingClientRect();if(br.left<sr.left)stageStrip.scrollLeft+=br.left-sr.left-3;else if(br.right>sr.right)stageStrip.scrollLeft+=br.right-sr.right+3;}}const end=groups[group+1]?.[1]??beats.length,steps=detailSteps.filter(i=>i>=groups[group][1]&&i<end);if(mode==='detail')writeText(position,groups[group][0]+' '+(steps.indexOf(idx)+1)+'/'+steps.length);root.dataset.stepCount=String(detailSteps.length);root.dataset.stepIndex=String(detailSteps.indexOf(idx));overviewLabel.hidden=true;}
// Separate overview choreography. Same pieces and path geometry; grouped for an eight-second summary.
const overviewShips={cruiser:[],fighter:[],transport:[],science:[]},overviewTokens={e1:[],e2:[],e3:[],ice:[],credit:[],card:[],sustain:[]},overviewModules={},moduleHandoffs=[],overviewGlows={progress:[],score:[]};
const detailHandoffs={2:['cruiser','reactor'],14:['fighter','treasury'],19:['transport','repair'],24:['science','architect'],29:['e1','customs']};
const overviewScenes=[],relayStages=[];
let overviewEnd=0,overviewPhase2=0,overviewPhase3=0,overviewCreditFade=0,overviewDamageAt=0,overviewEnergyAt=0,overviewEnergyEnd=0;
const overviewPieces=[...svg.querySelectorAll('[data-piece],[data-token]'),svg.querySelector('[data-progress]'),svg.querySelector('[data-score-marker]')];
// A pooled white light relay: guide the eye from the previous targets to the next.
const relayCenter={x:210,y:301};
const relayLayer=makeSvg('g',{'data-focus-relay':'','pointer-events':'none','aria-hidden':'true'});
overlay.insertBefore(relayLayer,cueCard);
const relayNodes=Array.from({length:8},()=>{const g=makeSvg('g',{opacity:0});const tail=makeSvg('path',{fill:'none',stroke:'#f4fbff','stroke-width':2.2,'stroke-linecap':'round',opacity:.7});const halo=makeSvg('circle',{r:9,fill:'#ffffff',opacity:.18});const core=makeSvg('circle',{r:3.1,fill:'#ffffff',stroke:'#ffffff','stroke-width':1.5});g.append(tail,halo,core);relayLayer.append(g);return {g,tail,halo,core};});
const focusNodeMap=Object.fromEntries(overviewPieces.map(g=>[g.dataset.piece||g.dataset.token||(g.hasAttribute('data-progress')?'progress':'score'),g]));
let notePointKey='',notePointCache=null;
 function relayPoint(id){
 if(id==='center'||id==='note'){const key=[mode,noteTitle.textContent,cueCard.getAttribute('x'),cueCard.getAttribute('y'),cueCard.getAttribute('width')].join('|');if(notePointKey===key&&notePointCache)return notePointCache;const rect=noteTitle.getBoundingClientRect(),matrix=svg.getScreenCTM();if(matrix&&rect.width){const p=new DOMPoint(rect.left+rect.width/2,rect.top+rect.height/2).matrixTransform(matrix.inverse());notePointKey=key;return notePointCache={x:p.x,y:p.y};}return mode==='overview'?{x:354,y:425}:relayCenter;}if(id.startsWith('w:')){const r=warningRects[id.slice(2)];return{x:r[0]+r[2]/2,y:r[1]+r[3]/2};}
 const node=focusNodeMap[id];if(node){const m=node.getAttribute('transform')?.match(/translate\(([-.\d]+)[ ,]+([-.\d]+)/);if(m)return{x:+m[1],y:+m[2]};}
 const r=id.startsWith('m:')?moduleRects[id.slice(2)]:id.startsWith('z:')?focusRects[id.slice(2)]:null;return r?{x:r[0]+r[2]/2,y:r[1]+r[3]/2}:relayCenter;
}
// Explicit directed edges, never infer a rule relationship from visual proximity.
function hideRelay(){for(const n of relayNodes)writeAttr(n.g,'opacity','0');writeAttr(relayLayer,'data-count','0');writeAttr(relayLayer,'data-edges','');}
function paintRelay(events){
 if(reduced){hideRelay();return;}
 const visible=[];for(const ev of events){const p=clamp(ev.p);if(p<=0||p>=1)continue;for(const [from,to] of ev.edges){if(from===to)continue;const a=relayPoint(from),b=relayPoint(to);if(Math.hypot(a.x-b.x,a.y-b.y)<4)continue;visible.push({a,b,p,from,to,warning:ev.warning===true});}}
 const curve=(a,b,q)=>{const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),bend=Math.min(18,len*.13),nx=len?-dy/len:0,ny=len?dx/len:0;return{x:a.x+dx*q+nx*bend*Math.sin(Math.PI*q),y:a.y+dy*q+ny*bend*Math.sin(Math.PI*q)}};
 for(let i=0;i<relayNodes.length;i++){const n=relayNodes[i],v=visible[i];if(!v){writeAttr(n.g,'opacity','0');continue;}const {a,b}=v,p=relayEase(v.p),alpha=ease(clamp(v.p/.14))*(1-ease(clamp((v.p-.82)/.18))),c=curve(a,b,p),back=curve(a,b,relayEase(Math.max(0,v.p-.18))),mid=curve(a,b,relayEase(Math.max(0,v.p-.09)));n.g.setAttribute('opacity',String(alpha));const pending=v.from==='center'||v.from==='note',color=v.warning?'#ff555e':pending?'#c4c6c9':'#ffffff';const lightState=v.warning?'warning':pending?'pending':'active';if(n.g.dataset.lightState!==lightState){n.g.dataset.lightState=lightState;writeAttr(n.tail,'stroke',color);writeAttr(n.halo,'fill',color);writeAttr(n.core,'fill',color);writeAttr(n.core,'stroke',color);n.tail.style.filter='drop-shadow(0 0 2px '+color+')';n.core.style.filter='drop-shadow(0 0 4px '+color+')';}n.tail.setAttribute('d','M'+back.x+' '+back.y+' Q'+mid.x+' '+mid.y+' '+c.x+' '+c.y);for(const dot of [n.halo,n.core]){dot.setAttribute('cx',c.x);dot.setAttribute('cy',c.y);}n.halo.setAttribute('r',String(6+alpha*5));}
 writeAttr(relayLayer,'data-count',Math.min(visible.length,relayNodes.length));writeAttr(relayLayer,'data-edges',visible.map(v=>v.from+'>'+v.to).join(','));writeAttr(relayLayer,'data-from',[...new Set(visible.map(v=>v.from))].join(','));writeAttr(relayLayer,'data-to',[...new Set(visible.map(v=>v.to))].join(','));
}
const edges=(from,...targets)=>targets.map(to=>[from,to]);
// A short, soft presentation cue. Longer routes finish slightly sooner, independently of other rays.
function relayEase(p){p=clamp(p);return p+.68*(p*p*(3-2*p)-p)+.12*p*(1-p)}
function relayPlan(links,pointFn=relayPoint){return links.map(([from,to])=>{const a=pointFn(from),b=pointFn(to),distance=Math.hypot(a.x-b.x,a.y-b.y);return {from,to,distance,ms:Math.round(relayNearMs-(relayNearMs-relayFarMs)*clamp((distance-40)/220))}})}
function planDuration(plan){return Math.max(0,...plan.map(e=>e.ms))}
function relayTravel(links,pointFn=relayPoint){return planDuration(relayPlan(links,pointFn))}
function relayEvents(plan,elapsed,warning=false){return plan.map(e=>({edges:[[e.from,e.to]],p:clamp(elapsed/e.ms),warning}))}
function recordRelayPlan(plan){writeAttr(root,'data-relay-plan',plan.map(e=>e.from+'>'+e.to+':'+Math.round(e.distance)+'/'+e.ms).join(','))}
const warningLinks=edges('note','w:damaged','w:empty');
function setNoteLight(kind,level){const v=String(clamp(level));if(note.dataset.lightState!==kind)note.dataset.lightState=kind;if(note.style.getPropertyValue('--ae-note-light')!==v)note.style.setProperty('--ae-note-light',v);}
function setWarning(level){const v=clamp(level).toFixed(3);for(const id of ['damaged','empty']){const g=svg.querySelector('[data-module-example="'+id+'"]');if(g.dataset.warningLevel===v)continue;g.style.setProperty('--ae-warning',v);g.style.filter=level>0?'':'none';g.dataset.warningLevel=v;g.dataset.warningOn=String(level>.03);}}
// Only genuine cause/effect links. New independent actions originate at center;
// a reward light is copied from its own module while the physical token still moves from supply.
function buildOverview(){
 const pts={note:{x:354,y:425}};
 for(const tr of tracks){const p=point(trail(tr.id,0),0);pts[tr.id]={x:p.x,y:p.y};}
 for(const [id,xy] of Object.entries({e1:[351,367],e2:[351,367],e3:[351,367],ice:[351,367],credit:[351,367],card:[322,181],sustain:[342,530]})){const p=tokenPoint(id,xy);pts[id]={x:p[0],y:p[1]};}
 pts.score={x:65,y:239};pts.progress={x:241,y:149};
 const at=id=>pts[id]||relayPoint(id);
 let time=0;
 const scene=(label,phase,links,actions=[],options={})=>{
  const begin=time,warning=!!options.warning,hasNote=links.some(e=>e[0]==='note'),ignition=hasNote?noteIgnition:0;
  const plan=relayPlan(links,at),start=begin+ignition,end=start+planDuration(plan);
  const motionStart=end+(options.warning?720:recognitionHold);let finish=motionStart;
  if(links.length)relayStages.push({start,end,edges:links,plan,warning,holdUntil:motionStart});
  for(const act of actions){const [id,duration,...coords]=act;const a=motionStart,b=a+duration;finish=Math.max(finish,b);
   if(overviewShips[id]){const i=overviewShips[id].length;overviewShips[id].push([a,b]);const p=point(trail(id,i),1);pts[id]={x:p.x,y:p.y};}
   else if(overviewTokens[id]){overviewTokens[id].push([a,b,...coords]);const p=tokenPoint(id,coords.slice(2));pts[id]={x:p[0],y:p[1]};}
   else {overviewGlows[id].push([a,b]);pts[id]=id==='score'?{x:88,y:239}:{x:254,y:149};}
  }
  if(options.handoffs)for(const [piece,module] of options.handoffs){const a=finish,b=a+relayTravel([[piece,'m:'+module]],at);moduleHandoffs.push({piece,module,start:a,end:b,until:Infinity});overviewModules[module]=[b,Infinity];}
  const activationEnd=options.handoffs?Math.max(finish,...moduleHandoffs.filter(h=>h.start===finish).map(h=>h.end)):finish;
  if(options.activate)for(const m of options.activate)overviewModules[m]=[end,Infinity];
  if(options.complete)for(const m of options.complete)overviewModules[m][1]=activationEnd+350;
  time=activationEnd+(actions.length?350:options.warning?300:850);overviewScenes.push({begin,end:time,label,phase,warning,ignition,start,arrival:end,holdUntil:motionStart});
  return {begin,start:motionStart,finish,end:time};
 };
 scene('① 함선 배치',1,edges('note','cruiser','fighter','transport'),[['cruiser',1550],['fighter',1550],['transport',1550]],{handoffs:[['cruiser','reactor'],['fighter','treasury'],['transport','repair']]});
 scene('① 에너지 · 크레딧 획득 / 수리',1,[...edges('m:reactor','e1','e2'),...edges('m:treasury','credit'),...edges('m:repair','science')],[['e1',1450,351,367,48,530],['e2',1450,351,367,77,530],['credit',1450,351,367,151,530],['science',1250]],{complete:['treasury','repair']});
 overviewPhase2=time;
 scene('② 산소 분출구 활성화',2,edges('m:reactor','m:science'),[],{activate:['science'],complete:['reactor']});
 scene('② 도시 보상 · 수리한 함선 배치',2,[...edges('m:science','e3','ice','score'),...edges('note','science')],[['e3',1400,351,367,106,530],['ice',1400,351,367,183,530],['score',850],['science',1500]],{handoffs:[['science','architect']],complete:['science']});
 const e=scene('② 전술 카드 획득 · 세관 활성화',2,[...edges('m:architect','card'),...edges('note','e1')],[['card',1400,322,181,246,530],['e1',1400,48,530,277,479]],{handoffs:[['e1','customs']],complete:['architect']});overviewEnergyAt=e.finish;
 const pay=scene('② 크레딧 지불',2,edges('m:customs','credit'),[['credit',1350,151,530,351,367]]);overviewCreditFade=pay.finish+250;
 scene('② 상업 진보 +1',2,edges('m:customs','progress'),[['progress',900]],{complete:['customs']});
 scene('활성 불가 · 피해 / 빈 입력 위성',2,warningLinks,[],{warning:true});
 overviewPhase3=time;
 const ret=scene('③ 함선 4기 회수',3,edges('note','cruiser','fighter','transport','science'),[['cruiser',1600],['fighter',1600],['transport',1600],['science',1600]]);
 for(const h of moduleHandoffs)if(h.piece!=='e1')h.until=ret.begin;
 overviewDamageAt=ret.finish;
 const clean=scene('③ 사용 에너지 · 지속 카드 정리',3,edges('note','e1','sustain'),[['e1',1450,277,479,340,367],['sustain',1450,342,530,382,181]]);
 moduleHandoffs.find(h=>h.piece==='e1').until=clean.begin;overviewEnergyEnd=clean.finish;
 overviewEnd=time+650;overviewDuration=overviewEnd;
}
function overviewRelay(t){
 const events=relayStages.filter(e=>t>=e.start&&t<e.end).flatMap(e=>relayEvents(e.plan,t-e.start,e.warning));for(const h of moduleHandoffs)if(t>=h.start&&t<h.end)events.push({edges:[[h.piece,'m:'+h.module]],p:(t-h.start)/(h.end-h.start)});paintRelay(events);
 const scene=overviewScenes.findLast(x=>t>=x.begin);
 const stage=scene&&relayStages.find(e=>e.start===scene.start),pending=stage?.edges.some(x=>x[0]==='note');
 if(stage)recordRelayPlan(stage.plan);
 setNoteLight(scene?.warning?'warning':pending?'pending':'',pending&&t<scene.arrival?ease(clamp((t-scene.begin)/noteIgnition))*(1-ease(clamp((t-scene.start)/Math.max(1,scene.arrival-scene.start)))):0);
 const warning=relayStages.find(e=>e.warning);setWarning(t>=warning.end&&t<warning.holdUntil? .65+.35*Math.sin(Math.PI*clamp((t-warning.end)/Math.max(1,warning.holdUntil-warning.end))):0);
 for(const stage of relayStages){if(t<stage.start||t>stage.holdUntil)continue;for(const edge of stage.plan){const p=clamp((t-stage.start)/edge.ms),n=focusNodeMap[edge.to];if(n)setGlow(n,p<1?ease(clamp((p-.75)/.25)):1);}}
 for(const h of moduleHandoffs)if(t>=h.start&&t<h.until)setGlow(focusNodeMap[h.piece],.85*(1-ease(clamp((t-h.start)/(h.end-h.start)))));
 root.dataset.relayArrival=String(scene?.arrival||0);root.dataset.motionStart=String(scene?.holdUntil||0);root.dataset.overviewScene=scene?.label||'';
}
let detailFocusIds=[],detailFromIds=['center'];
function detailIds(beat,idx){if(idx===36)return ['w:damaged','w:empty'];if(idx===10)return ['ice','score'];if(idx===12)return ['score'];if(idx===34)return ['progress'];if(beat.kind==='piece'||beat.kind==='pieces')return beat.id.split(',');if(beat.kind==='module')return ['m:'+beat.id];if(beat.kind==='zone')return ['z:'+beat.id];return [];}
const detailSources={3:'cruiser',4:'m:reactor',5:'e1',6:'m:reactor',7:'m:science',8:'e3',9:'m:science',10:'m:science',11:'ice',12:'m:science',15:'fighter',16:'m:treasury',17:'credit',20:'m:repair',21:'m:repair',22:'science',24:'science',25:'science',26:'m:architect',27:'card',29:'center',30:'e1',31:'m:customs',32:'m:customs',33:'m:customs',34:'m:customs',35:'progress',42:'z:launch',43:'cruiser',46:'e1',50:'sustain'};
function detailEdges(beat,idx){const source=detailSources[idx];return edges(!source||source==='center'?'note':source,...detailIds(beat,idx));}
function detailRelay(beat,idx,part,clock){
 const links=detailEdges(beat,idx),warning=idx===36,hasNote=links.some(e=>e[0]==='note');
 if(reduced||clock===null||part==='hold'){hideRelay();setNoteLight(warning?'warning':'',0);setWarning(warning?.7:0);return;}
 const ignition=hasNote?noteIgnition:0,plan=job?.plan||[],travel=job?.travel||relayNearMs,p=clamp((clock-ignition)/travel),handoff=detailHandoffs[idx],lead=job?.lead||focusLead;
 setNoteLight(warning?'warning':hasNote?'pending':'',hasNote&&clock<ignition+travel?ease(clamp(clock/Math.max(1,ignition)))*(1-ease(p)):0);
 setWarning(warning&&p>=1?.65+.35*Math.sin(Math.PI*clamp((clock-ignition-travel)/recognitionHold)):0);
 if(handoff&&part==='arrival'){const [piece,module]=handoff,q=clamp((clock-lead-(job?.duration||1200))/(job?.handoff||relayNearMs));paintRelay([{edges:[[piece,'m:'+module]],p:q}]);setGlow(focusNodeMap[piece],.85*(1-ease(q)));return;}
 paintRelay(relayEvents(plan,clock-ignition,warning));
 for(const edge of plan){const n=focusNodeMap[edge.to],q=clamp((clock-ignition)/edge.ms);if(n){const v=+n.dataset.glowLevel||0;setGlow(n,q<1?ease(clamp((q-.75)/.25)):clock<lead?1:Math.max(v,.25));}}
}
function clearOverviewGlow(){hideRelay();setWarning(0);setNoteLight('',0);for(const g of overviewPieces){g.classList.remove('ae-overview-glow','ae-overview-bright');setGlow(g,0);}for(const box of Object.values(boxes))box.setAttribute('visibility','hidden')}
// Continuous envelope: anticipation, flowing movement, landing and overlapping focus handoff.
function glowEnvelope(a,b,t){const ramp=(x,y)=>ease(clamp((t-x)/(y-x)));const rise=ramp(a-1350,a-650);const travel=1-.70*ramp(a-200,a+Math.min(650,(b-a)*.55));const landing=.70*ramp(b-380,b+220);const tail=1-ramp(b+500,b+1750);return clamp(rise*(travel+landing)*tail);}
let pendingGlow=null;
function setGlow(node,v){if(pendingGlow){pendingGlow.set(node,v);return}applyGlow(node,v)}
function applyGlow(node,v){v=clamp(v);const value=v.toFixed(3);if(node.dataset.glowLevel===value)return;node.dataset.glowLevel=value;if(v===0){node.style.filter='brightness(.72)';node.classList.add('ae-continuous-glow');return;}node.style.removeProperty('filter');node.style.setProperty('--ae-focus-brightness',String(.72+.28*v));node.style.setProperty('--ae-glow-radius',(1+v*5.6).toFixed(2)+'px');node.style.setProperty('--ae-glow-alpha',Math.min(1,v*1.15).toFixed(3));node.style.setProperty('--ae-glow-core',Math.min(1,v*v*1.2).toFixed(3));node.classList.add('ae-continuous-glow');}
function overviewGlow(node,legs,t,shown=true){const id=node.dataset.piece||node.dataset.token||(node.hasAttribute('data-progress')?'progress':'score');setGlow(node,shown?Math.max(0,...legs.map(([a,b])=>{let v=glowEnvelope(a,b,t);if(t<a){const relay=relayStages.findLast(e=>e.end<=a&&a-e.end<1500&&e.edges.some(edge=>edge[1]===id));if(relay)v*=ease(clamp((t-relay.start)/(relay.end-relay.start)));}return v;})):0);}
const overviewCopy={
 '회수 시작':['회수 시작','함선으로 모듈을 활성화합니다.'],
 '① 함선 배치':['함선 배치','핵심 모듈 3개를 활성화합니다.'],
 '① 에너지 · 크레딧 획득 / 수리':['보상·수리','에너지·크레딧 획득, 과학선 수리.'],
 '② 산소 분출구 활성화':['과학 활성화','주 반응로로 산소 분출구 작동.'],
 '② 도시 보상 · 수리한 함선 배치':['도시 보상','에너지·얼음·승점 획득, 과학선 배치.'],
 '② 전술 카드 획득 · 세관 활성화':['카드·세관','카드 획득, 에너지로 세관 활성화.'],
 '② 크레딧 지불':['비용 지불','크레딧 1개를 공급처에 반환.'],
 '② 상업 진보 +1':['상업 진보','상업 트랙을 한 칸 전진.'],
 '활성 불가 · 피해 / 빈 입력 위성':['활성 불가','피해·빈 입력 위성 모듈은 활성 불가.'],
 '③ 함선 4기 회수':['함선 회수','함선 4기 복귀, 방패 피해 제거.'],
 '③ 사용 에너지 · 지속 카드 정리':['사용분 정리','에너지 반환, 지속 카드 버리기.'],
 '회수 완료':['회수 완료','미사용 에너지와 새 카드는 유지.']
};
let lastOverviewNote='';
function showOverviewNote(label){
 if(lastOverviewNote!==label||note.dataset.layout!=='overview'){lastOverviewNote=label;const [title,body]=overviewCopy[label]||[label,''];noteTitle.textContent=title;noteBody.textContent=body;note.dataset.layout='overview';note.dataset.kind='overview';note.dataset.warning=String(label==='활성 불가 · 피해 / 빈 입력 위성');note.dataset.moving='false';for(const [k,v] of Object.entries(overviewNoteRect))cueCard.setAttribute(k,v);root.dataset.notePosition=overviewNoteRect.x+','+overviewNoteRect.y;}
 writeAttr(cueCard,'visibility','visible');
}
function drawOverview(clock){
 const t=Math.min(clock,overviewDuration),gap=clock>=overviewDuration;
 const phase=t<overviewPhase2?1:t<overviewPhase3?2:3;
 // Overview is not a rules execution engine: parallel visuals summarize the legal detailed example.
 mode='overview';root.dataset.mode=mode;root.dataset.overviewClock=String(Math.round(clock));root.dataset.overviewPhase=String(phase);root.dataset.overviewCycle=String(Math.floor(overviewCycles));root.dataset.readingPart=gap?'gap':'overview';root.dataset.phase=String(phase);root.dataset.beat=String(phase===1?1:phase===2?28:37);root.dataset.time=String(Math.round(t));root.dataset.playTime=String(Math.round(t));root.dataset.focusModule='';root.dataset.focusKind='overview';root.dataset.focusEffect='';root.dataset.focusTarget='';
 if(renderMode!=='overview'){clearOverviewGlow();for(const g of overviewPieces)g.classList.remove('ae-cue-piece','ae-cue-flash','ae-detail-glow','ae-detail-bright');ci=-1;renderMode='overview';}
 pendingGlow=new Map();
 const scene=overviewScenes.findLast(x=>t>=x.begin);showOverviewNote(gap?'회수 완료':scene?.label||'회수 시작');let count=0;
 for(const tr of tracks){const legs=overviewShips[tr.id];let p;for(let i=0;i<legs.length;i++){const [a,b]=legs[i],path=trail(tr.id,i);writeAttr(path,'opacity',String(.4*ease(clamp((t-a)/280))* (1-ease(clamp((t-b+180)/450)))));if(!p||t>=a)p=point(path,(t-a)/(b-a));}const g=focusNodeMap[tr.id];writeAttr(g,'transform','translate('+p.x+' '+p.y+')');overviewGlow(g,legs,t);if(tr.id==='cruiser'){const sh=svg.querySelector('[data-shield]');writeAttr(sh,'transform','translate('+p.x+' '+p.y+')');writeAttr(sh,'opacity',String(1-clamp((t-overviewDamageAt)/640)));}if(t>=legs.at(-1)[1])count++;}
 for(const [id,legs] of Object.entries(overviewTokens)){let leg=legs[0];for(const l of legs)if(t>=l[0])leg=l;const [a,b,x,y,X,Y]=leg;const alpha=(id==='sustain'?1:ease(clamp((t-(legs[0][0]-1350))/350)))*(id==='credit'?1-ease(clamp((t-overviewCreditFade)/500)):1);move(id,[x,y],[X,Y],a,b,t,alpha>0,alpha);const g=focusNodeMap[id];overviewGlow(g,legs,t,alpha>0);}
 const marker=focusNodeMap.progress;writeAttr(marker,'transform','translate('+(241+13*ease(clamp((t-overviewGlows.progress[0][0])/(overviewGlows.progress[0][1]-overviewGlows.progress[0][0]))))+' 149)');overviewGlow(marker,overviewGlows.progress,t);svg.querySelector('[data-track="상업"]').classList.toggle('ae-cue-result',t>=overviewGlows.progress[0][0]-recognitionHold&&t<overviewGlows.progress[0][1]+350);
 const score=focusNodeMap.score;writeAttr(score,'transform','translate('+(65+23*ease(clamp((t-overviewGlows.score[0][0])/(overviewGlows.score[0][1]-overviewGlows.score[0][0]))))+' 239)');overviewGlow(score,overviewGlows.score,t);
 for(const [id,m] of Object.entries(marks)){const [a,b]=overviewModules[id],state=t<a?'idle':t<b?'current':'used';if(m.group.dataset.moduleState!==state){m.group.dataset.moduleState=state;m.group.classList.toggle('ae-cue-current',state==='current');m.group.classList.toggle('ae-cue-used',state==='used');}m.group.classList.remove('ae-cue-primary');writeAttr(m.ring,'stroke','#eef7ff');writeAttr(m.ring,'visibility',state==='current'?'visible':'hidden');writeAttr(m.check,'visibility',state==='used'?'visible':'hidden');}

 overviewRelay(t);const glowFrame=pendingGlow;pendingGlow=null;for(const [node,value] of glowFrame)applyGlow(node,value);root.dataset.returned=String(count);root.dataset.energyUsed=t>=overviewEnergyAt&&t<overviewEnergyEnd?'1':'0';root.dataset.damage=t>=overviewDamageAt+640?'removed':'present';
 [...stepbar.children].forEach((x,k)=>x.classList.toggle('active',k+1===phase));
 const idx=phase===1?2:phase===2?29:t<overviewEnergyEnd?38:46;updateTimeline(idx);
 writeText(position,gap?'회수 완료 · 반복':phase+'/3');
}
let overviewCycles=0,assetsReady=false,assetsPreparing=false;
// Keep the first scene visible while its SVG raster assets are decoded. No delay on cached assets, and never block on a failed image.
function preparePlaybackAssets(){if(assetsPreparing)return;assetsPreparing=true;const urls=[...new Set([...svg.querySelectorAll('image[href]')].map(n=>n.getAttribute('href')).filter(Boolean))];const images=urls.map(url=>{const im=new Image();im.src=url;return im});const loaded=Promise.allSettled(images.map(im=>typeof im.decode==='function'?im.decode():im.complete?Promise.resolve():new Promise(resolve=>{im.onload=im.onerror=resolve})));let timeout;const bound=new Promise(resolve=>{timeout=setTimeout(resolve,900)});Promise.race([loaded,bound]).then(()=>{clearTimeout(timeout);requestAnimationFrame(()=>{assetsReady=true;sync()})})}
function eligible(){const modal=document.querySelector('dialog[open]');return root.isConnected&&!root.closest('dialog:not([open])')&&!root.closest('[hidden]')&&(!modal||modal.contains(root))&&visible&&!document.hidden&&(assetsReady||job?.type!=='overview')}
function setStatus(){root.dataset.playing=String(!!job&&eligible());root.dataset.detailIndex=String(detailIndex);const busy=!!job;touchLabel.textContent=mode==='overview'?(overviewFinished?'터치 · 단계별 시작':'터치 · 단계별 시작'):busy?'동작 진행 중':detailIndex===beats.length-1?'완료 · 전체흐름 다시 보기':'터치 · 다음 장면';prev.disabled=mode==='detail'&&detailIndex===0&&!busy;next.disabled=mode==='detail'&&detailIndex===beats.length-1&&!busy;}
function cancel(){if(raf)cancelAnimationFrame(raf);raf=0;job=null;last=0;elapsedScene=0;}
function sync(){if(job&&eligible()){if(!raf)raf=requestAnimationFrame(tick)}else if(raf){cancelAnimationFrame(raf);raf=0;last=0}setStatus()}
function tick(now){raf=0;if(!job||!eligible()){sync();return}if(last)elapsedScene+=Math.min(80,Math.max(0,now-last));last=now;const task=job;if(task.type==='overview'){const cycle=overviewDuration+overviewGap;if(elapsedScene>=cycle){overviewCycles+=Math.floor(elapsedScene/cycle);elapsedScene%=cycle;}drawOverview(elapsedScene);}
else if(task.type==='focus'){const b=beats[detailIndex],done=elapsedScene>=task.lead;draw(detailIndex,b.to,done?'hold':'focus',elapsedScene);if(done){cancel();setStatus();return}}
else{const b=beats[detailIndex];const lead=task.lead,duration=task.duration;const p=clamp((elapsedScene-lead)/duration);const done=elapsedScene>=lead+duration+focusArrival;draw(detailIndex,b.from+(b.to-b.from)*p,elapsedScene<lead?'before':p<1?'move':done?'hold':'arrival',elapsedScene);if(done){cancel();setStatus();return}}raf=requestAnimationFrame(tick);}
function startOverview(){cancel();detailFocusIds=[];hideRelay();mode='overview';overviewFinished=false;detailIndex=0;lastGroup=-1;overviewCycles=0;stageStrip.scrollLeft=0;root.dataset.motionVersion='70';root.dataset.overviewDuration=String(overviewDuration);root.dataset.overviewGap=String(overviewGap);if(reduced){overviewFinished=true;drawOverview(overviewDuration);position.textContent='전체흐름 완료';setStatus();return}drawOverview(0);job={type:'overview'};preparePlaybackAssets();sync()}
function selectStep(index,back=false){const fromOverview=mode==='overview';cancel();if(fromOverview)clearOverviewGlow();detailFromIds=fromOverview||!detailFocusIds.length?['center']:detailFocusIds.slice();mode='detail';overviewFinished=false;detailIndex=detailSteps.find(i=>i>=index)??detailSteps.at(-1);const b=beats[detailIndex];detailFocusIds=detailIds(b,detailIndex);if(!back&&!reduced&&b.from!==b.to){job={type:'detail',duration:Math.max(1200,(b.motionMs||750)*1.25),lead:focusLead,handoff:relayNearMs};draw(detailIndex,b.from,'before',0);const links=detailEdges(b,detailIndex);job.plan=relayPlan(links);recordRelayPlan(job.plan);job.travel=planDuration(job.plan);job.lead=job.travel+(links.some(e=>e[0]==='note')?noteIgnition:0)+(detailIndex===36?720:recognitionHold);root.dataset.motionLead=String(job.lead);sync()}else if(!back&&!reduced&&detailFromIds.join(',')!==detailFocusIds.join(',')){job={type:'focus',lead:focusLead};draw(detailIndex,b.to,'focus',0);const links=detailEdges(b,detailIndex);job.plan=relayPlan(links);recordRelayPlan(job.plan);job.travel=planDuration(job.plan);job.lead=job.travel+(links.some(e=>e[0]==='note')?noteIgnition:0)+(detailIndex===36?720:recognitionHold);sync()}else{draw(detailIndex,b.to,'hold');setStatus()}}
function go(dir){if(mode==='overview'){selectStep(0);return}if(job&&dir>0)return;const n=detailSteps.indexOf(detailIndex)+dir;if(n<0||n>=detailSteps.length)return;selectStep(detailSteps[n],dir<0)}
screen.onclick=()=>go(1);screen.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();go(1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}else if(e.key==='ArrowRight'){e.preventDefault();go(1)}};
const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.15});
const controller={refresh(){if(root.isConnected&&!observed){observed=true;io.observe(screen)}else if(!root.isConnected&&observed){observed=false;visible=false;io.unobserve(screen)}sync()}};root.__filmController=controller;
const sources=el('details','ae-recall-sources'),sourceTitle=el('summary','','규칙 근거');sources.append(sourceTitle,el('p','native-source','기본판 p.12–13, 16, 19, 23 · 공식 부록 p.19 세관 · p.20 산소 분출구'));root.append(stepbar,screen,timeline,nav,cap,sources);buildOverview();watchScene(controller);startOverview();return root}

globalThis.AE_RETURN_FILM=Object.freeze({render,renderFull});
})();
