// Static source pilot; not a complete runtime export or rule engine.
export const shipRule={
  "ruleId": "B10-01",
  "core": "함선은 지역을 발사·탐사하고 전투에 참여하며 회수 시 정거장 모듈을 작동시킵니다.",
  "details": [
    "함대 준비·건조: 시작할 때 수송선 3기는 발사 구역에 있습니다. 추가 수송선 3기, 전투기·과학선·중순양함 각 1기를 개인 공급처에서 건조할 수 있습니다. 조선소 동맹 기지 또는 조선공 모듈의 건조 행동으로 비용을 지불하고 새 함선을 발사 구역에 놓습니다.",
    "기본 수송선(Transport): 사거리 1, 무기 1, 개척(Populate). 전투기(Fighter): 사거리 2, 무기 2, 공격(Attack). 과학선(Science Vessel): 사거리 2, 무기 2, 항해(Voyage). 중순양함(Heavy Cruiser): 사거리 1, 무기 3, 도약(Jump) 및 방패(Shields).",
    "함선 표시 정보: 건조 비용은 한 기를 건조할 때 지불할 자원, 사거리는 후속 발사 및 확전 시 이동 가능한 최대 지역 수, 무기는 전투 주사위 수, 방패는 피해 흡수 횟수, 능력은 함선의 특별 규칙을 나타냅니다.",
    "조준(Targeting): 전투에 사용하는 모든 주사위의 최소 눈을 높이며 참가 세력의 최종 조준값은 최대 5입니다. 항해는 발사 또는 이동 시 성운 진입을 허용합니다. 공격은 첫 발사 시 점유 지역 진입을 허용합니다. 도약은 발사 또는 이동 시 에너지 1개를 지불하여 해당 함선의 사거리를 무한으로 바꿉니다. 도약이 항해나 다른 진입 제한까지 없애지는 않습니다. 개척은 수송선만 가진 개발시설 건설 능력입니다. 고유 능력(Custom Ability)은 함선별 판정을 따릅니다.",
    "업그레이드: 시작 때 함선 종류별 중립 타일 1개씩과 세력 전용 타일 1개, 총 5개를 받습니다. 업그레이드 아이콘을 얻으면 해당 함선 종류의 발사 구역 칸에 타일 하나를 놓아 기본 성능을 대체합니다. 이후 해당 종류 전체의 새 성능을 적용합니다. 산업 트랙이 주요 획득 수단이며 다른 효과로도 획득할 수 있습니다.",
    "해당 종류에 미건조 함선이 남아 있다면 업그레이드 즉시 그 함선 한 기를 무료로 건조합니다. 각 종류는 한 번만 업그레이드하며 4종 모두 업그레이드했다면 추가 업그레이드 효과는 없습니다. 영구 개발 배정된 수송선은 다시 건조할 수 없습니다. 피해를 입은 중순양함을 업그레이드하면 기존 피해 표식을 새 업그레이드 타일에 옮기지 않습니다.",
    "중립 업그레이드 FAQ: Torpedo Hauler는 자기 함선 한 기 이상이 전투에 참가하고 해당 함선 자신은 활성 지역 밖에 있어야 어뢰 능력을 사용합니다. Transformer의 변형은 어느 턴에든 자유 행동으로 가능하며 성운에서 항해 없는 함선과 교환할 수 있지만 교환 함선은 후속 확전에 항해를 얻지 않습니다. Rogue Transport는 각 함선마다 조준 +1을 더하며 총 조준 상한은 5입니다."
  ],
  "refs": [
    {
      "document": "기본판 최종 영문 규칙서",
      "page": "p.15",
      "section": "Starships / Building Your Fleet / Ship Types / Ship Specs / Ship Abilities / Ship Upgrades"
    },
    {
      "document": "기본판 최종 영문 규칙서",
      "page": "p.9,17,21–23",
      "section": "Launch / Populating Developments / Battle"
    },
    {
      "document": "공식 부록 최종본",
      "page": "p.28",
      "section": "Repair / Neutral Ship Upgrades"
    }
  ],
  "source": {
    "repo": "jayple-jonah/Andromedas-Edge-Helper",
    "commit": "2ea135fc4328e3aa1e752974ceda0d5e32dce131",
    "path": "src/index.html",
    "blob": "5a98cae86260a3b1fa2369819597eda9b14f35c8",
    "scope": "last literal B10-01 edit; subsequent links/supplements and variants pending"
  }
};
export const basicShips={
  "transport": {
    "name": "수송선",
    "range": 1,
    "weapons": 1,
    "ability": "개척"
  },
  "fighter": {
    "name": "전투기",
    "range": 2,
    "weapons": 2,
    "ability": "공격"
  },
  "science": {
    "name": "과학선",
    "range": 2,
    "weapons": 2,
    "ability": "항해"
  },
  "cruiser": {
    "name": "중순양함",
    "range": 1,
    "weapons": 3,
    "ability": "도약 및 방패"
  }
};
export function getShipReference(id){return Object.hasOwn(basicShips,id)?{...basicShips[id],rule:shipRule}:null}
