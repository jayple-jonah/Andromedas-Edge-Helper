import {mechaphageArt,addMechaphageTokens} from './art/mechaphage-catalog.mjs';
import {tokenFaceArt,tokenFacesFor} from './art/reward-token-catalog.mjs';
import {markerArt,markerGeometry,addBasicMarkers} from './art/track-marker-catalog.mjs';
import {moonPairAssets} from './art/moon-reference-catalog.mjs';
import {moonSampleWorld} from './art/moon-scale.mjs';
import {stationOrigin,stationWorldSize,stationPoint,regionWorldSize,eventWorldSize,scrapyardWorldSize,resourceDisplaySize,resourceReliefSize,resourceReliefMetrics,resourceReliefGeometry,lessonLayout,mmToWorld,standardDieWorld,diceReserveDisplaySize} from './art/physical-scale.mjs';
import {developmentMountAtlas} from './art/development-mount-atlas.mjs';
import {resourceBakeAtlas} from './art/resource-bake-atlas.mjs';
import {shipBakeAtlas} from './art/ship-bake-atlas.mjs';
import boardLayout from './art/main-board-layout.mjs';
import {shipReliefDisplaySize,shipReliefMetrics,developmentReliefDisplaySize,developmentReliefMetrics,miniatureWorldGeometry} from './art/miniature-scale.mjs';
import {regionCatalog,startingRegionIds,startingRegionAnchors} from './art/region-layout.mjs';
import {createBoardWorld} from '../../engine/board-world.mjs';
import {createGridPlacement} from '../../engine/grid-placement.mjs';
import {energyTray} from './energy-tray.mjs';
import {applyCompactLayout} from './compact-layout.mjs';
import {exampleStacks,allExampleStacks} from './example-stacks.mjs';
import {resourceTrays,resourceTrayAreas,resourceWorldWidth,packResource,resolveResourcePlacement} from './resource-trays.mjs';
import {raiderArt,raiderGeometry,raiderReserve,raiderReserveArea,raiderWorldWidth} from './raider-catalog.mjs';
export const diceSupplyArea=Object.freeze({x:1780,y:660,w:288,h:188});
export const diceSupplyColors=Object.freeze(['purple','blue','green','yellow','white','raider']);
const diceSupplyLabels=['보라색 주사위','파란색 주사위','초록색 주사위','노란색 주사위','흰색 주사위 (확장 참고)','약탈자 주사위'];
export const leaderSupplyArea=Object.freeze({x:2080,y:660,w:216,h:208});
export const leaderSupplyColors=Object.freeze(['purple','blue','green','yellow','white']);
const leaderSupplyLabels=['보라색 지도자','파란색 지도자','초록색 지도자','노란색 지도자','흰색 지도자 (확장)'];
export const leaderDisplaySize=Object.freeze([mmToWorld(11.6),mmToWorld(17.4)]);
export const physicalAreas={'dice-supply':diceSupplyArea,'leader-supply':leaderSupplyArea,board:{x:0,y:0,w:948,h:1195},station:{...stationOrigin,w:stationWorldSize[0],h:stationWorldSize[1]},supply:{x:980,y:1230,w:350,h:667},event:{x:980,y:18,w:eventWorldSize[0],h:eventWorldSize[1]},scrapyard:{x:980,y:380,w:scrapyardWorldSize[0],h:scrapyardWorldSize[1]},common:{x:980,y:745,w:350,h:450},regions:{x:1360,y:520,w:380,h:350},developments:{x:1360,y:900,w:380,h:610},raiders:raiderReserveArea,'energy-supply':{x:1360,y:1534,w:380,h:362},...resourceTrayAreas};
export const physicalArt={
 ...markerArt,
 ...tokenFaceArt,
 ...mechaphageArt,
 'leader-supply-tray':{url:new URL('./art/leader-supply-tray.svg',import.meta.url),width:120,height:116,master:'leader-supply-tray-v1',cacheTier:'detail-resident',label:'지도자 공급처 (미배분 예시)'},
 ...Object.fromEntries(leaderSupplyColors.map((color,i)=>['leader-'+color,{url:new URL('./art/leader-masters.svg',import.meta.url),symbol:'leader-'+color,width:48,height:72,master:'leader-mating-peg-v2',cacheTier:'detail-resident',detailSprite:true,detailMax:256,label:leaderSupplyLabels[i]}])),
 'dice-supply-tray':{url:new URL('./art/dice-supply-tray.svg',import.meta.url),width:288,height:188,master:'dice-supply-tray-v2',cacheTier:'detail-resident',label:'주사위 공급처 (배치 예시)'},
 ...Object.fromEntries(diceSupplyColors.map((color,i)=>['die-'+color,{url:new URL('./art/dice-supply-masters.svg',import.meta.url),symbol:'die-'+color,width:78,height:96,master:'dice-supply-resin-v5',cacheTier:'detail-resident',detailSprite:true,detailMax:256,label:diceSupplyLabels[i]}])),
 'stack-pad':{url:new URL('./art/stack-pad.svg',import.meta.url),width:48,height:48,master:'stack-pad-v1',label:'더미 자리'},
 'energy-tray':{url:new URL('./art/energy-tray-floor-v2.svg',import.meta.url),width:510,height:483,master:'energy-tray-floor-v2',label:'에너지 공급처 (디자인 후보)'},
 'resource-tray-floor':{url:new URL('./art/energy-tray-floor-v2.svg',import.meta.url),width:112,height:106,master:'resource-tray-floor-v2',label:'공용 자원 공급처 바닥'},
 ...raiderArt,
 ...Object.fromEntries([["observatory","관측소"],["factory","공장"],["spaceport","우주항"],["city","도시"],["obelisk","오벨리스크"]].map(([id,label])=>['development-'+id,{url:new URL('./art/development-mount-bake-v1.png',import.meta.url),bakeFrame:developmentMountAtlas.frames[id],fallback:{url:new URL('./art/'+id+'-relief-v1.svg',import.meta.url)},width:developmentReliefMetrics(id).rasterWidth,height:developmentReliefMetrics(id).rasterHeight,master:id+'-mount-bake-v1',label}])),
 ...Object.fromEntries(regionCatalog.map(r=>[r.id,{url:new URL('./art/region-masters-ko.svg',import.meta.url),symbol:r.id,width:540,height:420,master:'region-ko-v2',detailPlane:true,detailMax:1024,label:r.label}])),
 // User requested first-pass planet designs. Existing region IDs, coordinates and rules are unchanged.
 'planet-supremacy':{url:new URL('./art/planet-supremacy-v6-base.webp',import.meta.url),width:540,height:420,master:'planet-supremacy-v6-bake',bakeFrame:{x:0,y:0,w:540,h:420},directBake:true,fallback:{url:new URL('./art/planet-supremacy-v6.svg',import.meta.url)},detailBake:{url:new URL('./art/planet-supremacy-v6-detail.webp',import.meta.url),width:1080,height:840},detailPlane:true,detailMax:1024,label:'패권 행성'},
 'planet-commerce':{url:new URL('./art/planet-commerce-v4-base.webp',import.meta.url),width:540,height:420,master:'planet-commerce-v4-bake',bakeFrame:{x:0,y:0,w:540,h:420},directBake:true,fallback:{url:new URL('./art/planet-commerce-v4.svg',import.meta.url)},detailBake:{url:new URL('./art/planet-commerce-v4-detail.webp',import.meta.url),width:1080,height:840},detailPlane:true,detailMax:1024,label:'상업 행성'},
 // Individually redrawn candidate; same region identity, placement and action data.
 'base-maximus':{url:new URL('./art/maximus-v3.svg',import.meta.url),width:720,height:560,master:'maximus-v3',detailPlane:true,detailMax:1024,label:'막시무스 필드'},
 'base-trade':{url:new URL('./art/trade-hub-v3.svg',import.meta.url),width:720,height:560,master:'trade-hub-v3',detailPlane:true,detailMax:1024,label:'무역 기지'},
 'base-monolith':{url:new URL('./art/monolith-v2.svg',import.meta.url),width:720,height:560,master:'monolith-v2',detailPlane:true,detailMax:1024,label:'고대인의 모놀리스'},
 board:{url:new URL('./art/main-board.svg',import.meta.url),width:948,height:1195,master:'main-board-v1'},
 station:{url:new URL('./art/station-purple.svg',import.meta.url),width:970,height:667,master:'station-purple-v1'},
 event:{url:new URL('./art/event-board.svg',import.meta.url),width:579,height:560,master:'event-board-v1'},
 scrapyard:{url:new URL('./art/scrapyard-board.svg',import.meta.url),width:591,height:571,master:'scrapyard-board-v1'},
 ...Object.fromEntries(['event-marker','terminus-marker','damage-marker','discovery-back','supremacy-back','event-dawn-back'].map(id=>[id,{url:new URL('./art/event-token-masters.svg',import.meta.url),symbol:id,width:id==='event-dawn-back'?240:128,height:id==='event-dawn-back'?330:128,master:'event-token-v1',detailPlane:true,detailMax:id==='event-dawn-back'?1024:512,detailFast:id!=='event-dawn-back'}])),
 ...Object.fromEntries(['transport','fighter','science','cruiser'].map((id,i)=>[id,{url:new URL('./art/ship-bake-atlas-v1.png',import.meta.url),bakeFrame:shipBakeAtlas.frames[id],fallback:{url:new URL('./art/ship-relief-v2.svg',import.meta.url),symbol:'ship-'+(i+1)},master:'ship-bake-atlas-v1',width:shipReliefMetrics(id).rasterWidth,height:shipReliefMetrics(id).rasterHeight}])),
 ...Object.fromEntries(['energy','titanium','ice','nanocarbon','credit'].map(id=>[id,{url:new URL('./art/resource-deluxe-v9.png',import.meta.url),bakeFrame:resourceBakeAtlas.frames[id],fallback:{url:new URL('./art/resource-relief-v2.svg',import.meta.url),symbol:id},width:resourceReliefMetrics(id).rasterWidth,height:resourceReliefMetrics(id).rasterHeight,master:'resource-deluxe-v9'}]))
};
export const stationAnchors={
 'station-transport-1':{x:204,y:138},'station-transport-2':{x:235,y:138},'station-transport-3':{x:266,y:138},
 'station-fighter':{x:380,y:142},'station-science':{x:525,y:142},'station-cruiser':{x:670,y:142},
 'station-moon-1':{x:191,y:308},'station-moon-2':{x:245,y:323},'station-moon-3':{x:256,y:375},'station-moon-4':{x:212,y:413},
 'station-energy':{x:332,y:349},'station-ice':{x:426,y:354},'station-nanocarbon':{x:514,y:311},'station-titanium':{x:515,y:404},'station-credit':{x:625,y:322},'station-leader':{x:698,y:345},
 'station-tactical':{x:93,y:319},'station-faction':{x:448,y:524},
 ...Object.fromEntries([0,1,2,3].map(i=>['station-module-'+i,{x:837,y:141+i*140}]))
};
export const moonPreviewArea=Object.freeze({x:1780,y:848,w:140,h:62});
export const moonPreviewAssets=moonPairAssets(38);
// Source p3 xrefs 131–139 and campaign photos: flat wooden cylinders; VP has white star.
 // 12 × 3.5 mm is a candidate scale, not a physical measurement. Two shared 48px sprites.
