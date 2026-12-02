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
// Developed transport: the facility tile is inserted into the center socket, not placed beside it.
// Both the hull and tile are one permanent piece; front socket lip occludes the tile foot.
function developedTransport(){return '<g data-piece="permanent" data-developed-transport="" aria-label="개발시설 타일이 장착된 수송선"><ellipse cy="17" rx="17" ry="7" fill="#000" opacity=".55"/><g filter="url(#shadow)">'+shipArt('transport')+'<rect x="-13" y="-6" width="26" height="13" rx="2" fill="#164c50" stroke="#a9e5d7" stroke-width="1.1"/><image data-development-tile="" href="/components/city-01.webp" x="-13" y="-28" width="26" height="35" preserveAspectRatio="xMidYMax meet"/><path data-slot-lip="" d="M-13 3H13L10 9H-10Z" fill="#287f7c" stroke="#b6f1e2" stroke-width="1.2" stroke-linejoin="round"/></g></g>'}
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
<text x="25" y="305" class="film-label" fill="#dbf0dc">개인 정거장</text><text x="393" y="305" text-anchor="end" class="film-small" fill="#b0e9b7">발사 구역</text>
<path d="M32 317H389" stroke="#7ab77a" stroke-width="3"/>
${[[81,'수송선','#a4d576'],[169,'전투기','#e4a674'],[257,'과학선','#a0dbe1'],[345,'중순양함','#c9bfdc']].map(([x,label,color],i)=>'<g data-bay="'+i+'"><path d="M'+(x-37)+' 330H'+(x+37)+'L'+(x+42)+' 341V397L'+(x+33)+' 405H'+(x-33)+'L'+(x-42)+' 397V341Z" fill="#101e25" stroke="#617a80" stroke-width="1.3"/><path d="M'+(x-31)+' 394H'+(x+31)+'" stroke="'+color+'" stroke-width="4" stroke-linecap="round"/><g opacity=".23" transform="translate('+x+' 365) scale(.72)">'+shipArt(['transport','fighter','science','cruiser'][i])+'</g><text x="'+x+'" y="420" text-anchor="middle" class="film-small" fill="'+color+'">'+label+'</text></g>').join('')}
<path d="M32 430H389" stroke="#627a76" stroke-width="1.2"/><path d="M25 444H268V514H25Z" fill="#152c32" stroke="#46636b"/><text x="37" y="460" class="film-small" fill="#8baab5">자원 보관 공간</text><circle cx="55" cy="487" r="14" fill="none" stroke="#6b838b"/><circle cx="90" cy="487" r="14" fill="none" stroke="#6b838b"/><path d="M122 474H243V503H122Z" fill="#1c3840" stroke="#4d6870"/>
<g><text x="348" y="445" class="film-small" text-anchor="middle">정거장 모듈</text><rect x="301" y="452" width="94" height="67" rx="5" fill="#253640" stroke="#8da7a8"/><image href="/components/module-05.webp" x="321" y="448" width="68" height="70" preserveAspectRatio="xMidYMid meet"/></g>
<g data-maintained="" transform="translate(92 204) scale(1.08)">${developedTransport()}</g>
<g data-halo="permanent" transform="translate(92 204)"><circle r="24" fill="none" stroke="#b9e8cf" stroke-width="1.4" stroke-dasharray="4 3"/></g>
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
{id:'cruiser',type:'cruiser',legs:[[1000,2000,'M77 77 C124 135 123 244 173 349.5'],[14200,15000,'M173 349.5 Q110 263 343 267']]},
{id:'fighter',type:'fighter',legs:[[3700,4650,'M151 124 C160 208 70 287 173 431.5'],[15000,15800,'M173 431.5 Q165 346 169 267']]},
{id:'transport',type:'transport',legs:[[7100,8050,'M348 115 C380 220 125 305 173 390.5'],[15800,16600,'M173 390.5 Q50 320 82 267']]},
{id:'science',type:'science',legs:[[8200,9100,'M348 65 Q370 90 348 115'],[9700,10600,'M348 115 C275 240 125 390 173 472.5'],[16600,17400,'M173 472.5 Q205 406 256 267']]}];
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
// Original individual rulebook/appendix crops; all tile artwork uses the same 36-unit square.
const moduleTiles=[
 {id:'reactor',x:48,y:330,w:146,h:39,name:'주 반응로',sub:'에너지 +2',color:'#83cd75',art:'module-concept-reactor',core:true},
 {id:'repair',x:48,y:371,w:146,h:39,name:'조선공',sub:'건조 / 수리',color:'#d9ab6e',art:'module-concept-shipwright',core:true},
 {id:'treasury',x:48,y:412,w:146,h:39,name:'재무부',sub:'크레딧 +1',color:'#e1c65b',art:'module-concept-treasury',core:true},
 {id:'architect',x:48,y:453,w:146,h:39,name:'설계자',sub:'카드 / 개발',color:'#82c8dc',art:'module-concept-architect',core:true},
 {id:'science',x:198,y:330,w:104,h:39,name:'산소 분출구',sub:'에너지·도시',color:'#83cd75',art:'appendix-module-31'},
 {id:'damaged',x:198,y:371,w:104,h:39,name:'모듈 조립기',sub:'손상 · 활성 불가',color:'#d9ab6e',art:'appendix-module-04',example:true,damage:true},
 {id:'empty',x:198,y:412,w:104,h:39,name:'차원문',sub:'빈 입력 · 불가',color:'#e1c65b',art:'appendix-module-02',example:true},
 {id:'customs',x:198,y:453,w:104,h:39,name:'세관',sub:'진보 +1',color:'#82c8dc',art:'appendix-module-11',energy:true},
 {id:'moon',x:306,y:330,w:96,h:39,name:'원소 구체',sub:'위성 · 미사용',color:'#83cd75',art:'appendix-module-13',example:true,moon:true}
];
const tileById=Object.fromEntries(moduleTiles.map(m=>[m.id,m]));
const moduleBounds=id=>{const m=tileById[id];return [m.x,m.y,m.w,m.h]};
function renderModuleTile(m){
 const {id,x,y,w,h,name,sub,color,art,core,example,damage,moon,energy}=m,tx=x+40;
 const slot=core?'<rect data-ship-berth="" x="'+(x+w-39)+'" y="'+(y+3)+'" width="35" height="33" rx="5" fill="#111c23" stroke="#7a868b" stroke-dasharray="2 2" stroke-width=".8"/>':'';
 return '<g '+(example?'data-module-example':'data-module')+'="'+id+'" '+(example?'data-module-state="'+(moon?'idle':'blocked')+'" ':'')+'data-module-tile="" '+(core?'data-core-module="" ':'')+'><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="#17232a" stroke="'+color+'" stroke-width="1.2"/><image data-module-art="" href="/components/'+art+'.webp" x="'+(x+2)+'" y="'+(y+1.5)+'" width="36" height="36" preserveAspectRatio="xMidYMid meet"/>'+slot+'<text x="'+tx+'" y="'+(y+14)+'" class="film-mini" style="font-size:'+(core?'11.4':'10.6')+'px;font-weight:750">'+name+'</text><text x="'+tx+'" y="'+(y+29)+'" class="film-mini" style="font-size:'+(core?'10.2':'9')+'px'+(damage?';fill:#f4b8b8':'')+'">'+sub+'</text>'+(energy?'<circle cx="'+(x+w-13)+'" cy="'+(y+27)+'" r="10" fill="#111c23" stroke="#7a868b" stroke-dasharray="2 2" stroke-width=".8"/>':'')+(damage?'<image href="/components/damage-01.webp" x="'+(x+24)+'" y="'+(y+24)+'" width="14" height="14"/>':'')+(moon?'<g data-moon="slotted" transform="translate('+(x+22)+' '+(y+28)+')"><image href="/components/moon-planet-11.webp" x="-5" y="-5" width="10" height="10"/></g>':'')+'</g>';
}
// Compact vector interpretation of the original board and green personal station.
// Partial track cells are schematic: omit bonuses and scores rather than inventing rules.
const progressArt=[
 {name:'과학',color:'#8ccf72',x:182,icon:'<path d="M-2 -5H2M-1.5 -5V-1L-4 4Q-4.5 5 -3 5H3Q4.5 5 4 4L1.5 -1V-5M-2 2H2" fill="none" stroke="#182522" stroke-width="1.15"/>'},
 {name:'산업',color:'#c99b60',x:204,icon:'<path d="M-1 -5H1L1.5 -3 3.5 -3.5 5 -1.5 3.5 0 5 1.5 3.5 3.5 1.5 3 1 5H-1L-1.5 3 -3.5 3.5 -5 1.5 -3.5 0 -5 -1.5 -3.5 -3.5 -1.5 -3Z" fill="#28241b"/><circle r="1.5" fill="#c99b60"/>'},
 {name:'패권',color:'#e16a75',x:226,icon:'<path d="M0 -6L3 0 0 5 -3 0Z M-5 -2L-2 4 -5 2Z M5 -2L2 4 5 2Z" fill="#321c24"/>'},
 {name:'상업',color:'#e6c15e',x:248,icon:'<path d="M-5 2L-1 -3 1 -1 5 -5 4 0 0 4 -2 2 -5 5Z" fill="#30291a"/>'},
 {name:'문명',color:'#79c9e5',x:270,icon:'<circle cx="0" cy="-3" r="2" fill="#183040"/><circle cx="-4" cy="-1" r="1.6" fill="#183040"/><circle cx="4" cy="-1" r="1.6" fill="#183040"/><path d="M-3 1H3L2 5H-2ZM-6 2H-3L-3 5H-5ZM3 2H6L5 5H3Z" fill="#183040"/>'}
];
const progressPosition={x:248,fromY:167,toY:139};
function progressColumn(m){const {x,name,color,icon}=m,head=name==='패권'?47:50;
 const cells=[83,111,139,167].map((y,i)=>'<g data-track-cell="'+i+'"><path d="M'+(x-8)+' '+(y-12)+'H'+(x+6)+'L'+(x+8)+' '+(y-10)+'V'+(y+10)+'L'+(x+6)+' '+(y+12)+'H'+(x-8)+'Z" style="fill:#20292b;stroke:'+color+';stroke-opacity:.56" stroke-width=".65"/><circle cx="'+x+'" cy="'+y+'" r="5.3" style="fill:#13191b;stroke:'+color+'" stroke-width="1"/><path d="M'+(x-4)+' '+(y+4)+'L'+(x-6)+' '+(y+6)+'" style="stroke:'+color+';stroke-opacity:.7" stroke-width=".7"/></g>').join('');
 return '<g data-track="'+name+'" data-vector-track=""><rect x="'+(x-9)+'" y="68" width="18" height="113" rx="2" style="fill:#20272a;stroke:'+color+';stroke-opacity:.5" stroke-width=".6"/><path d="M'+x+' 73V178" style="stroke:'+color+';stroke-opacity:.8" stroke-width="1.5"/>'+cells+'<g transform="translate('+x+' '+head+')"><path d="M-9 0L0 -7 9 0 0 7Z" style="fill:'+color+';stroke:#c7d2ca" stroke-width=".6"/>'+icon+'</g><text x="'+x+'" y="66" data-track-label="" text-anchor="middle" style="fill:'+color+'!important;font-size:10.5px;font-weight:800;letter-spacing:-.25px">'+name+'</text>'+(name==='상업'?'<g data-progress="" transform="translate('+progressPosition.x+' '+progressPosition.fromY+')"><image href="/components/track-marker-01.webp" x="-5.2" y="-5.2" width="10.4" height="10.4"/><circle r="5" fill="none" style="stroke:#d5fff4" stroke-width=".7"/></g>':'')+'</g>';
}
// Launch-bay vector artwork, based on actual station mat B1 p.7 and ship specs B2 p.15.
// Same base data and visual grammar in Launch and Return; keep existing ship positions.
const BAY_SPECS=[
 {name:'수송선',range:1,dice:1,ability:'개발시설 건설',kind:'populate',cost:['any','any'],color:'#a4d576',shield:0},
 {name:'전투기',range:2,dice:2,ability:'공격',kind:'attack',cost:['titanium','energy'],color:'#e4a674',shield:0},
 {name:'과학선',range:2,dice:2,ability:'항해',kind:'voyage',cost:['titanium','nanocarbon','nanocarbon'],color:'#a0dbe1',shield:0},
 {name:'중순양함',range:1,dice:3,ability:'점프',kind:'jump',cost:['titanium','ice','ice'],color:'#c9bfdc',shield:1}
];
function bayVector(x,top,bottom,w,i,ghost){
 const s=BAY_SPECS[i],l=x-w/2,r=x+w/2,compact=w<85,statsY=top+(compact?17:22),nameY=bottom-13,abilityY=bottom-10;
 const text=(tx,ty,v,sz=9,color='#e8f1ef',weight=750)=>'<text x="'+tx+'" y="'+ty+'" text-anchor="middle" style="font-family:system-ui,sans-serif;font-size:'+sz+'px;font-weight:'+weight+';fill:'+color+'!important;stroke:none">'+v+'</text>';
 const plate=(a,b,c,d,cut=3,fill='#10171b',stroke='#667a7f')=>'<path d="M'+(a+cut)+' '+b+'H'+(c-cut)+'L'+c+' '+(b+cut)+'V'+(d-cut)+'L'+(c-cut)+' '+d+'H'+(a+cut)+'L'+a+' '+(d-cut)+'V'+(b+cut)+'Z" style="fill:'+fill+';stroke:'+stroke+'" stroke-width=".8"/>';
 const resource=(id,px,py)=>id==='any'?'<g transform="translate('+px+' '+py+')"><path d="M0 -5L2 -4 4 -4 4 -2 5 0 4 2 4 4 2 4 0 5 -2 4 -4 4 -4 2 -5 0 -4 -2 -4 -4 -2 -4Z" fill="#dce3dd" stroke="#89999b" stroke-width=".5"/>'+text(0,3,'?',7.5,'#24343a',900)+'</g>':'<image href="/components/'+id+'-01.webp" x="'+(px-5.5)+'" y="'+(py-5.5)+'" width="11" height="11" preserveAspectRatio="xMidYMid meet"/>';
 const die=(px,py)=>'<g transform="translate('+px+' '+py+')"><rect x="-3.6" y="-3.6" width="7.2" height="7.2" rx="1.1" style="fill:#dce9e7;stroke:#80969b" stroke-width=".5"/><circle cx="-1.7" cy="-1.7" r=".75" fill="#17272c"/><circle r=".75" fill="#17272c"/><circle cx="1.7" cy="1.7" r=".75" fill="#17272c"/></g>';
 const shield='<g transform="translate('+(r-8)+' '+(top+7)+')" data-bay-shield="1"><circle r="4.5" fill="#10272b" stroke="#79d9d0" stroke-width="1.25"/><path d="M-3 -1.5A3.4 3.4 0 0 1 3 -1.5M-3 1.5A3.4 3.4 0 0 0 3 1.5" fill="none" stroke="#cdf9ed" stroke-width=".7"/></g>';
 const iconPaths={populate:'<path d="M-5 -3L0 -6 5 -3V3L0 6 -5 3ZM-3 2V-1L-1 -3 1 -1 3 -2V2Z" fill="none" stroke="#172327" stroke-width="1.2"/>',attack:'<path d="M-5 4L-1 -5 1 -1 5 -1 1 4 0 1Z" fill="#172327"/><path d="M1 -5Q5 -4 5 0" fill="none" stroke="#172327" stroke-width="1.3"/>',voyage:'<path d="M0 -4L5 5 0 2 -5 5Z" fill="#172327"/><path d="M-5 -4L-3 -2M5 -4L3 -2M0 -7V-5" stroke="#172327" stroke-width="1"/>',jump:'<path d="M-6 -3L-3 -3 -4 0 -1 0 -6 5 -5 1 -8 1Z" fill="#245c32"/><path d="M1 -3L7 0 1 4 3 0Z" fill="#172327"/><path d="M-1 -1H3M-2 2H2" stroke="#172327" stroke-width=".9"/>'};
 const cost=s.cost.map((id,j)=>resource(id,x+(j-(s.cost.length-1)/2)*12,top+(compact?5:7))).join('');
 const accessible=s.name+' · 사거리 '+s.range+' · 전투 주사위 '+s.dice+'개 · '+s.ability+(s.shield?' · 방패 1개':'')+' · 건조 비용 '+s.cost.map(k=>({any:'아무 자원',titanium:'티타늄',energy:'에너지',ice:'얼음',nanocarbon:'나노카본'})[k]).join(' + ');
 return '<g data-bay-spec="'+s.kind+'" data-bay-range="'+s.range+'" data-bay-dice="'+s.dice+'" role="img" aria-label="'+accessible+'"><title>'+accessible+'</title>'+plate(l,top,r,bottom,5,'#26323a','#71817c')+plate(l+3,top+2,r-3,bottom-2,4,'#10191e','#41565c')+'<path d="M'+(l+4)+' '+(top+3)+'h7l-3 4h-4ZM'+(r-4)+' '+(top+3)+'h-7l3 4h4Z" style="fill:'+s.color+';opacity:.88"/>'+plate(x-20,top+1,x+20,top+13,3,'#253139','#495d64')+cost+(s.shield?shield:'')+plate(l+3,statsY-6,l+22,statsY+5,2,'#091319','#667d82')+'<path d="M'+(l+7)+' '+statsY+'l4 -3v6Z" fill="#e0e8e6"/>'+text(l+16,statsY+3,s.range,9.5)+plate(r-22,statsY-6,r-3,statsY+5,2,'#091319','#667d82')+die(r-16,statsY)+text(r-8,statsY+3,s.dice,9.5)+ghost+text(x,nameY,s.name,compact?9.5:10.1,s.color,800)+plate(l+5,abilityY,r-5,bottom-1,2,s.color,'#4c5c60')+'<g transform="translate('+(x-(s.kind==='populate'?29:18))+' '+(bottom-6)+') scale(.78)">'+iconPaths[s.kind]+'</g>'+text(x+(s.kind==='populate'?7:5),bottom-3,s.ability,compact?8.1:9,'#102026',850)+'</g>';
}
function launchBay(x,label,color,i){const types=['transport','fighter','science','cruiser'];return '<g data-launch-bay="'+types[i]+'">'+bayVector(x,241,312,80,i,'<g opacity=".37" transform="translate('+x+' 267) scale(.57)" filter="url(#shadow)" data-ship-finish="">'+shipArt(types[i])+'</g>')+'</g>'}
const tokenArt=(id,type)=>'<g data-token="'+id+'">'+(['energy','ice','credit'].includes(type)?'<image href="/components/'+type+'-01.webp" x="-12" y="-12" width="24" height="24" preserveAspectRatio="xMidYMid meet"/>':'<rect x="-10" y="-14" width="20" height="28" rx="3" fill="'+(type==='sustain'?'#347452':'#a84550')+'" stroke="#f7d6c6" stroke-width="1.2"/><path d="M-6 -7H6M-6 -3H6M-6 6H6" stroke="#f5e9e2" stroke-width="1.5"/>')+'</g>';
const defs="<defs>\n <linearGradient id=\"space\" x2=\"1\" y2=\"1\"><stop stop-color=\"#081522\"/><stop offset=\"1\" stop-color=\"#183446\"/></linearGradient>\n <linearGradient id=\"metal\" x2=\"0\" y2=\"1\"><stop stop-color=\"#40535b\"/><stop offset=\".45\" stop-color=\"#253238\"/><stop offset=\"1\" stop-color=\"#17272e\"/></linearGradient>\n <linearGradient id=\"piece\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#dbfff2\"/><stop offset=\".28\" stop-color=\"#8af3d7\"/><stop offset=\".65\" stop-color=\"#38c5b5\"/><stop offset=\"1\" stop-color=\"#147c83\"/></linearGradient>\n <radialGradient id=\"damage\"><stop stop-color=\"#ffd8dc\"/><stop offset=\".32\" stop-color=\"#ff7588\"/><stop offset=\".8\" stop-color=\"#de315c\"/><stop offset=\"1\" stop-color=\"#951c44\"/></radialGradient>\n <filter id=\"shadow\" x=\"-60%\" y=\"-60%\" width=\"220%\" height=\"220%\"><feDropShadow dx=\"1\" dy=\"2\" stdDeviation=\"1.4\" flood-color=\"#000\" flood-opacity=\".75\"/></filter>\n <filter id=\"glow\" x=\"-60%\" y=\"-60%\" width=\"220%\" height=\"220%\"><feGaussianBlur stdDeviation=\"2.5\"/></filter>\n <clipPath id=\"scrapclip\"><path d=\"M284 28H406V247H284Z\"/></clipPath>\n <clipPath id=\"stationclip\"><path d=\"M24 282H398L413 298V518L397 533H17L7 520V304Z\"/></clipPath>\n <pattern id=\"stars\" width=\"49\" height=\"41\" patternUnits=\"userSpaceOnUse\"><circle cx=\"8\" cy=\"12\" r=\".8\" fill=\"#b7d8ee\"/><circle cx=\"31\" cy=\"34\" r=\".5\" fill=\"#95bed7\"/><circle cx=\"44\" cy=\"6\" r=\".4\" fill=\"#ebf4ff\"/></pattern>\n</defs>";
screen.innerHTML=`<svg viewBox="0 0 420 603" xmlns="http://www.w3.org/2000/svg" aria-label="회수 전 과정 예시: 지도에서 모듈 활성화, 보상, 함선 회수 및 정리">${defs}<rect width="420" height="603" rx="10" fill="url(#space)"/><rect width="420" height="603" fill="url(#stars)" opacity=".35"/>
<!-- Shared board: galaxy tiles and five separate progress tracks. Only example cells are shown. -->
<g data-zone="main-board"><rect x="4" y="4" width="280" height="210" rx="7" fill="#122b3a" fill-opacity=".42" stroke="#678b9f" stroke-width="1.2"/><text x="12" y="17" class="film-label">은하 지도</text>
<image href="/components/region-planet-01.webp" x="8" y="24" width="115" height="89"/><image href="/components/region-base-02.webp" x="80" y="76" width="90" height="89"/><image href="/components/region-planet-02.webp" x="8" y="111" width="115" height="89"/>
<g transform="translate(66 167) scale(1)">${developedTransport()}</g><text x="69" y="207" class="film-mini" text-anchor="middle">개발시설 · 유지</text>
<g data-zone="progress-tracks" data-vector-progress=""><path d="M171 24H276L282 30V201L276 208H171Z" style="fill:#11191b;stroke:#788e83" stroke-width="1.1"/>
<text x="226" y="35" class="film-small" data-board-heading="" text-anchor="middle">진보 트랙</text>
${progressArt.map(progressColumn).join('')}
<text x="226" y="199" class="film-mini" data-board-note="" text-anchor="middle" style="font-size:10px">일부 칸 · 예시</text></g></g>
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
<text x="28" y="239" class="film-label" data-board-heading="">개인 정거장</text><text x="392" y="239" text-anchor="end" class="film-small" data-launch-heading="">발사 구역</text>
<g data-vector-launch=""><path d="M31 247L43 243H382L396 249V299L384 312H43L31 302Z" style="fill:#192326;stroke:#52685b" stroke-width="1"/><path d="M42 302H385L380 308H47Z" style="fill:#78c846;stroke:#355e30" stroke-width=".7"/>
${[[82,'수송선','#a4d576'],[169,'전투기','#e4a674'],[256,'과학선','#a0dbe1'],[343,'중순양함','#c9bfdc']].map(([x,label,color],i)=>launchBay(x,label,color,i)).join('')}</g>
<text x="48" y="324" class="film-small">기본 모듈</text><text x="198" y="324" class="film-small">추가 모듈</text>
<text x="25" y="353" class="film-mini" fill="#9cdb9e">과학</text><text x="25" y="394" class="film-mini">산업</text><text x="25" y="435" class="film-mini">상업</text><text x="25" y="476" class="film-mini">문명</text>
${moduleTiles.map(renderModuleTile).join('')}
<rect x="26" y="497" width="368" height="49" rx="5" fill="#162f36" stroke="#5b747c"/><text x="36" y="509" class="film-mini">보관 에너지</text><text x="133" y="509" class="film-mini">자원</text><text x="224" y="509" class="film-mini">손패</text><text x="316" y="509" class="film-mini">지속 효과</text>
</g><g data-trails="">${tracks.flatMap(p=>p.legs.map((l,i)=>'<path data-trail="'+p.id+'-'+i+'" d="'+liftPath(l[2])+'" fill="none" stroke="#c5f5d9" stroke-width="2.7" stroke-dasharray="5 4" opacity="0"/>')).join('')}</g>
<g>${tracks.map(p=>model(p.type,p.id,.64)).join('')}</g><g data-shield=""><circle cx="13" cy="-13" r="6" fill="url(#damage)" stroke="#ffe4e8"/></g>
${tokenArt('e1','energy')}${tokenArt('e2','energy')}${tokenArt('e3','energy')}${tokenArt('ice','ice')}${tokenArt('credit','credit')}${tokenArt('card','card')}${tokenArt('sustain','sustain')}
<g data-focus-overlay="" pointer-events="none" aria-hidden="true"></g>
<g data-storage-limits="" opacity="0" visibility="hidden" pointer-events="none" aria-label="턴 종료 보관 한도">
<rect x="26" y="580" width="368" height="16" rx="3" fill="#29191e" fill-opacity=".92" stroke="#a3424b" stroke-opacity=".55" stroke-width=".6"/>
${[['energy','에너지 10개',65],['resources','얼음·나노카본·티타늄·크레딧 각 5개',210],['cards','카드 5장',355]].map(([id,label,x])=>'<text data-limit="'+id+'" x="'+x+'" y="591.5" text-anchor="middle" style="font:800 10.5px sans-serif;fill:#ff8389;paint-order:stroke;stroke:#35191e;stroke-width:1.6;stroke-linejoin:round;filter:drop-shadow(0 0 2px #ff555e88)">'+label+'</text>').join('')}
</g>
</svg>`;
const svg=screen.querySelector('svg');namespaceSvg(svg);const stepbar=el('div','ae-unified-phasebar');stepbar.setAttribute('role','group');stepbar.setAttribute('aria-label','회수 시연 2단계');const phaseNames=['모듈 활성화','회수·정리'];const phaseCards=phaseNames.map((name,i)=>{const card=el('div','ae-unified-phase');card.dataset.phase=String(i+1);const heading=el('strong','ae-phase-heading',name),sub=el('strong','ae-phase-subtitle'),body=el('span','ae-phase-body');card.append(heading,sub,body);stepbar.append(card);return {card,heading,sub,body}});const stageWrap=el('div','ae-unified-stage');stageWrap.append(screen);
// One semantic cue per stage. Source is gold, result is cyan; completed modules are quiet teal.
const liftRect=([x,y,w,h])=>[x,liftY(y),w,h];const moduleRects=Object.fromEntries(moduleTiles.filter(m=>!m.example).map(m=>[m.id,moduleBounds(m.id)]));for(const id of Object.keys(moduleRects))moduleRects[id]=liftRect(moduleRects[id]);
const completedAt={reactor:2800,science:3500,treasury:5100,repair:9100,architect:11400,customs:13400};
const moduleByTitle={'주 반응로':'reactor','산소 분출구':'science','재무부':'treasury','조선공':'repair','설계자':'architect','세관':'customs'};
const activeModule=beat=>beat.phase===1?moduleByTitle[beat.title]||null:null;
const focusRects={launch:[44,243,336,65],cruiserBay:[307,244,72,51],city:[41,135,72,58],supply:[203,218,212,34],energy:[29,499,93,45],resource:[124,499,85,45],hand:[211,499,87,45],sustained:[300,499,92,45],vp:[5,218,194,34],barge:[292,89,120,50],scrap:[292,23,120,65],deck:[294,165,56,44],discard:[354,165,56,44],commerce:[239,68,18,113],customs:moduleBounds('customs'),fighterBay:[133,245,72,49],transportBay:[46,245,72,49],scienceBay:[220,245,72,49]};for(const id of Object.keys(focusRects))if(id!=='vp'&&id!=='supply')focusRects[id]=liftRect(focusRects[id]);
const overlay=svg.querySelector('[data-focus-overlay]');const makeSvg=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
const boxes={};for(const [key,[x,y,w,h]] of Object.entries(focusRects)){const q=makeSvg('rect',{x:x+1,y:y+1,width:w-2,height:h-2,rx:4,fill:'none',stroke:'#f4fbff','stroke-width':1.8,'stroke-dasharray':'4 2',visibility:'hidden','data-cue-target':key});overlay.append(q);boxes[key]=q}
const marks={};for(const [id,[x,y,w,h]] of Object.entries(moduleRects)){const group=svg.querySelector('[data-module="'+id+'"]');const ring=makeSvg('rect',{x:x+.5,y:y+.5,width:w-1,height:h-1,rx:4,fill:'none',stroke:'#ffd278','stroke-width':2.7,visibility:'hidden'});const check=makeSvg('path',{d:'M'+(x+w-12)+' '+(y+8)+'l3 3 5-6',fill:'none',stroke:'#a5dacb','data-module-completed':'','stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round',visibility:'hidden'});overlay.append(ring,check);marks[id]={group,ring,check};}
// Narration is exclusively in the active upper phase card.
let activeCard=phaseCards[0],activePhase=1,layoutDirty=true,sourcePoint={x:210,y:650},cuePoints={},rewardCuePoints={};
const relayCanvas=makeSvg('svg',{'class':'ae-unified-relay','aria-hidden':'true','preserveAspectRatio':'none'});stageWrap.append(relayCanvas);
const warningRects={damaged:liftRect(moduleBounds('damaged')),empty:liftRect(moduleBounds('empty'))};const occupied=[liftRect(moduleBounds('moon')),...Object.values(moduleRects),focusRects.launch,focusRects.energy,focusRects.resource,focusRects.hand,focusRects.sustained,focusRects.city,focusRects.scrap,focusRects.barge,focusRects.deck,focusRects.discard,focusRects.commerce,focusRects.supply,focusRects.vp,liftRect(moduleBounds('damaged')),liftRect(moduleBounds('empty')),[8,24,195,180]];
// Preserve existing piece motion and module geometry.
// Cache immutable SVG path geometry, especially stationary endpoints.
const pathGeometry=new WeakMap(),trailNodes=new Map();
function trail(id,i){const key=id+'-'+i;let p=trailNodes.get(key);if(!p){p=svg.querySelector('[data-trail="'+key+'"]');trailNodes.set(key,p)}return p}
function point(path,p){let g=pathGeometry.get(path);if(!g){const length=path.getTotalLength();g={length,first:path.getPointAtLength(0),last:path.getPointAtLength(length)};pathGeometry.set(path,g)}return p<=0?g.first:p>=1?g.last:path.getPointAtLength(g.length*ease(p))}
function writeAttr(node,key,value){value=String(value);if(node.getAttribute(key)!==value)node.setAttribute(key,value)}
function writeText(node,value){if(node.textContent!==value)node.textContent=value}

