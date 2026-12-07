// Published original crowdfunding sizing graphic (W × H × D, millimetres).
// https://imgcdn.gamefound.com/richtextimage/richtext/c038e60e-487a-4f98-9a82-beb386b97b50.png
// Campaign dimensions are not a caliper measurement of a delivered copy.
export const miniatureDimensionsMm=Object.freeze({
 transport:[40.6,10.7,31.5],fighter:[19,8,33],science:[22,8.5,39],cruiser:[22,12,48],
 leader:[8,15.5,8],observatory:[36,38,36],factory:[36,29,36],spaceport:[39,34,49.5],city:[35,54,31],obelisk:[36,66,36]
});
// Common rulebook-calibrated physical scale.
import {calibratedWorldUnitsPerMm} from './physical-scale.mjs';
export const worldUnitsPerMm=calibratedWorldUnitsPerMm;
const aspect={transport:256/194,fighter:159/256,science:149/256,cruiser:119/256};
export function shipDisplaySize(id){
 const [w,,d]=miniatureDimensionsMm[id], ratio=aspect[id];
 const width=Math.min(w,d*ratio)*worldUnitsPerMm;
 return [width,width/ratio];
}
// v2: the maximum painted body width is 190 viewBox units, excluding outline/shadow.
// Projected height is derived from the independently authored oblique view, not a measured vertical projection.
export const observatoryDisplaySize=Object.freeze([36*worldUnitsPerMm*240/190,36*worldUnitsPerMm*312/190]);

// The common width scale is anchored to the approved transport. The four oblique
// projections use their own visible body widths, not the transparent canvas width.
// These are provisional visual sizes, not measurements of the mating recess.
const developmentProjections=Object.freeze({factory:[190,252],spaceport:[204,300],city:[196,372],obelisk:[184,448]});
export function developmentDisplaySize(id){
 if(id==='observatory')return observatoryDisplaySize;
 const [bodyWidth,canvasHeight]=developmentProjections[id];
 const pxPerViewUnit=miniatureDimensionsMm[id][0]*worldUnitsPerMm/bodyWidth;
 return [240*pxPerViewUnit,canvasHeight*pxPerViewUnit];
}

// Official W/H/D; retain the authored oblique silhouette.
export function miniatureWorldGeometry(asset){
 const id=asset.startsWith('development-')?asset.slice(12):asset;
 const d=miniatureDimensionsMm[id];if(!d)return {};
 return {physicalWidth:d[0]*worldUnitsPerMm,physicalHeight:d[1]*worldUnitsPerMm,physicalDepth:d[2]*worldUnitsPerMm};
}

/* 65-degree hull candidate. The approved top art stays byte-for-byte inside
 * each new symbol. Visible vertical extent derives from campaign H × cos65. */
const hullFrames=Object.freeze({
 transport:[260,197,256],fighter:[125,201,159],science:[143,245,149],cruiser:[135,291,119]
});
export function shipHullMetrics(id){
 const [vw,vh,rw]=hullFrames[id], [w]=shipDisplaySize(id);
 const extension=miniatureDimensionsMm[id][1]*worldUnitsPerMm*Math.cos(65*Math.PI/180);
 const extra=extension*vw/w;
 const viewHeight=vh+extra;
 return {w,h:w*viewHeight/vw,extra,rasterWidth:rw,rasterHeight:Math.round(rw*viewHeight/vw),vw,vh};
}
export function shipHullDisplaySize(id){const m=shipHullMetrics(id);return [m.w,m.h]}

/* Source-based 65° relief frame, centred on ground position at H/2.
 * Plan width/depth and maximum elevation are official campaign dimensions;
 * a transparent 0.8 mm border is not part of the miniature. */
export function shipReliefMetrics(id){
 const [W,H,D]=miniatureDimensionsMm[id],pad=.8;
 const vw=W+2*pad,vh=D*Math.sin(65*Math.PI/180)+H*Math.cos(65*Math.PI/180)+2*pad;
 const rw=hullFrames[id][2],rh=Math.round(rw*vh/vw);
 return {W,H,D,vw,vh,w:vw*worldUnitsPerMm,h:vh*worldUnitsPerMm,rasterWidth:rw,rasterHeight:rh};
}
export function shipReliefDisplaySize(id){const m=shipReliefMetrics(id);return [m.w,m.h]}

// Physically calibrated projected frames for the existing separately sculpted
// development masters. Same 65-degree elevation as the ships, no extra
// extrusion. Visible local shape is interpreted from the artwork.
export function developmentReliefMetrics(id){
 const [W,H,D]=miniatureDimensionsMm[id],pad=1.2;
 const vw=W+2*pad,vh=D*Math.sin(65*Math.PI/180)+H*Math.cos(65*Math.PI/180)+2*pad;
 const rw=id==='observatory'?480:400;
 return {W,H,D,vw,vh,w:vw*worldUnitsPerMm,h:vh*worldUnitsPerMm,rasterWidth:rw,rasterHeight:Math.round(rw*vh/vw)};
}
export function developmentReliefDisplaySize(id){const m=developmentReliefMetrics(id);return [m.w,m.h]}
