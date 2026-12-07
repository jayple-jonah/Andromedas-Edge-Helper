import {resourceDisplaySize} from './art/physical-scale.mjs';
/* Helper accessory; 50 base energy pieces, unallocated example. */
export const energyTray={id:'energy-tray',x:1380,y:1554,w:340,h:322,inset:20,capacity:50,tokenSize:resourceDisplaySize('energy')[0]};
export function packEnergy(){
 let seed=20261204;const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
 const t=energyTray,margin=t.inset+Math.SQRT2*38/2,poses=[];
 for(let i=0;i<t.capacity;i++){let p;for(let attempt=0;attempt<1500;attempt++){const q={x:t.x+margin+random()*(t.w-2*margin),y:t.y+margin+random()*(t.h-2*margin),angle:(random()-.5)*Math.PI};if(poses.every(a=>Math.hypot(a.x-q.x,a.y-q.y)>=27)){p=q;break}}if(!p)throw Error('energy packing incomplete');poses.push(p)}
 return poses;
}
export function resolveEnergyPlacement(id,p,state){
 const t=energyTray,inside=p.x>=t.x&&p.x<=t.x+t.w&&p.y>=t.y&&p.y<=t.y+t.h,isEnergy=state[id]?.asset==='energy';
 if(!inside)return isEnergy?{kind:'free',x:p.x,y:p.y,containerId:null}:null;
 if(!isEnergy)return {kind:'reject',reason:'에너지 전용 트레이입니다.'};
 const m=t.inset+Math.SQRT2*t.tokenSize/2;
 if(p.x<t.x+m||p.x>t.x+t.w-m||p.y<t.y+m||p.y>t.y+t.h-m)return {kind:'reject',reason:'트레이 안쪽에 자원을 놓으세요.'};
 return {kind:'free',x:p.x,y:p.y,containerId:t.id};
}
export function energyInventory(state){
 const all=Object.values(state).filter(v=>v.asset==='energy'),remaining=all.filter(v=>v.visible&&v.containerId===energyTray.id).length;
 return {total:all.length,remaining,outside:all.length-remaining,example:true};
}
