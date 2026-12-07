// Base printed rulebook pp.4–7 only. A manual checklist, never an official setup transaction.
export const setupSource='https://cardboardalchemy.com/downloads/AndromedasEdge_Rulebook_sm.pdf';
export function baseSetupReference(players,length){
 if(![2,3,4].includes(players)||!['short','medium','long'].includes(length))return null;
 const planets=(players-1)*2+2, vp={short:50,medium:60,long:70}[length];
 const common=[
  ['main','메인 보드','메인 보드를 테이블 중앙에 놓습니다.',4,'board'],
  ['event','이벤트판','이벤트판을 메인 보드 옆에 두고 '+players+'인 시작 칸에 표시를 놓습니다. 선택한 이벤트 덱을 섞어 뒷면으로 놓습니다. 첫 플레이는 은하의 여명을 권장합니다.',4,'event'],
  ['scrapyard','폐기장','폐기장 보드를 메인 보드 옆에 놓습니다.',4,'scrapyard'],
  ['regions','시작 지역','기지를 제외한 행성 15개를 섞어 뒷면 더미를 만듭니다. 그중 '+planets+'개를 뽑아 동맹 기지 6개와 섞습니다. 합계 '+(planets+6)+'개를 왼쪽 위부터 행 순서대로 앞면 배치합니다.',4,'board'],
  ['moons','위성','성운 위성 6개를 섞어 성운마다 공개 1개를 놓습니다. 행성 위성은 색별로 섞어 행성마다 같은 색 3개를 쌓고 더미의 맨 위만 보이게 둡니다. 남은 위성은 3개씩 뒷면 더미로 둡니다.',4,'board'],
  ['raiders','시작 약탈자','S급 하나를 선택해 카드 앞면과 해당 기물을 준비합니다. 주사위 2개의 눈에 해당하는 성운에 기물을 하나씩 놓으며, 같은 성운도 가능합니다. A·B·C·D급을 하나씩 선택해 카드는 뒷면, 기물은 그 옆에 둡니다. 사용하지 않는 카드는 기물과 함께 제외합니다.',4,'raiders'],
  ['terminus','종료 표식','선택한 게임 길이에 따라 승점 트랙 '+vp+'점 칸에 종료 표식을 놓습니다.',5,'board'],
  ['modules','모듈 시장','4종 모듈 덱을 각각 섞어 지정 칸에 두고, 덱마다 3장씩 공개해 아래 열을 채웁니다.',5,'board'],
  ['tracks','진보 트랙','과학 트랙의 지정된 두 자리와 관측소 발견 자리에 발견 토큰을 5개씩 뒷면으로 놓습니다. 패권 트랙의 지정 세 자리에 패권 토큰을 공개 1개씩 놓습니다. 남은 발견·패권 토큰은 제외합니다.',5,'board'],
  ['supply','공용 공급처','전술 덱을 섞어 뒷면으로 둡니다. 개발 카드와 해당 개발시설은 종류별로, 피해 표식과 자원은 공용 공급처에 준비합니다.',5,'common'],
 ];
 const personal=[
  ['materials','색상별 구성물','정거장판·참조표 각 1개, 수송선 6기와 전투기·과학선·중순양함 각 1기, 지도자 9개, 주사위 6개, 진보 표식 5개, 승점 표식 1개를 가져갑니다.',6,'supply'],
  ['station','개인 정거장','정거장판을 앞에 두고 발사 구역에 수송선 3기를 놓습니다. 나머지 함선은 개인 공급처에 둡니다.',6,'station'],
  ['faction','세력과 시작 자원','세력 카드 3장 중 1장을 선택하고 나머지는 제외합니다. 카드가 지정한 시작 자원을 개인 정거장에 보관하고 세력 카드를 앞면으로 놓습니다.',6,'station'],
  ['upgrades','함선 업그레이드','세력 전용 업그레이드 1개와 함선 종류별로 무작위 중립 업그레이드 1개씩을 가져옵니다. 총 5개를 개인 공급처에 둡니다.',6,'supply'],
  ['progress','개인 진보 표식','5개 진보 트랙의 가장 아래에 자기 표식 1개씩을 둡니다. 세력 카드 왼쪽 위의 표시가 있는 트랙마다 1칸 전진합니다.',6,'board'],
  ['leaders','지도자','각 동맹 기지에 자기 지도자 1명씩을 놓습니다. 주사위 눈에 맞는 성운에 2명을 놓고, 남은 1명은 자기 정거장에 둡니다.',7,'board'],
  ['first','선 플레이어','각자 주사위 6개를 굴려 가장 높은 눈부터 비교합니다. 동률이면 다음 높은 눈을 차례로 비교합니다. 선 플레이어는 승점 1점 칸, 이후 시계 방향으로 다음 빈 칸에 표식을 둡니다.',7,'board'],
 ];
 return {players,length,planets,vp,groups:[['공용 준비',common],['플레이어별 준비',personal]]};
}

