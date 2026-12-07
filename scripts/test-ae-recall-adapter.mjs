import assert from 'node:assert/strict';
import BGH from '../src/engine/board-engine.mjs';
import {compileRecallSchedule} from '../src/engine/ae-recall-adapter.mjs';
// Synthetic timing fixture; actual authored schedule is verified in the mounted v99 film.
const fixture={ships:{cruiser:[[1000,2000],[9000,10000]],science:[[2000,3000],[4000,5500],[9000,10000]]},tokens:{e1:[[2500,3500,0,0,1,2],[6000,7000,1,2,2,3],[9100,10000,2,3,4,5]]},glows:{progress:[[7000,7900]],score:[[4000,4850]]},scenes:Array.from({length:6},(_,i)=>({begin:i*2000,end:(i+1)*2000,label:'scene'+i})),duration:12000};
const result=compileRecallSchedule(BGH,fixture).verify();
assert.equal(result.comparisons,5460);assert.equal(result.samples,546);assert.equal(result.maxDelta,0);
for(const bad of [{...fixture,duration:1000},{...fixture,ships:{a:[[100,200],[150,300]]}},{...fixture,scenes:[{begin:10,end:12000,label:'bad'}]}])assert.throws(()=>compileRecallSchedule(BGH,bad));
console.log(JSON.stringify({...result,rejected:3,fixture:'synthetic; not actual recall browser'},null,2));
