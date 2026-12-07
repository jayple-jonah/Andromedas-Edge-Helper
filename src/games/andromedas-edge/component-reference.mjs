// Read-only source snapshot, base-edition reference only. No automatic rule execution.
import {regionCatalog} from './art/region-layout.mjs';
import {getShipReference} from './ship-reference.mjs';
export const provenance={
  "repo": "jayple-jonah/Andromedas-Edge-Helper",
  "commit": "2ea135fc4328e3aa1e752974ceda0d5e32dce131",
  "blob": "5a98cae86260a3b1fa2369819597eda9b14f35c8",
  "path": "src/index.html",
  "scope": "last literal edit base content; conditional runtime additions omitted, route labels read from playRule; region print values from existing regionCatalog"
};
export const rules={
  "B03-08": {
    "ruleId": "B03-08",
    "core": "",
    "details": [
      "에너지: 정거장 모듈·전투 무기·도약에 사용하며 최대 10개 보관합니다.",
      "티타늄: 공장·산업 모듈·함선 건조. 얼음: 도시·문명 모듈. 나노카본: 관측소·과학 모듈.",
      "크레딧은 티타늄·얼음·나노카본 대신 사용합니다. 에너지나 전술 카드를 대체하지 않습니다.",
      "티타늄·얼음·나노카본·크레딧은 각각 최대 5개 보관합니다.",
      "전술 카드는 5종류이며 지정 시점에 사용하고, 일부 비용을 지불하는 자원으로도 사용합니다. 기본 손패 한도는 5장이며 문명 트랙으로 늘어납니다. 초과 자원은 자기 턴 종료에 정리합니다."
    ],
    "refs": [
      {
        "document": "기본판 최종 영문 규칙서",
        "page": "p.7,9,13–14",
        "section": "Resources / Taking Your Turn / Tactics Cards"
      }
    ]
  },
  "B12-01": {
    "ruleId": "B12-01",
    "core": "자기 수송선이 있는 미개발 행성에 인쇄된 자원과 모집한 지도자를 지불하여 해당 개발시설을 건설합니다.",
    "details": [
      "기본판에는 진보트랙과 대응하는 시설 5종이 있습니다. 종류마다 행성은 3개이므로 해당 시설은 최대 3개씩 건설할 수 있습니다. 각 행성의 왼쪽에는 건설 가능한 시설 종류·자원 비용·지도자 수가 표시되며, 이미 누구든 시설을 건설한 행성에는 다른 시설을 지을 수 없습니다.",
      "건설 조건: 미개발 행성에 자신의 수송선이 있어야 하고, 행성의 인쇄 자원 비용과 정거장에 모집해 둔 지도자 수를 충족해야 합니다. 건설 대상은 활성 지역에 국한되지 않습니다. 건설 후에도 자기 함선이 적어도 한 기 남아야 하므로 마지막 함선을 개발에 쓸 수 없습니다.",
      "건설 1단계: 행성의 자원 비용을 지불하고 필요한 지도자를 정거장에서 제거합니다. 이들은 해당 시설에 영구 배정됩니다. 같은 종류의 모든 행성은 동일한 지도자 수를 요구합니다. 예: 얼음 행성에 도시를 건설하려면 모집된 지도자 3명이 필요합니다.",
      "건설 2단계: 대응 시설 타일을 자기 수송선 위에 놓습니다. 수송선은 시설의 영구적인 일부가 되어 정거장이나 개인 공급처로 회수되지 않으며 다시 건조할 수 없습니다. 사용한 지도자 기물 대신 시설 타일의 인쇄 지도자 수를 점수 계산에 사용합니다.",
      "건설 3단계: 대응 개발 카드를 앞면으로 받아 해당 진보트랙 1칸 전진, 즉시 개발 승점, 한 번 사용할 자유 행동 능력, 전투 주사위 보너스를 얻습니다. 개발 카드에는 앞뒤 양면에 전투 보너스 표시가 있으므로 능력 사용 후 뒤집어도 시설의 전투 보너스는 유지됩니다. 전투에 참가하는 경우 활성 지역 안과 인접 지역에 있는 자기 시설마다 주사위 +1을 얻습니다(기본판 p21).",
      "관측소(과학): 카드를 뒤집고 관측소 전용 발견 토큰 더미를 비공개로 살펴 원하는 토큰 1개를 선택합니다. 공장(산업): 카드 사용으로 수리 2회를 합니다. 우주항(상업): 임의 자원 2개를 내고 임의 자원 3개를 받습니다. 도시(문명): 공개된 모듈 중 원하는 한 개를 무료로 획득합니다. 오벨리스크(패권): 에너지 4개를 받습니다. 동일 시설 종류의 카드를 여러 장 얻으면 각각 한 번씩 사용합니다.",
      "시설 자체는 행성을 점유하지 않습니다. 오직 함선이 점유 여부를 결정하므로 시설만 있는 행성에는 다른 플레이어도 규칙에 맞게 발사하고 활성화할 수 있습니다. 시설 건설에 사용된 수송선도 더는 일반 함선이 아닙니다.",
      "개발 즉시 점수: 새로 개발한 행성과 모든 인접 지역의 모든 플레이어 미모집 지도자, 새 시설의 인쇄 배정 지도자, 인접 기존 시설의 인쇄 배정 지도자 수를 모두 합산하여 최대 10점을 얻습니다. 자기 지도자만 계산하는 것이 아니며, 정거장에 남은 지도자는 계산하지 않습니다.",
      "게임 종료 시 각 시설은 해당 진보트랙의 달성 개발 단계에 따라 별도의 점수를 얻습니다. 파국적 붕괴 이벤트로 옆으로 눕힌 시설은 복구 전에는 점수 및 관련 보상에 포함되지 않습니다. 제네시스 대체 개발 카드·특수 시설은 별도 확장 판정을 따릅니다."
    ],
    "refs": [
      {
        "document": "기본판 최종 영문 규칙서",
        "page": "p.17–18",
        "section": "Developments / Building a Development / Assigning Leaders / Populating Developments / Development Card Benefits / Development Abilities / Development Scoring"
      },
      {
        "document": "기본판 최종 영문 규칙서",
        "page": "p.21,25",
        "section": "Battle Preparations / Final Scoring"
      },
      {
        "document": "공식 부록 최종본",
        "page": "p.15,20,28",
        "section": "Catastrophic Collapse / Development Bonus Modules / Regions and Development"
      }
    ]
  },
  "B04-03": {
    "ruleId": "B04-03",
    "core": "지도에는 행성, 동맹 기지, 성운의 세 가지 기본 지역이 있습니다. 함선을 발사하여 자원을 얻고 지역 행동을 합니다.",
    "details": [
      "행성: 개발할 시설의 종류, 자원 비용, 지도자 비용과 획득할 위성이 타일에 표시됩니다. 발사하여 위성을 얻고, 위성이 모두 소진되면 인쇄된 자원을 얻습니다. 개발시설을 건설하면 진보트랙을 전진하고 특별 보상을 얻습니다. 이벤트로 새 행성이 공개됩니다.",
      "동맹 기지: 타일의 행동 아이콘과 모집 가능한 지도자를 확인합니다. 자원 교환, 선구 문명의 모듈 획득, 함선 건조·수리, 개발 등 여섯 가지 기지 행동을 제공합니다. 발사한 턴 안에 해당 행동을 수행해야 합니다.",
      "성운: 지도 가장자리에 있으며 약탈자가 숨어 있습니다. 항해 능력이 있는 함선이 일반 발사·이동으로 들어갈 수 있습니다. 성운의 주사위 눈은 무작위 성운 결정에 사용합니다. 위성이 남아 있다면 발사한 플레이어가 획득하고, 인쇄된 성운 행동을 수행합니다. 자기 함선이 있는 성운의 자기 색 지도자는 자기 턴에 모집할 수 있습니다.",
      "원문 그림: 행성에는 시설·개발 비용·위성, 동맹 기지에는 지도자·행동, 성운에는 주사위 번호·행동·위성·항해 표시·지도자가 표시되어 있습니다.",
      "특수 지역: 선택한 퀘이사·보텍스 등은 별도의 준비, 진입, 행동, 점수 규칙을 따릅니다."
    ],
    "refs": [
      {
        "document": "기본판 최종 영문 규칙서",
        "page": "p.8",
        "section": "Regions of the Edge / Region Illustration"
      },
      {
        "document": "기본판 최종 영문 규칙서",
        "page": "p.9–10",
        "section": "Additional Launch Requirements / Activate Region"
      },
      {
        "document": "기본판 최종 영문 규칙서",
        "page": "p.26",
        "section": "Special Regions"
      }
    ]
  },
  "B06-01": {
    "ruleId": "B06-01",
    "core": "발사한 활성 지역의 행동을 반드시 처리합니다. 지역 종류에 따라 얻는 보상과 행동이 다릅니다.",
    "details": [
      "발사 2단계입니다. 처음 발사한 지역이 이번 턴의 활성 지역이며, 발사한 함선이 이동해도 바뀌지 않습니다.",
      "행성: 맨 위 위성을 획득하고, 위성이 없으면 인쇄 자원을 얻습니다. 성운: 남은 위성을 획득한 뒤 이벤트 덱의 맨 위 2장을 비공개로 확인합니다. 동맹 기지: 해당 기지의 지정 행동을 수행합니다.",
      "공식 부록에 따라 동맹 기지 행동의 조건은 발사한 턴 안에 충족하고 행동을 완료할 수 있습니다. 발사와 행동 사이에도 허용된 자유 행동을 사용할 수 있습니다.",
      "지역 활성화 뒤 약탈자 공습 및 전투 조건을 확인합니다."
    ],
    "refs": [
      {
        "document": "기본판 최종 영문 규칙서",
        "page": "p.9–11",
        "section": "Launch Steps / Activate Region"
      },
      {
        "document": "공식 부록 최종본",
        "page": "p.28",
        "section": "Regions and Development"
      }
    ]
  }
};
const bases={
  "base-monolith": {
    "ruleId": "B06-05",
    "label": "자원 2개 → 전술 카드 3장"
  },
  "base-trade": {
    "ruleId": "B06-06",
    "label": "자원 2개 → 크레딧 2개"
  },
  "base-maximus": {
    "ruleId": "B06-07",
    "label": "과학·산업 모듈"
  },
  "base-odessa": {
    "ruleId": "B06-08",
    "label": "상업·문명 모듈"
  },
  "base-shipyard": {
    "ruleId": "B06-09",
    "label": "함선 건조 또는 수리"
  },
  "base-development": {
    "ruleId": "B06-10",
    "label": "개발시설 건설"
  }
};
const resources={energy:['에너지',10,'정거장 모듈·전투 무기·도약에 사용'],titanium:['티타늄',5,'공장·산업 모듈·함선 건조'],ice:['얼음',5,'도시·문명 모듈'],nanocarbon:['나노카본',5,'관측소·과학 모듈'],credit:['크레딧',5,'티타늄·얼음·나노카본 대체 (에너지·전술 카드는 제외)']};
const facilities={observatory:['관측소','과학','관측소 전용 발견 토큰 중 1개 선택'],factory:['공장','산업','수리 2회'],spaceport:['우주항','상업','임의 자원 2개 지불 → 임의 자원 3개 획득'],city:['도시','문명','공개 모듈 1개 무료 획득'],obelisk:['오벨리스크','패권','에너지 4개 획득']};
const resourceName=id=>resources[id]?.[0]||id;
function costText(cost){const counts=new Map();for(const id of cost)counts.set(id,(counts.get(id)||0)+1);return [...counts].map(([id,n])=>resourceName(id)+' '+n+'개').join(' · ')}
export function getComponentReference(asset){
 if(asset==='mechaphage-token')return {kind:'marker',caption:'메카파지 토큰 · 도안·치수 후보',stats:[['기본판 수량',5]],lines:['기본판 구성물 목록의 원형 흑백 문양을 재현한 자유 배치 예시입니다.','실물 크기·세부 인쇄 및 세력 효과는 추가 확인이 필요합니다.'],rules:[],summary:'기본판 규칙서 3쪽 · 구성물'};
 if(typeof asset==='string'&&/^(track|vp)-(purple|blue|green|yellow)$/.test(asset)){const vp=asset.startsWith('vp-');const rule={ruleId:'marker-setup',core:vp?'승점 표식으로 현재 승점을 표시합니다.':'각 진보 트랙의 진행 위치를 표시합니다.',details:vp?['시작 플레이어는 승점 1칸, 나머지는 시계 방향으로 다음 빈 칸에 놓습니다.']:['각 플레이어는 자기 색 표식 5개를 트랙 맨 아래에 놓은 뒤 세력 카드에 표시된 트랙에서 1칸 전진합니다.'],refs:[{document:'기본판 최종 영문 규칙서',page:vp?'p.7':'p.6',section:vp?'Start Player':'Progress Tracks'}]};return {kind:'marker',caption:vp?'승점 표식 · 자유 배치 예시':'진보 표식 · 자유 배치 예시',stats:[['색상별 수량',vp?1:5]],lines:[...rule.details,'예시 배치이며 실제 턴 순서, 세력 보너스 및 점수 계산은 자동 적용하지 않습니다.'],rules:[rule],summary:'표식 준비 규칙'};}

 if(typeof asset==='string'&&/^leader-(purple|blue|green|yellow|white)$/.test(asset))return {kind:'leader',caption:'지도자 · 미배분 공급처 예시',stats:[['색상별 수량',9]],lines:['자기 색 지도자를 사용합니다.','기본판 준비: 동맹 기지 6곳에 각 1개, 주사위로 정한 성운에 2개, 정거장에 1개를 배치합니다.','자기 함선이 있는 지역에서 자기 색의 미모집 지도자를 모집합니다.','모집된 지도자는 개발시설 건설 비용으로 영구 배정됩니다.','이 화면은 자유 배치 예시이며 자동 모집·건설 판정은 연결하지 않았습니다.'],rules:[rules['B12-01']],route:'B12-01',summary:'개발시설·지도자 관련 규칙'};
 const ship=getShipReference(asset);
 if(ship)return {kind:'ship',caption:'기본 성능 · 업그레이드 미적용',stats:[['사거리',ship.range],['무기',ship.weapons]],lines:['능력: '+ship.ability],rules:[ship.rule],route:'B10-01',summary:'함선 규칙 자세히 보기'};
 if(Object.hasOwn(resources,asset)){const [name,limit,use]=resources[asset];return {kind:'resource',caption:'기본 보관 규칙 · 실제 재고 미기록',stats:[['개인 보관 한도',limit]],lines:[use,'한도 초과는 자기 턴 종료 시 정리 · 이벤트 보상 예외 있음'],rules:[rules['B03-08']],route:'B03-08',summary:'자원 규칙 자세히 보기'}}
 if(typeof asset==='string'&&asset.startsWith('development-')&&Object.hasOwn(facilities,asset.slice(12))){const [name,track,effect]=facilities[asset.slice(12)];return {kind:'development',caption:'기본 개발시설 · 실제 건설 상태 미기록',lines:['대응 진보트랙: '+track,'기존 개발 카드의 1회 능력: '+effect,'시설만 있는 지역은 점유되지 않음'],rules:[rules['B12-01']],route:'B12-01',summary:'개발시설 규칙 자세히 보기'}}
 const r=regionCatalog.find(x=>x.id===asset);if(!r)return null;
 if(r.type==='planet')return {kind:'planet',caption:'타일 인쇄 정보 · 실제 위성·개발 상태 미기록',stats:[['지도자',r.leaders]],lines:['개발시설: '+facilities[r.facility][0],'인쇄 자원 비용: '+costText(r.cost),'위성이 없을 때: '+resourceName(r.resource),'인쇄 비용은 실제 지불 조건과 구분'],rules:[rules['B04-03'],rules['B06-01'],rules['B12-01']],route:'B12-01',summary:'행성·개발 규칙 자세히 보기'};
 if(r.type==='alliance'){const a=bases[r.id];return {kind:'alliance',caption:'동맹 기지 · 실제 행동 조건 미기록',lines:['지정 행동: '+a.label,'발사한 턴 안에 행동을 완료해야 합니다.'],rules:[rules['B04-03'],rules['B06-01']],route:a.ruleId,summary:'동맹 기지 공통 규칙 자세히 보기'}}
 return {kind:'optional',caption:'선택 규칙 · 적용 설정 미기록',lines:['특수 지역의 진입·활성화·보상 조건은 선택한 규칙에 따라 다릅니다.'],rules:[],route:'B04-04',summary:'특수 지역 규칙 확인'};
}

