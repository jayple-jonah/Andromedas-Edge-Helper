// Geometry regression: never infer visual acceptance from pixels or CI alone.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fixedView65,fixedViewDepth,fixedViewProject,mmToWorld} from '../src/games/andromedas-edge/art/physical-scale.mjs';
const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
const {screenY,towardViewer}=fixedView65;
assert.ok(Math.abs(dot(screenY,towardViewer))<1e-12,'camera normal must be perpendicular to screen plane');
assert.ok(Math.abs(Math.hypot(...towardViewer)-1)<1e-12);
assert.ok(fixedViewDepth([0,1,0])>0&&fixedViewDepth([0,-1,0])<0&&fixedViewDepth([0,0,1])>0);
assert.ok(fixedViewProject([0,1,0])[1]>0&&fixedViewProject([0,0,1])[1]<0);
// An oriented cube must expose the top and the near vertical faces, never the rear faces.
const yaw=Math.PI/12,rot=([x,y,z])=>[x*Math.cos(yaw)-y*Math.sin(yaw),x*Math.sin(yaw)+y*Math.cos(yaw),z];
const axes=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
assert.deepEqual(axes.map(n=>fixedViewDepth(rot(n))>0),[true,false,true,false,true,false]);
for(const path of ['scripts/build-leader-art.mjs','scripts/build-dice-reserve-art.mjs','src/games/andromedas-edge/dice-tray-presentation.mjs']){
 const s=readFileSync(path,'utf8');assert.ok(s.includes('fixedView65'),path+' must use shared camera contract');
 assert.ok(!/\[0,\s*-(?:C|cos65),\s*(?:S|sin65)\]/.test(s),path+' reversed near normal');
}
const leader=readFileSync('src/games/andromedas-edge/art/leader-masters.svg','utf8');
for(const m of leader.matchAll(/<symbol id="leader-[^"]+"[\s\S]*?<\/symbol>/g))for(const part of ['peg','head','top'])assert.ok(m[0].includes('data-part="'+part+'"'),'leader missing '+part);
console.log('Fixed-view camera basis, near-face visibility and authored geometry checks passed');
