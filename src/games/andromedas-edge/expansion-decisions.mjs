// Read-only decisions. Unknown facts never authorize a move or change a board.
const unknown=reason=>({status:'unknown',reason});
const blocked=reason=>({status:'blocked',reason});
const allowed=(reason,steps)=>({status:'allowed',reason,steps});
const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
const bool=x=>typeof x==='boolean';
const voidRewards=Object.freeze(['','에너지 3개','전술 카드 2장','크레딧 2개','원하는 진보 1칸','함선 업그레이드 1개','공개 모듈 1개']);
export function inspectExpansionAction(q={}){
 if(q.region==='nethervoid'||q.region==='swamp'){
  if(q.launched===false)return blocked('함선을 해당 지역에 발사해야 합니다.');
  if(q.launched!==true||!integer(q.die,1,6))return unknown('발사 여부와 선택한 주사위 눈을 확인하세요.');
  if(q.region==='nethervoid')return allowed('전투가 아닙니다. 굴린 주사위 중 하나를 선택합니다.',[voidRewards[q.die]]);
  return allowed('전투가 아닙니다. 선택한 눈에 해당하는 우주 늪의 인쇄 효과를 확인하세요.',['인쇄된 여섯 칸과 선택한 눈 대조']);
 }
 if(q.region==='corrupted'){
  if(q.restored===true)return blocked('복원된 별에는 함선을 진입시킬 수 없습니다.');
  if(q.restored!==false||!bool(q.launched)||(q.unity!==true&&!bool(q.energyReady)))return unknown('별의 상태, 발사 및 에너지 여부를 확인하세요.');
  if(!q.launched||(q.unity!==true&&!q.energyReady))return blocked('발사 후 에너지 1개를 지불해야 합니다.');
  if(!integer(q.damage,1,4))return unknown('남은 피해 표식을 확인하세요.');
  return allowed('오염된 별의 전용 행동으로만 피해를 제거합니다.',[...(q.unity===true?['지휘 휠 1칸']:['에너지 1개 지불','선택한 진보 1칸']),'피해 1개 제거',...(q.damage===1?['범위 1의 함선 피해 처리','충격파로 모든 기물 인접 지역 이동','별을 복원 면으로 뒤집기 · 이후 전투 없음']:[])]);
 }
 if(q.region==='shrine'){
  if(q.restored===true)return blocked('복원된 신전에는 함선을 진입시킬 수 없습니다.');
  if(q.restored!==false||!bool(q.launched)||!bool(q.unity)||!bool(q.leaderAvailable)||!bool(q.trackEligible)||(!q.unity&&!bool(q.costReady)))return unknown('신전 상태, 발사, 비용, 지도자와 진보 트랙을 확인하세요.');
  if(!q.launched||!q.leaderAvailable||!q.trackEligible||(!q.unity&&!q.costReady))return blocked('발사·비용·지도자·진보 트랙 조건을 충족해야 합니다.');
  return allowed('신전 복원 절차를 순서대로 처리합니다.',[q.unity?'유니티 비용 면제':'인쇄 비용 지불','범위 1 함선 피해','충격파로 기물 이동','진보 1칸','해당 트랙에 지도자 배치','신전 뒤집기']);
 }
 return unknown('지원하는 특수 지역을 선택하세요.');
}
