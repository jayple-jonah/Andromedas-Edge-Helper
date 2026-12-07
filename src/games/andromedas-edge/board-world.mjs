import data from './world-package.mjs';
import {createBoardWorld} from '../../engine/board-world.mjs';
// Actual source-derived region geometry. Rendering adapters prepare the indicated crop and mask
// before use; do not stretch the raw source or change approved ship art.
export function makeAEWorld({layoutId='launchReference',mode='free',rules=null}={}){
 const l=data.layouts[layoutId];if(!l)throw Error('unknown layout '+layoutId);
 const assets=Object.fromEntries([...data.catalog.flatMap(c=>c.assets),...data.extraAssets].map(a=>[a.id,{...a}]));
 for(const [id,ship] of Object.entries(data.shipArt.approvedFriendlyMap))assets[id]={...assets[id],approvedShip:ship,masterPath:data.shipArt.masterPath,masterBlob:data.shipArt.masterBlob};
 const surfaces=l.regions.map(r=>{
  const a=assets[r.asset];if(!a)throw Error('missing region asset '+r.asset);
  const id='region-art:'+r.id;assets[id]={...a,id,render:{type:'hex',width:r.w,height:r.h,crop:r.crop,outline:r.outline}};
  return {id:'region:'+r.id,asset:id,anchor:r.anchor,w:r.w,h:r.h,z:0,label:r.label};
 });
 const world=createBoardWorld({bounds:l.bounds,anchors:l.anchors,surfaces,pieces:l.pieces.map(p=>({...p,z:10})),assets},l.initial,{mode,rules});
 return {world,assets,regions:l.regions,catalog:data.catalog,coverage:l.coverage,source:data.source};
}
