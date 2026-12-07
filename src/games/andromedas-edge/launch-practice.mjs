import boardLayout from './art/main-board-layout.mjs';
import {stationPoint,scrapyardWorldSize} from './art/physical-scale.mjs';
import {basicShips} from './ship-reference.mjs';
import {planRaiderStrike,selectRaiderStrike} from './raider-strike.mjs';
// Basic unupgraded ships only, official final base rulebook pp9–11,15.
// All input facts must be explicit. Unknown facts are not interpreted as absence.
// No faction/card/expansion exceptions evaluated, no mutation of an actual game.
const decision=(status,reason,rule='B05-04',extra={})=>({status,reason,rule,...extra});
export function evaluateBasicLaunch(f={}){
 const ship=basicShips[f.ship];
 if(!ship||f.basicOnly!==true)return decision('unknown','기본 함선 성능과 별도 능력 여부를 확인하세요.','B10-01');
 if(f.inBay===false)return decision('blocked','발사 구역의 건조된 함선만 발사할 수 있습니다.','B05-01');
 if(f.inBay!==true)return decision('unknown','발사 구역의 함선인지 확인하세요.','B05-01');
 if(!['planet','alliance','nebula'].includes(f.targetType))return decision('unknown','지역 종류와 특수 지역 규칙을 확인하세요.');
 if(f.targetType==='nebula'&&f.ship!=='science')return decision('blocked','항해 능력이 없는 기본 함선은 성운에 발사할 수 없습니다.');
 if(f.targetType==='alliance'){if(f.canActivate===false)return decision('blocked','동맹 기지 행동을 수행할 수 있어야 합니다.');if(f.canActivate!==true)return decision('unknown','동맹 기지의 행동 비용·조건 확인이 필요합니다.');}
 if(!Number.isInteger(f.ownOnMap)||f.ownOnMap<0)return decision('unknown','지도 위 자기 함선 수를 확인하세요.','B05-02');
 if(typeof f.ownAtTarget!=='boolean'||typeof f.opponentAtTarget!=='boolean'||typeof f.raiderAtTarget!=='boolean')return decision('unknown','목표 지역의 실제 점유를 확인하세요.','B05-02');
 if(f.ownOnMap===0&&f.ownAtTarget)return decision('unknown','자기 함선 점유 정보가 서로 다릅니다.');
 if(f.ownOnMap===0){if((f.opponentAtTarget||f.raiderAtTarget)&&f.ship!=='fighter')return decision('blocked','첫 발사는 비점유 지역에만 가능합니다. 공격 능력은 예외입니다.','B05-02');return decision('allowed',f.ship==='fighter'&&(f.opponentAtTarget||f.raiderAtTarget)?'공격 능력으로 첫 발사의 점유 제한을 예외 처리합니다.':'첫 발사는 빈 지역에 사거리 제한 없이 가능합니다.','B05-02',{energyCost:0});}
 if(f.ownAtTarget)return decision('blocked','후속 발사는 자기 함선이 있는 지역에 할 수 없습니다.','B05-03');
 if(!Number.isInteger(f.distance)||f.distance<1)return decision('unknown','새 함선 기준으로 다른 자기 함선까지의 최단 지역 수를 확인하세요.','B05-03');
 if(f.distance<=ship.range)return decision('allowed','새로 발사하는 함선의 사거리 이내입니다.','B05-03',{energyCost:0});
 if(f.ship!=='cruiser')return decision('blocked','새로 발사하는 함선의 사거리를 초과합니다.','B05-03');
 if(f.jump===false)return decision('blocked','도약을 사용하지 않으면 사거리를 초과합니다.','B05-03');
 if(f.jump!==true||!Number.isInteger(f.energy)||f.energy<0)return decision('unknown','도약 사용 및 보유 에너지 확인이 필요합니다.','B10-01');
 if(f.energy<1)return decision('blocked','도약에 에너지 1개가 필요합니다.','B10-01');
 return decision('allowed','에너지 1개를 지불하여 사거리를 무한으로 합니다. 다른 진입 제한은 유지됩니다.','B10-01',{energyCost:1});
}
export function activationInstruction(type,{moons=null,resource=null,base=null}={}){
 if(type==='planet'){if(!Number.isInteger(moons)||moons<0)return {kind:'unknown',text:'남은 위성 확인 → 있으면 맨 위 위성 1개, 없으면 인쇄 자원.',rule:'B06-02'};
  if(moons>0)return {kind:'moon',text:'맨 위 위성 1개를 정거장에 가져옵니다. 인쇄 자원 대신 선택 불가.',rule:'B06-02'};
  if(!['energy','titanium','ice','nanocarbon','credit'].includes(resource))return {kind:'unknown',text:'행성 인쇄 자원을 확인하세요.',rule:'B06-02'};
  return {kind:'resource',resource,count:1,text:'위성이 없으므로 인쇄 자원 1개를 획득합니다.',rule:'B06-02'};}
 if(type==='nebula')return {kind:'manual',text:'남은 위성 획득 후 이벤트 덱 위 2장을 비공개 확인하고 위·아래에 1장씩 둡니다.',rule:'B06-03'};
 if(type==='alliance'){
  if(base==='trade')return {kind:'trade',text:'자원 2개 지불 → 크레딧 2개 획득.',rule:'B06-06'};
  if(base==='monolith')return {kind:'monolith',text:'자원 2개 지불 → 전술 카드 3장 뽑기.',rule:'B06-05'};
  if(base==='shipyard')return {kind:'repair',text:'건조 또는 수리 1회. 이번 예시는 폐기장 함선을 수리 바지선으로 이동합니다.',rule:'B06-09'};
  return {kind:'manual',text:'발사한 기지의 행동을 반드시 수행합니다.',rule:'B06-04'};
 }
 return {kind:'unknown',text:'지역 유형 확인 필요',rule:'B06-01'};
}
// Explicit, fully checked input facts only; p.11 and Appendix pp12–13.
// All in-range S-class units join one selected S-class strike, not only the
// same miniature type. Special requirements must be separately confirmed.
export function evaluateRaidStrike({targetType,occupants,others,selected=null,complete=false}={}){
 const grades=['S','A','B','C','D'];
 const valid=r=>r&&typeof r.id==='string'&&grades.includes(r.grade);
 if(!Array.isArray(occupants)||!occupants.every(valid)||new Set(occupants.map(r=>r.grade)).size>1)return {status:'unknown',reason:'활성 지역의 약탈자 등급 확인 필요',ids:[]};
 if(occupants.some(r=>r.grade!=='S'))return {status:'none',reason:'이미 S급 이외의 약탈자가 있어 추가 공습 없음',ids:[]};
 if(complete!==true||!Array.isArray(others)||!others.every(r=>valid(r)&&typeof r.eligible==='boolean')||new Set([...occupants,...others].map(r=>r.id)).size!==occupants.length+others.length)return {status:'unknown',reason:'지도 위 약탈자의 사거리와 개별 공습 조건 확인 필요',ids:[]};
 const candidates=others.filter(r=>r.eligible&&(!occupants.length||r.grade==='S')&&(!['ancient-brain','raider-ancient-brain-1'].includes(r.id)||targetType==='alliance'));
 if(!candidates.length)return {status:'none',reason:'조건에 맞는 추가 공습 약탈자 없음',ids:[]};
 if(selected===null&&candidates.length===1)selected=candidates[0].id;
 const chosen=candidates.find(r=>r.id===selected);
 if(!chosen)return {status:'choose',reason:'공습 가능한 약탈자 중 하나를 반드시 선택',ids:[],candidates:candidates.map(r=>r.id)};
 const ids=chosen.grade==='S'?candidates.filter(r=>r.grade==='S').map(r=>r.id):[chosen.id];
 return {status:'strike',reason:chosen.grade==='S'?'선택한 S급과 공습 가능한 S급 모두 진입':'선택한 약탈자 1기 진입',ids};
}
export function battleRequirement({sides,complete=false}={}){
 if(complete!==true||!Array.isArray(sides)||!sides.every(s=>typeof s==='string'&&s.length>0))return {status:'unknown',text:'최초 활성 지역에 남은 적대 세력을 확인하세요.'};
 const count=new Set(sides).size;return {status:count>=2?'required':'none',text:count>=2?'최초 활성 지역에 적대 세력이 둘 이상 → 전투 필수':'적대 세력이 둘 미만 → 전투 없음'};
}
const pos=id=>({...boardLayout.anchors[id]});
const target=(slot,extra={})=>({slot,point:pos(slot),...extra});
const civ=target('region-1-1',{label:'문명 행성',type:'planet',resource:'ice'}),sup=target('region-2-1',{label:'패권 행성',type:'planet',resource:'energy'}),neb=target('region-0-2',{label:'성운 3',type:'nebula'});
// The explicit distances below are authored adjacent / same-row examples on the
// current sample map, not a general distance solver or inference from user's board.
const cases={
 'launch-first':{title:'첫 발사',ship:'transport',id:'transport-1',target:civ,own:0},
 'launch-next':{title:'후속 발사',ship:'transport',id:'transport-2',target:sup,own:1,origin:'region-1-1',distance:1},
 'launch-attack':{title:'공격 예외',ship:'fighter',id:'fighter',target:civ,own:0,raider:true},
 'launch-jump':{title:'도약 예외',ship:'cruiser',id:'cruiser',target:civ,own:1,origin:'region-1-3',distance:2,jump:true},
 'launch-nebula':{title:'성운·항해',ship:'science',id:'science',target:neb,own:0,partial:true},
 'launch-empty':{title:'위성 없음',ship:'transport',id:'transport-1',target:civ,own:0,moons:0},
 'launch-planet':{title:'행성·위성',ship:'transport',id:'transport-1',target:civ,own:0,moons:3,partial:true},
 'launch-trade':{title:'무역 기지',ship:'transport',id:'transport-1',target:target('region-1-2',{label:'무역 기지',type:'alliance',base:'trade'}),own:0,pay:true},
 'launch-monolith':{title:'모놀리스',ship:'transport',id:'transport-1',target:target('region-1-4',{label:'고대인의 모놀리스',type:'alliance',base:'monolith'}),own:0,pay:true,partial:true},
 'launch-shipyard':{title:'조선소·수리',ship:'transport',id:'transport-1',target:target('region-3-0',{label:'조선소',type:'alliance',base:'shipyard'}),own:0,repair:true},
 'launch-raid':{title:'약탈자 공습',ship:'transport',id:'transport-1',target:civ,own:0,moons:0,strike:[{id:'raider-saucerian-1',grade:'B',origin:'region-1-0'}]},
 'launch-raid-blocked':{title:'공습 없음',ship:'fighter',id:'fighter',target:civ,own:0,moons:0,raider:true,strike:[{id:'raider-vorticon-striker-1',grade:'S',origin:'region-1-0'}]},
 'launch-raid-swarm':{title:'S급 집결',ship:'transport',id:'transport-1',target:civ,own:0,moons:0,strike:[{id:'raider-vorticon-striker-1',grade:'S',origin:'region-1-0'},{id:'raider-vorticon-striker-2',grade:'S',origin:'region-2-1'}]},
 'launch-battle':{title:'전투 판정',ship:'fighter',id:'fighter',target:civ,own:0,moons:0,raider:true,strike:[],battleExample:true}
};
export const launchPracticeIds=Object.freeze(Object.keys(cases));
export const launchPracticeInfo=id=>cases[id]?{title:cases[id].title,ship:cases[id].ship,target:cases[id].target.label,partial:!!cases[id].partial}:null;
const bay={transport:232,fighter:377,science:522,cruiser:667};
const frame=p=>({x:p.x-145,y:p.y-125,w:290,h:250});
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const freezeReceipt=r=>Object.freeze({...r,legs:Object.freeze(r.legs.map(l=>Object.freeze({...l,from:Object.freeze({...l.from}),to:Object.freeze({...l.to})})))});
export function createLaunchPractice(world,sceneId){
 const c=cases[sceneId];if(!c)throw Error('unknown launch example');
 const src=stationPoint(bay[c.ship],144),dest={x:c.target.point.x+(c.raider?22:0),y:c.target.point.y+12};let receipt=null,energyHome=null,energyId=null,payments=[];
 const scrap=(y)=>({x:980+295*scrapyardWorldSize[0]/591,y:380+y*scrapyardWorldSize[1]/571});
 function prepare(){world.reset();receipt=null;energyHome=null;energyId=null;payments=[];const moves=[{id:c.id,dest:src}];if(c.own)moves.push({id:'transport-1',dest:pos(c.origin)});if(c.raider)moves.push({id:'raider-saucerian-1',dest:{x:c.target.point.x-23,y:c.target.point.y+12}});
  if(c.jump){const p=Object.values(world.snapshot()).find(p=>p.asset==='energy'&&p.containerId==='energy-tray');if(!p)throw Error('missing example energy');energyHome={x:p.x,y:p.y};energyId=p.id;moves.push({id:p.id,dest:stationPoint(310,320)})}
  if(c.pay){for(const [asset,at] of [['titanium',stationPoint(525,402)],['ice',stationPoint(425,360)]]){const p=Object.values(world.snapshot()).find(p=>p.asset===asset&&p.visible&&p.containerId===asset+'-tray');if(!p)throw Error('missing example payment '+asset);payments.push({id:p.id,home:{x:p.x,y:p.y},asset});moves.push({id:p.id,dest:at})}}
  if(c.repair)moves.push({id:'fighter',dest:scrap(168)});
  for(const r of c.strike??[])moves.push({id:r.id,dest:pos(r.origin)});
  if(!world.moveMany(moves).ok)throw Error('could not prepare launch example');
 }
 prepare();
 const facts=(variant='normal')=>({ship:variant==='no-ability'?'transport':c.ship,basicOnly:true,inBay:true,targetType:c.target.type,canActivate:c.target.type==='alliance'?variant!=='no-cost':undefined,ownOnMap:c.own,ownAtTarget:false,opponentAtTarget:false,raiderAtTarget:!!c.raider,distance:variant==='too-far'?2:c.distance,jump:variant==='no-jump'?false:!!c.jump,energy:c.jump?1:0});
 const inspect=variant=>evaluateBasicLaunch(facts(variant));
 function activate(){if(receipt)return {ok:false,reason:'이미 발사한 시연입니다.'};const verdict=inspect('normal');if(verdict.status!=='allowed')return {ok:false,reason:verdict.reason};
  const before=world.snapshot(),activation=activationInstruction(c.target.type,{moons:c.moons??null,resource:c.target.resource,base:c.target.base}),moves=[],legs=[];
  const add=(id,to,delay,duration,caption=null)=>{moves.push({id,dest:to});legs.push({id,from:before[id],to,delay,duration,caption})};
  let shipStart=650;
  if(verdict.energyCost){add(energyId,energyHome,600,1250);shipStart=2350;}
  add(c.id,c.strike?.length&&!c.raider?{x:dest.x+34,y:dest.y+22}:dest,shipStart,1500);const arrive=shipStart+1500;
  if(activation.kind==='resource'){const p=Object.values(before).find(p=>p.asset===activation.resource&&p.containerId===activation.resource+'-tray');if(!p)return {ok:false,reason:'시연 자원 부족'};add(p.id,stationPoint(425,360),arrive+1250,1700)}
  if(c.pay){for(let i=0;i<payments.length;i++){const p=payments[i];add(p.id,p.home,arrive+900+i*1550,1350,'비용 '+(i+1)+'/2 지불');}}
  if(activation.kind==='trade'){const credits=Object.values(before).filter(p=>p.visible&&p.asset==='credit'&&p.containerId==='credit-tray').slice(0,2);if(credits.length!==2)return {ok:false,reason:'시연 크레딧 부족'};credits.forEach((p,i)=>add(p.id,stationPoint(620+i*24,360),arrive+4350+i*1550,1350,'크레딧 '+(i+1)+'/2 획득'))}
  if(c.repair)add('fighter',scrap(453),arrive+1100,1650,'폐기장 → 수리 바지선');
  let raid=null,battle=null;
  if(c.strike){const occupants=c.raider?[{id:'raider-saucerian-1',grade:'B'}]:[],others=c.strike.map(({id,grade})=>({id,grade,eligible:true}));
   // Authored adjacent positions in this isolated example, not inferred printed S range.
   const plan=planRaiderStrike({special:false,activated:true,complete:true,targetType:c.target.type,rows:[...occupants.map(o=>({id:o.id,type:'saucerian',distance:0})),...others.map(o=>({id:o.id,type:o.grade==='S'?'vorticon-striker':'saucerian',distance:1,range:o.grade==='S'?1:undefined,pathAllowed:true}))]});
   if(plan.status==='unknown')return {ok:false,reason:plan.reason};
   const selection=plan.status==='required'?selectRaiderStrike(plan,plan.options[0].id):null;
   if(selection&&!selection.ok)return selection;
   raid={status:selection?'strike':'none',reason:selection?(plan.options[0].id==='swarm'?'공습 가능한 S급 모두 진입':'선택한 약탈자 1기 진입'):plan.reason,ids:selection?.moving??[]};
   if(raid.status==='strike'){const delay=Math.max(...legs.map(l=>l.delay+l.duration))+1200;raid.ids.forEach((id,i)=>add(id,{x:c.target.point.x-32+i*50,y:c.target.point.y-18},delay,1650,raid.reason));}
   battle=battleRequirement({sides:['player',...(occupants.length||raid.ids.length?['raider']:[])],complete:true});
  }
  const result=world.moveMany(moves);if(!result.ok)return result;
  receipt=freezeReceipt({sceneId,shipId:c.id,activeRegion:c.target.slot,activePoint:c.target.point,activation,verdict,raid,battle,legs,arrive,partial:!!c.partial,end:Math.max(...legs.map(l=>l.delay+l.duration))+1500});
  return {ok:true,receipt};
 }
 return {sceneId,info:()=>({title:c.title,ship:basicShips[c.ship].name,target:c.target.label,source:src,targetPoint:c.target.point,origin:c.origin?pos(c.origin):null,distance:c.distance,partial:!!c.partial,assumption:c.strike?c.raider?'목표 지역에 B급 약탈자 1기 · 추가 공습 제한':c.strike.length>1?'동일 S급 2기 · 사거리 1 이상이라고 가정한 인접 집결 예시 (실제 인쇄값 확인)':'공습 가능한 약탈자 1기 · 범위와 개별 조건 확인된 예시':c.pay?'티타늄·얼음 각 1개 보유':c.repair?'폐기장에 자기 전투기 1기':c.moons===3?'행성에 위성 3개 남은 예시':c.moons===0?'위성 0개로 설정한 예시':c.raider?'목표에 약탈자 1기':c.jump?'다른 자기 함선과 2칸 거리 · 에너지 1개 보유':c.own?'다른 자기 함선과 1칸 거리':'지도 위 자기 함선 없음',variant:c.pay?'no-cost':c.jump?'no-jump':c.raider||c.target.type==='nebula'?'no-ability':c.own?'too-far':null}),inspect,activate,retry:prepare,receipt:()=>receipt};
}
export function launchFrame(r,time){
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},groups=[];
 for(const l of r.legs){const last=groups.at(-1);if(last?.delay===l.delay&&last.duration===l.duration)last.legs.push(l);else groups.push({delay:l.delay,duration:l.duration,legs:[l]})}
 const center=(g,k)=>({x:g.legs.reduce((n,l)=>n+l[k].x,0)/g.legs.length,y:g.legs.reduce((n,l)=>n+l[k].y,0)/g.legs.length});
 for(let i=0;i<groups.length;i++){const g=groups[i],prev=groups[i-1],from=center(g,'from'),to=center(g,'to');if(time<g.delay){if(!prev)return frame(from);const prevEnd=prev.delay+prev.duration,travelStart=prevEnd+(g.delay-prevEnd)*.32;return frame(mix(center(prev,'to'),from,smooth((time-travelStart)/Math.max(1,g.delay-travelStart))))}if(time<=g.delay+g.duration){const u=smooth((time-g.delay)/g.duration),c=mix(from,to,u),points=g.legs.map(l=>mix(l.from,l.to,u)),w=Math.max(290,Math.max(...points.map(p=>Math.abs(p.x-c.x)))*2+160),h=Math.max(250,Math.max(...points.map(p=>Math.abs(p.y-c.y)))*2+140);return {x:c.x-w/2,y:c.y-h/2,w,h}}}
 const last=groups.at(-1),at=center(last,'to');
 if(r.battle&&r.raid?.status==='none'){const start=last.delay+last.duration+250;return frame(mix(at,r.activePoint,smooth((time-start)/Math.max(1,r.end-start))))}
 return frame(at);
}
export function launchStage(r,time){const l=r.legs.find(x=>x.id===r.shipId);if(time<l.delay)return r.verdict.energyCost?'에너지 1개 지불':'발사 구역의 함선';if(time<r.arrive)return '함선 발사';if(['trade','monolith','repair'].includes(r.activation.kind)){const steps=r.legs.filter(x=>x.caption&&x.delay>=r.arrive),step=steps.filter(x=>time>=x.delay).at(-1);if(!step)return '활성 지역 · '+r.activation.text;if(time<step.delay+step.duration)return step.caption;if(step===steps.at(-1))return r.activation.kind==='trade'?'크레딧 2개 획득 · 비용 2개 지불':r.activation.kind==='repair'?'수리 완료 · 회수 전 발사 불가':'비용 2개 지불 · 실제 전술 카드 3장 뽑기는 직접 확인';return step.caption+' 완료';}const raidLeg=r.legs.find(l=>l.id.startsWith('raider-'));if(raidLeg&&time>=raidLeg.delay)return time<raidLeg.delay+raidLeg.duration?r.raid.reason:r.battle.text;if(r.raid&&!raidLeg&&time>=r.end-1200)return r.raid.reason+' · '+r.battle.text;const reward=r.legs.find(x=>x.id!==r.shipId&&x.id.startsWith('resource-')&&x.delay>=r.arrive);if(reward&&time>=reward.delay)return time<reward.delay+reward.duration?'인쇄 자원 이동':'자원 1개 획득 · 공습 확인';return '활성 지역 · '+r.activation.text;}