// Base-edition quick questions, derived from the same read-only rule snapshot.
// Explicit aliases only: no inferred legal ruling, no whole-game input.
// Conditional supplements from the existing helper's final runtime edits.
const turnEndException='이벤트에서 새로 얻은 초과 자원 및 전술 카드는 각 플레이어의 다음 자기 턴 종료까지 보유할 수 있습니다.';
const genesisDevelopment='제네시스 사용 시 해당 시설 종류의 남은 기존 또는 신규 개발 카드 중 1장을 선택합니다. 신규 카드 15장은 기존 카드와 함께 사용하며 시설은 종류별 최대 3개입니다.';
rules['B03-08'].details.push(turnEndException);rules['B03-08'].refs.push({document:'기본판 최종 영문 규칙서',page:'p.20',section:'Resolve Event Card'});
rules['B12-01'].details.push(genesisDevelopment);rules['B12-01'].refs.push({document:'제네시스 규칙서',page:'p.7',section:'New Development Cards'});
const quickQuestions=[
 ['resource-energy-limit','에너지 보관 한도','energy','B03-08',['에너지 몇 개','에너지 몇 개까지','에너지 최대 몇 개','에너지 한도','에너지 보관 한도','에너지 몇개까지 보관','에너지는 몇 개까지 보관할 수 있나요'],i=>['개인 보관 한도 '+i.stats[0][1]+'개',i.lines[1],turnEndException]],
 ['resource-credit-substitute','크레딧 대체','credit','B03-08',['크레딧 대체','크레딧으로 에너지','크레딧 에너지 대체','크레딧 전술 카드 대체','크레딧 무엇을 대체'],i=>[i.lines[0]]],
 ['resource-titanium-use','티타늄 사용처','titanium','B03-08',['티타늄 사용처','티타늄 어디에 사용','티타늄 어디에 써','티타늄 용도'],i=>[i.lines[0]]],
 ['ship-transport-range','수송선 사거리','transport','B10-01',['수송선 사거리','수송선 몇 칸','수송선 이동 거리'],i=>['기본 사거리 '+i.stats[0][1], '함선 업그레이드 시 해당 타일의 성능을 따릅니다.']],
 ['ship-science-nebula','성운 진입','science','B10-01',['과학선 성운','성운 진입','성운에 들어갈 수 있는 함선','항해 능력'],()=>['일반 발사·이동으로 성운에 진입하려면 항해 능력이 필요합니다.','기본 과학선은 항해 능력을 가집니다. 특수 효과는 별도 판정을 따릅니다.']],
 ['ship-cruiser-jump','중순양함 도약','cruiser','B10-01',['중순양함 도약','도약 비용','도약 에너지','도약 사거리'],()=>['에너지 1개를 지불해 해당 함선의 사거리를 무한으로 바꿉니다.','항해 및 다른 진입 제한까지 없어지는 것은 아닙니다.']],
 ['region-no-moon','위성이 없는 행성','planet-industry','B06-01',['위성 없는 행성','위성이 없으면','위성 없으면','행성 위성 없을 때'],()=>['행성 활성화 시 위성이 없으면 해당 타일에 인쇄된 자원을 얻습니다.']],
 ['region-base-timing','동맹 기지 행동 시점','base-trade','B06-01',['동맹 기지 행동 언제','기지 행동 시점','동맹 기지 행동 시점'],i=>[i.lines[1],'발사와 행동 사이에도 허용된 자유 행동을 사용할 수 있습니다.']],
 ['region-active','활성 지역 유지','planet-industry','B06-01',['활성 지역 유지','활성 지역 변경','함선 이동 활성 지역','활성 지역 바뀌나요'],()=>[rules['B06-01'].details[0]]],
 ['development-last-ship','마지막 함선 개발 제한','development-factory','B12-01',['마지막 함선 개발','마지막 수송선 건설','마지막 함선으로 개발','마지막 함선'],()=>['건설 후에도 자기 함선이 적어도 한 기 남아야 합니다. 마지막 함선은 개발에 사용할 수 없습니다.']],
 ['development-occupancy','시설의 지역 점유','development-city','B12-01',['시설 점유','개발시설 점유','시설만 있는 행성','도시 점유'],()=>[rules['B12-01'].details[6]]],
 ['development-factory-effect','공장 개발 카드 효과','development-factory','B12-01',['공장 효과','공장 개발 카드','공장 개발 카드 효과','공장 수리'],i=>[i.lines[1],'기본판 기존 개발 카드 기준입니다. 제네시스 신규 카드는 별도 판정을 따릅니다.']]
];
const quickKey=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
export function findQuickQuestion(query){
 const key=quickKey(query);if(!key)return null;
 const row=quickQuestions.find(q=>q[4].some(a=>quickKey(a)===key));
 if(!row)return null;
 const [id,title,asset,ruleId,aliases,answer]=row,info=getComponentReference(asset);
 const rule=info?.rules.find(v=>v.ruleId===ruleId);if(!rule)return null;
 return {id,title,asset,ruleId,aliases,lines:answer(info),refs:rule.refs,route:ruleId,scope:'기본판 · 기존 헬퍼 규칙 발췌',source:provenance};
}
export const quickQuestionExamples=Object.freeze(quickQuestions.map(([id,title,asset,ruleId,aliases])=>({id,title,asset,ruleId,query:aliases[0]})));