// Rulebook quantities, existing physical locations, and explicit missing assets.
import boardLayout from './art/main-board-layout.mjs';
import {stationPoint} from './art/physical-scale.mjs';
const around=(p,w=84,h=84)=>({x:p.x-w/2,y:p.y-h/2,w,h});
const points=keys=>keys.map(k=>boardLayout.anchors[k]).filter(Boolean).map(p=>around(p,62,62));
export function setupStepMetadata(data,id){
 if(!data)return null;
 const meta={
 main:{qty:'메인 보드 1개',targets:['board']},
 event:{qty:'이벤트판 1개 · '+data.players+'인 시작 칸',targets:['event'],partial:'이벤트 덱 및 인원별 표식 위치의 세부 연결 미완료'},
 scrapyard:{qty:'폐기장 1개',targets:['scrapyard']},
 regions:{qty:'행성 '+data.planets+'개 + 동맹 기지 6개 = '+(data.planets+6)+'개',targets:['regions','board'],partial:'지역 종류 뽑기와 실제 시작 칸 연결 · 개별 타일의 정확한 앞면은 미연결'},
 moons:{qty:'성운 위성 6개 · 행성 위성 45개',targets:['board'],partial:'성운당 1개 공개 · 행성당 같은 색 3개(맨 위 공개) · 실제 개별 위성 앞면 미연결'},
 raiders:{qty:'S급 1종/2기 · A~D급 각 1종',targets:['raiders','board'],partial:'준비용 약탈자 선별 및 실제 배치 판정 미연결'},
 terminus:{qty:'종료 표식 '+data.vp+'점',targets:['common','board'],pieceIds:['terminus-marker'],rects:points(['vp-'+data.vp])},
 modules:{qty:'4종 × 공개 3장',targets:['board'],partial:'실제 모듈 카드 시장과 덱 미연결'},
 tracks:{qty:'발견 5개씩 3곳 · 패권 1개씩 3곳',targets:['common','board'],rects:points(['discovery-supply']),partial:'발견/패권 전체 지정 슬롯 미연결'},
 supply:{qty:'자원 150개(에너지 50 · 나머지 각 25) · 전술 덱 · 개발 카드/시설 · 피해 표식',targets:['common','developments','energy-supply','titanium-supply','ice-supply','nanocarbon-supply','credit-supply'],partial:'전체 공급량 예시 · 실제 플레이어별 분배 미기록 · 전술/개발 덱 미연결'},
 materials:{qty:'수송선 6기 · 기타 함선 각 1기 · 지도자 9개 · 주사위 6개 · 진보 5개 · 승점 1개',targets:['supply','station'],partial:'지도자·주사위·개인 표식 미연결'},
 station:{qty:'수송선 3기 발사 구역 · 나머지 개인 공급처',targets:['station','supply'],pieceIds:['transport-1','transport-2','transport-3'],stationRects:[around(stationPoint(232,144),94,125)]},
 faction:{qty:'세력 카드 3장 중 1장',targets:['station'],partial:'세력 선택 및 시작 자원 실제 카드 미연결'},
 upgrades:{qty:'전용 1개 + 중립 4개',targets:['supply'],partial:'업그레이드 타일 인스턴스 미연결'},
 progress:{qty:'5개 트랙마다 표식 1개',targets:['board'],rects:points(['science','industry','supremacy','commerce','civilization'].map(k=>'track-'+k+'-start')),partial:'개인 표식 인스턴스 미연결'},
 leaders:{qty:'동맹 기지 6명 · 성운 2명 · 정거장 1명',targets:['board','station'],partial:'지도자 인스턴스 및 성운 추첨 미연결'},
 first:{qty:'주사위 6개씩 · 선 플레이어 승점 1점',targets:['board'],rects:points(['vp-1']),partial:'주사위·승점 표식 및 동률 판정 미연결'}
 };
 const item=meta[id];if(!item)return null;
 const row=data.groups.flatMap(([,ss])=>ss).find(s=>s[0]===id);return {...item,id,sourceRef:{document:'기본판 최종 영문 규칙서',page:row[3]},status:item.partial?'partial':'location',rects:item.rects??[],stationRects:item.stationRects??[],pieceIds:item.pieceIds??[]};
}
