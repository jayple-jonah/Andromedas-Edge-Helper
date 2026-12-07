// E08 first read-only decision unit. Source: AE 2ea135fc4328e3aa1e752974ceda0d5e32dce131, src/index.html practicalDecisions / recallExceptions. Independent rulebook recheck and full v99 film transfer pending.
export const moduleInfo=Object.freeze({
  "reactor": {
    "name": "주 반응로",
    "effect": "에너지 2개 획득 후 활성화 가능한 과학 모듈을 원하는 만큼 작동합니다."
  },
  "shipwright": {
    "name": "조선공",
    "effect": "비용을 내고 함선 1기 건조 또는 수리 1회."
  },
  "treasury": {
    "name": "재무부",
    "effect": "크레딧 1개 획득."
  },
  "architect": {
    "name": "설계자",
    "effect": "전술 카드 1장 뽑기 또는 비용을 지불해 조건을 충족한 행성 개발."
  },
  "science": {
    "name": "과학 모듈",
    "effect": "주 반응로 활성화에 연결해 모듈의 인쇄 효과를 적용합니다."
  },
  "industry": {
    "name": "산업 모듈",
    "effect": "인쇄된 비용과 효과를 적용합니다. 반쪽 슬롯의 위성 보상은 양쪽 활성화 후 별도 처리합니다."
  },
  "commerce": {
    "name": "상업 모듈",
    "effect": "인쇄된 비용과 효과를 적용합니다."
  },
  "civilization": {
    "name": "문명 모듈",
    "effect": "인쇄된 비용과 효과를 적용합니다. 종료 점수 모듈은 회수 중 활성화하지 않습니다."
  }
});
export function inspectRecall(q={}){
 const blocked=reason=>({status:"blocked",reason}),unknown=reason=>({status:"unknown",reason});
 if(!Object.hasOwn(moduleInfo,q.module))return unknown("모듈 종류를 선택하세요.");
 if(q.special!==false)return unknown("기본판 일반 회수인지 확인하세요. 세력·카드·특수 효과는 개별 판정입니다.");
 if(q.damaged===true)return blocked("피해 모듈은 활성화할 수 없습니다.");
 if(q.occupied===true)return blocked("이미 함선 또는 에너지로 점유한 모듈입니다.");
 if(q.inputReady===false)return blocked("필수 입력 위성 슬롯이 비었습니다.");
 if(q.outputReady===false)return blocked("필수 출력 위성이 없습니다.");
 if(q.endScoring===true)return blocked("종료 점수 문명 모듈은 회수 중 활성화하지 않습니다.");
 if(q.module==="science"){
   if(q.method!=="reactor")return q.method?blocked("일반 과학 모듈은 개별 활성화할 수 없습니다."):unknown("주 반응로 연결 여부를 확인하세요.");
   if(q.newScience===true)return blocked("주 반응로 작동 후 획득한 과학 모듈은 이번 회수에 활성화할 수 없습니다.");
   if(q.newScience!==false||q.reactorLinked===undefined)return unknown("획득 시점과 주 반응로 활성화 여부를 확인하세요.");
   if(q.reactorLinked!==true)return blocked("주 반응로를 먼저 활성화해야 합니다.");
 }else{
   if(q.method==="ship"){
     if(q.shipSource==="scrap"||q.shipSource==="bay"||q.shipSource==="used")return blocked("지도 또는 수리 바지선의 아직 사용하지 않은 자기 함선만 사용합니다.");
     if(q.shipSource!=="map"&&q.shipSource!=="barge")return unknown("사용할 자기 함선의 위치를 확인하세요.");
   }else if(q.method==="energy"){
     if(q.module==="reactor")return blocked("일반 회수에서는 함선 1기로 주 반응로를 활성화합니다.");
     if(q.rowShip===false)return blocked("같은 줄에서 먼저 함선으로 모듈을 활성화해야 합니다.");
     if(q.energyReady===false)return blocked("사용할 에너지 1개가 없습니다.");
     if(q.rowShip!==true||q.energyReady!==true)return unknown("같은 줄의 선행 함선 활성화와 에너지 1개를 확인하세요.");
   }else return unknown("활성화 수단을 선택하세요.");
 }
 if([q.damaged,q.occupied,q.endScoring].some(v=>v!==false)||q.inputReady!==true||q.outputReady!==true)return unknown("피해·점유·종료 점수 및 필수 위성 슬롯 조건을 확인하세요.");
 if(q.costReady===false)return blocked("선택한 인쇄 효과의 필수 비용을 지불할 수 없습니다.");
 if(q.costReady!==true)return unknown("선택한 효과의 비용과 대상 조건을 확인하세요.");
 return {status:"allowed",reason:"확인한 기본판 일반 회수 조건에서 활성화할 수 있습니다.",effect:moduleInfo[q.module].effect};
}
export const recallNotes=Object.freeze([
  [
    "B08-01 · 기본판 12–13쪽 / 부록 18–20쪽",
    "원하는 순서와 수만큼 활성화합니다. 새 모듈도 조건에 맞으면 사용 가능하나 주 반응로 작동 뒤 얻은 과학 모듈은 제외합니다."
  ],
  [
    "B11-01 · 기본판 16쪽 / 부록 18–20쪽",
    "입력 위성의 자원은 비용입니다. 수리 위성을 입력에 장착할 수 없습니다. 산업 반쪽 슬롯은 미완성이어도 모듈 자체 활성화가 가능하며, 완성 위성은 양쪽 활성화 후 보상을 줍니다."
  ],
  [
    "B08-02 · 기본판 13,17쪽",
    "지도·모듈·폐기장·수리 바지선의 자기 함선을 발사 구역으로 회수하고 방패 피해를 모두 제거합니다. 개발시설에 영구 배정된 수송선은 제외합니다."
  ],
  [
    "B08-03 · 기본판 13–14쪽 / 부록 28쪽",
    "사용한 에너지만 공급처로 반환하고 지속 전술 카드를 버립니다. 이번 회수 턴에 사용한 지속 카드도 해당 턴 종료 시 버립니다."
  ],
  [
    "B04-05 · 기본판 7,9,14,20,25쪽",
    "턴 종료 보유 한도를 확인합니다. 에너지 10개, 다른 자원 각각 5개, 전술 카드 기본 5장, 미장착 위성 4개. 이벤트 보상 초과분은 다음 자기 턴 종료까지 유지 가능합니다."
  ]
]);
export const recallExceptions=Object.freeze([
  [
    "부록 3쪽",
    "아르카노안 조선공: 회수 중 건조한 함선을 수리 바지선에 놓고 즉시 활성화에 사용 가능. 연합 부족: 지도자로 활성화하기 전에 해당 줄에 함선이 있어야 함."
  ],
  [
    "부록 7쪽",
    "악몽 만의 우주 해적: 상대 모듈에 에너지를 사용할 수 없고 자기 대응 줄에는 함선 없이 에너지 사용 가능. 피해 모듈은 불가."
  ],
  [
    "부록 8쪽",
    "웰든 대장장이족: 첫 수리로 과학 모듈 하나 활성화, 주 반응로와 이벤트 해결 중 사용 불가."
  ],
  [
    "부록 23–24쪽",
    "양자 합치로 상대 주 반응로 사용 시 자신의 주 반응로 사용 불가. 예비 동력은 폐기장 함선을 수리 바지선으로 옮김. 자동화 카드에 사용한 에너지도 회수 턴 종료 시 버림."
  ],
  [
    "부록 18,20쪽",
    "변형 모듈은 두 모듈을 연결해 완전 슬롯을 만들고 양쪽 활성화 후 보상. 파괴 모듈은 피해 두 개 모두 제거 후 활성화."
  ],
  [
    "에스컬레이션 E04-04",
    "유니티 회수는 일반 회수와 다른 전용 4단계. 일반 판정을 적용하지 않고 기존 상세 규칙에서 확인."
  ]
]);