const coreModuleRule={ruleId:'B08-01',core:'회수 중 사용 가능한 모듈을 활성화하고 인쇄 효과를 처리합니다.',details:[
 '지도 또는 수리 바지선의 함선 1기를 사용합니다. 같은 줄에서 함선으로 먼저 활성화한 경우에만 에너지 1개를 사용할 수 있습니다.',
 '이미 함선·에너지가 놓인 모듈, 피해 표식이 있는 모듈, 빈 입력 위성 슬롯이 있는 모듈은 일반 규칙으로 활성화할 수 없습니다. 명시된 세력·카드 예외는 해당 판정을 따릅니다.',
 '폐기장 위쪽의 함선은 사용할 수 없습니다. 이번 회수 턴에 수리 바지선으로 옮긴 함선도 사용할 수 있습니다.',
 '과학 줄은 함선 1기로 주 반응로를 작동시켜 에너지 2개를 얻고 사용 가능한 나머지 과학 모듈을 원하는 만큼 활성화합니다. 작동 후 새로 얻은 과학 모듈은 해당 작동으로 활성화되지 않습니다.',
 '조선공: 비용을 내어 함선 1기를 건조하거나 수리 1회. 재무부: 크레딧 1개. 설계자: 전술 카드 1장 또는 조건을 충족한 개발 행동.'
],refs:[{document:'기본판 최종 영문 규칙서',page:'p.12–13',section:'Return to Station / Activate Modules / Core Modules'},{document:'공식 부록 최종본',page:'p.18,28',section:'Modules / Repair'}]};
const moduleLines={reactor:['함선 1기 → 에너지 2개','활성화 가능한 과학 모듈을 원하는 만큼 작동','작동 후 새로 얻은 과학 모듈은 해당 작동에서 제외'],shipwright:['비용을 지불하여 함선 1기 건조 또는 수리 1회'],treasury:['크레딧 1개 획득'],architect:['전술 카드 1장 또는 개발시설 건설','건설에 필요한 자원·지도자·수송선 조건 충족 필요']};
export function coreModuleReference(id){if(!Object.hasOwn(moduleLines,id))return null;return {kind:'core-module',caption:'기본 핵심 모듈 · 실제 활성화 상태 미기록',lines:moduleLines[id],rules:[coreModuleRule],route:'B08-01',summary:'활성화 조건·예외·근거'}}
