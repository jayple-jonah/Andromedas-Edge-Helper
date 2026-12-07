// Original published W/H/D dimensions, not retail caliper measurements. SVG body width measured in Chromium, stand remains authored. Hive and Hornet explicitly provisional.
import {mmToWorld} from './art/physical-scale.mjs';
export const raiderSizeSource='https://gamefound.com/en/projects/cardboard-alchemy/andromedas-edge/updates/19';
export const raiderHiveSource='https://gamefound.com/en/projects/cardboard-alchemy/andromedas-edge/updates/26';
export const raiderCatalog=Object.freeze([
  {
    "id": "vorticon-striker",
    "asset": "raider-vorticon-striker",
    "file": "vorticon-striker",
    "cardId": "raider-01",
    "name": "보티콘 스트라이커",
    "grade": "S",
    "desc": "군집 전투에서 몇 기를 이기더라도 승리 보상은 전술 카드 1장입니다.",
    "page": 12,
    "quantity": 4,
    "mm": [
      29,
      21,
      32
    ],
    "dimensionStatus": "공식 펀딩 치수표",
    "view": [
      480,
      480
    ],
    "bodyWidth": 346,
    "groundContactY": 0.34375,
    "raster": [
      128,
      128
    ]
  },
  {
    "id": "slasher",
    "asset": "raider-slasher",
    "file": "slasher",
    "cardId": "raider-02",
    "name": "슬래셔",
    "grade": "S",
    "desc": "군집 전투에서 몇 기를 이기더라도 승리 보상은 티타늄 1개입니다.",
    "page": 12,
    "quantity": 4,
    "mm": [
      35,
      46,
      45
    ],
    "dimensionStatus": "공식 펀딩 치수표",
    "view": [
      480,
      480
    ],
    "bodyWidth": 420,
    "groundContactY": 0.33333333333333337,
    "raster": [
      128,
      128
    ]
  },
  {
    "id": "hornet",
    "asset": "raider-hornet",
    "file": "hornet",
    "cardId": "raider-11",
    "name": "호넷",
    "grade": "S",
    "desc": "Hornet Sting은 발사가 아닙니다. 발사 구역의 호넷은 약탈자가 아니며 지도 위에서는 S급 약탈자입니다. 하이브와 같은 지역에 있을 수 없지만 S급과 군집할 수 있습니다. 유니티는 Colony로 호넷을 얻는 대신 지휘 표식을 1칸 전진시키고 가장 가까운 비점유 지역에 호넷을 배치합니다.",
    "page": 13,
    "quantity": 3,
    "mm": [
      25,
      20,
      30
    ],
    "dimensionStatus": "개별 치수 미확인 · 임시",
    "view": [
      500,
      500
    ],
    "bodyWidth": 416,
    "groundContactY": 0.30000000000000004,
    "raster": [
      128,
      128
    ]
  },
  {
    "id": "ancient-brain",
    "asset": "raider-ancient-brain",
    "file": "ancient-brain",
    "cardId": "raider-03",
    "name": "고대 두뇌",
    "grade": "A",
    "desc": "활성 지역이 동맹 기지일 때만 공습합니다. 일반 인접 지역 공습은 하지 않습니다.",
    "page": 12,
    "quantity": 1,
    "mm": [
      40,
      52,
      52
    ],
    "dimensionStatus": "공식 펀딩 치수표",
    "view": [
      500,
      500
    ],
    "bodyWidth": 328,
    "groundContactY": 0.366,
    "raster": [
      144,
      144
    ]
  },
  {
    "id": "chupa-vampra",
    "asset": "raider-chupa-vampra",
    "file": "chupa-vampra",
    "cardId": "raider-04",
    "name": "추파 뱀프라",
    "grade": "A",
    "desc": "전술 카드를 실제로 사용하면 에너지 흡수가 발동합니다. 전술 카드를 자원으로 지불할 때는 발동하지 않습니다.",
    "page": 12,
    "quantity": 1,
    "mm": [
      48,
      29,
      40
    ],
    "dimensionStatus": "공식 펀딩 치수표",
    "view": [
      480,
      480
    ],
    "bodyWidth": 425,
    "groundContactY": 0.37916666666666665,
    "raster": [
      144,
      144
    ]
  },
  {
    "id": "korrugan-smugglers",
    "asset": "raider-korrugan-smugglers",
    "file": "korrugan-smugglers",
    "cardId": "raider-05",
    "name": "코루간 밀수단",
    "grade": "A",
    "desc": "오벨리스크 개발 비용 감소는 원하는 자원에 적용할 수 있습니다.",
    "page": 12,
    "quantity": 1,
    "mm": [
      41,
      33,
      60
    ],
    "dimensionStatus": "공식 펀딩 치수표",
    "view": [
      480,
      480
    ],
    "bodyWidth": 401,
    "groundContactY": 0.36458333333333337,
    "raster": [
      144,
      144
    ]
  },
  {
    "id": "perilon-rifler",
    "asset": "raider-perilon-rifler",
    "file": "perilon-rifler",
    "cardId": "raider-06",
    "name": "페릴론 라이플러",
    "grade": "B",
    "desc": "이미 활성 지역에 있어 실제 공습을 하지 않았다면 Devastating Strike는 발동하지 않습니다.",
    "page": 13,
    "quantity": 1,
    "mm": [
      29,
      34,
      24
    ],
    "dimensionStatus": "공식 펀딩 치수표",
    "view": [
      480,
      480
    ],
    "bodyWidth": 346,
    "groundContactY": 0.37916666666666665,
    "raster": [
      128,
      128
    ]
  },
  {
    "id": "saucerian",
    "asset": "raider-saucerian",
    "file": "saucerian-abductor-v16-approved",
    "cardId": "raider-07",
    "name": "소서리안 납치자",
    "grade": "B",
    "desc": "정거장의 지도자를 납치할 수 없습니다. 등장할 때마다 지도자 2명을 포획합니다. 전투 승리자는 카드에 붙잡힌 자기 지도자를 모두 돌려받고, 다른 플레이어는 각 1명만 돌려받습니다. 전투 밖에서 피해를 입혀도 지도자는 카드에 남습니다.",
    "page": 13,
    "quantity": 1,
    "mm": [
      48,
      21,
      48
    ],
    "dimensionStatus": "공식 펀딩 치수표",
    "view": [
      1248,
      1120
    ],
    "bodyWidth": 1222.3,
    "groundContactY": 0.3455357142857143,
    "raster": [
      160,
      144
    ]
  },
  {
    "id": "ice-pirates",
    "asset": "raider-ice-pirates",
    "file": "ice-pirates",
    "cardId": "raider-08",
    "name": "얼음 해적",
    "grade": "C",
    "desc": "전투 확전 단계 전에 해당 지역에 있던 함선은 전투에 참가할 수 있습니다.",
    "page": 13,
    "quantity": 1,
    "mm": [
      50,
      52,
      35
    ],
    "dimensionStatus": "공식 펀딩 치수표",
    "view": [
      480,
      480
    ],
    "bodyWidth": 400,
    "groundContactY": 0.37916666666666665,
    "raster": [
      144,
      144
    ]
  },
  {
    "id": "galactic-kraken",
    "asset": "raider-galactic-kraken",
    "file": "galactic-kraken",
    "cardId": "raider-09",
    "name": "은하 크라켄",
    "grade": "C",
    "desc": "성운에서 전투할 때는 항해 능력이 있는 함선만 능력에 의해 끌려올 수 있습니다.",
    "page": 13,
    "quantity": 1,
    "mm": [
      49,
      64,
      53
    ],
    "dimensionStatus": "공식 펀딩 치수표",
    "view": [
      480,
      480
    ],
    "bodyWidth": 264.4,
    "groundContactY": 0.37916666666666665,
    "raster": [
      160,
      160
    ]
  },
  {
    "id": "void-drake",
    "asset": "raider-void-drake",
    "file": "void-drake",
    "cardId": "raider-10",
    "name": "보이드 드레이크",
    "grade": "C",
    "desc": "이미 활성 지역에 있어 실제 공습을 하지 않았다면 Shadow Warp는 발동하지 않습니다.",
    "page": 13,
    "quantity": 1,
    "mm": [
      60,
      52,
      56
    ],
    "dimensionStatus": "공식 펀딩 치수표",
    "view": [
      480,
      480
    ],
    "bodyWidth": 346,
    "groundContactY": 0.37916666666666665,
    "raster": [
      160,
      160
    ]
  },
  {
    "id": "hive",
    "asset": "raider-hive",
    "file": "hive",
    "cardId": "raider-11",
    "name": "하이브",
    "grade": "D",
    "desc": "Hornet Sting은 발사가 아닙니다. 발사 구역의 호넷은 약탈자가 아니며 지도 위에서는 S급 약탈자입니다. 하이브와 같은 지역에 있을 수 없지만 S급과 군집할 수 있습니다. 유니티는 Colony로 호넷을 얻는 대신 지휘 표식을 1칸 전진시키고 가장 가까운 비점유 지역에 호넷을 배치합니다.",
    "page": 13,
    "quantity": 1,
    "mm": [
      70,
      60,
      105
    ],
    "dimensionStatus": "공식 길이 100mm 초과 · 세부 치수 임시",
    "view": [
      500,
      500
    ],
    "bodyWidth": 464.4,
    "groundContactY": 0.22999999999999998,
    "raster": [
      160,
      160
    ]
  },
  {
    "id": "ion-storm",
    "asset": "raider-ion-storm",
    "file": "ion-storm",
    "cardId": "raider-12",
    "name": "이온 폭풍",
    "grade": "D",
    "desc": "이미 활성 지역에 있다면 Ionic Disruption은 발동하지 않습니다. 공습으로 모든 플레이어 함선이 폐기장으로 이동하면 전투하지 않습니다.",
    "page": 13,
    "quantity": 1,
    "mm": [
      64,
      60,
      58
    ],
    "dimensionStatus": "공식 펀딩 치수표",
    "view": [
      480,
      480
    ],
    "bodyWidth": 405,
    "groundContactY": 0.37916666666666665,
    "raster": [
      160,
      160
    ]
  },
  {
    "id": "mortality-sphere",
    "asset": "raider-mortality-sphere",
    "file": "mortality-sphere",
    "cardId": "raider-13",
    "name": "죽음의 구체",
    "grade": "D",
    "desc": "핵심 모듈을 포함해 피해를 입힐 수 있는 모듈이 하나도 없다면 Barrage를 무시합니다.",
    "page": 13,
    "quantity": 1,
    "mm": [
      75,
      75,
      60
    ],
    "dimensionStatus": "공식 펀딩 치수표",
    "view": [
      480,
      480
    ],
    "bodyWidth": 333,
    "groundContactY": 0.37916666666666665,
    "raster": [
      160,
      160
    ]
  }
]);
export const getRaider=asset=>raiderCatalog.find(r=>r.asset===asset);
export const raiderArt=Object.fromEntries(raiderCatalog.map(r=>[r.asset,{url:new URL('./art/raider-batch-20261205/'+r.file+'.svg',import.meta.url),width:r.raster[0],height:r.raster[1],master:r.file,label:r.name}]));
export function raiderGeometry(asset){
 const r=getRaider(asset);if(!r)return {};
 const [W,H,D]=r.mm, scale=mmToWorld(W)/r.bodyWidth;
 return {w:r.view[0]*scale,h:r.view[1]*scale,physicalWidth:mmToWorld(W),physicalHeight:mmToWorld(H),physicalDepth:mmToWorld(D),groundContactY:r.groundContactY,contactFootprint:[.16,.07]};
}
// Separate supply rows for the 22 physical copies. Retain old Saucerian ID.
const rows=[raiderCatalog.filter(r=>r.quantity>1),raiderCatalog.filter(r=>r.quantity===1&&['ancient-brain','chupa-vampra','korrugan-smugglers','perilon-rifler','saucerian','ice-pirates'].includes(r.id)),raiderCatalog.filter(r=>r.quantity===1&&!['ancient-brain','chupa-vampra','korrugan-smugglers','perilon-rifler','saucerian','ice-pirates'].includes(r.id))];
export const raiderReserve=rows.flatMap((row,i)=>{let x=1375;const y=[160,340,570][i];return row.flatMap(r=>Array.from({length:r.quantity},(_,j)=>{const g=raiderGeometry(r.asset),id=r.asset+'-'+(j+1),p={id,asset:r.asset,x:x+g.w/2,y,w:g.w,h:g.h,anchor:'raider-reserve-'+r.id+'-'+(j+1)};x+=g.w+14;return p}))});
export const raiderReserveArea={x:1360,y:18,w:Math.max(...raiderReserve.map(p=>p.x+p.w/2))+18-1360,h:580};
// Position the third row to the right of the existing region reserve, without moving its tiles.
{const row=raiderReserve.filter(p=>p.y===570);let x=1755;for(const p of row){p.x=x+p.w/2;x+=p.w+14;}raiderReserveArea.w=Math.max(raiderReserveArea.w,x-1360);}
export const raiderWorldWidth=Math.max(1740,1360+raiderReserveArea.w);
export const raiderCount=raiderReserve.length;
