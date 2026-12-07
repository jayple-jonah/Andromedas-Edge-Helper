// Official basic rulebook p3, xref151 (25×24px): circular black/white striped face.
// Diameter and fine stripe contours are provisional; no automatic faction effect.
export const mechaphageIds=Object.freeze(Array.from({length:5},(_,i)=>'mechaphage-'+(i+1)));
export const mechaphageArt=Object.freeze({'mechaphage-token':{url:new URL('./mechaphage-token-candidate.svg',import.meta.url),width:48,height:48,master:'mechaphage-candidate-v1',detailPlane:true,detailFast:true,detailMax:512,label:'메카파지 토큰 · 도안·치수 후보'}});
export function addMechaphageTokens(anchors,pieces){for(const [i,id] of mechaphageIds.entries()){const home=id+'-reserve';anchors[home]={x:1007+i*31,y:955};pieces.push({id,asset:'mechaphage-token',anchor:home,w:16,h:16,z:10,projection:'plane'});}}
export function migrateMechaphageTokens(board,baseline){
 const missing=mechaphageIds.filter(id=>!Object.hasOwn(board,id));
 if(!missing.length)return true;
 if(missing.length!==5||missing.some(id=>!baseline[id]))return false;
 // Later inventory/snapshot validation still rejects unrelated missing/extra IDs.
 for(const id of missing)board[id]={...baseline[id]};return true;
}
