import {resourceTrays} from './resource-trays.mjs';
import {exampleStacks} from './example-stacks.mjs';
import {mmToWorld,regionWorldSize,stationWorldSize,fixedView65} from './art/physical-scale.mjs';
import {shipReliefDisplaySize,miniatureWorldGeometry} from './art/miniature-scale.mjs';
import {markerGeometry} from './art/track-marker-catalog.mjs';
// All-in storage example, not a rules-validated setup or a known shuffled deck.
export const compactResourceArea=Object.freeze({x:980,y:807,w:350,h:158});
export const compactAreas=Object.freeze({'card-supply':{x:1780,y:920,w:1116,h:350},'escalation-supply':{x:1780,y:1275,w:1116,h:350},'genesis-supply':{x:1780,y:1630,w:1116,h:350},'moon-supply':{x:1360,y:1534,w:380,h:362},'player-reserve':{x:0,y:1595,w:948,h:300}});
export const compactStackId=id=>id.startsWith('compact-')||resourceTrays.some(t=>t.id===id)||id==='damage-stack'||id==='mechaphage-stack';
const colors=['purple','blue','green','yellow','white'],ko=['보라','파랑','초록','노랑','흰색'];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
export function applyCompactLayout({anchors,pieces,surfaces,assets,areas}){
 const stacks=[],byId=new Map(),labels=[];
 const register=(id,a)=>{assets[id]=a;return id};
 const newArt=(id,file,symbol,width,height,label)=>register(id,{url:new URL('./art/'+file,import.meta.url),...(symbol?{symbol}:{}),width,height,master:'compact-'+id,label});
 const addStack=(d,{existing=[],back=false}={})=>{
  stacks.push(d);byId.set(d.id,d);anchors[d.id]={x:d.x,y:d.y};
  if(d.label)labels.push({x:d.x,y:d.y-d.h/2-7,text:d.label});
  if(!d.noPad)surfaces.push({id:d.id,asset:d.padAsset||'stack-pad',anchor:d.id,w:d.w+5,h:d.h+5,z:1,selectable:true});
  if(d.discard)return;
  const rows=existing.length?existing:Array.from({length:d.count},(_,i)=>({id:d.id+'-piece-'+(i+1),asset:d.asset,w:d.w,h:d.h,z:10,projection:d.projection||'plane',...(back?{referenceReveal:true,edgeShape:'rect',thickness:1.5}:{}),...(d.edgeShape?{edgeShape:d.edgeShape,thickness:2}:{}),...(d.geometry||{})}));
  rows.forEach((p,i)=>{Object.assign(p,{anchor:d.id,angle:0,containerId:d.id,stackOrder:rows.length-1-i});if(!existing.length)pieces.push(p)});
 };
 const removeSurface=id=>{const i=surfaces.findIndex(p=>p.id===id);if(i>=0)surfaces.splice(i,1)};
 const rack=(id,a,title,items,accent)=>{
  const body='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+a.w+' '+a.h+'"><rect x="1" y="1" width="'+(a.w-2)+'" height="'+(a.h-2)+'" rx="8" fill="#18242d" stroke="'+accent+'" stroke-width="2"/><rect x="8" y="6" width="'+(a.w-16)+'" height="22" rx="4" fill="'+accent+'" opacity=".35"/><g font-family="sans-serif" text-anchor="middle" fill="#f7f4e9"><text x="'+a.w/2+'" y="21" font-size="13" font-weight="700">'+esc(title)+'</text>'+items.map(l=>'<text x="'+(l.x-a.x)+'" y="'+(l.y-a.y)+'" font-size="10">'+esc(l.text)+'</text>').join('')+'</g></svg>';
  register(id,{url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(body),width:Math.round(a.w*.70),height:Math.round(a.h*.70),master:id,label:title});
  anchors[id]={x:a.x+a.w/2,y:a.y+a.h/2};surfaces.push({id,asset:id,anchor:id,w:a.w,h:a.h,z:0,selectable:false});
 };
 for(const [i,t] of resourceTrays.entries()){
  removeSurface(t.id);const x=1015+i*70,y=872,rows=pieces.filter(p=>p.asset===t.asset&&p.containerId===t.id);
  addStack({id:t.id,asset:t.asset,label:t.label,x,y,w:53,h:42,count:rows.length,projection:'sprite'},{existing:rows});
  areas[t.asset+'-supply']={x:x-35,y:y-35,w:70,h:70};
 }
 for(const [id,asset,label,x] of [['damage-stack','damage-marker','피해 표식',1035],['mechaphage-stack','mechaphage-token','메카파지',1115]]){
  const rows=pieces.filter(p=>p.asset===asset);addStack({id,asset,label,x,y:934,w:48,h:42,count:rows.length},{existing:rows});
 }
 // Existing discovery/supremacy instances retain their IDs, face selections and stack order.
 const stackOverrides=new Map();
 for(const [id,x] of [['stack-discovery',1190],['stack-supremacy',1260]]){
  const d=exampleStacks.find(v=>v.id===id);if(!d)throw Error('missing reward stack '+id);
  const moved={...d,x,y:934,draw:{x,y:985}};stackOverrides.set(id,moved);anchors[id]={x,y:934};
  labels.push({x,y:906,text:d.label});
 }
 rack('compact-resource-rack',compactResourceArea,'공용 자원 · 토큰',labels.splice(0),'#9a8963');
 areas.common={x:980,y:745,w:350,h:220};
 // The original five representative planet IDs remain on map/in reserve. Ten
 // additional tile backs represent the remaining base inventory (15 total).
 // Their unverified face identities are deliberately not assigned.
 const tileBack='compact-planet-back';
 const tileSvg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 280"><path d="M180 3 357 70V210L180 277 3 210V70Z" fill="#142437" stroke="#8da4bc" stroke-width="5"/><path d="M180 22 336 82V198L180 258 24 198V82Z" fill="none" stroke="#506e8a" stroke-width="3"/><circle cx="180" cy="124" r="50" fill="#263f55" stroke="#91aec4" stroke-width="2"/><path d="M90 145Q180 95 270 145" stroke="#bad0df" stroke-width="3" fill="none"/><text x="180" y="205" text-anchor="middle" fill="#f7f4e9" font-size="20" font-family="sans-serif">행성 지역</text><text x="180" y="225" text-anchor="middle" fill="#cbd5df" font-size="12" font-family="sans-serif">임시 뒷면</text></svg>';
 register(tileBack,{url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(tileSvg),width:180,height:140,master:tileBack,label:'행성 타일 · 임시 뒷면'});
 const [tw,th]=regionWorldSize;
 addStack({id:'compact-planet-reserve',asset:tileBack,label:'남은 행성 타일',count:10,x:1073,y:1094,w:tw,h:th,edgeShape:'hex'});
 // The fourth special tile's exact printed identity is not independently verified.
 const special='compact-special-reserve';register(special,{url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(tileSvg.replace('행성 지역','특수 지역')),width:144,height:112,master:special,label:'특수 지역 · 미확인 앞면'});
 addStack({id:'compact-special-stack',asset:special,label:'특수 지역 예비',count:1,x:1247,y:1094,w:tw*.80,h:th*.80,edgeShape:'hex'});
 rack('compact-tile-rack',{x:980,y:975,w:350,h:220},'지역 타일 예비 공급',labels.splice(0),'#7192b3');
 areas['tile-reserve']={x:980,y:975,w:350,h:220};
 // Existing 51 base moons + 6 Escalation ancient moons: preserve all piece and stack IDs.
 // 65° round-cylinder sprite: use approved v4 surface and marker-style curved wall.
 // 18mm diameter / 3mm thickness is the existing provisional wooden-moon ratio.
 // Keep the 29-world-unit footprint and original stack IDs/positions.
 // Back artwork only. No unverified face/reward or gameplay distribution is fabricated.
 const moonStart=labels.length;
 const moonColors=[["blue","파랑","#398bcd",9],["brown","갈색","#b78a52",9],["green","초록","#4ca979",9],["red","빨강","#db5b46",9],["yellow","노랑","#d6b837",9],["nebula","고아 성운","#8aaeb7",6],["ancient","고대 성운","#c264b3",6]];
 const moonPad='moon-tray-well';register(moonPad,{url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#0b151e" stroke="#607b89" stroke-width="1.2"/><circle cx="20" cy="20" r="16.4" fill="#172630" stroke="#344b56"/></svg>'),width:48,height:48,master:moonPad,label:'빈 위성 더미'});
 for(const [i,[c,label,accent,count]] of moonColors.entries()){
  const asset=c==='ancient'?'compact-e-moon':'compact-moon-'+c;
  const file='moon-disc-v1-'+c+'.svg',w=29,diameter=w*.98,thickness=diameter/6;
  newArt(asset,file,null,128,128,label+' 위성');
  Object.assign(assets[asset],{detailSprite:true,detailMax:512,master:'moon-disc-v1-'+c});
  addStack({id:asset+'-stack',asset,label:assets[asset].label,x:1423+(i%3)*125,y:1610+Math.floor(i/3)*104,w,h:w,count,moonTray:true,padAsset:moonPad,projection:'sprite',geometry:{physicalWidth:diameter,physicalDepth:diameter,physicalHeight:thickness,groundContactY:thickness*fixedView65.cos/(2*w),contactFootprint:[.4,.29]}});
 }
 labels.splice(moonStart);
 const moonRack='compact-moon-rack',moonArea=compactAreas['moon-supply'];
 newArt(moonRack,'moon-supply-tray-v2.svg',null,380,362,'색상별 위성 공급 트레이');
 anchors[moonRack]={x:moonArea.x+moonArea.w/2,y:moonArea.y+moonArea.h/2};
 surfaces.push({id:moonRack,asset:moonRack,anchor:moonRack,w:moonArea.w,h:moonArea.h,z:0,selectable:false,edgeShape:'rect',thickness:4});
 // A deck is an inventory of independent back-only pieces. No unknown face or effect is assigned.
 const cardW=mmToWorld(63),cardH=mmToWorld(88);
 const base=[['tactics','전술',80],['tactics-discard','전술 버림',0,'tactics'],['module','모듈 미분류',108],['module-discard','모듈 버림',0,'module'],['event-twilight','우주의 황혼',10],['event-twilight-discard','황혼 버림',0,'event-twilight'],['destiny','운명',20],['destiny-discard','운명 버림',0,'destiny'],['faction','기본 세력',12],['raider-card','약탈자 카드',10],['upgrade-neutral','중립 업그레이드',16],['upgrade-faction','세력 업그레이드',12],...['관측소','공장','우주항','도시','오벨리스크'].map((n,i)=>['development-'+i,n+' 카드',3])];
 const escDecks=[['e-commander','유니티 지휘관',9],['e-action','유니티 행동',24],['e-conflict','유니티 충돌',18],['e-event','공허의 그림자',10],['e-solo-event','솔로 이벤트',6],['e-solo-dev','솔로 개발',15],['e-probe-card','탐사선 카드',1],['e-module','추가 모듈 미분류',64],['e-faction','추가 세력',6],['e-raider-card','추가 약탈자 카드',4],['e-neutral','추가 중립 업그레이드',4],['e-upgrade','추가 세력 업그레이드',6],['e-action-discard','행동 버림',0,'e-action'],['e-conflict-discard','충돌 버림',0,'e-conflict'],['e-event-discard','공허 버림',0,'e-event']];
 const genDecks=[['g-exotech','엑소테크',24],['g-exotech-discard','엑소테크 버림',0,'g-exotech'],['g-faction','신규 세력',3],['g-event','기억의 지속',10],['g-event-discard','기억 버림',0,'g-event'],['g-dev','신규 개발',15],['g-upgrade','신규 업그레이드',3],['g-raider-card','신규 약탈자 카드',2]];
 const backSymbol=id=>({ 'event-twilight':'event','e-module':'module','e-faction':'faction','e-raider-card':'raider-card','e-neutral':'upgrade-neutral','e-upgrade':'upgrade-faction','e-probe-card':'e-action','g-raider-card':'raider-card'}[id]||(/^development-/.test(id)?'development-card':id));
 function deckGroup(area,defs,title,accent){
  const start=labels.length;
  defs.forEach(([id,label,count,discardOf],i)=>{
   const asset='compact-card-'+(discardOf||id),x=area.x+62+i%9*124,y=area.y+111+Math.floor(i/9)*163;
   if(!discardOf)newArt(asset,'batch-first-pass.svg','back-'+backSymbol(id),88,123,label+' · 임시 뒷면');
   addStack({id:'compact-deck-'+id,asset,label,count,x,y,w:cardW,h:cardH,discard:!!discardOf,draw:{x:x+12,y:y+cardH/2+12},rule:'B02-10'},{back:!discardOf});
  });rack('compact-'+title,area,title,labels.splice(start),accent);
 }
 deckGroup(compactAreas['card-supply'],base,'기본판 카드 공급','#7d94a2');
 deckGroup(compactAreas['escalation-supply'],escDecks,'에스컬레이션 카드','#5779a4');
 deckGroup(compactAreas['genesis-supply'],genDecks,'제네시스 카드·구성물','#9a7761');
 // Remaining expansion pieces in separate labelled reserve strip; these are temporary
 // shapes and quantities from the existing inventory, not verified production faces.
 const extra=[['e-nethervoid','네더보이드',1,'e-nethervoid'],['e-moon','고대 성운 위성',6,'e-moon'],['e-unity-conn','지휘권',1,'e-unity-conn'],['e-probe','탐사선',1,'e-probe'],['e-upgrades','유니티 업그레이드',5,'e-upgrades'],['g-star','오염된 별',2,'g-star'],['g-shrine','신전',6,'g-shrine'],['g-swamp','우주 늪',1,'g-swamp'],['g-lock','지배 잠금',5,'g-lock'],['g-raider','신규 약탈자',2,'g-raider']];
 const expand={x:1780,y:1985,w:1116,h:170};const start=labels.length;
 extra.forEach(([id,label,count,symbol],i)=>{
  if(id==='e-moon'||id==='g-shrine')return;
  const a='compact-'+id,x=expand.x+56+i*111,y=expand.y+100;
  if(id==='e-nethervoid'){
   // Existing source-benchmarked vector master; full common-region size.
   // The former moon slot is empty. Center the tile across the first two rack cells.
   newArt(a,'nethervoid-v1.svg',null,540,420,'네더보이드 지역');
   Object.assign(assets[a],{master:'nethervoid-v1',detailPlane:true,detailMax:1080});
   addStack({id:a+'-stack',asset:a,label,count,x:expand.x+111,y,w:tw,h:th,edgeShape:'hex'});
   labels.pop(); // Tile title is printed, avoid colliding with the rack header.
   return;
  }
  if(id==='e-unity-conn'){
   // Rulebook Escalation p3/xref235: opposing cutouts, circular mechanical print. Scale provisional.
   newArt(a,'unity-conn-v2.svg',null,160,160,label+' 토큰');
   Object.assign(assets[a],{master:'unity-conn-v2',detailSprite:true,detailFast:true,detailMax:512});
   addStack({id:a+'-stack',asset:a,label,count,x,y,w:83,h:83,projection:'sprite',geometry:{physicalWidth:78.85,physicalDepth:78.85,physicalHeight:5.9,groundContactY:.015,contactFootprint:[.4,.31]}});
   return;
  }
  if(id==='e-probe'){
   // Escalation p3/xref233: ivory rounded housing, open lower loop; one-view approximation.
   newArt(a,'unity-probe-v2.svg',null,160,176,label);
   Object.assign(assets[a],{master:'unity-probe-v2',detailSprite:true,detailFast:true,detailMax:512});
   addStack({id:a+'-stack',asset:a,label,count,x,y,w:52,h:57.2,projection:'sprite',geometry:{contactFootprint:[.34,.25]}});
   return;
  }
  if(id==='e-upgrades'){
   // Five physical tokens; the common back and full front distribution are not verified.
   // Neutral helper marker is explicitly not official back artwork or a revealed effect.
   newArt(a,'unity-upgrade-unknown-v1.svg',null,128,134,'유니티 업그레이드 · 앞면 미확인');
   Object.assign(assets[a],{master:'unity-upgrade-unknown-v1',detailSprite:true,detailFast:true,detailMax:512});
   addStack({id:a+'-stack',asset:a,label,count,x,y,w:49,h:51.45,projection:'sprite',discStack:true,geometry:{physicalWidth:45.08,physicalDepth:45.08,physicalHeight:4,groundContactY:.018,contactFootprint:[.4,.32]}});
   return;
  }
  newArt(a,'batch-first-pass.svg',symbol,96,86,label+' · 임시');addStack({id:a+'-stack',asset:a,label,count,x,y,w:83,h:74,edgeShape:'rect'});
 });
 const expansionLabels=labels.splice(start);rack('compact-escalation-pieces',{...expand,w:558},'에스컬레이션 전용 기물',expansionLabels.filter(l=>l.x<expand.x+558),'#5779a4');rack('compact-genesis-pieces',{...expand,x:expand.x+558,w:558},'제네시스 전용 기물',expansionLabels.filter(l=>l.x>=expand.x+558),'#a68b69');
 // Six distinct physical half-region tiles. Existing placeholder IDs survive migration.
 const shrineArea={x:1780,y:2260,w:1116,h:146},shrineStart=labels.length;
 const shrineTypes=[['commerce','상업'],['supremacy','패권'],['science','과학'],['industry','산업'],['civilization','문명'],['multitrack','복합']];
 const shrinePad='compact-shrine-pad';
 register(shrinePad,{url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240"><path d="M96 3H264L357 237H3Z" fill="#111c26" stroke="#697d89" stroke-width="2" stroke-dasharray="5 4"/></svg>'),width:180,height:120,master:shrinePad,label:'신전 보관 칸'});
 for(const [i,[kind,ko]] of shrineTypes.entries()){
  const asset='compact-shrine-'+kind,stack=asset+'-stack',x=shrineArea.x+93+i*186,y=shrineArea.y+89,w=th,h=tw/2;
  newArt(asset,'shrine-'+kind+'-unrestored-v1.svg',null,360,240,ko+' 신전');
  Object.assign(assets[asset],{master:'shrine-'+kind+'-unrestored-v1',detailPlane:true,detailMax:1080});
  const restored=kind==='commerce'?'compact-shrine-commerce-restored':null;
  if(restored){newArt(restored,'shrine-commerce-restored-v1.svg',null,360,240,'상업 신전 복원');Object.assign(assets[restored],{master:'shrine-commerce-restored-v1',detailPlane:true,detailMax:1080});}
  const piece={id:'compact-g-shrine-stack-piece-'+(i+1),asset,w,h,z:10,projection:'plane',...(restored?{referenceReveal:true,referenceFaces:[restored]}:{})};
  pieces.push(piece);
  addStack({id:stack,asset,label:ko+' 신전',count:1,x,y,w,h,padAsset:shrinePad,shrineKind:kind,restoredAsset:restored},{existing:[piece]});
 }
 rack('compact-shrine-rack',shrineArea,'제네시스 · 신전 반쪽 지역 6종',labels.splice(shrineStart),'#a68b69');
 areas['shrine-supply']=shrineArea;
 areas['expansion-pieces']={...expand,h:shrineArea.y+shrineArea.h-expand.y};

 // Store extra player boards as scaled reference surfaces, with real individual ships
 // and separate white markers. Main station and all existing pieces retain IDs/scale.
 const pr=compactAreas['player-reserve'];const pstart=labels.length;
 for(const [i,c] of colors.entries()){
  if(c==='purple')continue;
  const x=118+(i-1)*236,y=1688,id='compact-station-'+c;
  newArt(id,'station-'+c+'-first-pass.svg',null,260,179,ko[i]+' 정거장 · 보관 축소');
  anchors[id]={x,y};surfaces.push({id,asset:id,anchor:id,w:205,h:141,z:1,selectable:false});labels.push({x,y:1614,text:ko[i]+' 정거장 · 보관용'});
  for(const [j,ship] of ['transport','fighter','science','cruiser'].entries()){
   const a='compact-'+ship+'-'+c;newArt(a,c==='green'?'ship-relief-v2.svg':'ship-'+c+'-first-pass.svg','ship-'+(j+1),64,80,ko[i]+' '+['수송선','전투기','과학선','중순양함'][j]);
   const [w,hh]=shipReliefDisplaySize(ship);const count=j===0?6:1;
   addStack({id:a+'-stack',asset:a,label:['수송선','전투기','과학선','중순양함'][j],count,x:x-75+j*50,y:1810,w,h:hh,projection:'sprite',geometry:miniatureWorldGeometry(ship)});
  }
 }
 const unity='compact-unity-station';newArt(unity,'batch-first-pass.svg','e-unity-station',260,179,'유니티 정거장 · 임시 보관용');anchors[unity]={x:1550,y:2045};surfaces.push({id:unity,asset:unity,anchor:unity,w:205,h:141,z:1,selectable:false});
 // Expansion markers use the same physical geometry as the four base colors.
 for(const k of ['track','vp']){const a='compact-'+k+'-white';newArt(a,'track-marker-white-v2.svg',k+'-white',64,64,'흰색 '+(k==='track'?'진보':'승점')+' 표식');Object.assign(assets[a],{detailSprite:true,detailFast:true,detailMax:512,master:'track-marker-white-v2'});addStack({id:a+'-stack',asset:a,label:k==='track'?'흰색 진보':'흰색 승점',count:k==='track'?5:1,x:k==='track'?1455:1635,y:2160,w:markerGeometry.w,h:markerGeometry.h,projection:'sprite',discStack:true,geometry:markerGeometry})}
 for(const [i,c] of colors.entries()){const a='compact-gen-leader-'+c;newArt(a,'leader-masters.svg','leader-'+c,48,72,'제네시스 추가 '+ko[i]+' 지도자');addStack({id:a+'-stack',asset:a,label:ko[i]+' 추가',count:1,x:2410+i*85,y:2213,w:19,h:28,projection:'sprite'})}
 rack('compact-player-rack',pr,'추가 플레이어 · 정거장 축소 보관 / 함선 실물 비율',labels.splice(pstart).filter(l=>l.y<1900&&l.x<948),'#738596');
 rack('compact-unity-rack',{x:1360,y:1940,w:380,h:285},'에스컬레이션 · 유니티 정거장 / 추가 표식',[{x:1550,y:1976,text:'유니티 정거장 (축소 보관)'},{x:1455,y:2135,text:'흰색 진보'},{x:1635,y:2135,text:'흰색 승점'}],'#5779a4');rack('compact-gen-leader-rack',{x:2340,y:2160,w:556,h:80},'제네시스 추가 지도자',[],'#a68b69');
 Object.assign(areas,compactAreas);
 // All geometry/source details of existing assets remain; normal-size tile
 // caches use a smaller raster only in the compact workspace to preserve the
 // global 32 MiB base texture budget. The SVG/detail bakes remain available.
 for(const [id,a] of Object.entries(assets))if(/^(planet-|base-|quasar-|vortex-)/.test(id)&&a.width>=540){const w=360;assets[id]={...a,width:w,height:Math.round(a.height*w/a.width)}}
 return {stacks,byId,stackOverrides,bounds:{w:2920,h:2420}};
}
export function compactStackInfo(world,id){
 const d=world.compactStackDefs?.get(id);if(!d)return null;
 const rows=Object.values(world.snapshot()).filter(p=>p.containerId===id).sort((a,b)=>a.stackOrder-b.stackOrder);
 return {d,rows,top:rows.at(-1),remaining:rows.length};
}
export function compactDraw(world,id){
 const a=compactStackInfo(world,id);if(!a?.top||a.d.discard)return {ok:false,reason:'더미가 비었습니다.'};
 const d=a.d;let p={x:d.x,y:d.y+d.h/2+22};
 if(d.moonTray){
  const state=Object.values(world.snapshot());
  p=[0,-38,38].map(dx=>({x:d.x+dx,y:d.y+35})).find(q=>!state.some(v=>v.visible&&v.containerId===null&&Math.hypot(v.x-q.x,v.y-q.y)<30));
  if(!p)return {ok:false,reason:'꺼낸 위성을 게임판으로 옮긴 뒤 다시 뽑으세요.'};
 }
 const result=world.move(a.top.id,p);return result.ok?{...result,drawnId:a.top.id}:result;
}
export function compactShuffleMoon(world,id,rng=Math.random){
 const a=compactStackInfo(world,id);if(!a?.d.moonTray||a.remaining<2)return {ok:false,reason:'섞을 위성이 부족합니다.'};
 const ids=a.rows.map(v=>v.id);
 for(let i=ids.length-1;i>0;i--){const n=rng();if(!Number.isFinite(n)||n<0||n>=1)return {ok:false,reason:'섞기 오류'};const j=Math.floor(n*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
 return world.reorderStack(id,ids);
}