function move(id,from,to,start,end,t,show=true,alpha=null){const fs=from[1]===367?.67:1,ts=to[1]===367?.67:1;from=tokenPoint(id,from);to=tokenPoint(id,to);const g=focusNodeMap[id],p=ease(clamp((t-start)/(end-start))),scale=fs+(ts-fs)*p;writeAttr(g,'transform','translate('+(from[0]+(to[0]-from[0])*p)+' '+(from[1]+(to[1]-from[1])*p)+')'+(scale===1?'':' scale('+scale+')'));writeAttr(g,'opacity',alpha===null?(show?'1':'0'):String(alpha));}
const timeline=el('div','ae-unified-timeline'),play=button('',()=>togglePlayback()),track=el('div','ae-unified-track'),segments=el('div','ae-unified-segments'),playhead=el('span','ae-unified-playhead');play.className='ae-unified-play';play.type='button';const playbackIcon=makeSvg('svg',{viewBox:'0 0 20 20',width:18,height:18,'aria-hidden':'true',focusable:'false'}),pauseIcon=makeSvg('g',{fill:'currentColor'}),triangleIcon=makeSvg('path',{d:'M6 3.5L16 10 6 16.5Z',fill:'currentColor'});pauseIcon.append(makeSvg('rect',{x:5,y:3.5,width:3.5,height:13,rx:.6}),makeSvg('rect',{x:11.5,y:3.5,width:3.5,height:13,rx:.6}));playbackIcon.append(pauseIcon,triangleIcon);play.append(playbackIcon);track.setAttribute('role','group');track.setAttribute('aria-label','세부 구간 선택 재생');track.append(segments,playhead);timeline.append(play,track);stageWrap.append(timeline,stepbar,relayCanvas);
screen.tabIndex=0;screen.setAttribute('role','button');screen.setAttribute('aria-label','시연 일시정지 또는 재개');
const segmentButtons=[],recallChapters=[];let currentScene=-1,selectedEnd=null,paused=false;
// Separate overview choreography. Same pieces and path geometry; grouped for an eight-second summary.
const overviewShips={cruiser:[],fighter:[],transport:[],science:[]},overviewTokens={e1:[],e2:[],e3:[],ice:[],credit:[],card:[],sustain:[]},overviewModules={},moduleHandoffs=[],overviewGlows={progress:[],score:[]};
const detailHandoffs={2:['cruiser','reactor'],14:['fighter','treasury'],19:['transport','repair'],24:['science','architect'],29:['e1','customs']};
const overviewScenes=[],relayStages=[],rewardRelays=[],keywordRelays=[];
let overviewEnd=0,overviewPhase2=0,overviewPhase3=0,overviewCreditFade=0,overviewDamageAt=0,overviewEnergyAt=0,overviewEnergyEnd=0;
const overviewPieces=[...svg.querySelectorAll('[data-piece],[data-token]'),svg.querySelector('[data-progress]'),svg.querySelector('[data-score-marker]')];
// A pooled white light relay: guide the eye from the previous targets to the next.
const relayCenter={x:210,y:301};
const relayLayer=makeSvg('g',{'data-focus-relay':'','pointer-events':'none','aria-hidden':'true'});
relayCanvas.append(relayLayer);
const relayNodes=Array.from({length:8},()=>{const g=makeSvg('g',{opacity:0});const tail=makeSvg('path',{fill:'none',stroke:'#f4fbff','stroke-width':2.2,'stroke-linecap':'round',opacity:.7});const halo=makeSvg('circle',{r:9,fill:'#ffffff',opacity:.18});const core=makeSvg('circle',{r:3.1,fill:'#ffffff',stroke:'#ffffff','stroke-width':1.5});g.append(tail,halo,core);relayLayer.append(g);return {g,tail,halo,core};});
const focusNodeMap=Object.fromEntries(overviewPieces.map(g=>[g.dataset.piece||g.dataset.token||(g.hasAttribute('data-progress')?'progress':'score'),g]));
function updateRelayGeometry(){if(!layoutDirty)return;const matrix=svg.getScreenCTM(),wrap=stageWrap.getBoundingClientRect(),card=activeCard.card.getBoundingClientRect();if(!matrix||!wrap.width||!wrap.height||!card.width)return;const inv=matrix.inverse(),a=new DOMPoint(wrap.left,wrap.top).matrixTransform(inv),b=new DOMPoint(wrap.right,wrap.bottom).matrixTransform(inv);const title=activeCard.sub.getBoundingClientRect();sourcePoint=new DOMPoint(title.left+title.width/2,title.top+title.height/2).matrixTransform(inv);cuePoints={};rewardCuePoints={};for(const n of activeCard.body.querySelectorAll('[data-cue-key]')){const b=n.getBoundingClientRect(),p=new DOMPoint(b.left+b.width/2,b.top+b.height/2).matrixTransform(inv);for(const k of n.dataset.cueKey.split(',')){if(n.dataset.cueRole==='reward')rewardCuePoints[k]=p;else cuePoints[k]=p;}}relayCanvas.setAttribute('viewBox',[a.x,a.y,b.x-a.x,b.y-a.y].join(' '));layoutDirty=false}
function relayPoint(id){
 if(id.startsWith('key:')){updateRelayGeometry();return cuePoints[id.slice(4)]||sourcePoint;}
 if(id.startsWith('cue:')){updateRelayGeometry();return rewardCuePoints[id.slice(4)]||sourcePoint;}
 if(id.startsWith('limit:')){const n=svg.querySelector('[data-limit="'+id.slice(6)+'"]');return {x:Number(n.getAttribute('x')),y:Number(n.getAttribute('y'))-4};}
 if(id==='center'||id==='note'){updateRelayGeometry();return sourcePoint;}if(id.startsWith('w:')){const r=warningRects[id.slice(2)];return{x:r[0]+r[2]/2,y:r[1]+r[3]/2};}
 const node=focusNodeMap[id];if(node){const m=node.getAttribute('transform')?.match(/translate\(([-.\d]+)[ ,]+([-.\d]+)/);if(m)return{x:+m[1],y:+m[2]};}
 const r=id.startsWith('m:')?moduleRects[id.slice(2)]:id.startsWith('z:')?focusRects[id.slice(2)]:null;return r?{x:r[0]+r[2]/2,y:r[1]+r[3]/2}:relayCenter;
}
// Explicit directed edges, never infer a rule relationship from visual proximity.
function hideRelay(){for(const n of relayNodes)writeAttr(n.g,'opacity','0');writeAttr(relayLayer,'data-count','0');writeAttr(relayLayer,'data-edges','');}
function paintRelay(events){
 if(reduced){hideRelay();return;}
 const visible=[];for(const ev of events){const p=clamp(ev.p);if(p<=0||p>=1)continue;for(const [from,to] of ev.edges){if(from===to)continue;const a=from==='note'?(cuePoints[to]||relayPoint(from)):relayPoint(from),b=relayPoint(to);if(Math.hypot(a.x-b.x,a.y-b.y)<4)continue;visible.push({a,b,p,from,to,warning:ev.warning===true});}}
 const curve=(a,b,q)=>{const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),bend=Math.min(18,len*.13),nx=len?-dy/len:0,ny=len?dx/len:0;return{x:a.x+dx*q+nx*bend*Math.sin(Math.PI*q),y:a.y+dy*q+ny*bend*Math.sin(Math.PI*q)}};
 for(let i=0;i<relayNodes.length;i++){const n=relayNodes[i],v=visible[i];if(!v){writeAttr(n.g,'opacity','0');continue;}const {a,b}=v,p=relayEase(v.p),alpha=ease(clamp(v.p/.14))*(1-ease(clamp((v.p-.82)/.18))),c=curve(a,b,p),back=curve(a,b,relayEase(Math.max(0,v.p-.18))),mid=curve(a,b,relayEase(Math.max(0,v.p-.09)));n.g.setAttribute('opacity',String(alpha));const pending=v.from==='center'||v.from==='note',sc=overviewScenes[currentScene],family=effectFamily(sc,v.to.replace(/^(?:key|cue):/,''))||effectFamily(sc,v.from.replace(/^(?:key|cue):/,'')),color=v.warning?'#ff555e':family?effectFamilies[family].color:'#86f4df';const lightState=v.warning?'warning':pending?'pending':'active';if(n.g.dataset.lightState!==lightState||(n.g.dataset.effectFamily||'')!==family){n.g.dataset.lightState=lightState;setEffectFamily(n.g,family);writeAttr(n.tail,'stroke',color);writeAttr(n.halo,'fill',color);writeAttr(n.core,'fill',family?'#f8fcff':color);writeAttr(n.core,'stroke',color);n.tail.style.filter='drop-shadow(0 0 2px '+color+')';n.core.style.filter='drop-shadow(0 0 4px '+color+')';}n.tail.setAttribute('d','M'+back.x+' '+back.y+' Q'+mid.x+' '+mid.y+' '+c.x+' '+c.y);for(const dot of [n.halo,n.core]){dot.setAttribute('cx',c.x);dot.setAttribute('cy',c.y);}n.halo.setAttribute('r',String(6+alpha*5));}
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
const storageKeys=['energy','resources','cards'].map(id=>'limit:'+id);
const storageLinks=edges('note',...storageKeys);
function setNoteLight(kind,level){const card=activeCard.card,v=clamp(level).toFixed(3);writeAttr(card,'data-light-state',kind);if(card.style.getPropertyValue('--ae-note-light')!==v)card.style.setProperty('--ae-note-light',v);}
function setWarning(level){const v=clamp(level).toFixed(3);for(const id of ['damaged','empty']){const g=svg.querySelector('[data-module-example="'+id+'"]');if(g.dataset.warningLevel===v)continue;g.style.setProperty('--ae-warning',v);g.style.filter=level>0?'':'none';g.dataset.warningLevel=v;g.dataset.warningOn=String(level>.03);}}
// Only genuine cause/effect links. New independent actions originate at center;
// a reward light is copied from its own module while the physical token still moves from supply.
// Reading budget is deliberately conservative, not a measured population average.
const resultReadingMs=(copy,warning=false)=>Math.max(warning?3000:2500,Math.min(10000,600+Math.round(Array.from(copy.replace(/\s/g,'')).length*150)));
function buildOverview(){
 const pts={note:{x:210,y:650}};
 for(const tr of tracks){const p=point(trail(tr.id,0),0);pts[tr.id]={x:p.x,y:p.y};}
 for(const [id,xy] of Object.entries({e1:[351,367],e2:[351,367],e3:[351,367],ice:[351,367],credit:[351,367],card:[322,181],sustain:[342,530]})){const p=tokenPoint(id,xy);pts[id]={x:p[0],y:p[1]};}
 pts.score={x:65,y:239};pts.progress={x:progressPosition.x,y:progressPosition.fromY};
 const at=id=>pts[id]||relayPoint(id);
 let time=0;
 const scene=(label,phase,links,actions=[],options={})=>{
  const begin=time,warning=!!options.warning,ignition=720;pts.note={x:210,y:650};
  const initial=Array.from(new Set(links.map(([from,to])=>from==='note'?to:from))).map(to=>['note',to]);const start=begin+ignition,leadPlan=relayPlan(initial,at),leadEnd=start+planDuration(leadPlan);const downstream=links.filter(([from])=>from!=='note'),plan=relayPlan(downstream,at),end=leadEnd+planDuration(plan);
  const motionStart=end+(options.warning?720:recognitionHold);let finish=motionStart;
  if(initial.length)relayStages.push({start,end:leadEnd,edges:initial,plan:leadPlan,warning,holdUntil:downstream.length?leadEnd:motionStart});if(downstream.length)relayStages.push({start:leadEnd,end,edges:downstream,plan,warning,holdUntil:motionStart});
  const runActions=(list,atTime)=>{let done=atTime;
   for(const act of list){const [id,duration,...coords]=act;const a=atTime,b=a+duration;done=Math.max(done,b);
    if(overviewShips[id]){const i=overviewShips[id].length;overviewShips[id].push([a,b]);const p=point(trail(id,i),1);pts[id]={x:p.x,y:p.y};}
    else if(overviewTokens[id]){overviewTokens[id].push([a,b,...coords]);const p=tokenPoint(id,coords.slice(2));pts[id]={x:p[0],y:p[1]};}
    else {overviewGlows[id].push([a,b]);pts[id]=id==='score'?{x:88,y:239}:{x:progressPosition.x,y:progressPosition.toY};}
   }return done;
  };
  // Rewards stay on the board; only a copy of their light travels back to their own keyword.
  const rewardIds=new Set((overviewCopy[label]?.[2]||[]).filter(c=>c[2]==='reward').flatMap(c=>c[1].split(',')));
  const sendRewards=(list,landed,motionAt)=>{
   const ids=list.map(a=>a[0]).filter(id=>rewardIds.has(id));
   let done=landed;
   for(const [i,id] of ids.entries()){
    const start=landed+220+i*150,ms=relayTravel([[id,'note']],at),end=start+ms;
    const act=list.find(a=>a[0]===id);rewardRelays.push({id,moveStart:motionAt,landed:motionAt+act[1],start,end,label});done=Math.max(done,end);
   }
   return done;
  };
  finish=runActions(actions,motionStart);options.onFinish?.(finish);
  if(options.handoffs)for(const [piece,module] of options.handoffs){const a=finish,b=a+relayTravel([[piece,'m:'+module]],at);moduleHandoffs.push({piece,module,start:a,end:b,until:Infinity});overviewModules[module]=[b,Infinity];}
  let activationEnd=options.handoffs?Math.max(finish,...moduleHandoffs.filter(h=>h.start===finish).map(h=>h.end)):finish;
  // A single scene may contain ordered dependent effects. Each effect starts only after
  // the preceding token movement/handoff has finished, without a new narration or reading pause.
  for(const follow of options.followups||[]){
   const nextStart=activationEnd+250,nextPlan=relayPlan(follow.links,at),nextEnd=nextStart+planDuration(nextPlan),nextMotion=nextEnd+recognitionHold;
   relayStages.push({start:nextStart,end:nextEnd,edges:follow.links,plan:nextPlan,warning:!!follow.warning,holdUntil:nextMotion});
   const landed=runActions(follow.actions,nextMotion);activationEnd=sendRewards(follow.actions,landed,nextMotion);follow.onFinish?.(landed,activationEnd);
  }
  // A limit check is shown alongside independent return movements; it does not spend resources.
  if(options.showLimits&&options.concurrentLimits){
   const limitStart=motionStart+300,limitPlan=relayPlan(storageLinks,at),limitEnd=limitStart+planDuration(limitPlan);
   relayStages.push({start:limitStart,end:limitEnd,edges:storageLinks,plan:limitPlan,warning:true,holdUntil:limitEnd+recognitionHold});
   activationEnd=Math.max(activationEnd,limitEnd+recognitionHold);
  }
  if(options.activate)for(const m of options.activate)overviewModules[m]=[end,Infinity];
  if(options.complete)for(const m of options.complete)overviewModules[m][1]=activationEnd+350;
  const text=overviewCopy[label]?.[1]||'',typingMs=Math.max(360,Math.min(1150,Array.from(text).length*28)),resultAt=activationEnd+(phase===2?700:options.warning?400:400),readingHold=resultReadingMs(text,options.warning);time=resultAt+typingMs+readingHold;overviewScenes.push({begin,end:time,label,phase,warning,ignition,start,arrival:leadEnd,lightEnd:end,holdUntil:motionStart,resultAt,typingMs,readingHold,moduleFocus:options.moduleFocus||null,showLimits:!!options.showLimits,parallel:!!options.parallel});
  return {begin,start:motionStart,finish,end:time};
 };
 scene('① 핵심 모듈 배치 · 보상',1,edges('note','cruiser','fighter','transport'),[['cruiser',1550],['fighter',1550],['transport',1550]],{
  handoffs:[['cruiser','reactor'],['fighter','treasury'],['transport','repair']],
  followups:[{links:[...edges('m:reactor','e1','e2'),...edges('m:treasury','credit'),...edges('m:repair','science')],actions:[['e1',1450,351,367,48,530],['e2',1450,351,367,77,530],['credit',1450,351,367,151,530],['science',1250]]}],
  complete:['treasury','repair']
 });
 overviewPhase2=time;
 // Each module has its own activation, effect and reading pause.
 scene('② 산소 분출구 · 보상',1,edges('m:reactor','m:science'),[],{
  activate:['science'],moduleFocus:['reactor','science'],parallel:true,
  followups:[{links:edges('m:science','e3','ice','score'),actions:[['e3',1400,351,367,106,530],['ice',1400,351,367,183,530],['score',850]]}],
  complete:['reactor','science']
 });
 scene('② 설계자 · 카드 획득',1,edges('note','science'),[['science',1500]],{
  handoffs:[['science','architect']],moduleFocus:['architect'],parallel:true,
  followups:[{links:edges('m:architect','card'),actions:[['card',1400,322,181,246,530]]}],
  complete:['architect']
 });
 scene('② 세관 · 상업 진보',1,edges('note','e1'),[['e1',1400,48,530,289,480]],{
  handoffs:[['e1','customs']],moduleFocus:['customs'],parallel:true,onFinish:finish=>{overviewEnergyAt=finish;},
  followups:[{links:edges('m:customs','credit'),actions:[['credit',1350,151,530,351,367]],onFinish:(landed,feedbackEnd)=>{overviewCreditFade=feedbackEnd+200;}},{links:edges('m:customs','progress'),actions:[['progress',900]]}],
  complete:['customs']
 });
 scene('활성 불가 · 피해 / 빈 입력 위성',1,warningLinks,[],{warning:true});
 overviewPhase3=time;
 // One teaching scene, with independent physical movements and an overlapping red limit check.
 const ret=scene('③ 회수 · 정리',2,edges('note','cruiser','fighter','transport','science','e1','sustain'),[
  ['cruiser',1600],['fighter',1600],['transport',1600],['science',1600],
  ['e1',1450,289,480,340,367],['sustain',1450,342,530,382,181]
 ],{showLimits:true,concurrentLimits:true});
 for(const h of moduleHandoffs)h.until=ret.begin;
 overviewDamageAt=overviewShips.cruiser.at(-1)[1];
 overviewEnergyEnd=overviewTokens.e1.at(-1)[1];
 overviewEnd=time;overviewDuration=overviewEnd;
 // Chapters are navigation units; scenes remain focused, sequential teaching beats.
 const groups=[{name:'배치·보상',phase:1,from:0,to:0},{name:'산소',phase:1,from:1,to:1},{name:'설계자',phase:1,from:2,to:2},{name:'세관',phase:1,from:3,to:3},{name:'활성 불가',phase:1,from:4,to:4},{name:'회수·정리',phase:2,from:5,to:5}];
 for(const [index,g] of groups.entries()){const first=overviewScenes[g.from],last=overviewScenes[g.to];if(!first||!last)throw Error('Recall chapter mapping');recallChapters.push({...g,index,begin:first.begin,end:last.end});for(let i=g.from;i<=g.to;i++)overviewScenes[i].chapter=index;}
 for(const sc of overviewScenes){const times=new Map(),put=(id,at)=>{if(id==='note'||id==='center')return;if(sc.moduleFocus&&id.startsWith('m:')&&!sc.moduleFocus.includes(id.slice(2)))return;times.set(id,Math.min(times.get(id)??Infinity,at));};for(const st of relayStages){if(st.start<sc.begin||st.start>=sc.resultAt)continue;for(const edge of st.plan){put(edge.from,st.start);put(edge.to,st.start+edge.ms*.8);}}for(const h of moduleHandoffs){if(h.start<sc.begin||h.start>=sc.resultAt)continue;put(h.piece,h.start);put('m:'+h.module,h.end);}for(const entries of [overviewShips,overviewTokens,overviewGlows])for(const [id,legs] of Object.entries(entries))for(const [a] of legs)if(a>=sc.begin&&a<sc.resultAt)put(id,a);sc.focusTimes=times;}
 for(const sc of overviewScenes)buildKeywordChains(sc);
}
function overviewRelay(t){
 const events=relayStages.filter(e=>t>=e.start&&t<e.end).flatMap(e=>relayEvents(e.plan,t-e.start,e.warning));for(const h of moduleHandoffs)if(t>=h.start&&t<h.end)events.push({edges:[[h.piece,'m:'+h.module]],p:(t-h.start)/(h.end-h.start)});for(const r of rewardRelays)if(t>=r.start&&t<r.end)events.push({edges:[[r.id,'cue:'+r.id]],p:(t-r.start)/(r.end-r.start)});for(const r of keywordRelays)if(t>=r.start&&t<r.end)events.push({edges:[[r.from,r.to]],p:(t-r.start)/(r.end-r.start)});paintRelay(events);
 const scene=overviewScenes.findLast(x=>t>=x.begin);
 const stage=scene&&relayStages.find(e=>e.start===scene.start),pending=stage?.edges.some(x=>x[0]==='note');
 if(stage)recordRelayPlan(stage.plan);
 setNoteLight(scene?.warning?'warning':pending?'pending':'',pending&&t<scene.arrival?ease(clamp((t-scene.begin)/noteIgnition))*(1-ease(clamp((t-scene.start)/Math.max(1,scene.arrival-scene.start)))):0);
 // Warning illumination is driven by the same scene envelope in drawOverview.
 for(const stage of relayStages){if(t<stage.start||t>stage.holdUntil)continue;for(const edge of stage.plan){const p=clamp((t-stage.start)/edge.ms),n=focusNodeMap[edge.to];if(n)setGlow(n,p<1?ease(clamp((p-.75)/.25)):1);}}
 for(const h of moduleHandoffs)if(t>=h.start&&t<h.until)setGlow(focusNodeMap[h.piece],.85*(1-ease(clamp((t-h.start)/(h.end-h.start)))));
 root.dataset.relayArrival=String(scene?.arrival||0);root.dataset.motionStart=String(scene?.holdUntil||0);root.dataset.overviewScene=scene?.label||'';
}
function clearOverviewGlow(){hideRelay();setWarning(0);setNoteLight('',0);for(const g of overviewPieces){g.classList.remove('ae-overview-glow','ae-overview-bright');setGlow(g,0);}for(const box of Object.values(boxes))box.setAttribute('visibility','hidden')}
// Continuous envelope: anticipation, flowing movement, landing and overlapping focus handoff.
function glowEnvelope(a,b,t){const ramp=(x,y)=>ease(clamp((t-x)/(y-x)));const rise=ramp(a-1350,a-650);const travel=1-.70*ramp(a-200,a+Math.min(650,(b-a)*.55));const landing=.70*ramp(b-380,b+220);const tail=1-ramp(b+500,b+1750);return clamp(rise*(travel+landing)*tail);}
let pendingGlow=null;
function setGlow(node,v){if(pendingGlow){pendingGlow.set(node,v);return}applyGlow(node,v)}
function applyGlow(node,v){v=clamp(v);const value=v.toFixed(3);if(node.dataset.glowLevel===value)return;node.dataset.glowLevel=value;if(v===0){node.style.filter='brightness(.40)';node.classList.add('ae-continuous-glow');return;}node.style.removeProperty('filter');node.style.setProperty('--ae-focus-brightness',String(.40+.60*v));node.style.setProperty('--ae-glow-radius',(1+v*5.6).toFixed(2)+'px');node.style.setProperty('--ae-glow-alpha',Math.min(1,v*1.15).toFixed(3));node.style.setProperty('--ae-glow-core',Math.min(1,v*v*1.2).toFixed(3));node.classList.add('ae-continuous-glow');}
function overviewGlow(node,legs,t,shown=true){const id=node.dataset.piece||node.dataset.token||(node.hasAttribute('data-progress')?'progress':'score');setGlow(node,shown?Math.max(0,...legs.map(([a,b])=>{let v=glowEnvelope(a,b,t);if(t<a){const relay=relayStages.findLast(e=>e.end<=a&&a-e.end<1500&&e.edges.some(edge=>edge[1]===id));if(relay)v*=ease(clamp((t-relay.start)/(relay.end-relay.start)));}return v;})):0);}
// Phrase-level cues: only named pieces, actions and results are emphasized.
// Each key is the original relay target/source; no relationship inferred from proximity.
const effectFamilies={
 oxygen:{color:'#a4e5a0',rgb:'164,229,160',ids:['m:reactor','m:science','e3','ice','score']},
 architect:{color:'#a9ceff',rgb:'169,206,255',ids:['science','m:architect','card']},
 customs:{color:'#f3d18a',rgb:'243,209,138',ids:['e1','m:customs','credit','progress']}
};
const familyById=Object.fromEntries(Object.entries(effectFamilies).flatMap(([name,f])=>f.ids.map(id=>[id,name])));
// The existing parallel color styling also applies to single-module scenes; it does not schedule motion.
function effectFamily(scene,id){return scene?.parallel?familyById[id]||'':'';}
function setEffectFamily(node,name){if((node.dataset.effectFamily||'')===name)return;if(name){node.dataset.effectFamily=name;node.style.setProperty('--ae-family-color',effectFamilies[name].color);node.style.setProperty('--ae-family-rgb',effectFamilies[name].rgb);}else{delete node.dataset.effectFamily;node.style.removeProperty('--ae-family-color');node.style.removeProperty('--ae-family-rgb');}}
const overviewCopy={
 '① 핵심 모듈 배치 · 보상':['핵심 모듈 · 배치와 보상','함선으로 핵심 모듈을 활성화해 에너지 2개·크레딧 1개를 얻고 과학선을 수리합니다.',[['순양함','cruiser','source','reactor'],['주 반응로','m:reactor','module','reactor'],['에너지 2개','e1,e2','reward','reactor'],['전투기','fighter','source','treasury'],['재무부','m:treasury','module','treasury'],['크레딧 1개','credit','reward','treasury'],['수송선','transport','source','repair'],['조선공','m:repair','module','repair'],['과학선 수리','science','reward','repair']]],
 '② 산소 분출구 · 보상':['산소 분출구 · 활성화와 보상','주 반응로 사용으로 산소 분출구를 활성화합니다. 에너지 1개와 자기 도시마다 얼음 1개·승점 1점을 얻습니다.',[['주 반응로','m:reactor','source','oxygen'],['산소 분출구','m:science','module','oxygen'],['에너지 +1','e3','reward','oxygen'],['얼음 +1/도시','ice','reward','oxygen'],['승점 +1/도시','score','reward','oxygen']]],
 '② 설계자 · 카드 획득':['설계자 · 활성화와 카드','수리한 과학선을 설계자에 놓아 활성화하고 카드 1장을 뽑아 손에 넣습니다.',[['과학선','science','source','architect'],['설계자','m:architect','module','architect'],['카드 1장','card','reward','architect']]],
 '② 세관 · 상업 진보':['세관 · 활성화와 상업 진보','설계자와 같은 줄에 에너지 1개를 놓아 세관을 활성화합니다. 자원 1개(예시: 크레딧)를 지불하고 상업 진보 1칸 이동 후 칸 보너스를 확인합니다.',[['에너지','e1','source','customs'],['세관','m:customs','module','customs'],['자원 1개 지불','credit','reward','customs'],['상업 진보 +1','progress','reward','customs']]],
 '활성 불가 · 피해 / 빈 입력 위성':['활성 불가','피해·점유·빈 입력 위성 모듈은 활성화할 수 없습니다.',[['피해 모듈','w:damaged'],['빈 입력 슬롯','w:empty']]],
 '③ 회수 · 정리':['함선 회수 · 정리','함선 4기 회수·방패 피해 제거. 개발시설 수송선은 유지. 사용 에너지 반환·지속 카드 버림. 미사용 에너지와 새 카드는 유지하며 한도 초과 자원만 반환합니다.',[['함선 4기 회수','cruiser,fighter,transport,science'],['사용 에너지 반환','e1'],['지속 카드 버림','sustain'],['보관 한도','limit:energy,limit:resources,limit:cards']]]
};
// One continuous inline highlight, including spaces. The unread suffix reserves the final wrapping.
function prepareResultText(node,copy){
 const ink=el('span','ae-result-ink'),reserve=el('span','ae-result-unread',copy);
 node.append(ink,reserve);node.__resultChars=Array.from(copy);node.__resultInk=ink;node.__resultUnread=reserve;node.__resultCount=-1;
}
function paintResultText(node,count,glow){
 if(node.__resultCount!==count){node.__resultCount=count;const chars=node.__resultChars,shown=chars.slice(0,count).join(''),rest=chars.slice(count).join('');if(node.__resultInk.textContent!==shown)node.__resultInk.textContent=shown;if(node.__resultUnread.textContent!==rest)node.__resultUnread.textContent=rest;node.dataset.revealed=String(count);}
 const value=glow.toFixed(3);if(node.dataset.glow!==value){node.dataset.glow=value;node.style.setProperty('--ae-result-glow',value);}
}
function drawCueCopy(body,copy){body.replaceChildren();const words=el('span','ae-cue-words'),groups=new Map();for(const [label,key,role,group] of copy[2]||[]){const n=el('strong','ae-cue-word',label);n.dataset.cueKey=key;n.dataset.cueRole=role||'source';if(group){let box=groups.get(group);if(!box){box=el('span','ae-cue-chain');box.dataset.chain=group;groups.set(group,box);words.append(box);words.classList.add('ae-cue-chains');}if(box.children.length){const sep=el('span','ae-chain-arrow',role==='reward'&&box.lastElementChild?.dataset.cueRole==='reward'?'·':'›');sep.setAttribute('aria-hidden','true');box.append(sep);}n.dataset.cueGroup=group;box.append(n);}else words.append(n);}const context=el('span','ae-cue-context'),full=el('span','ae-result-reserve',copy[1]||''),typed=el('span','ae-result-typed');full.setAttribute('aria-hidden','true');typed.setAttribute('aria-hidden','true');context.setAttribute('aria-label',copy[1]||'');context.dataset.copy=copy[1]||'';prepareResultText(typed,copy[1]||'');context.append(full,typed);const footer=el('span','ae-result-footer'),next=el('button','ae-result-next','다음 ›');next.type='button';next.hidden=true;next.setAttribute('aria-label','다음 세부 단계');next.addEventListener('click',()=>{const scene=overviewScenes[currentScene];if(!scene||currentScene>=overviewScenes.length-1||(!reduced&&elapsedScene<scene.resultAt+scene.typingMs))return;const upcoming=overviewScenes[currentScene+1];if(reduced){seekSegment(currentScene+1);return}if(selectedEnd!==null&&upcoming.begin<selectedEnd){elapsedScene=upcoming.begin;paused=false;last=0;drawOverview(elapsedScene);sync();return}if(paused||selectedEnd!==null){if(upcoming.chapter!==scene.chapter){seekChapter(upcoming.chapter);return}selectedEnd=recallChapters[upcoming.chapter].end;paused=false;}elapsedScene=upcoming.begin;last=0;drawOverview(elapsedScene);sync()});footer.append(next);body.append(words,context,footer);}
// Automatic reading dwell uses one shared linear envelope for all linked highlights.
function sceneReadingLight(scene,t){const final=scene===overviewScenes.at(-1);if(reduced)return 1;if(!final&&((selectedEnd!==null&&selectedEnd<=scene.end)||(paused&&t>=scene.end-1)))return 1;return clamp(1-(t-scene.resultAt-scene.typingMs)/scene.readingHold);}
function sceneTargetLight(scene,t,id,reading){const chain=scene.chains?.find(c=>c.module===id);if(chain)return chainModuleLight(scene,chain,t,reading);const at=scene.focusTimes.get(id);if(at===undefined)return 0;return (reduced?1:ease(clamp((t-at)/280)))*reading;}
function buildKeywordChains(scene){
 const groups=new Map();
 for(const [label,key,role,group] of overviewCopy[scene.label]?.[2]||[]){if(!group)continue;const c=groups.get(group)||{group,rewards:[]};if(role==='source')c.source=key;else if(role==='module')c.module=key;else if(role==='reward')c.rewards.push(key.split(','));groups.set(group,c);}
 scene.chains=[...groups.values()];
 for(const c of scene.chains){
  const lead=relayStages.find(st=>st.start>=scene.begin&&st.start<scene.resultAt&&st.edges.some(([f,to])=>f==='note'&&to===c.source));
  const hand=moduleHandoffs.find(h=>h.start>=scene.begin&&h.start<scene.resultAt&&h.piece===c.source&&'m:'+h.module===c.module);
  const downstream=relayStages.find(st=>st.start>=scene.begin&&st.start<scene.resultAt&&st.edges.some(([f,to])=>f===c.source&&to===c.module));
  const edge=downstream?.plan.find(e=>e.from===c.source&&e.to===c.module);
  c.sourceAt=(lead?.start??scene.start)-300;c.transferAt=hand?.start??downstream?.start??scene.start;
  c.moduleAt=hand?.end??(downstream?downstream.start+edge.ms:scene.arrival);
  c.moduleRise=Math.max(c.transferAt,c.moduleAt-380);
  keywordRelays.push({from:'key:'+c.source,to:'key:'+c.module,start:c.transferAt,end:c.moduleAt,label:scene.label});
  c.results=c.rewards.map(keys=>{
   const rs=rewardRelays.filter(r=>r.label===scene.label&&keys.includes(r.id));
   const moveAt=Math.min(...rs.map(r=>r.moveStart));
   const leadReward=relayStages.find(st=>st.start>=c.transferAt&&st.start<moveAt&&st.edges.some(([f,to])=>f===c.module&&keys.includes(to)));
   // Land on the reward keyword as the actual reward starts moving, not far in advance.
   const start=Math.max(leadReward?.start??c.moduleAt,moveAt-400);
   const end=moveAt;
   const destination=keys[0];if(end>start)keywordRelays.push({from:'key:'+c.module,to:'cue:'+destination,start,end,label:scene.label});
   return {keys,rs,moveAt,start,end};
  });
 }
}
const ramp=(t,a,b)=>ease(clamp((t-a)/Math.max(1,b-a)));
function chainModuleLight(scene,c,t,reading){
 if(reduced)return 1;
 const rise=ramp(t,c.moduleRise,c.moduleAt+380);
 const first=c.results[0],fade=first?1-.38*ramp(t,first.end,first.end+650):1;
 return rise*fade*reading;
}
function chainKeywordLight(scene,c,role,keys,t,reading){
 if(reduced)return 1;
 if(role==='source')return ramp(t,c.sourceAt,c.sourceAt+300)*(1-ramp(t,c.transferAt,c.moduleAt+300))*reading;
 if(role==='module')return chainModuleLight(scene,c,t,reading);
 const q=c.results.find(q=>q.keys.some(id=>keys.includes(id)));if(!q)return 0;
 const intro=.70*ramp(t,q.end,q.end+250);
 // Each returned ray adds a brief second peak, including both energy tokens sharing one label.
 const echo=Math.max(0,...q.rs.map(r=>ramp(t,r.end,r.end+180)*(1-ramp(t,r.end+320,r.end+760))));
 const next=c.results[c.results.indexOf(q)+1],last=Math.max(...q.rs.map(r=>r.end));
 const fadeAt=Math.max(last+600,next?.start??scene.resultAt+scene.typingMs);
 return (intro+(1-intro)*echo)*(1-ramp(t,fadeAt,fadeAt+1450))*reading;
}
function setSceneLight(node,v){const val=clamp(v).toFixed(3);if(node.dataset.sceneLight===val)return;node.dataset.sceneLight=val;node.style.setProperty('--ae-scene-light',val);node.style.setProperty('--ae-scene-light-pct',(100*Number(val)).toFixed(1)+'%');node.style.setProperty('--ae-scene-text',v>.48?'#152630':'#748185');}
// Independent reward feedback, entirely driven by the playback clock (pause and seek safe).
function feedbackFor(scene,keys){return rewardRelays.filter(r=>r.label===scene.label&&keys.includes(r.id));}
function rewardKeywordLight(scene,t,keys,reading){
 const own=feedbackFor(scene,keys);if(!own.length)return 0;if(reduced)return 1;
 return Math.max(0,...own.map(r=>{
  const next=rewardRelays.find(q=>q.label===scene.label&&q.start>r.start&&!keys.includes(q.id));
  const fadeAt=Math.max(r.end+650,next?.start??scene.resultAt+scene.typingMs);
  return ease(clamp((t-r.end)/220))*(1-ease(clamp((t-fadeAt)/1450)))*reading;
 }));
}
function rewardBoardLight(scene,t,id,reading,base){
 const r=feedbackFor(scene,[id])[0];if(!r||t<r.landed||reduced)return base;
 return Math.max(.22*reading,(1-ease(clamp((t-r.end-180)/1250)))*reading);
}
function paintRewardKeyword(n,scene,t,reading,override=null){
 const keys=n.dataset.cueKey.split(','),family=effectFamily(scene,keys[0]),light=override===null?rewardKeywordLight(scene,t,keys,reading):override,color=family?effectFamilies[family].color:'#86f4df',rgb=family?effectFamilies[family].rgb:'134,244,223';
 setEffectFamily(n,family);n.classList.remove('cue-lit');n.dataset.rewardLight=light.toFixed(3);
 n.style.color='color-mix(in srgb,#a9b8bb,'+color+' '+(light*100).toFixed(1)+'%)';
 n.style.borderColor='color-mix(in srgb,#374b48,'+color+' '+(light*100).toFixed(1)+'%)';
 n.style.background='rgba('+rgb+','+(.11*light).toFixed(3)+')';
 n.style.boxShadow='0 0 '+(6*light).toFixed(2)+'px rgba('+rgb+','+(.55*light).toFixed(3)+')';
 n.style.textShadow='0 0 '+(3*light).toFixed(2)+'px rgba('+rgb+','+(.5*light).toFixed(3)+')';
}
function revealCue(scene,t,reading){
 const card=activeCard.card,dt=t-scene.begin,title=activeCard.sub,words=activeCard.body.querySelectorAll('.ae-cue-word'),alpha=(start,duration)=>reduced?1:ease(clamp((dt-start)/duration));
 title.style.setProperty('--ae-cue-opacity',String(.55+.45*reading));
 for(const [i,n] of [...words].entries()){const enter=n.dataset.cueGroup||scene.showLimits?100:100+i*100;const flash=ease(clamp((dt-enter-130)/110))*(1-ease(clamp((dt-enter-300)/170)));n.style.setProperty('--ae-cue-opacity',String(alpha(enter,150)*(.55+.45*reading)));n.style.setProperty('--ae-cue-flash',String(reduced?0:flash));n.classList.toggle('cue-lit',!reduced&&dt>=enter&&t<scene.arrival);if(n.dataset.cueGroup){const c=scene.chains.find(c=>c.group===n.dataset.cueGroup);const light=chainKeywordLight(scene,c,n.dataset.cueRole,n.dataset.cueKey.split(','),t,reading);paintRewardKeyword(n,scene,t,reading,light);continue;}if(n.dataset.cueRole==='reward'){paintRewardKeyword(n,scene,t,reading);continue;}if(scene.showLimits&&!n.dataset.cueKey.startsWith('limit:')){const light=(reduced?1:ramp(t,scene.start-300,scene.start))*reading;paintRewardKeyword(n,scene,t,reading,light);continue;}if(n.dataset.cueKey.startsWith('limit:')){const st=relayStages.find(x=>x.start>=scene.begin&&x.start<scene.resultAt&&x.edges.some(([,to])=>to.startsWith('limit:')));const red=st?(reduced?1:ease(clamp((t-st.start+300)/300))*reading):0;n.style.color='color-mix(in srgb,#87969a,#ffadb2 '+(red*100).toFixed(1)+'%)';n.style.borderColor='color-mix(in srgb,#374b48,#ff555e '+(red*100).toFixed(1)+'%)';n.style.background='rgba(255,85,94,'+(.12*red).toFixed(3)+')';n.style.boxShadow='0 0 '+(6*red).toFixed(2)+'px rgba(255,85,94,'+(.55*red).toFixed(3)+')';n.style.textShadow='0 0 '+(3*red).toFixed(2)+'px rgba(255,85,94,'+(.45*red).toFixed(3)+')';}if(scene.parallel){const keys=n.dataset.cueKey.split(','),family=effectFamily(scene,keys[0]);setEffectFamily(n,family);const light=Math.max(0,...keys.map(id=>sceneTargetLight(scene,t,id,reading)),flash*reading);n.style.setProperty('--ae-family-light',light.toFixed(3));n.style.setProperty('--ae-family-light-pct',(light*100).toFixed(1)+'%');}}
 const context=activeCard.body.querySelector('.ae-cue-context');if(context){const started=reduced||t>=scene.resultAt,chars=Array.from(context.dataset.copy||''),count=reduced?chars.length:Math.floor(clamp((t-scene.resultAt)/scene.typingMs)*chars.length);context.style.setProperty('--ae-cue-opacity',started?'1':'0');const level=reading.toFixed(3);if(context.dataset.resultLight!==level){context.dataset.resultLight=level;context.style.setProperty('--ae-result-light',level);context.style.setProperty('--ae-result-light-pct',(Number(level)*100).toFixed(1)+'%');context.style.setProperty('--ae-result-reading-ink',reading>=.46?'#152629':'#e3ecec');}paintResultText(context.querySelector('.ae-result-typed'),count,reduced?0:clamp((t-scene.resultAt)/180)*(1-ease(clamp((t-scene.resultAt-scene.typingMs)/360))));context.dataset.typing=String(started&&count<chars.length);context.setAttribute('aria-hidden',String(!started));}
 const next=activeCard.body.querySelector('.ae-result-next'),ready=(reduced||t>=scene.resultAt+scene.typingMs)&&currentScene<overviewScenes.length-1;if(next){if(next.hidden===ready)next.hidden=!ready;const auto=!reduced&&(selectedEnd===null||selectedEnd>scene.end)&&!(paused&&t>=scene.end-1);next.style.setProperty('--ae-next-opacity',String(auto?Math.max(.06,reading):1));next.dataset.autoAdvance=String(auto);}root.dataset.readingHold=String(scene.readingHold);card.dataset.reading=String(t>=scene.resultAt||reduced);root.dataset.cuePart=t<scene.start?'text':t<scene.lightEnd?'light':t<scene.resultAt?'action':t<scene.resultAt+scene.typingMs?'result':'hold';
}
function showUnifiedScene(scene,index){if(currentScene===index)return;currentScene=index;const phase=scene.phase;activePhase=phase;if(cleanupDetail)cleanupDetail.hidden=phase!==2;if(moreDetail)moreDetail.textContent=phase===2?'함선 회수 상세 규칙 ›':'현재 단계 상세 규칙 ›';activeCard=phaseCards[phase-1];stepbar.dataset.activePhase=String(phase);for(let i=0;i<phaseCards.length;i++){const {card,sub,body}=phaseCards[i],active=i===phase-1;card.classList.toggle('active',active);card.classList.toggle('past',i<phase-1);writeAttr(card,'aria-current',active?'step':'false');writeAttr(card,'data-warning',active&&scene.warning?'true':'false');writeAttr(card,'data-light-state','');card.style.setProperty('--ae-note-light','0');const copy=active?(overviewCopy[scene.label]||[scene.label,'',[]]):[i<phase-1?'완료':'','',[]];writeText(sub,copy[0]);sub.hidden=!copy[0];if(active)drawCueCopy(body,copy);else body.replaceChildren();body.hidden=!active;card.hidden=!active;}
for(let i=0;i<segmentButtons.length;i++){const b=segmentButtons[i];b.classList.toggle('current',i===scene.chapter);b.classList.toggle('past',i<scene.chapter);writeAttr(b,'aria-current',i===scene.chapter?'step':'false')}
root.dataset.parallelEffects=String(!!scene.parallel);root.dataset.chapterIndex=String(scene.chapter);root.dataset.chapterCount=String(recallChapters.length);root.dataset.chapterBeat=String(index-recallChapters[scene.chapter].from+1);root.dataset.chapterBeats=String(recallChapters[scene.chapter].to-recallChapters[scene.chapter].from+1);
root.dataset.phase=String(phase);root.dataset.stepIndex=String(index);root.dataset.stepCount=String(overviewScenes.length);root.dataset.focusEffect=activeCard.sub.textContent;layoutDirty=true;updateRelayGeometry()}
function setupSegments(){for(const g of recallChapters){const b=el('button','ae-unified-segment',g.name);b.type='button';b.dataset.segment=String(g.index);b.dataset.phase=String(g.phase);b.dataset.warning=String(g.name==='활성 불가');b.title=g.name;b.setAttribute('aria-label',g.name+' 전체 재생');b.addEventListener('click',()=>seekChapter(g.index));segments.append(b);segmentButtons.push(b)}}
function drawOverview(clock){
 const t=Math.min(clock,overviewDuration),gap=clock>=overviewDuration;
 const sceneIndex=Math.max(0,overviewScenes.findLastIndex(x=>t>=x.begin)),scene=overviewScenes[sceneIndex],phase=scene.phase;
 // Overview is not a rules execution engine: parallel visuals summarize the legal detailed example.
 mode='unified';root.dataset.mode=mode;root.dataset.overviewClock=String(Math.round(clock));root.dataset.overviewPhase=String(phase);root.dataset.overviewCycle=String(Math.floor(overviewCycles));root.dataset.readingPart=gap?'gap':'overview';root.dataset.phase=String(phase);root.dataset.beat=String(sceneIndex);root.dataset.time=String(Math.round(t));root.dataset.playTime=String(Math.round(t));root.dataset.focusModule='';root.dataset.focusKind='unified';root.dataset.focusTarget='';
 if(renderMode!=='unified'){clearOverviewGlow();renderMode='unified';}
 pendingGlow=new Map();
 const reading=sceneReadingLight(scene,t);root.dataset.readingLight=reading.toFixed(3);showUnifiedScene(scene,sceneIndex);revealCue(scene,t,reading);let count=0;
 for(const tr of tracks){const legs=overviewShips[tr.id];let p;for(let i=0;i<legs.length;i++){const [a,b]=legs[i],path=trail(tr.id,i);writeAttr(path,'opacity',String(.4*ease(clamp((t-a)/280))* (1-ease(clamp((t-b+180)/450)))));if(!p||t>=a)p=point(path,(t-a)/(b-a));}const g=focusNodeMap[tr.id];writeAttr(g,'transform','translate('+p.x+' '+p.y+')');overviewGlow(g,legs,t);if(tr.id==='cruiser'){const sh=svg.querySelector('[data-shield]');writeAttr(sh,'transform','translate('+p.x+' '+p.y+')');writeAttr(sh,'opacity',String(1-clamp((t-overviewDamageAt)/640)));}if(t>=legs.at(-1)[1])count++;}
 for(const [id,legs] of Object.entries(overviewTokens)){let leg=legs[0];for(const l of legs)if(t>=l[0])leg=l;const [a,b,x,y,X,Y]=leg;const alpha=(id==='sustain'?1:ease(clamp((t-(legs[0][0]-1350))/350)))*(id==='credit'?1-ease(clamp((t-overviewCreditFade)/500)):1);move(id,[x,y],[X,Y],a,b,t,alpha>0,alpha);const g=focusNodeMap[id];overviewGlow(g,legs,t,alpha>0);}
 const returnLight=scene.phase===2?(reduced?1:ease(clamp((t-scene.holdUntil)/280)))*reading:0;const bayArea=svg.querySelector('[data-vector-launch]'),station=svg.querySelector('[data-zone=station]');for(const n of [bayArea,station]){n.classList.toggle('ae-area-lit',returnLight>.001);setSceneLight(n,returnLight);}const marker=focusNodeMap.progress;writeAttr(marker,'transform','translate('+progressPosition.x+' '+(progressPosition.fromY+(progressPosition.toY-progressPosition.fromY)*ease(clamp((t-overviewGlows.progress[0][0])/(overviewGlows.progress[0][1]-overviewGlows.progress[0][0]))))+')');overviewGlow(marker,overviewGlows.progress,t);const commerce=svg.querySelector('[data-track="상업"]'),commerceLight=sceneTargetLight(scene,t,'progress',reading);commerce.classList.toggle('ae-cue-result',commerceLight>.001);setSceneLight(commerce,commerceLight);setEffectFamily(commerce,effectFamily(scene,'progress'));
 const score=focusNodeMap.score;writeAttr(score,'transform','translate('+(65+23*ease(clamp((t-overviewGlows.score[0][0])/(overviewGlows.score[0][1]-overviewGlows.score[0][0]))))+' 239)');overviewGlow(score,overviewGlows.score,t);
 for(const [id,m] of Object.entries(marks)){const [a,b]=overviewModules[id],state=t<a?'idle':t<b?'current':'used',key='m:'+id;
 const light=sceneTargetLight(scene,t,key,reading),lit=light>.001;
 if(m.group.dataset.moduleState!==state)m.group.dataset.moduleState=state;
 m.group.classList.toggle('ae-cue-current',lit);m.group.classList.toggle('ae-cue-used',state==='used'&&!lit);m.group.classList.remove('ae-cue-primary');setSceneLight(m.group,light);const family=effectFamily(scene,key);setEffectFamily(m.group,family);writeAttr(m.ring,'stroke',family?effectFamilies[family].color:'#86f4df');writeAttr(m.ring,'opacity',light.toFixed(3));writeAttr(m.ring,'visibility',lit?'visible':'hidden');writeAttr(m.check,'visibility',state==='used'?'visible':'hidden');}

 const limits=svg.querySelector('[data-storage-limits]');const limitStage=scene.showLimits?relayStages.find(st=>st.start>=scene.begin&&st.start<scene.resultAt&&st.edges.some(([,to])=>to.startsWith('limit:'))):null;const limitAlpha=limitStage?(reduced?1:ease(clamp((t-limitStage.start)/240))*reading):0;
 writeAttr(limits,'opacity',limitAlpha.toFixed(3));writeAttr(limits,'visibility',limitAlpha>.001?'visible':'hidden');root.dataset.storageLimits=limitAlpha>.001?'visible':'hidden';
 for(const key of storageKeys){const n=svg.querySelector('[data-limit="'+key.slice(6)+'"]'),edge=limitStage?.plan.find(e=>e.to===key),light=edge?(reduced?1:ease(clamp((t-limitStage.start-edge.ms*.8)/240))*reading):0;writeAttr(n,'opacity',String(.22+.78*light));n.style.fill=light>.5?'#ffb0b7':'#ff8389';n.style.filter='drop-shadow(0 0 '+(1+4*light).toFixed(2)+'px rgba(255,85,94,'+(.2+.65*light).toFixed(2)+'))';}
 overviewRelay(t);for(const [id,node] of Object.entries(focusNodeMap)){const own=sceneTargetLight(scene,t,id,reading);setEffectFamily(node,effectFamily(scene,id));setGlow(node,rewardBoardLight(scene,t,id,reading,own));}const warningLight=scene.warning?Math.min(sceneTargetLight(scene,t,'w:damaged',reading),sceneTargetLight(scene,t,'w:empty',reading)):0;setWarning(warningLight);for(const id of ['damaged','empty'])setSceneLight(svg.querySelector('[data-module-example="'+id+'"]'),warningLight);const glowFrame=pendingGlow;pendingGlow=null;for(const [node,value] of glowFrame)applyGlow(node,value);root.dataset.returned=String(count);root.dataset.energyUsed=t>=overviewEnergyAt&&t<overviewEnergyEnd?'1':'0';root.dataset.damage=t>=overviewDamageAt+640?'removed':'present';
 const chapter=recallChapters[scene.chapter];playhead.style.left=((scene.chapter+clamp((t-chapter.begin)/Math.max(1,chapter.end-chapter.begin)))/recallChapters.length*100).toFixed(3)+'%';
}
let overviewCycles=0,assetsReady=false,assetsPreparing=false;
// Keep the first scene visible while its SVG raster assets are decoded. No delay on cached assets, and never block on a failed image.
function preparePlaybackAssets(){if(assetsPreparing)return;assetsPreparing=true;const urls=[...new Set([...svg.querySelectorAll('image[href]')].map(n=>n.getAttribute('href')).filter(Boolean))];const images=urls.map(url=>{const im=new Image();im.src=url;return im});const loaded=Promise.allSettled(images.map(im=>typeof im.decode==='function'?im.decode():im.complete?Promise.resolve():new Promise(resolve=>{im.onload=im.onerror=resolve})));let timeout;const bound=new Promise(resolve=>{timeout=setTimeout(resolve,900)});Promise.race([loaded,bound]).then(()=>{clearTimeout(timeout);requestAnimationFrame(()=>{assetsReady=true;sync()})})}
function eligible(){const modal=document.querySelector('dialog[open]');return root.isConnected&&!root.closest('dialog:not([open])')&&!root.closest('[hidden]')&&(!modal||modal.contains(root))&&visible&&!document.hidden&&assetsReady&&!paused&&!reduced}
function setStatus(){const running=eligible();root.dataset.playing=String(running);writeAttr(pauseIcon,'visibility',running?'visible':'hidden');writeAttr(triangleIcon,'visibility',running?'hidden':'visible');writeAttr(play,'aria-label',running?'일시정지':'재생');writeAttr(screen,'aria-pressed',String(!running))}
function sync(){if(eligible()){if(!raf)raf=requestAnimationFrame(tick)}else if(raf){cancelAnimationFrame(raf);raf=0;last=0}setStatus()}
function tick(now){raf=0;if(!eligible()){sync();return}if(last)elapsedScene+=Math.min(80,Math.max(0,now-last));last=now;
if(selectedEnd!==null&&elapsedScene>=selectedEnd){elapsedScene=Math.max(0,selectedEnd-1);selectedEnd=null;paused=true;drawOverview(elapsedScene);last=0;setStatus();return}
if(elapsedScene>=overviewDuration){elapsedScene=overviewDuration;overviewCycles++;paused=true;drawOverview(elapsedScene);last=0;setStatus();return}
drawOverview(elapsedScene);raf=requestAnimationFrame(tick)}
function seekSegment(index){const scene=overviewScenes[index];if(!scene)return;selectedEnd=scene.end;elapsedScene=reduced?Math.max(scene.begin,scene.end-1):scene.begin;last=0;paused=reduced;drawOverview(elapsedScene);sync()}
function seekChapter(index){const g=recallChapters[index];if(!g)return;if(reduced){seekSegment(g.from);return}selectedEnd=g.end;elapsedScene=g.begin;last=0;paused=false;drawOverview(elapsedScene);sync()}
function seekPhase(phase){const index=overviewScenes.findIndex(s=>s.phase===phase);if(index<0)return;seekSegment(index);if(!reduced)selectedEnd=overviewScenes.filter(s=>s.phase===phase).at(-1).end}
function togglePlayback(){if(reduced){seekSegment((currentScene+1)%overviewScenes.length);return}if(paused){if(elapsedScene>=overviewDuration-1){elapsedScene=0;currentScene=-1}selectedEnd=null;paused=false;last=0;drawOverview(elapsedScene)}else{paused=true;last=0}sync()}
screen.onclick=togglePlayback;screen.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();togglePlayback()}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seekSegment(clamp(currentScene+(e.key==='ArrowLeft'?-1:1),0,overviewScenes.length-1))}};
const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.15});
const resizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(()=>{layoutDirty=true;updateRelayGeometry()}):null;const controller={refresh(){if(root.isConnected&&!observed){observed=true;io.observe(screen);resizeObserver?.observe(stageWrap);resizeObserver?.observe(stepbar);resizeObserver?.observe(svg);layoutDirty=true;updateRelayGeometry()}else if(!root.isConnected&&observed){observed=false;visible=false;io.unobserve(screen);resizeObserver?.disconnect()}sync()}};root.__filmController=controller;
const sources=el('details','ae-recall-sources'),sourceTitle=el('summary','','규칙 근거');sources.append(sourceTitle,el('p','native-source','기본판 p.12–13, 16, 19, 23 · 공식 부록 p.19 세관 · p.20 산소 분출구'));let moreDetail=null,cleanupDetail=null;if(openDetail){moreDetail=button('현재 단계 상세 규칙 ›',()=>openDetail('B08-0'+activePhase));cleanupDetail=button('정리 상세 규칙 ›',()=>openDetail('B08-03'));moreDetail.className=cleanupDetail.className='ae-unified-rule-button';cleanupDetail.hidden=true;sources.append(moreDetail,cleanupDetail)}const motionStyle=el('style');motionStyle.textContent="/* v99: local scoped motion/keyword styling travels with the film, independent of cached stylesheet versions. */\n.ae-full-recall[data-motion-version=\"99\"] .ae-cue-chains{display:flex;flex-direction:column;gap:2px;align-items:flex-start}\n.ae-full-recall[data-motion-version=\"99\"] .ae-cue-chain{display:flex;flex-wrap:wrap;align-items:center;gap:2px;max-width:100%;padding:1px 3px;border:1px solid #40565a;border-radius:5px;background:#10191d;box-sizing:border-box}\n.ae-full-recall[data-motion-version=\"99\"] .ae-cue-chain .ae-cue-word{font-size:11.5px;line-height:1.2;padding:0 2px;border:0;border-radius:3px;white-space:nowrap}\n.ae-full-recall[data-motion-version=\"99\"] .ae-chain-arrow{color:#7b9094;font-size:11px;line-height:1;padding:0 1px;user-select:none}\n.ae-full-recall[data-motion-version=\"99\"] .ae-unified-stage .ae-unified-phase.active{height:164px;min-height:164px;max-height:164px}\n@media(max-width:350px){.ae-full-recall[data-motion-version=\"99\"] .ae-unified-stage .ae-unified-phase.active{height:170px;min-height:170px;max-height:170px}}\n.ae-full-recall[data-motion-version=\"99\"] .ae-film-screen svg [data-module-tile][data-scene-light]>rect:first-child{\nfill:color-mix(in srgb,#11191d,#dcebe6 var(--ae-scene-light-pct,0%))!important;stroke:color-mix(in srgb,#46494c,var(--ae-family-color,#86f4df) var(--ae-scene-light-pct,0%))!important;stroke-opacity:calc(.48 + .52 * var(--ae-scene-light,0))!important;transition:none!important}\n.ae-full-recall[data-motion-version=\"99\"][data-parallel-effects=true] .ae-film-screen svg [data-module-tile][data-effect-family][data-scene-light]>rect:first-child{fill:color-mix(in srgb,#11191d,color-mix(in srgb,#e2e9e8 68%,var(--ae-family-color)) var(--ae-scene-light-pct,0%))!important;stroke:color-mix(in srgb,#46494c,var(--ae-family-color) var(--ae-scene-light-pct,0%))!important}\n.ae-full-recall[data-motion-version=\"99\"] .ae-film-screen svg [data-module-tile][data-scene-light]>text{fill:color-mix(in srgb,#748185,#152630 var(--ae-scene-light-pct,0%))!important;transition:none!important}\n.ae-full-recall[data-motion-version=\"99\"] .ae-film-screen svg [data-module-tile][data-scene-light] [data-module-art]{filter:brightness(calc(.42 + .58 * var(--ae-scene-light,0))) saturate(calc(.6 + .4 * var(--ae-scene-light,0)));transition:none!important}\n.ae-full-recall[data-motion-version=\"99\"] .ae-film-screen svg [data-module-tile][data-scene-light] [data-ship-berth]{fill:color-mix(in srgb,#111c23,#d2dedf var(--ae-scene-light-pct,0%));stroke:color-mix(in srgb,#343d40,#62787d var(--ae-scene-light-pct,0%));transition:none!important}";root.append(motionStyle,stageWrap,sources);buildOverview();setupSegments();root.dataset.motionVersion='99';root.dataset.overviewDuration=String(overviewDuration);root.dataset.overviewGap='0';drawOverview(0);watchScene(controller);if(reduced){paused=true;setStatus()}else preparePlaybackAssets();return root}

globalThis.AE_RETURN_FILM=Object.freeze({render,renderFull});
})();
