// Base Galactic Dawn, official final Appendix pp.14–15, cross-checked against
// existing AE helper A04-01..10 (2ea135fc4328e3aa1e752974ceda0d5e32dce131).
// These are verified names and appendix clarifications, NOT full printed card faces.
const rows=[
 ['조류 하늘','ALGAE SKY',14,['자기 턴의 자유행동으로 지역에 놓인 나노카본을 가져올 수 있습니다.']],
 ['오벨리스크의 부름','CALL OF THE OBELISK',14,['성운에서 지도자를 모집할 수 있습니다.']],
 ['함대에 온 것을 환영한다','WELCOME TO THE FLEET',14,['함선 획득을 선택한 아르카노안 조선공은 Embark로 발사 구역 대신 수리 바지선에 배치할 수 있습니다.','함선 획득을 선택한 크라울른은 Hatch로 자기 함선이 있는 지역에 즉시 배치할 수 있습니다.','솔로: 유니티는 산업 모듈 1개를 얻습니다.']],
 ['조우','CLOSE ENCOUNTER',14,['웰든 대장장이족은 모듈 획득으로 열을 완성해도 Gridiron을 사용할 수 없습니다.','젤룰로이드 테크노블롭은 피해 모듈을 얻으면 Fixer-Upper로 전술 카드 1장을 뽑을 수 있습니다.']],
 ['엔트로피 역전','ENTROPIC REVERSAL',14,['수리할 것이 없으면 사용하지 못한 수리마다 승점 1점을 얻을 수 있습니다.','웰든 대장장이족의 Weld는 이벤트 해결 중 작동하지 않습니다.']],
 ['분열된 유물','FRAGMENTED RELIC',15,['자기 턴의 자유행동으로 성운에 놓인 크레딧을 가져올 수 있습니다.','솔로: 유니티는 상업 모듈 1개를 얻습니다.']],
 ['에너지 쇄도','ENERGY SURGE',15,['주 반응로 활성화는 과학 모듈 줄 전체를 활성화합니다.','솔로: 유니티는 과학 모듈 1개를 얻습니다.']],
 ['위성 쟁탈전','LUNAR RUSH',15,['성운 위성을 가져올 수 없습니다.','위성이 없는 행성을 골라 버림 더미에서 가져올 수 없으며, 위성이 남은 행성을 선택해야 합니다.']],
 ['은하의 르네상스','GALACTIC RENAISSANCE',15,['웰든 대장장이족은 모듈 획득으로 열을 완성해도 Gridiron을 사용할 수 없습니다.','젤룰로이드 테크노블롭은 피해 모듈 획득 시 Fixer-Upper로 전술 카드 1장을 뽑을 수 있습니다.']],
 ['혜성 폭풍','COMET STORM',15,['자기 턴의 자유행동으로 지역에 놓인 얼음을 가져올 수 있습니다.']]
];
export const dawnReferences=Object.freeze(rows.map(([title,en,page,lines],i)=>Object.freeze({instanceId:'dawn-card-'+(i+1),catalogId:'A04-'+String(i+1).padStart(2,'0'),title,en,page,lines:Object.freeze(lines),source:'공식 영문 부록 최종본',faceArt:'unavailable'})));
export const dawnReferenceFor=(state,id)=>{const p=state[id];if(p?.asset!=='event-dawn-back'||p.face!=='reference')return null;if(p.containerId!==null){if(p.containerId!=='stack-dawn-discard'||Object.values(state).some(a=>a.containerId===p.containerId&&a.stackOrder>p.stackOrder))return null;}return dawnReferences.find(r=>r.instanceId===id)||null};
export const dawnEventCommon=Object.freeze(['이벤트 해결이 모두 끝날 때까지 현재 플레이어의 턴입니다.','명시적 허용이 없으면 이벤트 해결 중 자유행동·세력 능력·카드 사용을 하지 않습니다.','이벤트로 얻은 초과 자원·전술 카드는 자신의 다음 턴 종료까지 보유할 수 있습니다.','이벤트 해결 중 게임 종료가 발동하면 해당 이벤트는 끝까지 해결하고 이후 이벤트는 발생하지 않습니다.']);
