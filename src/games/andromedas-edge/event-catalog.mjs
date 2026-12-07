import {dawnReferences,dawnEventCommon} from './dawn-reference.mjs';
// Official final appendix p.14–17, visually checked column order.
// Keep legacy catalog IDs stable; p.16 left column belongs to Cosmic Twilight,
// p.16 right heading starts Shadows of the Void at ARK OF SECRETS.
const decks=Object.freeze([
 {id:'dawn',title:'은하의 새벽',en:'Galactic Dawn',edition:'기본판',physical:true},
 {id:'twilight',title:'우주의 황혼',en:'Cosmic Twilight',edition:'기본판',physical:false},
 {id:'shadows',title:'공허의 그림자',en:'Shadows of the Void',edition:'에스컬레이션',physical:false}
].map(Object.freeze));
const rows=[
 [11,'twilight','파국적 붕괴','CATASTROPHIC COLLAPSE',15,['옆으로 눕힌 개발시설은 점수나 세력 능력에 사용하지 않습니다.','시설에 배정된 수송선은 남습니다. 해당 행성에는 새 시설을 건설할 수 없습니다. 재건할 때 새 수송선은 필요하지 않습니다.','솔로 유니티는 다음 개발 행동에서 새 시설보다 재건을 먼저 합니다.']],
 [12,'twilight','전면 침공','FULL-SCALE INVASION',15,['배치할 S급 약탈자가 부족하면 가능한 수만큼 배치합니다.']],
 [13,'twilight','피할 수 없는 파멸','INEVITABLE DOOM',15,['요구된 전술 카드를 가능한 수만큼 버립니다. 부족해도 추가 효과는 없습니다.']],
 [14,'twilight','시간 이상','TEMPORAL ANOMALY',16,['역발사는 회수 턴이 아닙니다.','네뷸론 구름족은 역발사 전에 Drift를 사용할 수 있고, 성운 또는 인접 지역에서 역발사할 때 Gas Condensers를 사용할 수 있습니다.','동맹 기지에서 역발사하는 톨지드 운반족은 Pick Up and Deliver, 점유 지역에서 역발사하는 악몽 만의 우주해적은 Piracy, 고대인의 모놀리스에서 역발사하는 드웰레논 원로는 Spells를 사용할 수 있습니다.','솔로 유니티는 이 선택지를 무시합니다.']],
 [15,'twilight','배신자','TRAITOR',16,['주사위 하나를 굴려 해당 번호 성운에 지도자를 놓습니다. 퀘이사·보텍스를 사용하는 경우에도 성운 칸에 놓습니다.']],
 [16,'shadows','비밀의 방주','ARK OF SECRETS',16,['모듈 획득으로 열을 완성한 웰든 대장장이족은 Gridiron을 사용할 수 없습니다. 피해 모듈을 획득한 젤룰로이드 테크노블롭은 Fixer-Upper로 전술 카드 1장을 뽑을 수 있습니다.']],
 [17,'twilight','메카파지 감염','MECHAPHAGE INFESTATION',16,['메카파지 토큰은 이벤트 및 게임 종료 점수에서 피해로 계산합니다. 모듈 위에서는 피해와 같은 효과를 가집니다.','새 토큰을 받은 플레이어가 피해 없는 자기 모듈 하나를 선택하여 놓습니다.']],
 [18,'twilight','분자 해체','MOLECULAR DECONSTRUCTION',16,['버리는 위성은 장착된 것 또는 장착되지 않은 것 모두 가능합니다.']],
 [19,'twilight','방사능 분화구','RADIOACTIVE CRATERS',16,['솔로 유니티는 행성 피해의 영향을 받지 않으며 평소처럼 개발할 수 있습니다.']],
 [20,'twilight','도난 화물','STOLEN SHIPMENT',16,['요구된 자원을 가능한 수만큼 버립니다. 부족해도 추가 효과는 없습니다.']],
 [21,'twilight','초신성','SUPERNOVA',16,['이 특수 효과로 발사 구역 또는 어느 지역에 있는 함선에도 피해를 줄 수 있습니다.']],
 [22,'shadows','어둠의 책','BOOK OF DARKNESS',17,['전술 카드 보유 한도 정리는 자기 턴 종료까지 미룰 수 있습니다.']],
 [23,'shadows','어둠의 복원','DARK RESTORATION',17,['수리할 것이 없으면 사용하지 못한 수리마다 승점 1점을 얻을 수 있습니다. 웰든 대장장이족의 Weld는 이벤트 해결 중 작동하지 않습니다.']],
 [24,'shadows','위험한 관문','PERILOUS GATE',17,['요구된 전술 카드를 가능한 수만큼 버립니다. 부족해도 추가 효과는 없습니다.']],
 [25,'shadows','힘의 주입','POWER INFUSION',17,['활성 플레이어부터 턴 순서대로 패권 트랙을 전진합니다.']],
 [26,'shadows','재조립된 세계','REASSEMBLED WORLD',17,['모듈 획득으로 열을 완성한 웰든 대장장이족은 Gridiron을 사용할 수 없습니다. 피해 모듈을 획득한 젤룰로이드 테크노블롭은 Fixer-Upper로 전술 카드 1장을 뽑을 수 있습니다.']],
 [27,'shadows','그림자에서 솟아오르다','RISING FROM THE SHADOWS',17,['아르카노안 조선공은 Embark로 새 함선을 수리 바지선에 배치할 수 있습니다. 크라울른은 Hatch로 자기 함선이 있는 지역에 즉시 배치할 수 있습니다.','솔로 유니티는 가장 적게 보유한 종류의 모듈 하나를 얻습니다. 동률은 플레이어(다인 게임에서는 유니티 지휘권 보유자)가 결정합니다.']],
 [28,'shadows','중력자 쇄도','GRAVITON SURGE',17,['요구된 자원을 가능한 수만큼 버립니다. 부족해도 추가 효과는 없습니다.']],
 [29,'shadows','분쇄하는 유성','SUNDERING METEORS',17,['핵심 모듈을 포함하여 더 이상 모듈에 피해를 놓을 수 없다면 해당 플레이어에게 효과가 없습니다.']],
 [30,'shadows','기화','VAPORIZATION',17,['유니티도 범위 안의 각 함선에 피해를 받습니다.']]
];
export const eventCatalog=Object.freeze([...dawnReferences.map(({instanceId,...r})=>Object.freeze({...r,deck:'dawn'})),...rows.map(([n,deck,title,en,page,lines])=>Object.freeze({catalogId:'A04-'+String(n).padStart(2,'0'),deck,title,en,page,lines:Object.freeze(lines),source:'공식 영문 부록 최종본',faceArt:'unavailable'}))]);
export const eventDecks=Object.freeze(decks.map(d=>Object.freeze({...d,count:eventCatalog.filter(r=>r.deck===d.id).length})));
export const eventById=id=>eventCatalog.find(r=>r.catalogId===id)||null;
export const eventDeckById=id=>eventDecks.find(d=>d.id===id)||null;
const key=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
export function findEventReferences(query='',deck=null){const q=key(query);return eventCatalog.filter(r=>{const d=eventDeckById(r.deck);return (!deck||r.deck===deck)&&(!q||[r.title,r.en,r.catalogId,d.title,d.en].some(s=>key(s).includes(q)))})}
export {dawnEventCommon as eventCommon};
// Public library never receives world state or an instance identifier.
