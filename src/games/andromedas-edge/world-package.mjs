/* Actual AE component inventory and existing authored board layout. Reference thumbnails are not production art approval. */
export default {
  "schemaVersion": 1,
  "gameId": "andromedas-edge",
  "label": "안드로메다 엣지",
  "source": {
    "repository": "jayple-jonah/Andromedas-Edge-Helper",
    "commit": "b133b7f4444eca04e0e45b02ca497bf5909a4918",
    "catalogBlob": "5a98cae86260a3b1fa2369819597eda9b14f35c8",
    "layoutBlob": "1188141a27739a7bf879e2715cf549f1fac26169",
    "approvedShipMaster": "assets/design-masters/AE_ship_vectors_20261203.svg"
  },
  "catalog": [
    {
      "id": "board-main",
      "label": "메인 보드",
      "en": "Main board",
      "category": "보드",
      "role": "board",
      "edition": "올인판",
      "quantities": {
        "base": "1개",
        "allIn": "1개",
        "display": "1개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "4–5"
      },
      "description": "발전 트랙, 모듈 시장, 지역 타일 배치 공간과 승점 트랙을 포함합니다.",
      "notes": "",
      "assets": [
        {
          "id": "board-main-01",
          "url": "/components/board-main-01.webp",
          "width": 948,
          "height": 1195,
          "xref": 348,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "board-event",
      "label": "이벤트 보드",
      "en": "Event board",
      "category": "보드",
      "role": "board",
      "edition": "올인판",
      "quantities": {
        "base": "1개",
        "allIn": "1개",
        "display": "1개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2"
      },
      "description": "인원수에 맞춰 이벤트 표식을 시작 칸에 놓습니다.",
      "notes": "",
      "assets": [
        {
          "id": "board-event-01",
          "url": "/components/board-event-01.webp",
          "width": 579,
          "height": 560,
          "xref": 24,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "board-scrap",
      "label": "폐기장 보드",
      "en": "Scrapyard board",
      "category": "보드",
      "role": "board",
      "edition": "올인판",
      "quantities": {
        "base": "1개",
        "allIn": "1개",
        "display": "1개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2"
      },
      "description": "피해를 받은 함선과 수리 바지선의 함선을 구분합니다.",
      "notes": "",
      "assets": [
        {
          "id": "board-scrap-01",
          "url": "/components/board-scrap-01.webp",
          "width": 591,
          "height": 571,
          "xref": 23,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "region-planet",
      "label": "행성 지역 타일",
      "en": "Planet region tile",
      "category": "보드",
      "role": "board",
      "edition": "올인판",
      "quantities": {
        "base": "15개",
        "allIn": "15개",
        "display": "15개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2"
      },
      "description": "행성 위성 획득 및 개발 시설 건설에 사용하는 지역입니다.",
      "notes": "이미지는 대표 2종입니다.",
      "assets": [
        {
          "id": "region-planet-01",
          "url": "/components/region-planet-01.webp",
          "width": 649,
          "height": 480,
          "xref": 71,
          "kind": "reference"
        },
        {
          "id": "region-planet-02",
          "url": "/components/region-planet-02.webp",
          "width": 364,
          "height": 290,
          "xref": 72,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "region-base",
      "label": "동맹 기지 지역 타일",
      "en": "Alliance base region tile",
      "category": "보드",
      "role": "board",
      "edition": "올인판",
      "quantities": {
        "base": "6개",
        "allIn": "6개",
        "display": "6개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2"
      },
      "description": "동맹 기지의 인쇄 행동을 수행합니다.",
      "notes": "대표 2종. 나머지 개별 기지 이미지는 추가 작업 대상입니다.",
      "assets": [
        {
          "id": "region-base-01",
          "url": "/components/region-base-01.webp",
          "width": 373,
          "height": 304,
          "xref": 19,
          "kind": "reference"
        },
        {
          "id": "region-base-02",
          "url": "/components/region-base-02.webp",
          "width": 368,
          "height": 294,
          "xref": 26,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "region-special",
      "label": "특수 지역 타일",
      "en": "Special region tiles",
      "category": "보드",
      "role": "board",
      "edition": "올인판",
      "quantities": {
        "base": "4개",
        "allIn": "4개",
        "display": "4개"
      },
      "source": {
        "document": "AE_Genesis_Rulebook_sm.pdf",
        "page": "3"
      },
      "description": "선택 규칙으로 사용하는 퀘이사·보텍스입니다.",
      "notes": "제네시스 규칙서의 재출시 타일 예시. 기본판 양면 전체 미확보.",
      "assets": [
        {
          "id": "region-special-01",
          "url": "/components/region-special-01.webp",
          "width": 192,
          "height": 146,
          "xref": 117,
          "kind": "reference"
        },
        {
          "id": "region-special-02",
          "url": "/components/region-special-02.webp",
          "width": 192,
          "height": 146,
          "xref": 119,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "station",
      "label": "플레이어 정거장 매트",
      "en": "Player station mat",
      "category": "개인판",
      "role": "station",
      "edition": "올인판",
      "quantities": {
        "base": "4장",
        "allIn": "5장",
        "display": "5장"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "함선 발사 구역, 보관 자원, 위성, 지도자, 모듈 구역을 관리합니다.",
      "notes": "대표 색상 2종.",
      "assets": [
        {
          "id": "station-01",
          "url": "/components/station-01.webp",
          "width": 886,
          "height": 625,
          "xref": 58,
          "kind": "reference"
        },
        {
          "id": "station-02",
          "url": "/components/station-02.webp",
          "width": 959,
          "height": 739,
          "xref": 59,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "energy",
      "label": "에너지",
      "en": "Energy",
      "category": "일반 토큰",
      "role": "token",
      "edition": "올인판",
      "quantities": {
        "base": "50개",
        "allIn": "50개",
        "display": "50개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2"
      },
      "description": "모듈 활성화, 전투 주사위 추가 및 점프 등에 사용합니다.",
      "notes": "일반판 규칙서에 실린 토큰 그림. 올인판은 입체 자원/금속 크레딧으로 재질이 다를 수 있습니다.",
      "assets": [
        {
          "id": "energy-01",
          "url": "/components/energy-01.webp",
          "width": 91,
          "height": 89,
          "xref": 83,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "credit",
      "label": "크레딧",
      "en": "Credit",
      "category": "일반 토큰",
      "role": "token",
      "edition": "올인판",
      "quantities": {
        "base": "25개",
        "allIn": "25개",
        "display": "25개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2"
      },
      "description": "티타늄·얼음·나노카본을 대신할 수 있습니다.",
      "notes": "일반판 규칙서에 실린 토큰 그림. 올인판은 입체 자원/금속 크레딧으로 재질이 다를 수 있습니다.",
      "assets": [
        {
          "id": "credit-01",
          "url": "/components/credit-01.webp",
          "width": 112,
          "height": 151,
          "xref": 80,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "ice",
      "label": "얼음",
      "en": "Ice",
      "category": "일반 토큰",
      "role": "token",
      "edition": "올인판",
      "quantities": {
        "base": "25개",
        "allIn": "25개",
        "display": "25개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2"
      },
      "description": "자원 비용으로 사용합니다.",
      "notes": "일반판 규칙서에 실린 토큰 그림. 올인판은 입체 자원/금속 크레딧으로 재질이 다를 수 있습니다.",
      "assets": [
        {
          "id": "ice-01",
          "url": "/components/ice-01.webp",
          "width": 96,
          "height": 101,
          "xref": 88,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "nanocarbon",
      "label": "나노카본",
      "en": "Nanocarbon",
      "category": "일반 토큰",
      "role": "token",
      "edition": "올인판",
      "quantities": {
        "base": "25개",
        "allIn": "25개",
        "display": "25개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2"
      },
      "description": "자원 비용으로 사용합니다.",
      "notes": "일반판 규칙서에 실린 토큰 그림. 올인판은 입체 자원/금속 크레딧으로 재질이 다를 수 있습니다.",
      "assets": [
        {
          "id": "nanocarbon-01",
          "url": "/components/nanocarbon-01.webp",
          "width": 101,
          "height": 101,
          "xref": 78,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "titanium",
      "label": "티타늄",
      "en": "Titanium",
      "category": "일반 토큰",
      "role": "token",
      "edition": "올인판",
      "quantities": {
        "base": "25개",
        "allIn": "25개",
        "display": "25개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2"
      },
      "description": "자원 비용으로 사용합니다.",
      "notes": "일반판 규칙서에 실린 토큰 그림. 올인판은 입체 자원/금속 크레딧으로 재질이 다를 수 있습니다.",
      "assets": [
        {
          "id": "titanium-01",
          "url": "/components/titanium-01.webp",
          "width": 137,
          "height": 101,
          "xref": 73,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "event-marker",
      "label": "이벤트 표식",
      "en": "Event marker",
      "category": "일반 토큰",
      "role": "token",
      "edition": "올인판",
      "quantities": {
        "base": "1개",
        "allIn": "1개",
        "display": "1개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2"
      },
      "description": "이벤트 트랙 진행 위치를 표시합니다.",
      "notes": "",
      "assets": [
        {
          "id": "event-marker-01",
          "url": "/components/event-marker-01.webp",
          "width": 73,
          "height": 70,
          "xref": 53,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "terminus",
      "label": "종료 표식",
      "en": "Terminus marker",
      "category": "일반 토큰",
      "role": "token",
      "edition": "올인판",
      "quantities": {
        "base": "1개",
        "allIn": "1개",
        "display": "1개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "게임 종료를 유발하는 목표 승점 칸을 표시합니다.",
      "notes": "",
      "assets": [
        {
          "id": "terminus-01",
          "url": "/components/terminus-01.webp",
          "width": 67,
          "height": 68,
          "xref": 54,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "moon-planet",
      "label": "행성 위성",
      "en": "Planetary moons",
      "category": "일반 토큰",
      "role": "token",
      "edition": "올인판",
      "quantities": {
        "base": "45개",
        "allIn": "45개",
        "display": "45개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "행성의 색상별 위성 토큰입니다.",
      "notes": "대표 앞뒷면; 45개 전종 대조는 별도. 올인 목록의 목재/종이 두 세트는 같은 게임용 수량을 중복 계산하지 않습니다.",
      "assets": [
        {
          "id": "moon-planet-01",
          "url": "/components/moon-planet-01.webp",
          "width": 102,
          "height": 104,
          "xref": 27,
          "kind": "reference"
        },
        {
          "id": "moon-planet-02",
          "url": "/components/moon-planet-02.webp",
          "width": 70,
          "height": 67,
          "xref": 28,
          "kind": "reference"
        },
        {
          "id": "moon-planet-03",
          "url": "/components/moon-planet-03.webp",
          "width": 102,
          "height": 104,
          "xref": 29,
          "kind": "reference"
        },
        {
          "id": "moon-planet-04",
          "url": "/components/moon-planet-04.webp",
          "width": 63,
          "height": 60,
          "xref": 30,
          "kind": "reference"
        },
        {
          "id": "moon-planet-05",
          "url": "/components/moon-planet-05.webp",
          "width": 103,
          "height": 103,
          "xref": 31,
          "kind": "reference"
        },
        {
          "id": "moon-planet-06",
          "url": "/components/moon-planet-06.webp",
          "width": 70,
          "height": 67,
          "xref": 33,
          "kind": "reference"
        },
        {
          "id": "moon-planet-07",
          "url": "/components/moon-planet-07.webp",
          "width": 104,
          "height": 102,
          "xref": 34,
          "kind": "reference"
        },
        {
          "id": "moon-planet-08",
          "url": "/components/moon-planet-08.webp",
          "width": 70,
          "height": 69,
          "xref": 35,
          "kind": "reference"
        },
        {
          "id": "moon-planet-09",
          "url": "/components/moon-planet-09.webp",
          "width": 104,
          "height": 102,
          "xref": 36,
          "kind": "reference"
        },
        {
          "id": "moon-planet-10",
          "url": "/components/moon-planet-10.webp",
          "width": 104,
          "height": 102,
          "xref": 37,
          "kind": "reference"
        },
        {
          "id": "moon-planet-11",
          "url": "/components/moon-planet-11.webp",
          "width": 104,
          "height": 102,
          "xref": 38,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "moon-nebula",
      "label": "고아 성운 위성",
      "en": "Orphaned nebula moons",
      "category": "일반 토큰",
      "role": "token",
      "edition": "올인판",
      "quantities": {
        "base": "6개",
        "allIn": "6개",
        "display": "6개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "성운에서 획득할 수 있는 위성입니다.",
      "notes": "대표 예시. 올인 목록의 목재/종이 두 세트는 같은 게임용 수량을 중복 계산하지 않습니다.",
      "assets": [
        {
          "id": "moon-nebula-01",
          "url": "/components/moon-nebula-01.webp",
          "width": 59,
          "height": 58,
          "xref": 162,
          "kind": "reference"
        },
        {
          "id": "moon-nebula-02",
          "url": "/components/moon-nebula-02.webp",
          "width": 104,
          "height": 102,
          "xref": 163,
          "kind": "reference"
        },
        {
          "id": "moon-nebula-03",
          "url": "/components/moon-nebula-03.webp",
          "width": 63,
          "height": 60,
          "xref": 164,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "discovery",
      "label": "발견 토큰",
      "en": "Discovery tokens",
      "category": "일반 토큰",
      "role": "token",
      "edition": "올인판",
      "quantities": {
        "base": "21개",
        "allIn": "21개",
        "display": "21개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "과학 트랙 또는 효과에 따라 획득합니다.",
      "notes": "대표 예시. 올인 목록의 목재/종이 두 세트는 같은 게임용 수량을 중복 계산하지 않습니다.",
      "assets": [
        {
          "id": "discovery-01",
          "url": "/components/discovery-01.webp",
          "width": 136,
          "height": 131,
          "xref": 39,
          "kind": "reference"
        },
        {
          "id": "discovery-02",
          "url": "/components/discovery-02.webp",
          "width": 131,
          "height": 130,
          "xref": 40,
          "kind": "reference"
        },
        {
          "id": "discovery-03",
          "url": "/components/discovery-03.webp",
          "width": 70,
          "height": 67,
          "xref": 41,
          "kind": "reference"
        },
        {
          "id": "discovery-04",
          "url": "/components/discovery-04.webp",
          "width": 130,
          "height": 132,
          "xref": 42,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "supremacy",
      "label": "패권 토큰",
      "en": "Supremacy tokens",
      "category": "일반 토큰",
      "role": "token",
      "edition": "올인판",
      "quantities": {
        "base": "8개",
        "allIn": "8개",
        "display": "8개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "패권 트랙의 토큰을 획득하고 사용할 수 있습니다.",
      "notes": "대표 예시. 올인 목록의 목재/종이 두 세트는 같은 게임용 수량을 중복 계산하지 않습니다.",
      "assets": [
        {
          "id": "supremacy-01",
          "url": "/components/supremacy-01.webp",
          "width": 133,
          "height": 128,
          "xref": 43,
          "kind": "reference"
        },
        {
          "id": "supremacy-02",
          "url": "/components/supremacy-02.webp",
          "width": 71,
          "height": 69,
          "xref": 44,
          "kind": "reference"
        },
        {
          "id": "supremacy-03",
          "url": "/components/supremacy-03.webp",
          "width": 132,
          "height": 130,
          "xref": 45,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "damage",
      "label": "피해 표식",
      "en": "Damage markers",
      "category": "일반 토큰",
      "role": "token",
      "edition": "올인판",
      "quantities": {
        "base": "50개",
        "allIn": "50개",
        "display": "50개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "함선의 방패 또는 모듈의 피해를 표시합니다.",
      "notes": "",
      "assets": [
        {
          "id": "damage-01",
          "url": "/components/damage-01.webp",
          "width": 54,
          "height": 50,
          "xref": 141,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "leader",
      "label": "지도자",
      "en": "Leaders",
      "category": "플레이어 구성물",
      "role": "piece",
      "edition": "올인판",
      "quantities": {
        "base": "36개 (색상별 9개)",
        "allIn": "45개 (색상별 9개)",
        "display": "45개 (색상별 9개)"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2"
      },
      "description": "지역에 배치하고 모집하여 개발 비용으로 사용합니다.",
      "notes": "각 그림은 같은 색 지도자 예시 2개를 보여 줍니다.",
      "assets": [
        {
          "id": "leader-01",
          "url": "/components/leader-01.webp",
          "width": 127,
          "height": 49,
          "xref": 91,
          "kind": "reference"
        },
        {
          "id": "leader-02",
          "url": "/components/leader-02.webp",
          "width": 71,
          "height": 30,
          "xref": 94,
          "kind": "reference"
        },
        {
          "id": "leader-03",
          "url": "/components/leader-03.webp",
          "width": 127,
          "height": 49,
          "xref": 98,
          "kind": "reference"
        },
        {
          "id": "leader-04",
          "url": "/components/leader-04.webp",
          "width": 78,
          "height": 32,
          "xref": 102,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "transport",
      "label": "수송선",
      "en": "Transports",
      "category": "플레이어 구성물",
      "role": "piece",
      "edition": "올인판",
      "quantities": {
        "base": "24기",
        "allIn": "30기",
        "display": "30기"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "플레이어 색상별 함선입니다.",
      "notes": "기본판 4색 기준. 일부 색상은 사진 미확보이며 에스컬레이션의 추가 색상은 별도 표시합니다.",
      "assets": [
        {
          "id": "transport-01",
          "url": "/components/transport-01.webp",
          "width": 246,
          "height": 190,
          "xref": 125,
          "kind": "reference"
        },
        {
          "id": "transport-02",
          "url": "/components/transport-02.webp",
          "width": 244,
          "height": 191,
          "xref": 106,
          "kind": "reference"
        },
        {
          "id": "transport-03",
          "url": "/components/transport-03.webp",
          "width": 250,
          "height": 187,
          "xref": 114,
          "kind": "reference"
        },
        {
          "id": "transport-04",
          "url": "/components/transport-04.webp",
          "width": 244,
          "height": 191,
          "xref": 110,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "fighter",
      "label": "전투기",
      "en": "Fighters",
      "category": "플레이어 구성물",
      "role": "piece",
      "edition": "올인판",
      "quantities": {
        "base": "4기",
        "allIn": "5기",
        "display": "5기"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "플레이어 색상별 함선입니다.",
      "notes": "기본판 4색 기준. 일부 색상은 사진 미확보이며 에스컬레이션의 추가 색상은 별도 표시합니다.",
      "assets": [
        {
          "id": "fighter-01",
          "url": "/components/fighter-01.webp",
          "width": 114,
          "height": 194,
          "xref": 123,
          "kind": "reference"
        },
        {
          "id": "fighter-02",
          "url": "/components/fighter-02.webp",
          "width": 80,
          "height": 98,
          "xref": 118,
          "kind": "reference"
        },
        {
          "id": "fighter-03",
          "url": "/components/fighter-03.webp",
          "width": 115,
          "height": 191,
          "xref": 112,
          "kind": "reference"
        },
        {
          "id": "fighter-04",
          "url": "/components/fighter-04.webp",
          "width": 73,
          "height": 86,
          "xref": 107,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "science",
      "label": "과학선",
      "en": "Science vessels",
      "category": "플레이어 구성물",
      "role": "piece",
      "edition": "올인판",
      "quantities": {
        "base": "4기",
        "allIn": "5기",
        "display": "5기"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "플레이어 색상별 함선입니다.",
      "notes": "기본판 4색 기준. 일부 색상은 사진 미확보이며 에스컬레이션의 추가 색상은 별도 표시합니다.",
      "assets": [
        {
          "id": "science-01",
          "url": "/components/science-01.webp",
          "width": 134,
          "height": 233,
          "xref": 124,
          "kind": "reference"
        },
        {
          "id": "science-02",
          "url": "/components/science-02.webp",
          "width": 132,
          "height": 236,
          "xref": 119,
          "kind": "reference"
        },
        {
          "id": "science-03",
          "url": "/components/science-03.webp",
          "width": 133,
          "height": 235,
          "xref": 113,
          "kind": "reference"
        },
        {
          "id": "science-04",
          "url": "/components/science-04.webp",
          "width": 90,
          "height": 113,
          "xref": 108,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "cruiser",
      "label": "중순양함",
      "en": "Heavy cruisers",
      "category": "플레이어 구성물",
      "role": "piece",
      "edition": "올인판",
      "quantities": {
        "base": "4기",
        "allIn": "5기",
        "display": "5기"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "플레이어 색상별 함선입니다.",
      "notes": "기본판 4색 기준. 일부 색상은 사진 미확보이며 에스컬레이션의 추가 색상은 별도 표시합니다.",
      "assets": [
        {
          "id": "cruiser-01",
          "url": "/components/cruiser-01.webp",
          "width": 75,
          "height": 149,
          "xref": 122,
          "kind": "reference"
        },
        {
          "id": "cruiser-02",
          "url": "/components/cruiser-02.webp",
          "width": 125,
          "height": 281,
          "xref": 117,
          "kind": "reference"
        },
        {
          "id": "cruiser-03",
          "url": "/components/cruiser-03.webp",
          "width": 125,
          "height": 281,
          "xref": 111,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "track-marker",
      "label": "발전 트랙 표식",
      "en": "Track markers",
      "category": "플레이어 구성물",
      "role": "piece",
      "edition": "올인판",
      "quantities": {
        "base": "20개",
        "allIn": "25개",
        "display": "25개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "각 발전 트랙의 진행 위치를 표시합니다.",
      "notes": "",
      "assets": [
        {
          "id": "track-marker-01",
          "url": "/components/track-marker-01.webp",
          "width": 56,
          "height": 50,
          "xref": 131,
          "kind": "reference"
        },
        {
          "id": "track-marker-02",
          "url": "/components/track-marker-02.webp",
          "width": 65,
          "height": 58,
          "xref": 132,
          "kind": "reference"
        },
        {
          "id": "track-marker-03",
          "url": "/components/track-marker-03.webp",
          "width": 58,
          "height": 51,
          "xref": 133,
          "kind": "reference"
        },
        {
          "id": "track-marker-04",
          "url": "/components/track-marker-04.webp",
          "width": 74,
          "height": 69,
          "xref": 135,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "vp-marker",
      "label": "승점 표식",
      "en": "VP markers",
      "category": "플레이어 구성물",
      "role": "piece",
      "edition": "올인판",
      "quantities": {
        "base": "4개",
        "allIn": "5개",
        "display": "5개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "승점 트랙에서 현재 승점을 표시합니다.",
      "notes": "",
      "assets": [
        {
          "id": "vp-marker-01",
          "url": "/components/vp-marker-01.webp",
          "width": 100,
          "height": 91,
          "xref": 136,
          "kind": "reference"
        },
        {
          "id": "vp-marker-02",
          "url": "/components/vp-marker-02.webp",
          "width": 58,
          "height": 50,
          "xref": 137,
          "kind": "reference"
        },
        {
          "id": "vp-marker-03",
          "url": "/components/vp-marker-03.webp",
          "width": 71,
          "height": 61,
          "xref": 138,
          "kind": "reference"
        },
        {
          "id": "vp-marker-04",
          "url": "/components/vp-marker-04.webp",
          "width": 112,
          "height": 104,
          "xref": 139,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "dice-player",
      "label": "플레이어 주사위",
      "en": "Player dice",
      "category": "주사위",
      "role": "die",
      "edition": "올인판",
      "quantities": {
        "base": "24개",
        "allIn": "30개",
        "display": "30개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "색상별 6개를 사용합니다.",
      "notes": "",
      "assets": [
        {
          "id": "dice-player-01",
          "url": "/components/dice-player-01.webp",
          "width": 555,
          "height": 479,
          "xref": 14,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "dice-raider",
      "label": "약탈자 주사위",
      "en": "Raider dice",
      "category": "주사위",
      "role": "die",
      "edition": "올인판",
      "quantities": {
        "base": "6개",
        "allIn": "6개",
        "display": "6개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "약탈자의 전투에 사용합니다.",
      "notes": "",
      "assets": [
        {
          "id": "dice-raider-01",
          "url": "/components/dice-raider-01.webp",
          "width": 528,
          "height": 624,
          "xref": 21,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "obs",
      "label": "천문대",
      "en": "Observatory",
      "category": "개발·약탈자",
      "role": "piece",
      "edition": "올인판",
      "quantities": {
        "base": "3개",
        "allIn": "3개",
        "display": "3개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "과학 개발 시설.",
      "notes": "일반판 개발 타일 그림. 올인판 미니어처 형상은 별도 대조 대상입니다. 올인판은 미니어처 3개; 현재 그림은 개발 타일 원본입니다.",
      "assets": [
        {
          "id": "obs-01",
          "url": "/components/obs-01.webp",
          "width": 103,
          "height": 111,
          "xref": 166,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "factory",
      "label": "공장",
      "en": "Factory",
      "category": "개발·약탈자",
      "role": "piece",
      "edition": "올인판",
      "quantities": {
        "base": "3개",
        "allIn": "3개",
        "display": "3개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "산업 개발 시설.",
      "notes": "일반판 개발 타일 그림. 올인판 미니어처 형상은 별도 대조 대상입니다. 올인판은 미니어처 3개; 현재 그림은 개발 타일 원본입니다.",
      "assets": [
        {
          "id": "factory-01",
          "url": "/components/factory-01.webp",
          "width": 150,
          "height": 109,
          "xref": 15,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "spaceport",
      "label": "우주항",
      "en": "Spaceport",
      "category": "개발·약탈자",
      "role": "piece",
      "edition": "올인판",
      "quantities": {
        "base": "3개",
        "allIn": "3개",
        "display": "3개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "상업 개발 시설.",
      "notes": "일반판 개발 타일 그림. 올인판 미니어처 형상은 별도 대조 대상입니다. 올인판은 미니어처 3개; 현재 그림은 개발 타일 원본입니다.",
      "assets": [
        {
          "id": "spaceport-01",
          "url": "/components/spaceport-01.webp",
          "width": 194,
          "height": 195,
          "xref": 50,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "city",
      "label": "도시",
      "en": "City",
      "category": "개발·약탈자",
      "role": "piece",
      "edition": "올인판",
      "quantities": {
        "base": "3개",
        "allIn": "3개",
        "display": "3개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "문명 개발 시설.",
      "notes": "일반판 개발 타일 그림. 올인판 미니어처 형상은 별도 대조 대상입니다. 올인판은 미니어처 3개; 현재 그림은 개발 타일 원본입니다.",
      "assets": [
        {
          "id": "city-01",
          "url": "/components/city-01.webp",
          "width": 169,
          "height": 190,
          "xref": 49,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "obelisk",
      "label": "오벨리스크",
      "en": "Obelisk",
      "category": "개발·약탈자",
      "role": "piece",
      "edition": "올인판",
      "quantities": {
        "base": "3개",
        "allIn": "3개",
        "display": "3개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "패권 개발 시설.",
      "notes": "일반판 개발 타일 그림. 올인판 미니어처 형상은 별도 대조 대상입니다. 올인판은 미니어처 3개; 현재 그림은 개발 타일 원본입니다.",
      "assets": [
        {
          "id": "obelisk-01",
          "url": "/components/obelisk-01.webp",
          "width": 106,
          "height": 198,
          "xref": 159,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "raider-standees",
      "label": "약탈자 스탠디 / 미니어처",
      "en": "Raider standees",
      "category": "개발·약탈자",
      "role": "piece",
      "edition": "올인판",
      "quantities": {
        "base": "16개",
        "allIn": "22기 (미니어처)",
        "display": "올인 미니어처 22기"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "3"
      },
      "description": "약탈자 카드에 대응하는 기물입니다.",
      "notes": "현재 그림은 기본판 스탠디입니다. 올인 미니어처 실물 그림으로 추후 교체합니다.",
      "assets": [
        {
          "id": "raider-standees-01",
          "url": "/components/raider-standees-01.webp",
          "width": 97,
          "height": 82,
          "xref": 16,
          "kind": "reference"
        },
        {
          "id": "raider-standees-02",
          "url": "/components/raider-standees-02.webp",
          "width": 409,
          "height": 498,
          "xref": 18,
          "kind": "reference"
        },
        {
          "id": "raider-standees-03",
          "url": "/components/raider-standees-03.webp",
          "width": 233,
          "height": 343,
          "xref": 20,
          "kind": "reference"
        },
        {
          "id": "raider-standees-04",
          "url": "/components/raider-standees-04.webp",
          "width": 277,
          "height": 351,
          "xref": 56,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "faction",
      "label": "진영 카드",
      "en": "Faction cards",
      "category": "카드 덱",
      "role": "deck",
      "edition": "올인판",
      "quantities": {
        "base": "12장",
        "allIn": "18장",
        "display": "18장"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "진영의 능력과 초기 자원 및 트랙 보너스를 확인합니다.",
      "notes": "카드 덱 대표 이미지. 카드별 전문 및 전수 이미지는 카드도감에서 별도 작업.",
      "assets": [
        {
          "id": "faction-01",
          "url": "/components/faction-01.webp",
          "width": 1078,
          "height": 405,
          "xref": 22,
          "kind": "reference"
        },
        {
          "id": "faction-02",
          "url": "/components/faction-02.webp",
          "width": 1080,
          "height": 404,
          "xref": 25,
          "kind": "reference"
        },
        {
          "id": "faction-03",
          "url": "/components/faction-03.webp",
          "width": 553,
          "height": 228,
          "xref": 52,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "raider-card",
      "label": "약탈자 카드",
      "en": "Raider cards",
      "category": "카드 덱",
      "role": "deck",
      "edition": "올인판",
      "quantities": {
        "base": "10장",
        "allIn": "14장",
        "display": "14장"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "약탈자의 수치와 능력·보상을 확인합니다.",
      "notes": "카드 덱 대표 이미지. 카드별 전문 및 전수 이미지는 카드도감에서 별도 작업.",
      "assets": [
        {
          "id": "raider-card-01",
          "url": "/components/raider-card-01.webp",
          "width": 228,
          "height": 283,
          "xref": 60,
          "kind": "reference"
        },
        {
          "id": "raider-card-02",
          "url": "/components/raider-card-02.webp",
          "width": 382,
          "height": 520,
          "xref": 61,
          "kind": "reference"
        },
        {
          "id": "raider-card-03",
          "url": "/components/raider-card-03.webp",
          "width": 382,
          "height": 520,
          "xref": 62,
          "kind": "reference"
        },
        {
          "id": "raider-card-04",
          "url": "/components/raider-card-04.webp",
          "width": 207,
          "height": 269,
          "xref": 63,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "event",
      "label": "이벤트 카드",
      "en": "Event cards",
      "category": "카드 덱",
      "role": "deck",
      "edition": "올인판",
      "quantities": {
        "base": "20장",
        "allIn": "30장",
        "display": "30장"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "이벤트 덱별로 구성합니다.",
      "notes": "카드 덱 대표 이미지. 카드별 전문 및 전수 이미지는 카드도감에서 별도 작업.",
      "assets": [
        {
          "id": "event-01",
          "url": "/components/event-01.webp",
          "width": 252,
          "height": 297,
          "xref": 152,
          "kind": "reference"
        },
        {
          "id": "event-02",
          "url": "/components/event-02.webp",
          "width": 247,
          "height": 294,
          "xref": 153,
          "kind": "reference"
        },
        {
          "id": "event-03",
          "url": "/components/event-03.webp",
          "width": 381,
          "height": 521,
          "xref": 160,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "module",
      "label": "모듈 카드",
      "en": "Modules",
      "category": "카드 덱",
      "role": "deck",
      "edition": "올인판",
      "quantities": {
        "base": "108장",
        "allIn": "172장",
        "display": "172장"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "정거장에 모듈을 추가합니다.",
      "notes": "카드 덱 대표 이미지. 카드별 전문 및 전수 이미지는 카드도감에서 별도 작업.",
      "assets": [
        {
          "id": "module-01",
          "url": "/components/module-01.webp",
          "width": 176,
          "height": 170,
          "xref": 145,
          "kind": "reference"
        },
        {
          "id": "module-02",
          "url": "/components/module-02.webp",
          "width": 269,
          "height": 266,
          "xref": 146,
          "kind": "reference"
        },
        {
          "id": "module-03",
          "url": "/components/module-03.webp",
          "width": 265,
          "height": 270,
          "xref": 147,
          "kind": "reference"
        },
        {
          "id": "module-04",
          "url": "/components/module-04.webp",
          "width": 270,
          "height": 264,
          "xref": 148,
          "kind": "reference"
        },
        {
          "id": "module-05",
          "url": "/components/module-05.webp",
          "width": 268,
          "height": 267,
          "xref": 149,
          "kind": "reference"
        },
        {
          "id": "module-06",
          "url": "/components/module-06.webp",
          "width": 270,
          "height": 265,
          "xref": 150,
          "kind": "reference"
        },
        {
          "id": "module-07",
          "url": "/components/module-07.webp",
          "width": 272,
          "height": 263,
          "xref": 167,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "tactics",
      "label": "전술 카드",
      "en": "Tactics cards",
      "category": "카드 덱",
      "role": "deck",
      "edition": "올인판",
      "quantities": {
        "base": "80장",
        "allIn": "80장",
        "display": "80장"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "카드에 표시된 시기에 사용합니다.",
      "notes": "카드 덱 대표 이미지. 카드별 전문 및 전수 이미지는 카드도감에서 별도 작업.",
      "assets": [
        {
          "id": "tactics-01",
          "url": "/components/tactics-01.webp",
          "width": 268,
          "height": 396,
          "xref": 154,
          "kind": "reference"
        },
        {
          "id": "tactics-02",
          "url": "/components/tactics-02.webp",
          "width": 270,
          "height": 393,
          "xref": 155,
          "kind": "reference"
        },
        {
          "id": "tactics-03",
          "url": "/components/tactics-03.webp",
          "width": 180,
          "height": 220,
          "xref": 156,
          "kind": "reference"
        },
        {
          "id": "tactics-04",
          "url": "/components/tactics-04.webp",
          "width": 144,
          "height": 200,
          "xref": 157,
          "kind": "reference"
        },
        {
          "id": "tactics-05",
          "url": "/components/tactics-05.webp",
          "width": 179,
          "height": 220,
          "xref": 158,
          "kind": "reference"
        },
        {
          "id": "tactics-06",
          "url": "/components/tactics-06.webp",
          "width": 266,
          "height": 399,
          "xref": 165,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "destiny",
      "label": "운명 카드",
      "en": "Destiny cards",
      "category": "카드 덱",
      "role": "deck",
      "edition": "올인판",
      "quantities": {
        "base": "20장",
        "allIn": "20장",
        "display": "20장"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "선택 규칙에서 사용합니다.",
      "notes": "카드 덱 대표 이미지. 카드별 전문 및 전수 이미지는 카드도감에서 별도 작업.",
      "assets": [
        {
          "id": "destiny-01",
          "url": "/components/destiny-01.webp",
          "width": 268,
          "height": 396,
          "xref": 64,
          "kind": "reference"
        },
        {
          "id": "destiny-02",
          "url": "/components/destiny-02.webp",
          "width": 158,
          "height": 209,
          "xref": 65,
          "kind": "reference"
        },
        {
          "id": "destiny-03",
          "url": "/components/destiny-03.webp",
          "width": 270,
          "height": 393,
          "xref": 66,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "development-card",
      "label": "개발 능력 카드",
      "en": "Development ability cards",
      "category": "카드 덱",
      "role": "deck",
      "edition": "올인판",
      "quantities": {
        "base": "15장",
        "allIn": "15장",
        "display": "15장"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "개발의 일회성 능력 및 점수를 확인합니다.",
      "notes": "카드 덱 대표 이미지. 카드별 전문 및 전수 이미지는 카드도감에서 별도 작업.",
      "assets": [
        {
          "id": "development-card-01",
          "url": "/components/development-card-01.webp",
          "width": 169,
          "height": 215,
          "xref": 48,
          "kind": "reference"
        },
        {
          "id": "development-card-02",
          "url": "/components/development-card-02.webp",
          "width": 156,
          "height": 207,
          "xref": 57,
          "kind": "reference"
        },
        {
          "id": "development-card-03",
          "url": "/components/development-card-03.webp",
          "width": 136,
          "height": 195,
          "xref": 161,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "upgrade-neutral",
      "label": "중립 함선 업그레이드",
      "en": "Neutral ship upgrade tiles",
      "category": "카드 덱",
      "role": "deck",
      "edition": "올인판",
      "quantities": {
        "base": "16개",
        "allIn": "20개",
        "display": "20개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "함선 종류별 수치와 능력을 변경합니다.",
      "notes": "카드 덱 대표 이미지. 카드별 전문 및 전수 이미지는 카드도감에서 별도 작업.",
      "assets": [
        {
          "id": "upgrade-neutral-01",
          "url": "/components/upgrade-neutral-01.webp",
          "width": 238,
          "height": 335,
          "xref": 67,
          "kind": "reference"
        },
        {
          "id": "upgrade-neutral-02",
          "url": "/components/upgrade-neutral-02.webp",
          "width": 241,
          "height": 331,
          "xref": 68,
          "kind": "reference"
        },
        {
          "id": "upgrade-neutral-03",
          "url": "/components/upgrade-neutral-03.webp",
          "width": 244,
          "height": 328,
          "xref": 69,
          "kind": "reference"
        },
        {
          "id": "upgrade-neutral-04",
          "url": "/components/upgrade-neutral-04.webp",
          "width": 130,
          "height": 167,
          "xref": 70,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "upgrade-faction",
      "label": "진영 함선 업그레이드",
      "en": "Faction ship upgrade tiles",
      "category": "카드 덱",
      "role": "deck",
      "edition": "올인판",
      "quantities": {
        "base": "12개",
        "allIn": "18개",
        "display": "18개"
      },
      "source": {
        "document": "AE_rulebook_main_final_part1.pdf",
        "page": "2–3"
      },
      "description": "진영 고유 함선 업그레이드입니다.",
      "notes": "카드 덱 대표 이미지. 카드별 전문 및 전수 이미지는 카드도감에서 별도 작업.",
      "assets": [
        {
          "id": "upgrade-faction-01",
          "url": "/components/upgrade-faction-01.webp",
          "width": 245,
          "height": 327,
          "xref": 46,
          "kind": "reference"
        },
        {
          "id": "upgrade-faction-02",
          "url": "/components/upgrade-faction-02.webp",
          "width": 154,
          "height": 183,
          "xref": 47,
          "kind": "reference"
        },
        {
          "id": "upgrade-faction-03",
          "url": "/components/upgrade-faction-03.webp",
          "width": 245,
          "height": 327,
          "xref": 55,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-nethervoid",
      "label": "네더보이드",
      "en": "Nethervoid",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "1개",
        "display": "1개"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "2"
      },
      "description": "확장 특수 지역입니다.",
      "notes": "",
      "assets": [
        {
          "id": "e-nethervoid-01",
          "url": "/components/e-nethervoid-01.webp",
          "width": 453,
          "height": 382,
          "xref": 103,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-drake",
      "label": "보이드 드레이크",
      "en": "Void Drake",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "확장 C급 1종",
        "display": "확장 C급 1종"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "2"
      },
      "description": "신규 약탈자 스탠디와 카드입니다.",
      "notes": " 올인 전체 수량에 포함된 세부 항목이며 중복 합산하지 않습니다.",
      "assets": [
        {
          "id": "e-drake-01",
          "url": "/components/e-drake-01.webp",
          "width": 364,
          "height": 274,
          "xref": 105,
          "kind": "reference"
        },
        {
          "id": "e-drake-02",
          "url": "/components/e-drake-02.webp",
          "width": 242,
          "height": 333,
          "xref": 107,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-moon",
      "label": "고대 성운 위성",
      "en": "Ancient nebula moons",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "6개",
        "display": "6개"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "2"
      },
      "description": "유물 심볼이 포함된 확장 위성입니다.",
      "notes": "대표 예시. 올인 목록의 목재/종이 두 세트는 같은 게임용 수량을 중복 계산하지 않습니다.",
      "assets": [
        {
          "id": "e-moon-01",
          "url": "/components/e-moon-01.webp",
          "width": 69,
          "height": 70,
          "xref": 75,
          "kind": "reference"
        },
        {
          "id": "e-moon-02",
          "url": "/components/e-moon-02.webp",
          "width": 69,
          "height": 70,
          "xref": 77,
          "kind": "reference"
        },
        {
          "id": "e-moon-03",
          "url": "/components/e-moon-03.webp",
          "width": 69,
          "height": 70,
          "xref": 79,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-ship",
      "label": "추가 색상 함선",
      "en": "Fifth player / Unity ships",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "9기 (6+1+1+1)",
        "display": "9기 (6+1+1+1)"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "3"
      },
      "description": "5번째 플레이어 또는 유니티의 함선입니다. 수송선 6기와 나머지 각 1기(총 9기).",
      "notes": "함선별 대표 이미지. 총량은 9기이며 10기로 계산하지 않습니다. 올인 전체 수량에 포함된 세부 항목이며 중복 합산하지 않습니다.",
      "assets": [
        {
          "id": "e-ship-01",
          "url": "/components/e-ship-01.webp",
          "width": 301,
          "height": 230,
          "xref": 221,
          "kind": "reference"
        },
        {
          "id": "e-ship-02",
          "url": "/components/e-ship-02.webp",
          "width": 89,
          "height": 137,
          "xref": 217,
          "kind": "reference"
        },
        {
          "id": "e-ship-03",
          "url": "/components/e-ship-03.webp",
          "width": 163,
          "height": 285,
          "xref": 219,
          "kind": "reference"
        },
        {
          "id": "e-ship-04",
          "url": "/components/e-ship-04.webp",
          "width": 98,
          "height": 198,
          "xref": 215,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-station",
      "label": "추가 정거장 매트",
      "en": "Fifth player station",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "1장 추가",
        "display": "1장 추가"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "2"
      },
      "description": "5번째 플레이어의 정거장입니다.",
      "notes": " 올인 전체 수량에 포함된 세부 항목이며 중복 합산하지 않습니다.",
      "assets": [
        {
          "id": "e-station-01",
          "url": "/components/e-station-01.webp",
          "width": 1109,
          "height": 841,
          "xref": 119,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-unity-station",
      "label": "유니티 정거장 매트",
      "en": "Unity station",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "1장",
        "display": "1장"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "3"
      },
      "description": "유니티 전용 정거장입니다.",
      "notes": "",
      "assets": [
        {
          "id": "e-unity-station-01",
          "url": "/components/e-unity-station-01.webp",
          "width": 838,
          "height": 699,
          "xref": 263,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-unity-conn",
      "label": "지휘권 토큰",
      "en": "The Conn",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "1개",
        "display": "1개"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "3"
      },
      "description": "유니티 행동 순서를 표시합니다.",
      "notes": "",
      "assets": [
        {
          "id": "e-unity-conn-01",
          "url": "/components/e-unity-conn-01.webp",
          "width": 176,
          "height": 179,
          "xref": 235,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-probe",
      "label": "유니티 탐사선",
      "en": "Unity probe",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "1개·카드 1장",
        "display": "1개·카드 1장"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "3"
      },
      "description": "유니티 탐사선 및 카드입니다.",
      "notes": "",
      "assets": [
        {
          "id": "e-probe-01",
          "url": "/components/e-probe-01.webp",
          "width": 157,
          "height": 143,
          "xref": 233,
          "kind": "reference"
        },
        {
          "id": "e-probe-02",
          "url": "/components/e-probe-02.webp",
          "width": 230,
          "height": 322,
          "xref": 277,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-commander",
      "label": "유니티 지휘관 카드",
      "en": "Unity commander cards",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "9장",
        "display": "9장"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "3"
      },
      "description": "유니티 난이도 및 지휘관 능력을 표시합니다.",
      "notes": "대표 3종.",
      "assets": [
        {
          "id": "e-commander-01",
          "url": "/components/e-commander-01.webp",
          "width": 660,
          "height": 272,
          "xref": 225,
          "kind": "reference"
        },
        {
          "id": "e-commander-02",
          "url": "/components/e-commander-02.webp",
          "width": 651,
          "height": 250,
          "xref": 227,
          "kind": "reference"
        },
        {
          "id": "e-commander-03",
          "url": "/components/e-commander-03.webp",
          "width": 651,
          "height": 250,
          "xref": 229,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-action",
      "label": "유니티 행동 카드",
      "en": "Unity action cards",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "24장",
        "display": "24장"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "3"
      },
      "description": "유니티의 발사 및 행동을 결정합니다.",
      "notes": "대표 카드.",
      "assets": [
        {
          "id": "e-action-01",
          "url": "/components/e-action-01.webp",
          "width": 485,
          "height": 326,
          "xref": 253,
          "kind": "reference"
        },
        {
          "id": "e-action-02",
          "url": "/components/e-action-02.webp",
          "width": 266,
          "height": 199,
          "xref": 255,
          "kind": "reference"
        },
        {
          "id": "e-action-03",
          "url": "/components/e-action-03.webp",
          "width": 249,
          "height": 172,
          "xref": 257,
          "kind": "reference"
        },
        {
          "id": "e-action-04",
          "url": "/components/e-action-04.webp",
          "width": 253,
          "height": 179,
          "xref": 259,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-conflict",
      "label": "유니티 충돌 카드",
      "en": "Unity conflict cards",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "18장",
        "display": "18장"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "3"
      },
      "description": "유니티의 외교 단계에 사용합니다.",
      "notes": "대표 카드.",
      "assets": [
        {
          "id": "e-conflict-01",
          "url": "/components/e-conflict-01.webp",
          "width": 203,
          "height": 267,
          "xref": 237,
          "kind": "reference"
        },
        {
          "id": "e-conflict-02",
          "url": "/components/e-conflict-02.webp",
          "width": 203,
          "height": 267,
          "xref": 239,
          "kind": "reference"
        },
        {
          "id": "e-conflict-03",
          "url": "/components/e-conflict-03.webp",
          "width": 169,
          "height": 246,
          "xref": 241,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-upgrades",
      "label": "유니티 업그레이드 토큰",
      "en": "Unity upgrade tokens",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "5개",
        "display": "5개"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "3"
      },
      "description": "유니티의 업그레이드 효과를 표시합니다.",
      "notes": "v2 올인 목록에서 중복 집계하지 않음.",
      "assets": [
        {
          "id": "e-upgrades-01",
          "url": "/components/e-upgrades-01.webp",
          "width": 160,
          "height": 160,
          "xref": 243,
          "kind": "reference"
        },
        {
          "id": "e-upgrades-02",
          "url": "/components/e-upgrades-02.webp",
          "width": 101,
          "height": 101,
          "xref": 245,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-event",
      "label": "공허의 그림자 이벤트",
      "en": "Shadows of the Void",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "10장",
        "display": "10장"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "2"
      },
      "description": "확장 이벤트 덱입니다.",
      "notes": "대표 카드. 올인 전체 수량에 포함된 세부 항목이며 중복 합산하지 않습니다.",
      "assets": [
        {
          "id": "e-event-01",
          "url": "/components/e-event-01.webp",
          "width": 262,
          "height": 347,
          "xref": 69,
          "kind": "reference"
        },
        {
          "id": "e-event-02",
          "url": "/components/e-event-02.webp",
          "width": 466,
          "height": 653,
          "xref": 71,
          "kind": "reference"
        },
        {
          "id": "e-event-03",
          "url": "/components/e-event-03.webp",
          "width": 287,
          "height": 362,
          "xref": 73,
          "kind": "reference"
        },
        {
          "id": "e-event-04",
          "url": "/components/e-event-04.webp",
          "width": 287,
          "height": 362,
          "xref": 121,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-solo-event",
      "label": "솔로 대체 이벤트 카드",
      "en": "Solo replacement event cards",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "6장",
        "display": "6장"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "3"
      },
      "description": "유니티 포함 게임에서 지정 이벤트를 대체합니다.",
      "notes": "",
      "assets": [
        {
          "id": "e-solo-event-01",
          "url": "/components/e-solo-event-01.webp",
          "width": 460,
          "height": 643,
          "xref": 271,
          "kind": "reference"
        },
        {
          "id": "e-solo-event-02",
          "url": "/components/e-solo-event-02.webp",
          "width": 230,
          "height": 322,
          "xref": 273,
          "kind": "reference"
        },
        {
          "id": "e-solo-event-03",
          "url": "/components/e-solo-event-03.webp",
          "width": 237,
          "height": 326,
          "xref": 275,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "e-solo-dev",
      "label": "솔로 대체 개발 카드",
      "en": "Solo replacement development cards",
      "category": "에스컬레이션",
      "role": "expansion",
      "edition": "올인판",
      "quantities": {
        "base": "—",
        "allIn": "15장",
        "display": "15장"
      },
      "source": {
        "document": "AE_rulebook_escalation_final.pdf",
        "page": "3"
      },
      "description": "유니티 포함 게임에서 기본 개발 능력 카드를 대체합니다.",
      "notes": "",
      "assets": [
        {
          "id": "e-solo-dev-01",
          "url": "/components/e-solo-dev-01.webp",
          "width": 326,
          "height": 485,
          "xref": 213,
          "kind": "reference"
        },
        {
          "id": "e-solo-dev-02",
          "url": "/components/e-solo-dev-02.webp",
          "width": 211,
          "height": 272,
          "xref": 249,
          "kind": "reference"
        },
        {
          "id": "e-solo-dev-03",
          "url": "/components/e-solo-dev-03.webp",
          "width": 163,
          "height": 243,
          "xref": 251,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "g-exotech",
      "label": "엑소테크 카드",
      "en": "Exotech cards",
      "category": "제네시스",
      "role": "expansion",
      "edition": "제네시스",
      "quantities": {
        "base": "—",
        "allIn": "제네시스 24장",
        "display": "제네시스 24장"
      },
      "source": {
        "document": "AE_Genesis_Rulebook_sm.pdf",
        "page": "3"
      },
      "description": "엑소테크 카드 덱.",
      "notes": "제네시스 별도 수량이며 기존 올인 목록에 합산하지 않습니다.",
      "assets": [
        {
          "id": "g-exotech-01",
          "url": "/components/g-exotech-01.webp",
          "width": 83,
          "height": 124,
          "xref": 61,
          "kind": "reference"
        },
        {
          "id": "g-exotech-02",
          "url": "/components/g-exotech-02.webp",
          "width": 83,
          "height": 124,
          "xref": 63,
          "kind": "reference"
        },
        {
          "id": "g-exotech-03",
          "url": "/components/g-exotech-03.webp",
          "width": 83,
          "height": 124,
          "xref": 65,
          "kind": "reference"
        },
        {
          "id": "g-exotech-04",
          "url": "/components/g-exotech-04.webp",
          "width": 83,
          "height": 124,
          "xref": 67,
          "kind": "reference"
        },
        {
          "id": "g-exotech-05",
          "url": "/components/g-exotech-05.webp",
          "width": 83,
          "height": 124,
          "xref": 69,
          "kind": "reference"
        },
        {
          "id": "g-exotech-06",
          "url": "/components/g-exotech-06.webp",
          "width": 82,
          "height": 122,
          "xref": 81,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "g-faction",
      "label": "신규 진영 카드",
      "en": "Faction cards",
      "category": "제네시스",
      "role": "expansion",
      "edition": "제네시스",
      "quantities": {
        "base": "—",
        "allIn": "제네시스 3장",
        "display": "제네시스 3장"
      },
      "source": {
        "document": "AE_Genesis_Rulebook_sm.pdf",
        "page": "3"
      },
      "description": "제네시스 신규 진영.",
      "notes": "제네시스 별도 수량이며 기존 올인 목록에 합산하지 않습니다.",
      "assets": [
        {
          "id": "g-faction-01",
          "url": "/components/g-faction-01.webp",
          "width": 388,
          "height": 150,
          "xref": 71,
          "kind": "reference"
        },
        {
          "id": "g-faction-02",
          "url": "/components/g-faction-02.webp",
          "width": 388,
          "height": 150,
          "xref": 73,
          "kind": "reference"
        },
        {
          "id": "g-faction-03",
          "url": "/components/g-faction-03.webp",
          "width": 388,
          "height": 150,
          "xref": 75,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "g-event",
      "label": "기억의 지속 이벤트",
      "en": "Persistence of Memory",
      "category": "제네시스",
      "role": "expansion",
      "edition": "제네시스",
      "quantities": {
        "base": "—",
        "allIn": "제네시스 10장",
        "display": "제네시스 10장"
      },
      "source": {
        "document": "AE_Genesis_Rulebook_sm.pdf",
        "page": "3"
      },
      "description": "제네시스 이벤트 덱.",
      "notes": "제네시스 별도 수량이며 기존 올인 목록에 합산하지 않습니다.",
      "assets": [
        {
          "id": "g-event-01",
          "url": "/components/g-event-01.webp",
          "width": 124,
          "height": 173,
          "xref": 85,
          "kind": "reference"
        },
        {
          "id": "g-event-02",
          "url": "/components/g-event-02.webp",
          "width": 124,
          "height": 173,
          "xref": 87,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "g-dev",
      "label": "개발 능력 카드",
      "en": "Development ability cards",
      "category": "제네시스",
      "role": "expansion",
      "edition": "제네시스",
      "quantities": {
        "base": "—",
        "allIn": "제네시스 15장",
        "display": "제네시스 15장"
      },
      "source": {
        "document": "AE_Genesis_Rulebook_sm.pdf",
        "page": "3"
      },
      "description": "제네시스 개발 카드.",
      "notes": "제네시스 별도 수량이며 기존 올인 목록에 합산하지 않습니다.",
      "assets": [
        {
          "id": "g-dev-01",
          "url": "/components/g-dev-01.webp",
          "width": 87,
          "height": 129,
          "xref": 77,
          "kind": "reference"
        },
        {
          "id": "g-dev-02",
          "url": "/components/g-dev-02.webp",
          "width": 87,
          "height": 129,
          "xref": 79,
          "kind": "reference"
        },
        {
          "id": "g-dev-03",
          "url": "/components/g-dev-03.webp",
          "width": 87,
          "height": 129,
          "xref": 83,
          "kind": "reference"
        },
        {
          "id": "g-dev-04",
          "url": "/components/g-dev-04.webp",
          "width": 87,
          "height": 129,
          "xref": 101,
          "kind": "reference"
        },
        {
          "id": "g-dev-05",
          "url": "/components/g-dev-05.webp",
          "width": 87,
          "height": 129,
          "xref": 103,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "g-upgrade",
      "label": "진영 함선 업그레이드",
      "en": "Faction ship upgrades",
      "category": "제네시스",
      "role": "expansion",
      "edition": "제네시스",
      "quantities": {
        "base": "—",
        "allIn": "제네시스 3개",
        "display": "제네시스 3개"
      },
      "source": {
        "document": "AE_Genesis_Rulebook_sm.pdf",
        "page": "3"
      },
      "description": "신규 진영 업그레이드.",
      "notes": "제네시스 별도 수량이며 기존 올인 목록에 합산하지 않습니다.",
      "assets": [
        {
          "id": "g-upgrade-01",
          "url": "/components/g-upgrade-01.webp",
          "width": 88,
          "height": 121,
          "xref": 95,
          "kind": "reference"
        },
        {
          "id": "g-upgrade-02",
          "url": "/components/g-upgrade-02.webp",
          "width": 88,
          "height": 121,
          "xref": 97,
          "kind": "reference"
        },
        {
          "id": "g-upgrade-03",
          "url": "/components/g-upgrade-03.webp",
          "width": 88,
          "height": 121,
          "xref": 99,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "g-raider",
      "label": "신규 약탈자",
      "en": "Raider cards and standees",
      "category": "제네시스",
      "role": "expansion",
      "edition": "제네시스",
      "quantities": {
        "base": "—",
        "allIn": "제네시스 카드 2장·스탠디 2개",
        "display": "제네시스 카드 2장·스탠디 2개"
      },
      "source": {
        "document": "AE_Genesis_Rulebook_sm.pdf",
        "page": "3"
      },
      "description": "제네시스 약탈자.",
      "notes": "제네시스 별도 수량이며 기존 올인 목록에 합산하지 않습니다.",
      "assets": [
        {
          "id": "g-raider-01",
          "url": "/components/g-raider-01.webp",
          "width": 124,
          "height": 173,
          "xref": 89,
          "kind": "reference"
        },
        {
          "id": "g-raider-02",
          "url": "/components/g-raider-02.webp",
          "width": 124,
          "height": 173,
          "xref": 91,
          "kind": "reference"
        },
        {
          "id": "g-raider-03",
          "url": "/components/g-raider-03.webp",
          "width": 87,
          "height": 125,
          "xref": 93,
          "kind": "reference"
        },
        {
          "id": "g-raider-04",
          "url": "/components/g-raider-04.webp",
          "width": 132,
          "height": 117,
          "xref": 115,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "g-leader",
      "label": "추가 지도자",
      "en": "Leaders",
      "category": "제네시스",
      "role": "expansion",
      "edition": "제네시스",
      "quantities": {
        "base": "—",
        "allIn": "제네시스 5개",
        "display": "제네시스 5개"
      },
      "source": {
        "document": "AE_Genesis_Rulebook_sm.pdf",
        "page": "3"
      },
      "description": "신전 사용 시에만 추가.",
      "notes": "제네시스 별도 수량이며 기존 올인 목록에 합산하지 않습니다.",
      "assets": [
        {
          "id": "g-leader-01",
          "url": "/components/g-leader-01.webp",
          "width": 25,
          "height": 38,
          "xref": 105,
          "kind": "reference"
        },
        {
          "id": "g-leader-02",
          "url": "/components/g-leader-02.webp",
          "width": 24,
          "height": 39,
          "xref": 107,
          "kind": "reference"
        },
        {
          "id": "g-leader-03",
          "url": "/components/g-leader-03.webp",
          "width": 25,
          "height": 39,
          "xref": 109,
          "kind": "reference"
        },
        {
          "id": "g-leader-04",
          "url": "/components/g-leader-04.webp",
          "width": 25,
          "height": 39,
          "xref": 111,
          "kind": "reference"
        },
        {
          "id": "g-leader-05",
          "url": "/components/g-leader-05.webp",
          "width": 25,
          "height": 39,
          "xref": 113,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "g-star",
      "label": "오염된 별",
      "en": "Corrupted stars",
      "category": "제네시스",
      "role": "expansion",
      "edition": "제네시스",
      "quantities": {
        "base": "—",
        "allIn": "제네시스 2개",
        "display": "제네시스 2개"
      },
      "source": {
        "document": "AE_Genesis_Rulebook_sm.pdf",
        "page": "3"
      },
      "description": "복원 전후 특수 지역.",
      "notes": "제네시스 별도 수량이며 기존 올인 목록에 합산하지 않습니다.",
      "assets": [
        {
          "id": "g-star-01",
          "url": "/components/g-star-01.webp",
          "width": 178,
          "height": 126,
          "xref": 123,
          "kind": "reference"
        },
        {
          "id": "g-star-02",
          "url": "/components/g-star-02.webp",
          "width": 178,
          "height": 126,
          "xref": 125,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "g-shrine",
      "label": "신전",
      "en": "Shrines",
      "category": "제네시스",
      "role": "expansion",
      "edition": "제네시스",
      "quantities": {
        "base": "—",
        "allIn": "제네시스 6개",
        "display": "제네시스 6개"
      },
      "source": {
        "document": "AE_Genesis_Rulebook_sm.pdf",
        "page": "3"
      },
      "description": "반쪽 지역 타일.",
      "notes": "제네시스 별도 수량이며 기존 올인 목록에 합산하지 않습니다.",
      "assets": [
        {
          "id": "g-shrine-01",
          "url": "/components/g-shrine-01.webp",
          "width": 128,
          "height": 86,
          "xref": 127,
          "kind": "reference"
        },
        {
          "id": "g-shrine-02",
          "url": "/components/g-shrine-02.webp",
          "width": 129,
          "height": 86,
          "xref": 129,
          "kind": "reference"
        },
        {
          "id": "g-shrine-03",
          "url": "/components/g-shrine-03.webp",
          "width": 128,
          "height": 86,
          "xref": 131,
          "kind": "reference"
        },
        {
          "id": "g-shrine-04",
          "url": "/components/g-shrine-04.webp",
          "width": 128,
          "height": 86,
          "xref": 133,
          "kind": "reference"
        },
        {
          "id": "g-shrine-05",
          "url": "/components/g-shrine-05.webp",
          "width": 128,
          "height": 86,
          "xref": 135,
          "kind": "reference"
        },
        {
          "id": "g-shrine-06",
          "url": "/components/g-shrine-06.webp",
          "width": 128,
          "height": 86,
          "xref": 137,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "g-swamp",
      "label": "우주 늪",
      "en": "Cosmic swamp",
      "category": "제네시스",
      "role": "expansion",
      "edition": "제네시스",
      "quantities": {
        "base": "—",
        "allIn": "제네시스 1개",
        "display": "제네시스 1개"
      },
      "source": {
        "document": "AE_Genesis_Rulebook_sm.pdf",
        "page": "3"
      },
      "description": "뒷면은 네더보이드.",
      "notes": "제네시스 별도 수량이며 기존 올인 목록에 합산하지 않습니다.",
      "assets": [
        {
          "id": "g-swamp-01",
          "url": "/components/g-swamp-01.webp",
          "width": 178,
          "height": 135,
          "xref": 121,
          "kind": "reference"
        }
      ]
    },
    {
      "id": "g-lock",
      "label": "지배 잠금 장치",
      "en": "Control locks",
      "category": "제네시스",
      "role": "expansion",
      "edition": "제네시스",
      "quantities": {
        "base": "—",
        "allIn": "제네시스 각 5개 (디럭스/펀치보드)",
        "display": "제네시스 각 5개 (디럭스/펀치보드)"
      },
      "source": {
        "document": "AE_Genesis_Rulebook_sm.pdf",
        "page": "3"
      },
      "description": "약탈자 지배를 표시하는 장치. 규칙서의 프로토타입 그림이 포함될 수 있습니다.",
      "notes": "제네시스 별도 수량이며 기존 올인 목록에 합산하지 않습니다.",
      "assets": [
        {
          "id": "g-lock-01",
          "url": "/components/g-lock-01.webp",
          "width": 126,
          "height": 57,
          "xref": 143,
          "kind": "reference"
        },
        {
          "id": "g-lock-02",
          "url": "/components/g-lock-02.webp",
          "width": 180,
          "height": 64,
          "xref": 145,
          "kind": "reference"
        }
      ]
    }
  ],
  "layouts": {
    "launchReference": {
      "label": "기존 발사 지도·개인판 배치",
      "coverage": "authored-example-only",
      "bounds": {
        "x": 0,
        "y": 0,
        "w": 420,
        "h": 580
      },
      "anchors": {
        "bayT": {
          "x": 57,
          "y": 438
        },
        "bayF": {
          "x": 159,
          "y": 438
        },
        "bayS": {
          "x": 261,
          "y": 438
        },
        "bayC": {
          "x": 363,
          "y": 438
        },
        "A": {
          "x": 148,
          "y": 84
        },
        "B": {
          "x": 272,
          "y": 84
        },
        "C": {
          "x": 334,
          "y": 156
        },
        "D": {
          "x": 272,
          "y": 228
        },
        "E": {
          "x": 148,
          "y": 228
        },
        "F": {
          "x": 86,
          "y": 156
        },
        "G": {
          "x": 210,
          "y": 156
        },
        "moonA": {
          "x": 188,
          "y": 71
        },
        "moonG": {
          "x": 250,
          "y": 143
        },
        "moonD": {
          "x": 302,
          "y": 212
        },
        "moonB": {
          "x": 312,
          "y": 71
        },
        "moonStore": {
          "x": 53,
          "y": 536
        },
        "energy": {
          "x": 151,
          "y": 535
        },
        "ice": {
          "x": 205,
          "y": 535
        },
        "nano": {
          "x": 258,
          "y": 535
        },
        "credit": {
          "x": 354,
          "y": 535
        },
        "eventTop": {
          "x": 82,
          "y": 336
        },
        "eventPeek1": {
          "x": 181,
          "y": 336
        },
        "eventPeek2": {
          "x": 222,
          "y": 336
        },
        "eventBottom": {
          "x": 124,
          "y": 336
        },
        "supply": {
          "x": 354,
          "y": 331
        },
        "tradeIce": {
          "x": 285,
          "y": 331
        },
        "tradeNano": {
          "x": 307,
          "y": 331
        },
        "rewardSource1": {
          "x": 354,
          "y": 331
        },
        "rewardSource2": {
          "x": 385,
          "y": 331
        },
        "credit1": {
          "x": 342,
          "y": 535
        },
        "credit2": {
          "x": 366,
          "y": 535
        },
        "activeB": {
          "x": 272,
          "y": 97
        },
        "activeG": {
          "x": 210,
          "y": 169
        },
        "activeA": {
          "x": 148,
          "y": 97
        },
        "activeD": {
          "x": 272,
          "y": 241
        },
        "activeC": {
          "x": 334,
          "y": 169
        },
        "activeE": {
          "x": 148,
          "y": 241
        },
        "raiderF": {
          "x": 86,
          "y": 137
        },
        "raiderB": {
          "x": 272,
          "y": 65
        },
        "raiderG": {
          "x": 247,
          "y": 174
        },
        "foeB": {
          "x": 245,
          "y": 91
        },
        "foeG": {
          "x": 180,
          "y": 154
        },
        "ownF": {
          "x": 86,
          "y": 168
        },
        "ownA": {
          "x": 148,
          "y": 96
        },
        "ownE": {
          "x": 148,
          "y": 240
        },
        "ownG": {
          "x": 210,
          "y": 168
        },
        "foeE": {
          "x": 168,
          "y": 240
        },
        "raiderG2": {
          "x": 173,
          "y": 166
        },
        "raiderG3": {
          "x": 207,
          "y": 131
        },
        "raiderA": {
          "x": 148,
          "y": 67
        },
        "raiderE": {
          "x": 148,
          "y": 210
        },
        "raidSourceA": {
          "x": 148,
          "y": 67
        },
        "raidSourceF": {
          "x": 86,
          "y": 137
        },
        "scrapTop": {
          "x": 184,
          "y": 336
        },
        "repairBarge": {
          "x": 225,
          "y": 336
        },
        "cardDeck": {
          "x": 82,
          "y": 336
        },
        "hand1": {
          "x": 326,
          "y": 537
        },
        "hand2": {
          "x": 354,
          "y": 537
        },
        "hand3": {
          "x": 382,
          "y": 537
        },
        "moonE": {
          "x": 188,
          "y": 215
        },
        "moonF": {
          "x": 126,
          "y": 143
        }
      },
      "regions": [
        {
          "id": "A",
          "label": "행성 A",
          "asset": "region-planet-01",
          "anchor": "A",
          "neighbors": [
            "B",
            "F",
            "G"
          ],
          "w": 120,
          "h": 92,
          "crop": [
            0,
            0.002,
            1,
            0.998
          ],
          "outline": [
            [
              0.482,
              0.006
            ],
            [
              0.998,
              0.25
            ],
            [
              0.998,
              0.75
            ],
            [
              0.527,
              0.988
            ],
            [
              0,
              0.75
            ],
            [
              0,
              0.25
            ]
          ]
        },
        {
          "id": "B",
          "label": "행성 B",
          "asset": "region-planet-02",
          "anchor": "B",
          "neighbors": [
            "A",
            "C",
            "G"
          ],
          "w": 120,
          "h": 92,
          "crop": [
            0,
            0,
            1,
            1
          ],
          "outline": [
            [
              0.503,
              0
            ],
            [
              0.997,
              0.248
            ],
            [
              0.997,
              0.752
            ],
            [
              0.486,
              0.997
            ],
            [
              0,
              0.752
            ],
            [
              0,
              0.248
            ]
          ]
        },
        {
          "id": "C",
          "label": "교역 허브",
          "asset": "region-base-trade",
          "anchor": "C",
          "neighbors": [
            "B",
            "D",
            "G"
          ],
          "w": 120,
          "h": 92,
          "crop": [
            0.023,
            0.031,
            0.984,
            0.974
          ],
          "outline": [
            [
              0.507,
              0.031
            ],
            [
              0.984,
              0.268
            ],
            [
              0.984,
              0.724
            ],
            [
              0.502,
              0.974
            ],
            [
              0.023,
              0.724
            ],
            [
              0.023,
              0.266
            ]
          ]
        },
        {
          "id": "D",
          "label": "성운",
          "asset": "concept-nebula",
          "anchor": "D",
          "neighbors": [
            "C",
            "E",
            "G"
          ],
          "w": 120,
          "h": 92,
          "crop": [
            0,
            0,
            1,
            1
          ],
          "outline": null
        },
        {
          "id": "E",
          "label": "행성 C",
          "asset": "region-planet-01",
          "anchor": "E",
          "neighbors": [
            "D",
            "F",
            "G"
          ],
          "w": 120,
          "h": 92,
          "crop": [
            0,
            0.002,
            1,
            0.998
          ],
          "outline": [
            [
              0.482,
              0.006
            ],
            [
              0.998,
              0.25
            ],
            [
              0.998,
              0.75
            ],
            [
              0.527,
              0.988
            ],
            [
              0,
              0.75
            ],
            [
              0,
              0.25
            ]
          ]
        },
        {
          "id": "F",
          "label": "행성 D",
          "asset": "region-planet-02",
          "anchor": "F",
          "neighbors": [
            "A",
            "E",
            "G"
          ],
          "w": 120,
          "h": 92,
          "crop": [
            0,
            0,
            1,
            1
          ],
          "outline": [
            [
              0.503,
              0
            ],
            [
              0.997,
              0.248
            ],
            [
              0.997,
              0.752
            ],
            [
              0.486,
              0.997
            ],
            [
              0,
              0.752
            ],
            [
              0,
              0.248
            ]
          ]
        },
        {
          "id": "G",
          "label": "행성 E",
          "asset": "region-planet-01",
          "anchor": "G",
          "neighbors": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
          ],
          "w": 120,
          "h": 92,
          "crop": [
            0,
            0.002,
            1,
            0.998
          ],
          "outline": [
            [
              0.482,
              0.006
            ],
            [
              0.998,
              0.25
            ],
            [
              0.998,
              0.75
            ],
            [
              0.527,
              0.988
            ],
            [
              0,
              0.75
            ],
            [
              0,
              0.25
            ]
          ]
        }
      ],
      "pieces": [
        {
          "id": "T",
          "asset": "transport-03",
          "w": 43,
          "h": 37,
          "anchor": "bayT"
        },
        {
          "id": "F",
          "asset": "fighter-03",
          "w": 27,
          "h": 35,
          "anchor": "bayF"
        },
        {
          "id": "S",
          "asset": "science-03",
          "w": 32,
          "h": 37,
          "anchor": "bayS"
        },
        {
          "id": "C",
          "asset": "cruiser-03",
          "w": 27,
          "h": 37,
          "anchor": "bayC"
        },
        {
          "id": "own",
          "asset": "transport-03",
          "w": 43,
          "h": 37,
          "anchor": "ownF"
        },
        {
          "id": "foe",
          "asset": "fighter-01",
          "w": 27,
          "h": 35,
          "anchor": "foeB"
        },
        {
          "id": "raider",
          "asset": "raider-saucer-vector",
          "w": 34,
          "h": 31,
          "anchor": "raiderF"
        },
        {
          "id": "moon",
          "asset": "moon-planet-09",
          "w": 18,
          "h": 18,
          "anchor": "moonA"
        },
        {
          "id": "nebMoon",
          "asset": "moon-nebula-01",
          "w": 18,
          "h": 18,
          "anchor": "moonD"
        },
        {
          "id": "e",
          "asset": "energy-01",
          "w": 18,
          "h": 18,
          "anchor": "energy"
        },
        {
          "id": "i",
          "asset": "ice-01",
          "w": 18,
          "h": 18,
          "anchor": "ice"
        },
        {
          "id": "n",
          "asset": "nanocarbon-01",
          "w": 18,
          "h": 18,
          "anchor": "nano"
        },
        {
          "id": "reward",
          "asset": "credit-01",
          "w": 20,
          "h": 20,
          "anchor": "rewardSource1"
        },
        {
          "id": "reward2",
          "asset": "credit-01",
          "w": 20,
          "h": 20,
          "anchor": "rewardSource2"
        },
        {
          "id": "resource",
          "asset": "energy-01",
          "w": 18,
          "h": 18,
          "anchor": "supply"
        },
        {
          "id": "event1",
          "asset": "event-01",
          "w": 23,
          "h": 33,
          "anchor": "eventTop"
        },
        {
          "id": "event2",
          "asset": "event-02",
          "w": 23,
          "h": 33,
          "anchor": "eventTop"
        },
        {
          "id": "tactic1",
          "asset": "tactics-06",
          "w": 24,
          "h": 33,
          "anchor": "cardDeck"
        },
        {
          "id": "tactic2",
          "asset": "tactics-06",
          "w": 24,
          "h": 33,
          "anchor": "cardDeck"
        },
        {
          "id": "tactic3",
          "asset": "tactics-06",
          "w": 24,
          "h": 33,
          "anchor": "cardDeck"
        },
        {
          "id": "damaged",
          "asset": "science-03",
          "w": 32,
          "h": 37,
          "anchor": "scrapTop"
        },
        {
          "id": "swarm1",
          "asset": "raider-standees-01",
          "w": 24,
          "h": 25,
          "anchor": "raidSourceF"
        },
        {
          "id": "swarm2",
          "asset": "raider-standees-01",
          "w": 24,
          "h": 25,
          "anchor": "raidSourceA"
        },
        {
          "id": "swarm3",
          "asset": "raider-standees-01",
          "w": 24,
          "h": 25,
          "anchor": "raiderG2"
        }
      ],
      "initial": {
        "show": [
          "T",
          "F",
          "S",
          "C",
          "foe",
          "raider",
          "moon"
        ],
        "start": {
          "raider": "raiderF"
        }
      }
    }
  },
  "completion": {
    "catalog": "existing reference inventory imported; not full individual card or asset audit",
    "layout": "existing example only; full official setup, all-player stations and supply/track anchors pending",
    "rules": "existing helper sources preserved; no new rule validation claimed"
  },
  "extraAssets": [
    {
      "id": "region-base-trade",
      "url": "/components/region-base-trade.webp",
      "kind": "reference",
      "source": "existing launch region art"
    },
    {
      "id": "concept-nebula",
      "url": "data:image/webp;base64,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",
      "kind": "reference",
      "source": "base rulebook p.8 xref 846; unannotated original launch art"
    },
    {
      "id": "raider-saucer-vector",
      "kind": "svg",
      "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-19 -17 38 34\"><g role=\"img\" aria-label=\"B급 소서리안 납치자\" data-launch-raider-class=\"B\"><defs><linearGradient id=\"ae-launch-raider-bronze\" x1=\"0\" y1=\"0\" x2=\".65\" y2=\"1\"><stop stop-color=\"#e8d2a3\"/><stop offset=\".35\" stop-color=\"#b89c6b\"/><stop offset=\".7\" stop-color=\"#786043\"/><stop offset=\"1\" stop-color=\"#403124\"/></linearGradient><linearGradient id=\"ae-launch-raider-dome\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#e9d6ad\"/><stop offset=\".48\" stop-color=\"#a78958\"/><stop offset=\"1\" stop-color=\"#5b4530\"/></linearGradient></defs><ellipse cx=\"0\" cy=\"8.5\" rx=\"15.8\" ry=\"5\" fill=\"#05070a\" opacity=\".6\"/><g stroke=\"#443324\" stroke-width=\".85\" stroke-linejoin=\"round\"><path d=\"M-17 1 Q-16 -4 -10 -7 L-7 -12 Q0 -16 7 -12 L10 -7 Q16 -4 17 1 L15.5 5 Q0 11 -15.5 5Z\" fill=\"url(#ae-launch-raider-bronze)\"/><path d=\"M-17 1 Q0 7 17 1 L15.5 5 Q0 11 -15.5 5Z\" fill=\"#66503a\"/><path d=\"M-9 -6 L-7 -12 Q0 -16 7 -12 L9 -6 Q0 -3 -9 -6Z\" fill=\"url(#ae-launch-raider-dome)\"/><path d=\"M-4 -13 L-5 -7 M4 -13 L5 -7 M-8 -6 L-13 -1 L-8 2 L-3 -5 M8 -6 L13 -1 L8 2 L3 -5 M-3 -4 L-2 3 L2 3 L3 -4\" fill=\"none\" stroke=\"#59442e\" stroke-width=\".9\"/><path d=\"M-15 3 Q0 9 15 3 M-12 -4 L-16 0 M12 -4 L16 0 M-6 -12 Q0 -15 6 -12\" stroke=\"#e4c997\" stroke-opacity=\".8\" stroke-width=\".7\" fill=\"none\"/><path d=\"M-12 4L-10 4.8 M-7 5.5L-5 6 M-2 6.5L0 6.6 M3 6.5L5 6 M8 5.5L10 4.8\" stroke=\"#e8ca91\" stroke-width=\"1\" stroke-linecap=\"round\"/></g></g></svg>",
      "source": "existing launch B-class design"
    }
  ],
  "shipArt": {
    "masterPath": "assets/design-masters/AE_ship_vectors_20261203.svg",
    "masterBlob": "b2065bf52980355aa22b764c4ff13ce7f89eca02",
    "approvedFriendlyMap": {
      "transport-03": "transport",
      "fighter-03": "fighter",
      "science-03": "science",
      "cruiser-03": "cruiser"
    }
  }
};
