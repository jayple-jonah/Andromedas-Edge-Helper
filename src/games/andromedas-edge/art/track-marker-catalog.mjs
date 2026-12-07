import {mmToWorld} from './physical-scale.mjs';
// Basic set only. 65-degree representative geometry retained without reprojecting.
export const markerColors=Object.freeze(['purple','blue','green','yellow']);
export const progressTracks=Object.freeze(['science','industry','supremacy','commerce','civilization']);
const ko={purple:'보라색',blue:'파란색',green:'초록색',yellow:'노란색'};
export const markerGeometry=Object.freeze({w:mmToWorld(12*112/98),h:mmToWorld(12*112/98),physicalHeight:mmToWorld(3.5),physicalWidth:mmToWorld(12),physicalDepth:mmToWorld(12),groundContactY:3/112,contactFootprint:[.4,.36]});
export const markerArt=Object.freeze(Object.fromEntries(markerColors.flatMap(color=>['track','vp'].map(kind=>{const id=kind+'-'+color;return [id,{url:new URL('./track-marker-'+color+'.svg',import.meta.url),symbol:id,width:48,height:48,master:'track-marker-'+color+'-candidate-v1',detailSprite:true,detailFast:true,detailMax:512,label:ko[color]+(kind==='vp'?' 승점 표식':' 진보 트랙 표식')}]}))));
export const markerIds=Object.freeze(markerColors.flatMap(c=>[...progressTracks.map(t=>'marker-track-'+t+'-'+c),'marker-vp-'+c]));
// Illustrative four-player pre-faction placement: stagger pieces by less than a diameter to keep each selectable.
export function addBasicMarkers(anchors,pieces){
 for(const [i,color] of markerColors.entries()){
  for(const track of progressTracks){const id='marker-track-'+track+'-'+color,home=id+'-home',p=anchors['track-'+track+'-start'];anchors[home]={x:p.x+(i%2?1:-1)*10,y:p.y+(i<2?-1:1)*7};pieces.push({id,asset:'track-'+color,anchor:home,...markerGeometry,z:11,projection:'sprite'});}
  const id='marker-vp-'+color,home='vp-'+(i+1);if(!anchors[home])throw Error('Missing VP anchor '+home);pieces.push({id,asset:'vp-'+color,anchor:home,...markerGeometry,z:11,projection:'sprite'});
 }
}
// Strict migration: only the complete prior inventory missing exactly these 24 IDs.
// All existing rows and positions remain byte-for-byte unchanged.
export function migrateBasicMarkers(board,baseline){
 const missing=Object.keys(baseline).filter(id=>!Object.hasOwn(board,id));
 if(!missing.length)return true;
 if(missing.length!==markerIds.length||!markerIds.every(id=>missing.includes(id))||Object.keys(board).length!==Object.keys(baseline).length-markerIds.length)return false;
 for(const id of markerIds)board[id]={...baseline[id]};return true;
}
