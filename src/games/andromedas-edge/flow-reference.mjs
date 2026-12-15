// Read-only scene directory. Existing helper source 2ea135fc4328e3aa1e752974ceda0d5e32dce131:
// src/index.html final B04–B17 edits; src/launcher/ae-progress.js L_SCENES and FREE_ACTIONS.
// Only registered example functions are playable. This module never evaluates or changes a turn.
const make=(id,title,ruleId,page,section,answer,area,aliases=[],example=null)=>Object.freeze({id,title,ruleId,page,section,answer,area,aliases:Object.freeze(aliases),example,status:example?'example':'reference'});
export const flowOverview=Object.freeze({
 title:'게임 흐름',ruleId:'B04-01',answer:'자기 턴에는 발사 또는 회수 중 하나를 선택합니다.',condition:'발사 구역에 함선이 없으면 반드시 회수합니다. 함선이 있어도 회수할 수 있습니다.',free:'허용된 시점에 자유행동을 합니다. 이벤트 해결 중에는 명시적 허용이 없는 한 사용하지 않습니다.',end:'선택한 턴의 행동을 마치면 보유 한도와 예약된 이벤트를 확인합니다.',refs:'기본판 p.8–9, 12–14, 20 · Taking Your Turn / Return to Station / Free Actions / Resolve Event Card'
});
const launch=[
 make('launch-first','첫 발사','B05-02','p.9','First Launch','지도에 자기 함선이 없으면 첫 발사입니다. 일반적으로 다른 함선이나 약탈자가 없는 지역을 선택합니다.','board',['첫 발사','처음 발사']),
 make('launch-next','후속 발사','B05-03','p.9,15','Subsequent Launches / Ship Specs','지도 위 자기 함선 한 기를 기준으로 새로 발사하는 함선의 사거리를 계산합니다. 일반적으로 자기 함선이 있는 지역에는 발사할 수 없습니다.','board',['후속 발사','사거리']),
 make('launch-attack','공격 예외','B05-04','p.9,15','Additional Launch Requirements / Attack','공격 능력은 첫 발사의 점유 제한에 대한 예외입니다. 성운 진입과 기지 행동 조건까지 면제하지 않습니다.','station',['공격 예외']),
 make('launch-jump','도약 예외','B05-03','p.9,15','Subsequent Launches / Jump','도약 능력으로 에너지 1개를 지불하면 해당 함선의 사거리가 무한이 됩니다. 다른 진입 제한은 유지됩니다.','station',['점프 예외','도약 예외']),
 make('launch-planet','행성·위성','B06-02','p.10','Activating a Planet','위성이 남아 있으면 맨 위 위성 1개를 획득합니다. 인쇄 자원을 대신 선택할 수 없습니다.','board',['행성 활성화','행성 위성']),
 make('launch-empty','위성 없음','B06-02','p.10','Activating a Planet','위성이 없다면 행성에 인쇄된 자원을 획득합니다.','board',['위성 없음','위성 없는 행성']),
 make('launch-nebula','성운·항해','B06-03','p.9–10','Activating a Nebula','일반 발사에는 항해 능력이 필요합니다. 남은 위성을 획득하고 이벤트 덱 위 2장을 비공개로 확인해 하나를 맨 위, 다른 하나를 맨 아래에 둡니다.','board',['성운 활성화','성운 항해']),
 make('launch-trade','무역 기지','B06-06','p.7,10','Alliance Base Actions','자원 2개를 지불하고 크레딧 2개를 얻습니다. 해당 기지 행동을 실제로 수행할 수 있어야 합니다.','board',['동맹 기지','무역 기지']),
 make('launch-monolith','모놀리스','B06-05','p.10','Alliance Base Actions','자원 2개를 지불하고 전술 카드 3장을 뽑습니다.','board',['고대인의 모놀리스']),
 make('launch-shipyard','조선소·수리','B06-09','p.10','Alliance Base Actions','동맹 기지의 인쇄된 조선소 행동과 비용·조건을 확인합니다.','board',['조선소','조선소 수리']),
 make('launch-raid','약탈자 공습','B07-03','p.11','Raider Strike','지역 활성화 뒤 공습 가능한 약탈자가 있다면 활성 플레이어가 반드시 하나를 선택합니다. 특수 공습 능력도 확인합니다.','board',['약탈자 공습','공습']),
 make('launch-raid-blocked','공습 없음','B07-03','p.11','Raider Strike','활성 지역에 S급 이외의 약탈자가 이미 있으면 추가 공습이 발생하지 않습니다.','board',['공습 없음','공습 불가']),
 make('launch-raid-swarm','S급 집결','B07-04','p.11,22–23','Raider Strike / Targeting','S급 공습에서는 조건을 충족한 모든 S급 약탈자가 함께 진입합니다. 동일 미니어처 종류로 제한하지 않습니다. 개별 약탈자 예외를 확인합니다.','board',['S급 집결','군집 공습']),
 make('launch-battle','전투 판정','B15-01','p.21–24','Battle','발사 턴 마지막에 활성 지역에 적대 세력이 둘 이상이면 반드시 전투합니다. 최초 활성 지역은 함선이 이동해도 유지됩니다.','board',['전투 판정','전투 발생'])
];
const recall=[
 make('recall-activate','모듈 활성화','B08-01','p.12–13','Activate Modules','지도나 수리 바지선의 함선으로 모듈을 활성화합니다. 같은 줄에서 먼저 함선을 사용한 경우 에너지 사용이 가능합니다.','station',['회수','모듈 활성화']),
 make('recall-reactor','주 반응로','B08-01','p.12–13','Core Modules','함선 1기로 주 반응로를 작동시켜 에너지 2개를 얻고 사용 가능한 과학 모듈을 활성화합니다. 피해·빈 입력 슬롯 및 새로 획득한 과학 모듈의 예외를 확인합니다.','station',['주 반응로','반응로 보상'],'reactor'),
 make('recall-return','모든 함선 회수','B08-02','p.13,17','Return All Ships','모듈 활성화 후 모든 자기 함선을 발사 구역으로 되돌리고 방패 피해를 제거합니다. 개발시설에 영구 배정된 수송선은 제외합니다.','station',['함선 회수','회수 단계']),
 make('recall-cleanup','사용한 에너지·지속 카드 정리','B08-03','p.13–14','Discard Energy / Sustain','모듈에 사용한 에너지만 공급처에 반환하고 지속 전술 카드를 버립니다. 보관 중 미사용 에너지는 유지합니다.','station',['회수 정리','지속 카드 정리'])
];
const free=[
 make('free-slot','위성 장착','B09-01','p.13,16','Slot a Moon Token','어느 플레이어의 턴이든 적합한 위성 슬롯에 장착합니다. 교체한 기존 위성은 보상 없이 버립니다.','station',['위성 장착']),
 make('free-tactics','전술 카드','B09-02','p.13–14','Play Tactics Cards','카드 종류 및 개별 카드의 지정 시점·조건을 따릅니다. 다른 플레이어 턴 사용도 카드별로 확인합니다.',null,['전술 카드 사용']),
 make('free-development','개발 카드','B09-03','p.14,18','Use a Development Card','자기 턴에 미사용 개발 카드의 1회 능력을 사용하고 뒷면으로 뒤집습니다.','developments',['개발 카드 사용']),
 make('free-token','발견·패권 토큰','B09-04','p.14,19','Discard a Discovery or Supremacy Token','자기 턴에 미사용 토큰을 버려 인쇄된 혜택을 얻습니다.','common',['발견 토큰 사용','패권 토큰 사용']),
 make('free-leader','지도자 모집','B09-05','p.14','Recruit Leaders','자기 턴에 자기 함선이 있는 지역들의 미모집 자기 색 지도자를 모집합니다. 시설에 영구 배정된 지도자는 제외합니다.','board',['지도자 모집']),
 make('free-abandon','위성 버리기','B09-06','p.14','Abandon a Moon Token','자기 턴에 미장착 위성을 버려 인쇄된 혜택을 얻습니다. 턴 종료 4개 초과분은 보상 없이 버립니다.','station',['위성 버리기']),
 make('free-bonus','보너스 자원','B09-07','p.14','Collect Bonus Resources','자기 턴에 자기 함선이 있는 여러 지역에서 보너스 자원을 원하는 수만큼 가져옵니다.','board',['보너스 자원 획득']),
 make('free-faction','세력 능력','B09-08','p.14','Use Faction Abilities','세력 카드의 시점·조건·비용·횟수 제한을 우선 적용합니다. 명시적 예외가 없다면 자기 턴에 사용합니다.',null,['세력 능력','진영 능력'])
];
const end=[
 make('end-progress','진보 트랙','B13-01','p.19','Progress Tracks','과학·산업·패권·상업·문명 트랙을 전진하고 도달한 칸의 효과를 처리합니다. 최상단을 넘어 전진하거나 보상을 반복하지 않습니다.','board',['진보 트랙','과학 트랙','산업 트랙','상업 트랙','문명 트랙','패권 트랙']),
 make('end-turn','턴 종료','B04-05','p.7,9,14,20,25','Taking Your Turn / Resolve Event Card','자원 한도와 예약된 이벤트를 확인합니다. 에너지 10개, 다른 자원 각각 5개, 전술 카드 기본 5장, 미장착 위성 4개입니다. 이벤트 보상 초과분은 다음 자기 턴 종료까지 보유할 수 있습니다.','station',['턴 종료','보유 한도']),
 make('end-event','이벤트 해결','B14-01','p.20','Resolve Event Card','예약된 이벤트를 턴 종료 시 해결합니다. 점수 → 약탈자 등장 → 특수 효과 → 초기화 순서입니다.','event',['이벤트 해결','이벤트 처리']),
 make('end-game','게임 종료 발동','B17-01','p.25','Game End','종료 표식에 도달하거나 넘으면 현재 턴을 마친 후 모든 플레이어가 한 턴씩 추가 진행합니다. 이후 새 이벤트는 막고, 진행 중이던 이벤트는 끝까지 해결합니다.','board',['게임 종료','마지막 턴']),
 make('end-score','최종 점수','B17-02','p.25','Final Scoring','모든 마지막 턴을 마친 뒤 공식 최종 점수 항목을 합산합니다.','board',['최종 점수','점수 계산'])
];
export const flowGroups=Object.freeze([
 {id:'launch',title:'발사',caption:'함선 발사 → 지역 활성화 → 공습 확인 → 전투 확인',area:'board',items:launch},
 {id:'recall',title:'회수',caption:'모듈 활성화 → 모든 함선 회수 → 사용한 에너지·지속 카드 정리',area:'station',items:recall},
 {id:'free',title:'자유행동',caption:'발사·회수 모두 허용된 시점에 사용',area:null,items:free},
 {id:'end',title:'종료',caption:'턴 종료 처리 · 이벤트 · 게임 종료',area:null,items:end}
].map(g=>Object.freeze({...g,items:Object.freeze(g.items)})));
export const getFlowScene=id=>flowGroups.flatMap(g=>g.items).find(s=>s.id===id)||null;
const key=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
export function findFlowScenes(query){const q=key(query);if(!q)return [];return flowGroups.flatMap(g=>g.items).filter(s=>[s.title,s.ruleId,...s.aliases].some(v=>key(v)===q));}
export function flowGroupFor(id){return flowGroups.find(g=>g.items.some(s=>s.id===id))||null}

 // Persist only the last opened rule, not example transactions or hidden state.
 export const flowResumeKey='bgh.ae.flow-reference.resume.v1';
 export function createFlowResume({getStorage=()=>localStorage}={}){
  let scene=null,notice='';
  try{const raw=getStorage().getItem(flowResumeKey);if(raw!==null){const v=JSON.parse(raw);if(v?.version===1&&typeof v.sceneId==='string'&&getFlowScene(v.sceneId))scene=getFlowScene(v.sceneId);else notice='이전 흐름 기록을 확인할 수 없습니다.'}}catch{notice='이전 흐름 기록을 읽을 수 없습니다.'}
  return {
   view:()=>({scene,notice}),
   remember(id){const next=getFlowScene(id);if(!next)return false;if(scene?.id===id&&!notice)return true;scene=next;try{getStorage().setItem(flowResumeKey,JSON.stringify({version:1,sceneId:id}));notice='';return true}catch{notice='현재 세션에서만 최근 규칙을 유지합니다.';return false}},
   clear(){scene=null;try{getStorage().removeItem(flowResumeKey);notice='';return true}catch{notice='저장된 흐름 기록을 삭제하지 못했습니다.';return false}}
  };
 }
