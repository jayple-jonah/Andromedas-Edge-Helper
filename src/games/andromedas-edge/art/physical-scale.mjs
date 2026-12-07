/* Physical scale calibration from the original official rulebook PDF.
 * No artwork copied; only image placement measurements and alpha bounds.
 * AE_rulebook_main_final_part1.pdf SHA256:
 * 12db1660babe18a4c1da6a97865b7604264b0061124f78d5e1544036c45c92a3
 * p4–5 share a common layout scale. p7 independently checks the station.
 * PDF points are image placement bounds, not PDF page size or raster resolution.
 */
const freeze=Object.freeze;
export const scaleEvidence=freeze({
 moduleMm:45,factionMm:freeze([180,68.5]),
 modulePt:34.7142333984375,
 mainPt:freeze([454.74310302734375,573.4368286132812]),
 stationPt:freeze([240.12840270996094,164.8925018310547]),
 stationMask:freeze([909/1002,640/688]),
 regionPt:freeze([83.26190185546875,63.229461669921875]),
 eventPt:freeze([115.62698364257812,115.62701416015625]),
 scrapyardPt:freeze([115.62698364257812,115.62701416015625]),
 stationP7Pt:freeze([528.329109,362.795593]),
 factionP7Pt:freeze([305.223785,117.007294]),
 stationP7Mask:freeze([1998/2202,1405/1512]),
});
const e=scaleEvidence, mmPerPt=e.moduleMm/e.modulePt;
const byPt=v=>freeze(v.map(n=>n*mmPerPt));
const mask=(v,m)=>freeze(v.map((n,i)=>n*m[i]));
export const physicalDimensionsMm=freeze({
 board:byPt(e.mainPt),stationFrame:byPt(e.stationPt),
 stationOutline:mask(byPt(e.stationPt),e.stationMask),
 region:byPt(e.regionPt),eventFrame:byPt(e.eventPt),scrapyardFrame:byPt(e.scrapyardPt),
 module:freeze([45,45]),faction:e.factionMm,
});
export const stationCrossCheckMm=freeze(e.stationP7Pt.map(n=>n*e.factionMm[0]/e.factionP7Pt[0]));
export const stationOutlineCrossCheckMm=mask(stationCrossCheckMm,e.stationP7Mask);
// Retain the existing main board world width. Raster sizes remain independent.
export const calibratedWorldUnitsPerMm=948/physicalDimensionsMm.board[0];
export const mmToWorld=n=>n*calibratedWorldUnitsPerMm;
export const calibratedWorldSize=id=>{
 const v=physicalDimensionsMm[id];if(!v)throw Error('unknown physical dimension '+id);
 return v.map(mmToWorld);
};
// Illustration bounds only: ordinary resource images on p4 share the setup scale.
// They do NOT establish deluxe plastic thickness or vertical height.
export const resourceIllustrationEvidence=freeze({
 energy:freeze({xref:381,mm:freeze([15.06,15.06])}),
 titanium:freeze({xref:382,mm:freeze([23.01,17.00])}),
 ice:freeze({xref:383,mm:freeze([15.99,17.00])}),
 nanocarbon:freeze({xref:384,mm:freeze([17.00,17.00])}),
 credit:freeze({xref:380,mm:freeze([19.03,25.04])}),
});
/* Convert local artwork coordinates to the calibrated world frame. Keep the
 * caller's centre/origin policy explicit; do not silently migrate saves. */
export function calibratedLocalPoint(id,artWidth,artHeight,x,y){
 const [w,h]=calibratedWorldSize(id);
 if(![artWidth,artHeight,x,y].every(Number.isFinite)||artWidth<=0||artHeight<=0)throw Error('invalid artwork coordinates');
 return {x:x*w/artWidth,y:y*h/artHeight};
}

export const stationOrigin=freeze({x:0,y:1230});
export const stationWorldSize=freeze(calibratedWorldSize('stationFrame'));
export const stationPoint=(x,y)=>{const p=calibratedLocalPoint('stationFrame',970,667,x,y);return {x:stationOrigin.x+p.x,y:stationOrigin.y+p.y}};
export const regionWorldSize=freeze(calibratedWorldSize('region'));
// Trimmed artwork preserves its existing aspect inside the calibrated circular board frame.
export const eventWorldSize=freeze([calibratedWorldSize('eventFrame')[0],calibratedWorldSize('eventFrame')[0]*560/579]);
export const scrapyardWorldSize=freeze([calibratedWorldSize('scrapyardFrame')[0],calibratedWorldSize('scrapyardFrame')[0]*571/591]);
export const resourceDisplaySize=id=>{const e=resourceIllustrationEvidence[id];if(!e)throw Error('unknown resource '+id);const n=mmToWorld(Math.max(...e.mm));return [n,n]};
export const lessonLayout=freeze({source:freeze({x:80,y:1675}),wrong:freeze({x:320,y:1675}),target:freeze({x:200,y:1675}),focus:freeze({x:10,y:1580,w:380,h:195}),radius:20});

// Plan sizes are from the rulebook illustration. Heights are provisional
// visual models for the deluxe tokens, not independently measured dimensions.
export const resourceHeightMm=freeze({energy:3,titanium:4.5,ice:6,nanocarbon:5,credit:3});
export function resourceReliefMetrics(id){
 const e=resourceIllustrationEvidence[id],H=resourceHeightMm[id];if(!e||!H)throw Error('unknown resource '+id);
 const [W,D]=e.mm,pad=.8,vw=W+2*pad,vh=D*Math.sin(65*Math.PI/180)+H*Math.cos(65*Math.PI/180)+2*pad;
 return {W,H,D,w:mmToWorld(vw),h:mmToWorld(vh),rasterWidth:128,rasterHeight:Math.round(128*vh/vw)};
}
export function resourceReliefSize(id){const m=resourceReliefMetrics(id);return [m.w,m.h]}
export function resourceReliefGeometry(id){if(!resourceHeightMm[id])return {};const m=resourceReliefMetrics(id);return {physicalWidth:mmToWorld(m.W),physicalHeight:mmToWorld(m.H),physicalDepth:mmToWorld(m.D)}}

// Campaign marbled D6 specification: 12 mm for all game editions (pre-production render).
// Standard brown raider assumed same scale; jumbo accessory 20 mm is excluded.
export const standardDieMm=12;
export const standardDieWorld=mmToWorld(standardDieMm);
// Fixed reserve pose, matching the 65-degree tabletop elevation. Symmetric crop
// about the projected cube centre; dimensions are independent of raster pixels.
export const diceReserveYaw=18*Math.PI/180;
export const diceReserveFrame=freeze({w:(Math.cos(diceReserveYaw)+Math.sin(diceReserveYaw))*2+.10,h:2*((Math.cos(diceReserveYaw)+Math.sin(diceReserveYaw))*Math.sin(65*Math.PI/180)+Math.cos(65*Math.PI/180))+.10});
export const diceReserveDisplaySize=freeze([standardDieWorld*diceReserveFrame.w/2,standardDieWorld*diceReserveFrame.h/2]);

// Shared fixed-view contract. Screen y grows downward. The toward-viewer
// vector MUST be orthogonal to the screen plane; positive world y is near.
const elev65=65*Math.PI/180,S65=Math.sin(elev65),C65=Math.cos(elev65);
export const fixedView65=freeze({sin:S65,cos:C65,screenY:freeze([0,S65,-C65]),towardViewer:freeze([0,C65,S65])});
export const fixedViewDepth=([x,y,z])=>y*C65+z*S65;
export const fixedViewProject=([x,y,z])=>[x,y*S65-z*C65];
