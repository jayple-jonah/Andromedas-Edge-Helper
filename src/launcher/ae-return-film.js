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
const svg=screen.querySelector('svg'),status=el('div','ae-film-caption'),title=el('strong'),description=el('span');status.setAttribute('aria-live','polite');status.append(title,description);
const controls=el('div','ae-film-controls'),seek=el('input','ae-film-seek');seek.type='range';seek.min='0';seek.max=String(duration);seek.step='1';seek.value='0';seek.setAttribute('aria-label','회수 시연 재생 위치');let t=0,raf=0,playing=false,last=0,observer=null,lastCaption=-1;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const paths=Object.fromEntries(parts.map(p=>[p.id,svg.querySelector('[data-trail="'+p.id+'"]')]));const pieces=Object.fromEntries(parts.map(p=>[p.id,svg.querySelector('[data-piece="'+p.id+'"]')]));
const play=button('▶ 재생',()=>{if(playing){stop();return}if(t>=duration)t=0;if(reduced){jump(1);return}playing=true;last=performance.now();play.textContent='Ⅱ 정지';observer=new MutationObserver(records=>{if(!root.isConnected||root.closest('dialog:not([open])')||records.some(r=>[...r.removedNodes].some(n=>n===root||n.contains?.(root))))stop()});observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});raf=requestAnimationFrame(tick)}),prev=button('‹ 이전',()=>jump(-1)),next=button('다음 ›',()=>jump(1)),reset=button('↺ 처음',()=>{stop();draw(0)});const clock=el('span','ae-film-clock');
function stop(){playing=false;cancelAnimationFrame(raf);observer?.disconnect();play.textContent=reduced?'다음 장면':'▶ 재생'}
function jump(dir){stop();const target=dir>0?chapters.find(v=>v>t+15):[...chapters].reverse().find(v=>v<t-15);draw(target??(dir>0?duration:0))}
function draw(time){t=clamp(time,0,duration);root.dataset.time=String(Math.round(t));seek.value=String(Math.round(t));clock.textContent=(t/1000).toFixed(1)+' / 7.8초';let count=0,cruiser;
for(const p of parts){const path=paths[p.id],progress=clamp((t-p.start)/(p.end-p.start)),point=path.getPointAtLength(path.getTotalLength()*ease(progress));const moving=progress>0&&progress<1;const selected=t>=p.start-250&&t<p.end;pieces[p.id].setAttribute('transform','translate('+point.x+' '+point.y+')'+(moving?' scale(1.1)':''));pieces[p.id].classList.toggle('film-selected',selected);pieces[p.id].dataset.arrived=String(progress===1);path.setAttribute('opacity',moving?'.85':progress===1?'.12':'0');if(progress===1)count++;if(p.id==='cruiser')cruiser=point}
const shield=svg.querySelector('[data-shield]');shield.setAttribute('transform','translate('+cruiser.x+' '+cruiser.y+')');const loss=clamp((t-5750)/850);const damage=shield.querySelector('[data-damage]');damage.setAttribute('transform','translate('+(loss*23)+' '+(-loss*29)+') scale('+(1-loss*.4)+')');damage.setAttribute('opacity',String(1-loss));svg.querySelector('[data-complete]').setAttribute('opacity',String(clamp((t-6650)/300)));root.dataset.returned=String(count);root.dataset.damage=loss===1?'removed':'present';let ci=0;for(let i=0;i<captions.length;i++)if(t>=captions[i][0])ci=i;if(ci!==lastCaption){lastCaption=ci;title.textContent=captions[ci][1];description.textContent=captions[ci][2]}prev.disabled=t<=0;next.disabled=t>=duration; }
function tick(now){if(!playing)return;if(!root.isConnected||root.closest('dialog:not([open])')){stop();return}draw(t+Math.min(60,now-last));last=now;if(t>=duration){stop();return}raf=requestAnimationFrame(tick)}
seek.oninput=()=>{stop();draw(Number(seek.value))};controls.append(play,prev,next,reset,clock);root.append(top,screen,controls,seek,status,el('p','ae-film-note','예시 배치 · 기물 수와 이동 경로는 설명용입니다. 실제 회수는 모든 자기 함선을 해당 발사 구역으로 되돌립니다.'),el('p','native-source','기본판 규칙서 p.13,15,17 · 회수 / 함선 / 개발시설'));if(reduced)play.textContent='다음 장면';draw(0);return root}
globalThis.AE_RETURN_FILM=Object.freeze({render});
})();
