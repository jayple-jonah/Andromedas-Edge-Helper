/* Run with pinned AE source file: node scripts/test-ae-launch-adapter.mjs /path/to/ae-progress.js */
import {readFileSync} from 'node:fs';
import BGH from '../src/engine/board-engine.mjs';
import {compileLaunch} from '../src/engine/ae-launch-adapter.mjs';
function checkLaunch(B,d,compileLaunch){
 const results=[];let checks=0,maxError=0;
 for(const a of d.L_SCENES){const plan=d.launchPlan(a),compiled=compileLaunch(B,a,d.L_POS,d.L_PIECES,plan),times=new Set([0,plan.end,plan.land,plan.echo,plan.result,plan.result+plan.typing]);for(let t=0;t<=plan.end;t+=50)times.add(t);for(const [,dest,start,end] of a.moves)for(const t of [start,end,(start+end)/2])for(const delta of [-.01,0,.01])if(t+delta>=0&&t+delta<=plan.end)times.add(t+delta);
 const ordered=[...times].sort((a,b)=>a-b);let count=0;
 for(const t of [...ordered,...ordered.slice().reverse()]){const snap=compiled.sample(t);if(snap.caption.text!==a.copy||snap.state.example!==a.id||snap.state.rule!==a.rule)throw Error("source metadata");for(const p of snap.pieces){const old=d.launchState(a,p.id,t);const err=Math.max(Math.abs(old.pos[0]-p.x),Math.abs(old.pos[1]-p.y));maxError=Math.max(maxError,err);if(err>1e-8||old.visible!==(p.opacity>0))throw Error(a.id+" "+p.id+" "+t);count++;checks++}}
 results.push({id:a.id,label:a.label,rule:a.rule,duration:plan.end,tracks:a.moves.length,samples:ordered.length*2,checks:count});
 }return {sourceBlob:"1188141a27739a7bf879e2715cf549f1fac26169",scenes:results,checks,maxCoordinateError:maxError,limits:"Actual source motion regression in JS isolate; visibility and x/y only, no official rules revalidation, browser visual or mobile FPS."}
}
const s=readFileSync(process.argv[2],'utf8');const data=new Function(s.slice(s.indexOf('const G='),s.indexOf('const S='))+s.slice(s.indexOf('const L_POS='),s.indexOf('// Launch-bay vector artwork'))+'\nreturn {L_POS,L_PIECES,L_SCENES,launchPlan,launchState,launchEligibility};')();console.log(JSON.stringify(checkLaunch(BGH,data,compileLaunch),null,2));
