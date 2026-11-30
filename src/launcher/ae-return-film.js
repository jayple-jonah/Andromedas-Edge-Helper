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
function loopScene(root,screen,duration,draw,{chapters=[],speed=1}={}){let t=0,raf=0,last=0,visible=false,userPaused=false,attached=false,observed=false;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const gap=1600;const label=el('span','ae-film-touch-label');screen.append(label);screen.tabIndex=0;screen.setAttribute('role','button');screen.setAttribute('aria-label','시연 화면: 누르면 정지 또는 재개');function state(){root.dataset.playing=String(!userPaused&&visible&&attached&&!document.hidden&&!reduced);const msg=reduced?'터치 · 다음 장면':userPaused?'Ⅱ 일시정지 · 터치하여 재개':'터치 · 일시정지';if(label.textContent!==msg)label.textContent=msg;screen.setAttribute('aria-pressed',String(userPaused))}function stop(){cancelAnimationFrame(raf);raf=0;last=0;state()}function isActive(){const modal=document.querySelector('dialog[open]');return root.isConnected&&!root.closest('dialog:not([open])')&&!root.closest('[hidden]')&&(!modal||modal.contains(root))}function sync(){attached=isActive();if(attached&&visible&&!document.hidden&&!userPaused&&!reduced){if(!raf)raf=requestAnimationFrame(tick)}else stop();state()}function tick(now){raf=0;if(!isActive()||!visible||document.hidden||userPaused){sync();return}if(last)t+=Math.min(now-last,80)*speed;last=now;if(t>=duration+gap)t=0;draw(Math.min(t,duration));raf=requestAnimationFrame(tick)}function toggle(){if(reduced){const next=chapters.find(v=>v>t+1);t=next??0;draw(t);return}userPaused=!userPaused;sync()}screen.onclick=toggle;screen.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle()}};const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.15});const controller={refresh(){if(root.isConnected&&!observed){observed=true;io.observe(screen)}else if(!root.isConnected&&observed){observed=false;visible=false;io.unobserve(screen)}sync()}};root.__filmController=controller;draw(0);watchScene(controller);state();return {pause:()=>{userPaused=true;sync()}}}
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
function renderFull(openDetail=null){const root=el('section','ae-film ae-full-recall');root.dataset.film='full-recall';const screen=el('div','ae-film-screen');const tmax=20700;
const tracks=[
{id:'cruiser',type:'cruiser',legs:[[1000,2000,'M77 77 C124 135 123 244 158 351'],[14200,15000,'M158 351 Q110 263 343 267']]},
{id:'fighter',type:'fighter',legs:[[3700,4650,'M151 124 C160 208 70 287 158 433'],[15000,15800,'M158 433 Q165 346 169 267']]},
{id:'transport',type:'transport',legs:[[7100,8050,'M348 115 C380 220 125 305 158 392'],[15800,16600,'M158 392 Q50 320 82 267']]},
{id:'science',type:'science',legs:[[8200,9100,'M348 65 Q370 90 348 115'],[9700,10600,'M348 115 C275 240 125 390 158 474'],[16600,17400,'M158 474 Q205 406 256 267']]}];
const stages=[
 [
  0,
  1,
  "회수 시작",
  "발사 구역이 비어 회수합니다. 모듈은 원하는 순서로 사용합니다.",
  null,
  "발사 구역 비어 있음",
  [
   "launch"
  ],
  []
 ],
 [
  1000,
  1,
  "주 반응로",
  "지도 함선을 주 반응로에 놓아 활성화합니다.",
  "reactor",
  "함선 배치",
  [],
  [
   "cruiser"
  ]
 ],
 [
  2000,
  1,
  "주 반응로",
  "주 반응로 효과로 공급처에서 에너지 2개를 얻습니다.",
  "reactor",
  "에너지 +2",
  [
   "supply",
   "energy"
  ],
  [
   "e1",
   "e2"
  ]
 ],
 [
  2900,
  1,
  "산소 분출구",
  "과학 모듈을 선택 활성화합니다. 에너지 1개와 자기 도시당 얼음 1개·승점 1점을 얻습니다.",
  "science",
  "에너지 +1 · 도시 보상",
  [
   "city",
   "energy",
   "resource",
   "vp"
  ],
  [
   "e3",
   "ice"
  ]
 ],
 [
  3700,
  1,
  "재무부",
  "지도 함선을 재무부에 놓아 활성화합니다.",
  "treasury",
  "함선 배치",
  [],
  [
   "fighter"
  ]
 ],
 [
  4650,
  1,
  "재무부",
  "재무부 효과로 크레딧 1개를 얻습니다.",
  "treasury",
  "크레딧 +1",
  [
   "supply",
   "resource"
  ],
  [
   "credit"
  ]
 ],
 [
  5200,
  1,
  "자원 확보",
  "획득한 자원을 이후 모듈 비용에 사용할 수 있습니다.",
  null,
  "자원 보관",
  [
   "resource"
  ],
  []
 ],
 [
  7100,
  1,
  "조선공",
  "수리 바지선의 함선을 조선공에 놓고 수리를 선택합니다.",
  "repair",
  "함선 배치",
  [
   "barge"
  ],
  [
   "transport"
  ]
 ],
 [
  8200,
  1,
  "조선공",
  "수리 효과로 폐기장 위쪽 과학선을 수리 바지선에 옮깁니다.",
  "repair",
  "수리 1회",
  [
   "scrap",
   "barge"
  ],
  [
   "science"
  ]
 ],
 [
  9700,
  1,
  "설계자",
  "방금 수리한 함선으로 설계자를 활성화합니다.",
  "architect",
  "함선 배치",
  [
   "barge"
  ],
  [
   "science"
  ]
 ],
 [
  10600,
  1,
  "설계자",
  "설계자 효과 중 개발 대신 전술 카드 1장 획득을 선택합니다.",
  "architect",
  "전술 카드 +1",
  [
   "deck",
   "hand"
  ],
  [
   "card"
  ]
 ],
 [
  11500,
  1,
  "세관",
  "설계자에 함선을 놓았으므로 같은 문명 줄의 세관을 에너지로 활성화합니다.",
  "customs",
  "에너지 1 사용",
  [
   "energy"
  ],
  [
   "e1"
  ]
 ],
 [
  12500,
  1,
  "세관",
  "크레딧 1개를 지불해 상업 진보 트랙 1칸 전진. 칸 보너스가 있으면 처리합니다.",
  "customs",
  "크레딧 1 → 상업 진보 +1",
  [
   "resource",
   "commerce"
  ],
  [
   "credit"
  ]
 ],
 [
  13500,
  1,
  "활성화 종료",
  "필요한 모듈을 사용했습니다. 피해·점유·빈 입력 모듈은 활성화 불가.",
  null,
  "사용 완료",
  [],
  []
 ],
 [
  14200,
  2,
  "모든 함선 회수",
  "모듈 위·지도·폐기장의 자기 함선을 발사 구역으로 돌려놓습니다.",
  null,
  "함선 4기 복귀",
  [
   "launch"
  ],
  []
 ],
 [
  17400,
  2,
  "방패 피해 제거",
  "방패 함선의 피해를 제거합니다. 개발시설의 수송선은 유지됩니다.",
  null,
  "방패 피해 제거",
  [
   "cruiserBay",
   "city"
  ],
  [
   "cruiser"
  ]
 ],
 [
  18400,
  3,
  "사용 에너지 정리",
  "모듈 위에 사용한 에너지를 공급처로 반환합니다. 미사용 에너지는 유지합니다.",
  null,
  "에너지 반환",
  [
   "customs",
   "supply"
  ],
  [
   "e1"
  ]
 ],
 [
  18900,
  3,
  "지속 카드 정리",
  "지속 전술 카드를 버림 더미로 옮깁니다.",
  null,
  "지속 카드 버리기",
  [
   "sustained",
   "discard"
  ],
  [
   "sustain"
  ]
 ],
 [
  19700,
  3,
  "회수 완료",
  "함선 4기 복귀 · 미사용 에너지 2개·얼음 1개·승점 1점·새 전술 카드 유지.",
  null,
  "회수 완료",
  [
   "launch"
  ],
  []
 ]
];
const mod=(x,y,name,sub,color,id)=>'<g data-module="'+id+'"><rect x="'+x+'" y="'+y+'" width="138" height="36" rx="4" fill="#101d24" stroke="'+color+'" stroke-width="1.4"/><path d="M'+(x+4)+' '+(y+2)+'H'+(x+134)+'" stroke="'+color+'" stroke-width="4"/><text x="'+(x+7)+'" y="'+(y+14)+'" class="film-small">'+name+'</text><text x="'+(x+7)+'" y="'+(y+29)+'" class="film-mini">'+sub+'</text><circle cx="'+(x+108)+'" cy="'+(y+21)+'" r="14" fill="#24363d" stroke="'+color+'" stroke-dasharray="2 2"/></g>';
const tokenArt=(id,type)=>'<g data-token="'+id+'">'+(type==='energy'?'<path d="M-10 -11H10L12 -7V9L8 12H-8L-12 8V-7Z" fill="#57bf58" stroke="#d8ffd4" stroke-width="1.3"/><path d="M2 -8 -5 2H0L-3 8 7 -3H2Z" fill="#173b25"/>':type==='ice'?'<path d="M-10 -7 -2 -12 9 -9 12 3 6 11 -8 10 -12 2Z" fill="#82cbe8" stroke="#d9f8ff" stroke-width="1.4"/><path d="M-8 -6 5 -4 8 7M5 -4 9 -9" stroke="#e4f9ff" fill="none"/>':type==='credit'?'<path d="M0 -12 10 0 0 12 -10 0Z" fill="#eac45e" stroke="#fff1ba" stroke-width="1.4"/><circle r="4" fill="#765721"/>':'<rect x="-10" y="-14" width="20" height="28" rx="3" fill="'+(type==='sustain'?'#347452':'#a84550')+'" stroke="#f7d6c6" stroke-width="1.2"/><path d="M-6 -7H6M-6 -3H6M-6 6H6" stroke="#f5e9e2" stroke-width="1.5"/>')+'</g>';
const defs="<defs>\n <linearGradient id=\"space\" x2=\"1\" y2=\"1\"><stop stop-color=\"#081522\"/><stop offset=\"1\" stop-color=\"#183446\"/></linearGradient>\n <linearGradient id=\"metal\" x2=\"0\" y2=\"1\"><stop stop-color=\"#40535b\"/><stop offset=\".45\" stop-color=\"#253238\"/><stop offset=\"1\" stop-color=\"#17272e\"/></linearGradient>\n <linearGradient id=\"piece\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#dbfff2\"/><stop offset=\".28\" stop-color=\"#8af3d7\"/><stop offset=\".65\" stop-color=\"#38c5b5\"/><stop offset=\"1\" stop-color=\"#147c83\"/></linearGradient>\n <radialGradient id=\"damage\"><stop stop-color=\"#ffd8dc\"/><stop offset=\".32\" stop-color=\"#ff7588\"/><stop offset=\".8\" stop-color=\"#de315c\"/><stop offset=\"1\" stop-color=\"#951c44\"/></radialGradient>\n <filter id=\"shadow\" x=\"-60%\" y=\"-60%\" width=\"220%\" height=\"220%\"><feDropShadow dx=\"1\" dy=\"2\" stdDeviation=\"1.4\" flood-color=\"#000\" flood-opacity=\".75\"/></filter>\n <filter id=\"glow\" x=\"-60%\" y=\"-60%\" width=\"220%\" height=\"220%\"><feGaussianBlur stdDeviation=\"2.5\"/></filter>\n <clipPath id=\"scrapclip\"><path d=\"M284 28H406V247H284Z\"/></clipPath>\n <clipPath id=\"stationclip\"><path d=\"M24 282H398L413 298V518L397 533H17L7 520V304Z\"/></clipPath>\n <pattern id=\"stars\" width=\"49\" height=\"41\" patternUnits=\"userSpaceOnUse\"><circle cx=\"8\" cy=\"12\" r=\".8\" fill=\"#b7d8ee\"/><circle cx=\"31\" cy=\"34\" r=\".5\" fill=\"#95bed7\"/><circle cx=\"44\" cy=\"6\" r=\".4\" fill=\"#ebf4ff\"/></pattern>\n</defs>";
screen.innerHTML=`<svg viewBox="0 0 420 565" xmlns="http://www.w3.org/2000/svg" aria-label="회수 전 과정 예시: 지도에서 모듈 활성화, 보상, 함선 회수 및 정리">${defs}<rect width="420" height="565" rx="10" fill="url(#space)"/><rect width="420" height="565" fill="url(#stars)" opacity=".35"/>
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
<path d="M16 218H401L413 230V548L399 560H16L6 548V230Z" fill="url(#metal)" stroke="#829ba1"/><path d="M20 225H400V552H20Z" fill="#13262d" stroke="#527277"/>
<text x="28" y="239" class="film-label">자기 정거장</text><text x="392" y="239" text-anchor="end" class="film-small">발사 구역</text>
${[[82,'수송선','#a4d576'],[169,'전투기','#e4a674'],[256,'과학선','#a0dbe1'],[343,'중순양함','#c9bfdc']].map(([x,label,color],i)=>'<g><rect x="'+(x-36)+'" y="245" width="72" height="49" rx="5" fill="#0b1a21" stroke="'+color+'"/><g opacity=".18" transform="translate('+x+' 267) scale(.55)">'+shipArt(['transport','fighter','science','cruiser'][i])+'</g><text x="'+x+'" y="307" class="film-mini" text-anchor="middle">'+label+'</text></g>').join('')}
<text x="22" y="324" class="film-label">모듈 4개 줄</text>
${mod(50,330,'주 반응로','+ 에너지 2','#83cd75','reactor')}${mod(50,371,'조선공','건조 / 수리 1','#d9ab6e','repair')}${mod(50,412,'재무부','+ 크레딧 1','#e1c65b','treasury')}${mod(50,453,'설계자','전술 카드 / 개발','#82c8dc','architect')}
<text x="26" y="353" class="film-mini" fill="#9cdb9e">과학</text><text x="26" y="394" class="film-mini">산업</text><text x="26" y="435" class="film-mini">상업</text><text x="26" y="476" class="film-mini">문명</text>
<g data-module="science"><rect x="198" y="330" width="100" height="36" rx="4" fill="#132e24" stroke="#7bcf76"/><image href="/components/appendix-module-31.webp" x="200" y="332" width="32" height="32"/><text x="264" y="344" class="film-mini" text-anchor="middle">산소 분출구</text><text x="264" y="359" class="film-mini" text-anchor="middle" style="font-size:9px">에너지·도시 보상</text></g>
<g data-module="customs"><rect x="198" y="453" width="100" height="36" rx="4" fill="#17333d" stroke="#82c8dc"/><image href="/components/appendix-module-11.webp" x="200" y="455" width="32" height="32"/><text x="263" y="467" class="film-mini" text-anchor="middle">세관 · 문명</text><text x="251" y="482" class="film-mini" text-anchor="middle" style="font-size:9px">진보 +1</text><circle cx="277" cy="479" r="9" fill="#102129" stroke="#82c8dc" stroke-dasharray="2 2"/></g>
<g data-zone="supply"><rect x="307" y="330" width="88" height="77" rx="5" fill="#162e37" stroke="#607b83"/><text x="351" y="345" class="film-small" text-anchor="middle">공급처</text><rect x="322" y="353" width="58" height="29" rx="4" fill="#304752"/><text x="351" y="396" class="film-small" text-anchor="middle" data-vp="">승점 +0</text></g>
<g aria-hidden="true"><rect x="315" y="416" width="8" height="8" rx="2" fill="none" stroke="#ffd278" stroke-width="1.8"/><text x="328" y="423" class="film-mini">현재 동작</text><path d="M315 439l3 3 5-6" fill="none" stroke="#82c9b6" stroke-width="1.7"/><text x="328" y="442" class="film-mini">사용 완료</text><rect x="315" y="454" width="8" height="8" rx="2" fill="none" stroke="#92ddfa" stroke-width="1.6" stroke-dasharray="3 1"/><text x="328" y="461" class="film-mini">효과 위치</text></g><rect x="26" y="497" width="368" height="49" rx="5" fill="#162f36" stroke="#5b747c"/><text x="36" y="509" class="film-mini">보관 에너지</text><text x="133" y="509" class="film-mini">자원</text><text x="224" y="509" class="film-mini">손패</text><text x="316" y="509" class="film-mini">지속 효과</text>
<g data-trails="">${tracks.flatMap(p=>p.legs.map((l,i)=>'<path data-trail="'+p.id+'-'+i+'" d="'+l[2]+'" fill="none" stroke="#c5f5d9" stroke-width="2.7" stroke-dasharray="5 4" opacity="0"/>')).join('')}</g>
<g>${tracks.map(p=>model(p.type,p.id,.64)).join('')}</g><g data-shield=""><circle cx="13" cy="-13" r="6" fill="url(#damage)" stroke="#ffe4e8"/></g>
${tokenArt('e1','energy')}${tokenArt('e2','energy')}${tokenArt('e3','energy')}${tokenArt('ice','ice')}${tokenArt('credit','credit')}${tokenArt('card','card')}${tokenArt('sustain','sustain')}
<g data-focus-overlay="" pointer-events="none" aria-hidden="true"></g>
</svg>`;
const svg=screen.querySelector('svg');namespaceSvg(svg);const cap=el('div','ae-film-caption'),ttl=el('strong'),desc=el('span'),head=el('div','ae-cue-head'),effect=el('span','ae-cue-effect');head.append(ttl,effect);cap.append(head,desc);const stepbar=el('div','ae-full-stepbar');for(const [i,name] of ['모듈 활성화','함선 회수','정리'].entries()){if(openDetail){const b=button(name+' ›',()=>openDetail('B08-0'+(i+1)));b.dataset.route='B08-0'+(i+1);b.setAttribute('aria-label',name+' 상세 설명');stepbar.append(b)}else stepbar.append(el('span','',name))}let ci=-1;
// One semantic cue per stage. Source is gold, result is cyan; completed modules are quiet teal.
const moduleRects={reactor:[50,330,138,36],repair:[50,371,138,36],treasury:[50,412,138,36],architect:[50,453,138,36],science:[198,330,100,36],customs:[198,453,100,36]};
const completedAt={reactor:2800,science:3500,treasury:5100,repair:9100,architect:11400,customs:13400};
const focusRects={launch:[44,243,336,65],cruiserBay:[307,244,72,51],city:[41,135,72,58],supply:[307,330,88,77],energy:[29,499,93,45],resource:[124,499,85,45],hand:[211,499,87,45],sustained:[300,499,92,45],vp:[315,383,72,19],barge:[292,89,120,50],scrap:[292,23,120,65],deck:[294,165,56,44],discard:[354,165,56,44],commerce:[214,131,61,25],customs:moduleRects.customs};
const overlay=svg.querySelector('[data-focus-overlay]');const makeSvg=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
const boxes={};for(const [key,[x,y,w,h]] of Object.entries(focusRects)){const q=makeSvg('rect',{x:x+1,y:y+1,width:w-2,height:h-2,rx:4,fill:'none',stroke:'#92ddfa','stroke-width':1.8,'stroke-dasharray':'4 2',visibility:'hidden','data-cue-target':key});overlay.append(q);boxes[key]=q}
const marks={};for(const [id,[x,y,w,h]] of Object.entries(moduleRects)){const group=svg.querySelector('[data-module="'+id+'"]');const ring=makeSvg('rect',{x:x+.5,y:y+.5,width:w-1,height:h-1,rx:4,fill:'none',stroke:'#ffd278','stroke-width':2.7,visibility:'hidden'});const check=makeSvg('path',{d:'M'+(x+w-12)+' '+(y+8)+'l3 3 5-6',fill:'none',stroke:'#a5dacb','stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round',visibility:'hidden'});overlay.append(ring,check);marks[id]={group,ring,check};}
function applyCues(stage,t,changed){
 const current=stage[4];for(const [id,m] of Object.entries(marks)){const state=id===current?'current':t>=completedAt[id]?'used':'idle';if(m.group.dataset.moduleState!==state){m.group.dataset.moduleState=state;m.group.classList.toggle('ae-cue-current',state==='current');m.group.classList.toggle('ae-cue-used',state==='used');m.ring.setAttribute('visibility',state==='current'?'visible':'hidden');m.check.setAttribute('visibility',state==='used'?'visible':'hidden');}}
 if(!changed)return;
 root.dataset.focusModule=current||'';root.dataset.focusEffect=stage[5];for(const [id,box] of Object.entries(boxes))box.setAttribute('visibility',stage[6].includes(id)?'visible':'hidden');
 for(const item of svg.querySelectorAll('[data-piece],[data-token]'))item.classList.toggle('ae-cue-piece',stage[7].includes(item.dataset.piece||item.dataset.token));
}
function point(path,p){return path.getPointAtLength(path.getTotalLength()*ease(clamp(p)))}
function move(id,from,to,start,end,t,show=true){const g=svg.querySelector('[data-token="'+id+'"]'),p=ease(clamp((t-start)/(end-start)));g.setAttribute('transform','translate('+(from[0]+(to[0]-from[0])*p)+' '+(from[1]+(to[1]-from[1])*p)+')');g.setAttribute('opacity',show?'1':'0');}
function draw(t){root.dataset.time=String(Math.round(t));let count=0;for(const tr of tracks){let p;for(let i=0;i<tr.legs.length;i++){const [a,b]=tr.legs[i],path=svg.querySelector('[data-trail="'+tr.id+'-'+i+'"]');path.setAttribute('opacity',t>a&&t<b?'.85':'0');if(!p||t>=a)p=point(path,(t-a)/(b-a));}const g=svg.querySelector('[data-piece="'+tr.id+'"]');g.setAttribute('transform','translate('+p.x+' '+p.y+')');if(tr.id==='cruiser'){const sh=svg.querySelector('[data-shield]');sh.setAttribute('transform','translate('+p.x+' '+p.y+')');sh.setAttribute('opacity',String(1-clamp((t-17400)/700)))}if(t>=tr.legs.at(-1)[1])count++}
const e1=t<11500?[[351,367],[48,530],2000,2800]:t<18400?[[48,530],[277,479],11500,12400]:[[277,479],[340,367],18400,19200];move('e1',...e1,t,t>=2000);
move('e2',[351,367],[77,530],2000,2800,t,t>=2000);move('e3',[351,367],[106,530],2900,3500,t,t>=2900);move('ice',[351,367],[183,530],3000,3500,t,t>=3000);svg.querySelector('[data-vp]').textContent=t>=3500?'승점 +1':'승점 +0';const credit=t<12500?[[351,367],[151,530],4650,5100]:[[151,530],[351,367],12500,13200];move('credit',...credit,t,t>=4650&&t<13200);
move('card',[322,181],[246,530],10600,11400,t,t>=10600);move('sustain',[342,530],[382,181],18900,19700,t,true);svg.querySelector('[data-progress]').setAttribute('transform','translate('+(241+13*ease(clamp((t-12950)/450)))+' 149)');svg.querySelector('[data-track="상업"]').classList.toggle('ae-cue-result',t>=12500&&t<13500);
let i=0;for(let k=0;k<stages.length;k++)if(t>=stages[k][0])i=k;const changed=i!==ci;applyCues(stages[i],t,changed);if(changed){ci=i;ttl.textContent=stages[i][2];effect.textContent=stages[i][5];desc.textContent=stages[i][3];[...stepbar.children].forEach((x,k)=>x.classList.toggle('active',k+1===stages[i][1]));root.dataset.phase=String(stages[i][1])}root.dataset.returned=String(count);root.dataset.energyUsed=t>=12400&&t<19200?'1':'0';root.dataset.damage=t>=18100?'removed':'present';}
root.append(stepbar,screen,cap,el('p','ae-film-note','기본판 예시 · 지도와 5개 진보 트랙, 별도 전술 카드 구역 및 정거장 축소 도해. 산소 분출구와 세관은 실제 모듈 예시이며, 다른 모듈과 선택에 따라 결과가 달라집니다.'),el('p','native-source','기본판 p.12–13,16,19,23 · 공식 부록 p.19 세관 · p.20 산소 분출구'));loopScene(root,screen,tmax,draw,{chapters:stages.map(x=>x[0]).concat(tmax),speed:.78});return root}

globalThis.AE_RETURN_FILM=Object.freeze({render,renderFull});
})();