export const markerPreviewAssets=Object.freeze({'track-purple':markerArt['track-purple'],'vp-purple':markerArt['vp-purple']});
export const markerPreviewGeometry=markerGeometry;
// Isolated examples retain their original geometry. The canvas engine switches
// worlds only when their outer bounds match; extend empty space, never move pieces.
export function physicalWorkspaceBounds(natural,requested=null){
 if(requested===null)return {...natural};
 if(!requested||requested.x!==natural.x||requested.y!==natural.y||!Number.isFinite(requested.w)||!Number.isFinite(requested.h)||requested.w<natural.w||requested.h<natural.h)throw Error('invalid practice workspace bounds');
 return {x:natural.x,y:natural.y,w:requested.w,h:requested.h};
}
export function makePhysicalTable({lesson=false,moonPreview=false,moonFace=38,moonPractice=false,markerPreview=false,compact=false,workspaceBounds=null}={}){
 if(markerPreview&&moonPreview)throw Error('choose only one representative preview');
 if(moonPractice&&!moonPreview)throw Error('moon practice requires reference assets');
 const selectedMoonAssets=moonPreview?moonPairAssets(moonFace):{};
 const selectedArt={...physicalArt,...selectedMoonAssets};
 const selectedAreas={...physicalAreas,...(moonPreview?{'moon-preview':moonPreviewArea}:{})};
 const anchors={...boardLayout.anchors,...Object.fromEntries(Object.entries(stationAnchors).map(([id,p])=>[id,stationPoint(p.x,p.y)])),board:{x:474,y:597.5},station:stationPoint(485,333.5)};
 // Actual launch bay holds three overlapping transports (rulebook p.7).
 if(lesson){anchors['station-transport-1']={...lessonLayout.source};anchors['station-transport-2']={...lessonLayout.wrong};}
 const pieces=[];
 addBasicMarkers(anchors,pieces);
 addMechaphageTokens(anchors,pieces);
 if(moonPractice){const asset=Object.keys(selectedMoonAssets)[1];anchors['moon-practice-tactical']=stationPoint(93,394);pieces.push({id:'moon-practice-token',asset,anchor:'station-moon-1',...moonSampleWorld(),projection:'sprite',z:11});}
 function place(id,asset,x,y,w,h,anchor,z=10){anchors[anchor]??={x,y};pieces.push({id,asset,w,h,anchor,z,...miniatureWorldGeometry(asset),...resourceReliefGeometry(asset),...(asset.startsWith('development-')?{groundContactY:developmentMountAtlas.frames[asset.slice(12)].groundContactY}:asset.startsWith('raider-')?raiderGeometry(asset):{}),projection:(['transport','fighter','science','cruiser','energy','titanium','ice','nanocarbon','credit'].includes(asset)||asset.startsWith('development-')||asset.startsWith('raider-')||asset.startsWith('die-')||asset.startsWith('leader-'))?'sprite':'plane',...(regionCatalog.some(r=>r.id===asset)?{edgeShape:'hex',thickness:3}:{}),...(asset==='event-dawn-back'?{pickBarrier:true}:{})})}
 for(let i=0;i<6;i++){const j=i+1,home=i<3?'station-transport-'+j:'reserve-transport-'+j;place('transport-'+j,'transport',1015+(i-3)*99,1340,...shipReliefDisplaySize('transport'),home)}
 place('fighter','fighter',1030,1450,...shipReliefDisplaySize('fighter'),'reserve-fighter');place('science','science',1130,1450,...shipReliefDisplaySize('science'),'reserve-science');place('cruiser','cruiser',1230,1450,...shipReliefDisplaySize('cruiser'),'reserve-cruiser');
 for(const t of resourceTrays){anchors[t.id]={x:t.x+t.w/2,y:t.y+t.h/2};
  packResource(t).forEach((p,i)=>{const id='resource-'+t.asset+(i===0?'':'-'+(i+1));place(id,t.asset,p.x,p.y,...resourceReliefSize(t.asset),t.asset+'-stock-'+(i+1),10);Object.assign(pieces.at(-1),{angle:t.asset!=='energy'&&i===0?0:p.angle,containerId:t.id})});
 }
 // Source board coordinates are converted once into the shared tabletop world.
 const local=(area,w,h,x,y)=>({x:area.x+x*area.w/w,y:area.y+y*area.h/h});
 const eventArea=physicalAreas.event,scrapArea=physicalAreas.scrapyard;
 for(const [id,x,y] of [['start-4-5',375,24],['start-3',549,189],['start-1-2',535,422],['step-1',375,540],['step-2',201,539],['step-3',57,443],['step-4',10,283],['trigger',95,201],['deck',289,281],['reminder',95,281]]){
   anchors['event-'+id]=local(eventArea,579,560,x,y);
 }
 for(const [id,x,y] of [['damaged',295,168],['repair',295,453]])anchors['scrapyard-'+id]=local(scrapArea,591,571,x,y);
 const card=anchors['event-deck'];
 for(const d of exampleStacks){anchors[d.id]={x:d.x,y:d.y};for(let i=0;i<d.count;i++){place(d.prefix+(i+1),d.asset,d.x,d.y,d.w,d.h,d.id);Object.assign(pieces.at(-1),{containerId:d.id,stackOrder:i,...(d.asset==='event-dawn-back'?{edgeShape:'rect',thickness:1.5,referenceReveal:true}:{edgeShape:'octagon',thickness:2,referenceReveal:true,referenceFaces:tokenFacesFor(d.asset).map(f=>f.id)})})}}
 const eventStart=anchors['event-start-1-2'];place('event-marker','event-marker',eventStart.x,eventStart.y,36,36,'event-start-1-2');
 place('terminus-marker','terminus-marker',1011,779,34,34,'terminus-reserve');
 // Shared dice reserve: six per group; white is an unconfirmed expansion reference, not a legal setup.
 anchors['dice-supply-tray']={x:diceSupplyArea.x+diceSupplyArea.w/2,y:diceSupplyArea.y+diceSupplyArea.h/2};
 for(const [g,color] of diceSupplyColors.entries())for(let i=0;i<6;i++){
  const id='die-'+color+'-'+(i+1),x=diceSupplyArea.x+(g%3)*96+19+(i%3)*29,y=diceSupplyArea.y+Math.floor(g/3)*94+36+Math.floor(i/3)*35;
  place(id,'die-'+color,x,y,...diceReserveDisplaySize,id+'-reserve',10);Object.assign(pieces.at(-1),{physicalHeight:standardDieWorld,physicalWidth:standardDieWorld,physicalDepth:standardDieWorld,contactFootprint:[.30,.22]});
 }
 // Unallocated leaders, 9 per player color; white is the fifth-player expansion.
 anchors['leader-supply-tray']={x:leaderSupplyArea.x+leaderSupplyArea.w/2,y:leaderSupplyArea.y+leaderSupplyArea.h/2};
 for(const [g,color] of leaderSupplyColors.entries())for(let i=0;i<9;i++){
  const id='leader-'+color+'-'+(i+1),x=leaderSupplyArea.x+(g%3)*72+16+(i%3)*20,y=leaderSupplyArea.y+Math.floor(g/3)*104+28+Math.floor(i/3)*28;
  place(id,'leader-'+color,x,y,...leaderDisplaySize,id+'-reserve',10);Object.assign(pieces.at(-1),miniatureWorldGeometry('leader'),{groundContactY:7.75*Math.cos(65*Math.PI/180)/17.4,contactFootprint:[.24,.16]});
 }
 // Visible shared supply inventory. Each actual token has its own ID and can be dragged.
 // It is not yet a rules-validated player-count setup; discovery/supremacy face choices are manual references; full distribution unverified.
 for(let i=0;i<50;i++)place('damage-'+(i+1),'damage-marker',1007+(i%10)*31,830+Math.floor(i/10)*23,19,19,'damage-reserve-'+(i+1));

 // Four verified planet representatives and all six Alliance Bases form the first ten printed map positions.
 // This is a deterministic two-player map example, not a randomized full setup.
 for(let i=0;i<startingRegionIds.length;i++){const id=startingRegionIds[i],a=startingRegionAnchors[i],p=anchors[a];if(!p)throw Error('Missing region anchor '+a);place('tile-'+id,id,p.x,p.y,...regionWorldSize,a,2)}
 const reserve=regionCatalog.filter(r=>!startingRegionIds.includes(r.id));
 reserve.forEach((r,i)=>place('tile-'+r.id,r.id,1454+(i%2)*190,600+Math.floor(i/2)*155,...regionWorldSize,'region-reserve-'+r.id,2));
 // Three independent unbuilt observatories share one cached master. Free placement only.
 for(let i=0;i<3;i++)place('observatory-'+(i+1),'development-observatory',1422+i*120,1010,...developmentReliefDisplaySize('observatory'),'development-reserve-observatory-'+(i+1),11);
 // Each of the four other developments has exactly three independent supply IDs.
 for(const [id,y] of [['factory',1110],['spaceport',1220],['city',1335],['obelisk',1460]]){
  for(let i=0;i<3;i++)place(id+'-'+(i+1),'development-'+id,1422+i*120,y,...developmentReliefDisplaySize(id),'development-reserve-'+id+'-'+(i+1),11);
 }
 // All 14 raider types / 22 copies; candidate reserve, not rules-validated setup.
 for(const r of raiderReserve)place(r.id,r.asset,r.x,r.y,r.w,r.h,r.anchor,12);
 anchors.event={x:eventArea.x+eventArea.w/2,y:eventArea.y+eventArea.h/2};
 anchors.scrapyard={x:scrapArea.x+scrapArea.w/2,y:scrapArea.y+scrapArea.h/2};
 for(const d of allExampleStacks)anchors[d.id]??={x:d.x,y:d.y};
 const surfaces=[{id:'leader-supply-tray',asset:'leader-supply-tray',anchor:'leader-supply-tray',w:leaderSupplyArea.w,h:leaderSupplyArea.h,z:1,selectable:false,thickness:3,edgeShape:'rect'},{id:'dice-supply-tray',asset:'dice-supply-tray',anchor:'dice-supply-tray',w:diceSupplyArea.w,h:diceSupplyArea.h,z:1,selectable:false,thickness:3,edgeShape:'rect'},...allExampleStacks.map(d=>({id:d.id,asset:'stack-pad',anchor:d.id,w:d.w+6,h:d.h+6,z:1,selectable:true})),...resourceTrays.map(t=>({id:t.id,asset:t.asset==='energy'?'energy-tray':'resource-tray-floor',anchor:t.id,w:t.w,h:t.h,z:1,selectable:true,pickInset:20,containerWall:{height:14,inset:20,lip:7,corner:16,symbolAsset:t.asset}})),{id:'board-surface',asset:'board',thickness:6,edgeShape:'rect',anchor:'board',w:948,h:1195,z:0},{id:'station-surface',asset:'station',thickness:4,anchor:'station',w:stationWorldSize[0],h:stationWorldSize[1],z:0},{id:'event-surface',asset:'event',thickness:4,anchor:'event',w:eventArea.w,h:eventArea.h,z:0},{id:'scrapyard-surface',asset:'scrapyard',thickness:4,anchor:'scrapyard',w:scrapArea.w,h:scrapArea.h,z:0}];
 // Non-gameplay representative on the actual printed track and VP positions.
 // markerPreview is a navigation-only mode; never duplicate the physical inventory.
 // Optional source-to-render comparison only: both views of one representative, not game inventory.
 if(moonPreview&&!moonPractice){const g=moonSampleWorld();for(const [i,asset] of Object.keys(selectedMoonAssets).entries()){const id='preview-'+asset;anchors[id]={x:moonPreviewArea.x+44+i*52,y:moonPreviewArea.y+31};surfaces.push({id,asset,anchor:id,...g,z:11,projection:'sprite',selectable:false});}}
 // Only full ordinary cells whose printed hex is within the current map crop.
 // Row 0 is nebula, outer half cells and bottom clipped row are pending source review.
 const gridSlots=Object.entries(boardLayout.anchors).filter(([id])=>/^region-(?:[13]-[0-4]|[24]-[1-4])$/.test(id)).map(([id,p])=>({id,...p,angle:0}));
 const normalTiles=new Set(regionCatalog.filter(r=>r.type==='planet'||r.type==='alliance').map(r=>'tile-'+r.id));
 const gridPlacement=createGridPlacement({map:{x:38,y:516,w:872,h:643},slots:gridSlots,radius:regionWorldSize[0]*.48,accepts:id=>normalTiles.has(id)});
 // Visual free-placement connection, not the full Populate rule validator.
 const isDevelopment=id=>/^(observatory|factory|spaceport|city|obelisk)-[1-3]$/.test(id);
 const mountPrefix='mount:';
 const mountTarget=(id,p,state)=>{
  if(!isDevelopment(id))return null;
  const available=Object.values(state).filter(a=>a.asset==='transport'&&a.visible&&!Object.values(state).some(b=>b.id!==id&&b.anchor===mountPrefix+a.id));
  const candidates=available.map(a=>({a,d:Math.hypot(p.x-a.x,p.y-a.y)})).filter(o=>o.d<=12).sort((a,b)=>a.d-b.d||Number(b.a.id===state[id]?.anchor?.slice(mountPrefix.length))-Number(a.a.id===state[id]?.anchor?.slice(mountPrefix.length))||a.a.id.localeCompare(b.a.id));
  const host=candidates[0]?.a;
  return host?{kind:'snap',slotId:mountPrefix+host.id,x:host.x,y:host.y,angle:host.angle}:null;
 };
 const placement=(id,p,state)=>{
  // Compact storage moved the old energy tray to the common rack. Its legacy
  // physical boundary must not reject a moon entering the new supply staging bay.
  const area=compactLayout?.byId&&selectedAreas['moon-supply'];
  if(area&&/^(compact-moon-(?:blue|brown|green|red|yellow|nebula)|compact-e-moon)$/.test(state[id]?.asset??'')&&p.x>=area.x&&p.x<=area.x+area.w&&p.y>=area.y&&p.y<=area.y+area.h)return {kind:'free',x:p.x,y:p.y};
  return resolveResourcePlacement(id,p,state)??mountTarget(id,p,state)??gridPlacement(id,p,state);
 };
 const legacyAssetIds=[...new Set([...surfaces,...pieces].flatMap(p=>[p.asset,...(p.referenceFaces||[])]))];
 const compactLayout=compact?applyCompactLayout({anchors,pieces,surfaces,assets:selectedArt,areas:selectedAreas}):null;
 const bounds=physicalWorkspaceBounds({x:0,y:0,w:Math.max(raiderWorldWidth,resourceWorldWidth,diceSupplyArea.x+diceSupplyArea.w+20,leaderSupplyArea.x+leaderSupplyArea.w+20,compactLayout?.bounds.w??0),h:Math.max(1900,compactLayout?.bounds.h??0)},workspaceBounds);
 const world=createBoardWorld({bounds,anchors,surfaces,pieces,assets:selectedArt},{show:pieces.map(p=>p.id)},{mode:'free',placement,stacks:[...allExampleStacks.map(d=>compactLayout?.stackOverrides.get(d.id)||d),...(compactLayout?.stacks||[])]});
 if(compactLayout){world.compactStackDefs=compactLayout.byId;world.compactExampleStackDefs=compactLayout.stackOverrides;const assetIds=world.assetIds;world.assetIds=()=>[...new Set([...assetIds(),...legacyAssetIds])];}
 // The mounted visual shares the ship's position and its raised mating socket.
 const baseList=world.displayList.bind(world),baseMove=world.move.bind(world),baseMoveMany=world.moveMany.bind(world);
 world.displayList=(preview=null)=>{
  const list=baseList(preview),state=world.snapshot(),byId=new Map(list.map(r=>[r.id,r]));
  for(const r of list){if(!isDevelopment(r.id))continue;
   const target=preview?.id===r.id?mountTarget(r.id,preview,state)?.slotId:r.anchor;
   if(!target?.startsWith(mountPrefix))continue;
   const host=byId.get(target.slice(mountPrefix.length));if(!host)continue;
   r.x=host.x;r.y=host.y;r.lift=host.lift||0;r.angle=host.angle||0;
   r.supportHeight=mmToWorld(8.7);r.supportOffsetY=-mmToWorld(31.5*.15);
   r.groundContactY=developmentMountAtlas.frames[r.asset.slice(12)].mountContactY;r.mountedOn=host.id;
  }return compactLayout?list.filter(r=>!compactLayout.byId.has(r.containerId)||(compactLayout.byId.get(r.containerId)?.moonTray||compactLayout.byId.get(r.containerId)?.discStack)||r.pickVisibility!=='hidden').map(r=>{const d=compactLayout.byId.get(r.containerId);return d&&preview?.id!==r.id?((d.moonTray||d.discStack)?{...r,x:d.x,y:d.y,supportHeight:(r.stackOrder??0)*r.physicalHeight,contactFootprint:r.stackOrder>0?[0,0]:r.contactFootprint}:{...r,x:d.x,y:d.y}):r}):list;
 };
 world.move=(id,dest)=>{
  const state=world.snapshot(),mounted=Object.values(state).filter(a=>a.anchor===mountPrefix+id);
  if(!mounted.length)return baseMove(id,dest);
  const target=typeof dest==='string'?anchors[dest]:dest;if(!target)return baseMove(id,dest);
  return baseMoveMany([{id,dest},...mounted.map(a=>({id:a.id,dest:target}))]);
 };
 return {world,assets:selectedArt,areas:selectedAreas,coverage:'physical construction workspace: four boards, nine ships, 150 resource pieces in five separate shared tray candidates (unallocated example), 36 dice reserve instances (white expansion reference), 45 unallocated leaders (including fifth-player expansion), ten Galactic Dawn card backs, two event markers, 24 player progress/VP markers and seventy-nine reward/damage tokens plus five provisional Mechaphage tokens. Fourteen verified region faces, ten on map and four in reserve; all fifteen development miniatures (five types; observatory visual approval, four other designs pending full visual/physical validation), fourteen raider designs, twenty-two reserve pieces; twelve published size records and two provisional size records. Board and station scale calibrated from official PDF; ships/developments use official campaign dimensions; resource illustration establishes planar size only. Raider stand heights, Hive/Hornet dimensions and tray dimensions remain candidates.'};
}
