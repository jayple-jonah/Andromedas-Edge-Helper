// Official expansion setup reference. Checkmarks describe manual preparation only.
const esc='https://cardboardalchemy.com/downloads/AESolo_Escalation_Rulebook.pdf';
const gen='https://cardboardalchemy.com/downloads/AE_Genesis_Rulebook_sm.pdf';
const row=(id,title,text,url,page)=>({id,title,text,source:url+'#page='+page});
export function expansionSetup({players,length='medium',unity=false,escalation=false,genesis=false,voidDeck=false,shrines=false,stars=false,swamp=false,hub=false,cosmicDebris=false,ancient=false,exotech=false,developmentCards=false,persistence=false}={}){
 if(!Number.isInteger(players)||players<1||players>5||!['short','medium','long'].includes(length))return {ok:false,reason:'인원과 길이를 확인하세요.'};
 if(unity&&(!escalation||players>3))return {ok:false,reason:'유니티는 에스컬레이션에서 1~3인으로 사용합니다.'};
 if(players===1&&!unity||players===5&&!escalation)return {ok:false,reason:'1인은 유니티, 5인은 에스컬레이션이 필요합니다.'};
 if((voidDeck||ancient)&&!escalation||(shrines||stars||swamp||hub||cosmicDebris||exotech||developmentCards||persistence)&&!genesis)return {ok:false,reason:'선택한 확장 구성물을 확인하세요.'};
 if(cosmicDebris&&(!shrines||voidDeck||swamp))return {ok:false,reason:'우주 잔해 신전은 네더보이드·우주 늪과 함께 사용할 수 없습니다.'};
 if(swamp&&voidDeck)return {ok:false,reason:'우주 늪과 네더보이드는 같은 자리를 사용합니다.'};
 const effectivePlayers=players+Number(unity);
 const rows=[];
 if(escalation&&players===5){
  rows.push(row('five-board','5인 시작판','행성 10개와 동맹 기지 6개를 사용합니다. 종료 표식은 60 또는 70점을 권장합니다.',esc,4),
   row('five-factions','확장 세력·업그레이드','네불론 구름인, 다크스타 숭배자, 크라울른을 세력 후보에 추가하고 중립 업그레이드 4개를 섞습니다.',esc,4));
 }
 if(voidDeck)rows.push(row('void','공허의 그림자','네더보이드를 인쇄된 지정 칸에 놓습니다. 공허 드레이크를 C급 약탈자로 선택하고 네더보이드에 배치합니다. 해당 이벤트 덱을 사용합니다.',esc,4));
 if(ancient)rows.push(row('ancient','고대 위성','고대 성운 위성 6개만 사용하거나 기본판 위성과 합쳐 12개를 섞고 성운마다 2개씩 놓습니다. 2개 중 하나만 획득할 수 있습니다.',esc,5));
 if(unity)rows.push(
  row('unity-station','유니티 정거장','미사용 색을 골라 함선을 지정 칸에 놓고 지휘관 1장을 정거장 위에 놓습니다. 지휘관 보너스대로 진보 표식을 옮깁니다.',esc,6),
  row('unity-leaders','지도자와 지휘 표식','동맹 기지마다 지도자 1명, 성운 지도자는 정거장 지도자 칸에 둡니다. 마지막 지도자는 지휘 휠 첫 칸의 지휘 표식으로 사용합니다. 미사용 색 지도자 5개도 정거장에 둡니다.',esc,6),
  row('unity-decks','유니티 덱·탐사정','행동 덱 I~III를 각각 섞어 맨 위를 공개합니다. 충돌 카드와 업그레이드 토큰을 섞어 옆에 놓고 탐사정을 왼쪽 위 행성에 둡니다.',esc,6),
  row('unity-variants','유니티 전용 카드','개발 카드 15장을 솔로판으로 교체하고 이벤트별 교체 지시를 확인합니다. 전술 카드는 처음에 받지 않습니다. 운명 카드를 쓸 경우 유니티에 비공개 2장을 줍니다.',esc,6),
  row('unity-order','진행 순서','솔로는 사람이 선 플레이어이며 승점은 사람 1, 유니티 2에서 시작합니다. 다인전은 마지막 사람에게 지휘권을 주고 유니티는 지휘권 보유자 다음에 진행합니다.',esc,6));
 if(exotech)rows.push(row('exotech','엑소테크 카드','엑소테크 카드 24장을 별도 덱으로 준비합니다.',gen,4));
 if(developmentCards)rows.push(row('genesis-supply','신규 개발 카드','신규 개발 카드 15장을 유형별 기본 카드에 추가합니다. 유니티는 기본 개발 카드만 가져갑니다.',gen,7));
 if(persistence)rows.push(row('persistence','지속 이벤트 덱','기존 이벤트 덱 대신 기억의 지속 덱을 사용합니다. 다음 이벤트 공개 시 이전 효과를 종료합니다.',gen,8));
 if(genesis&&unity)rows.push(row('unity-evolved','유니티 강화 선택 규칙','제네시스 옵션 사용 시 준비 후 유니티 진보 표식을 각각 1칸 전진하고 해당 보너스를 처리하도록 권장합니다.',gen,2));
 if(hub)rows.push(row('hub','혁신 기지','선택 규칙입니다. 조선소 대신 혁신 기지를 시작 기지에 섞고 플레이어별 지도자를 놓습니다. 모든 조선소 참조는 혁신 기지로 처리합니다.',gen,8));
 if(stars)rows.push(row('stars','오염된 별','지역 배치 전에 지정 아이콘에 오염 면으로 놓습니다. 왼쪽에 피해 3개, 오른쪽에 유니티 포함 총 2인 2개 또는 그 외 4개를 놓습니다.',gen,9));
 if(shrines)rows.push(row('shrines','신전','지역 배치 후 유니티 포함 총 2인은 신전 2개를 위쪽 반쪽 칸에, 3인 이상은 4개를 반쪽 칸에 공개 배치합니다. 각 플레이어는 추가 지도자 1개를 정거장에 둡니다.',gen,10));
 if(cosmicDebris)rows.push(row('debris','우주 잔해 변형','지역 배치 전에 신전 2개를 중앙 지정 칸에 나란히 공개하고, 배치 후 나머지 4개를 놓습니다.',gen,10));
 if(swamp)rows.push(row('swamp','우주 늪','지역 배치 전에 네더보이드 지정 칸에 우주 늪을 놓습니다. 우주 개구리는 선택 사항이며 늪에서 시작시키는 변형이 있습니다.',gen,12));
 return {ok:true,effectivePlayers,rows};
}
