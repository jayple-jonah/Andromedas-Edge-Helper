# 안드로메다 엣지 — 증강현실형 헬퍼 기능 단계별 정밀 실시설계 v1.0

## 2026-12-05 사용자 확정 — 구현 우선, 전체 완료 후 통합 검수
- E00~E13 순서대로 완성 수준으로 구현을 이어간다. 각 단위에서는 컴파일/핵심 상태·수량/의존성 오류를 막는 최소 검사만 수행한다. 반복 화면 품평/중간 사용자 승인 및 종합 회귀·실기기 검수는 전체 기능 구현 후 E13에 집중한다. 필수 오류는 즉시 수정, 원문/판본/자산이 미확인인 기능은 추측하지 않는다. 상태 implemented와 verified를 구분하며 검수 대기 기능을 합격으로 기록하지 않는다. 기존 운영 및 승인 자산 보호. 중간 배포는 사용자가 별도로 요청한 경우 또는 필요한 시험판에 한정한다.
2026-12-05 · 소스 감사 기준 BGH 1300c69f15d096dee2d1367d8389bed78370b907, 기존 AE 2ea135fc4328e3aa1e752974ceda0d5e32dce131 (src/index.html blob 5a98cae86260a3b1fa2369819597eda9b14f35c8). 설계 등재 시점 HEAD e075326040b6336c253b77df16d2d2396665bd6d. 기존 [증강현실형 UI 실시설계](BGH_Immersive_Tabletop_UI_Spec_20261205.md), [AE 실시설계](AE_Tabletop_Implementation_Master.md), [상호작용 제작 실시명세](BGH_Interaction_Production_Spec_20261204.md), P0~P5/I0~I6의 실행 세분화. 새 엔진·새 연구실·별도 스마트폰 홈 금지. 본 문서의 수치와 모듈/테스트 추가는 초기 실행 제안이며 실제 구현/검수 완료가 아니다.

## 2026-12-08 모바일 우선 고정 화면 시연 통합 실시명세 — E01/E03/E07~E11/E13 공통 우선 적용

사용자 재확정: 모바일 세로가 기본이며 관련 장면 전체가 보이는 상태에서 실제 구성물만 국소 확대·이동·강조한다. 설명이 동적 시연을 가리면 불합격. 구성물 자체 제작은 별도 작업과 분리하고 이곳에서는 승인 자산의 ID/크기/좌표/규칙 및 렌더 계약만 사용한다. [12-07 사용자 확정 고정 화면 표준](https://github.com/jayple-jonah/Board-Game-Helper/blob/3c4735999c38369d0efb57cc822f1fc115988dc0/docs/BGH_Fixed_View_Demonstration_Standard_20261207.md)과 공통 교육·모션 기준을 통합한다. 아래 과거 자동 focus/frame/카메라 보정 설명 중 시연 중 자동 이동을 허용하는 부분은 이 절로 대체한다. 기존 규칙 앱과 v99 승인 원본은 보호하고 스마트폰형 홈을 부활시키지 않는다.

### M01 — 관련 장면의 전체 구도 및 시점
- 390×844 세로를 대표 작업 화면으로 하고 320×568, 360×740/800, 가로 844×390 및 PC 1280×900, DPR1/2에서도 확인한다. 실측 CSS safe area와 실제 브라우저 뷰포트를 사용한다. 65도 고정 원근, 실물 배치/비율 유지. 관련 장면 전체란 판 전체를 항상 작게 축소하는 뜻이 아니라 주체·출발지·도착지·경로·활성 대상·필수 수치/심볼을 함께 볼 수 있는 구도다.
- 시작 전 사용자가 명시적으로 전체 보기/관련 위치 보기를 선택할 수 있다. 시연 버튼 자체의 자동 pan/zoom/회전, 재생/다시 보기/다음의 숨은 focus 및 시간축 camera frame 변경 금지. 화면 밖 대상은 방향과 위치 보기 버튼으로 안내하고 필요하면 시연을 보류한다. 수동 이동은 유지하며 실제 사용자 입력만 pose 변경을 허용한다. 화면 회전은 일시정지, 재배치 및 동일 시간 복구; 거래/난수 재발생 금지.

### M02 — 국소 확대와 이동
- 버튼/키워드 실제 좌표에서 빛 출발 → 대상 기물 부드러운 발광·국소 확대 → 원래 크기 회복 → 실제 이동 → 도착 슬롯·관련 기물 동시 강조 → 보상/결과 및 빛 복귀 → 자연 감쇠. 중복 복제 그림 금지; 동일 실물 렌더 자산을 일시 확대한다. 확대는 시각 presentationScale만 조정하고 world 치수/충돌/hit/저장/실제 위치는 불변. 실제 이동은 검증된 격리 receipt에 한함. 개발시설/카드 등 실제 예시의 고유 순서 유지.
- 확대율은 일률 고정하지 않는다. 실제 픽셀 크기·주변 필수 심볼·인접 기물 여백으로 제한하고 확대 때문에 다른 중요 대상이 가려지면 약한 윤곽/국소 빛을 우선한다. 큰 글자/카드 앞면은 필요할 때 사용자 선택 상세로 제공하거나 동작을 멈춘 별도 읽기 구간에 표시. 시연 종료/취소/seek/반복/감소 모션 시 동일 상태와 강조 정리.

### M03 — 움직이는 대상 기준 설명 가림 방지
- 레이아웃 좌표는 CSS px 하나로 정규화하고 DPR 변환은 렌더 단계에서만. 현재 기물 경계(확대 포함), 도착지·관련 기물, 이동의 swept bounds(곡선/시간축 포함), 필수 인쇄/숫자, HUD·책·손패·시연 컨트롤·사용자 입력 및 safe area를 보호 영역으로 등록한다. 시작/중간/끝뿐 아니라 전체 재생 시간에서 충돌 검사. 말풍선/키워드/연결선은 보호 영역을 가리지 않아야 하며 광선의 실제 원인-도착 표현과 장식 가림은 구분한다.
- 기존 planAnchorPanel을 재사용하여 8방향 후보, 안정적 이전 배치, 가장자리 후보를 검사한다. 크기·줄바꿈 실측 후 배치. 실패 시 부가설명 접기 → 짧은 행동명/수치 또는 국소 표식 → 실제 이동 구간 동안 설명 잠시 접고 결과 후 안전 위치에 표시 → 시연 정지 후 선택 상세. 카메라 이동, 글자 강제 축소, 구성물 위에 겹치기, 잘린 문장으로 해결 금지. 필수 비용/금지 조건은 행동 전 읽히고 전문·예외는 손실 없이 연결. 고정 대형 설명창과 반복 안내 금지. 기본 말풍선 한 개, 독립 병렬 효과는 작은 색상별 키워드.
- 시작 전 장면 전체 경로에서 가능한 안정 배치를 선정하고 이동 중 매 프레임 설명 위치가 흔들리지 않게 유지. 배치가 불가능한 구간은 계획된 접기/읽기 순서로 해결한다. 버튼 44px, 본문 14~16 CSS px는 초기 검수 목표이지 측정 결과 아님. 보상 수치/카드 심볼은 실제 자산 기준.

### M04 — 시간축·조작·성능
- v99의 6개 장면, 6개 모듈, 인과·색·읽기 시간과 비용 선행 보존. 원본 승인 광선 580~780ms, 이동 850~1600ms 내외 등은 회수 기준으로만 재사용하고 새 장면별 실제 거리/인지에 따라 조정. 흰 글자·어두운 내부·부드러운 발광 테두리; 관련 없는 전면 어둡게 하기 금지. 독립 효과는 병렬, 의존 효과는 순차.
- 중앙 보드 탭 일시정지/재생(일반 기물 조작과 충돌하지 않는 시연 상태에 한함), 처음부터/종료/단계 탐색 및 감소 모션 제공. 읽기/사용자 수행 중 자동 진행 없음. 기존 자유행동 원본의 개요 반복 정책은 보존하되 신규 실물판에는 사용자가 선택한 시연만 재생·완료 정지, 반복은 명시적 선택.
- 기존 clock/renderer/cache/anchor-layout 재사용. 전체 DOM 재생성, 중복 그림/Canvas, 매 프레임 레이아웃 강제 갱신 금지. 성능 목표 60Hz/16.7ms는 실측 전 합격 아님.

### M05 — 현재 소스 감사 및 실행 순서
- 확인한 AE table.html blob 35714b894132295b8054015e3991dc6ab2874561: 309~342행 주 반응로 좁은 화면 안내 배치 예외 및 ui.focus/reactorCameraFrame, 952/996행 회수 진입·재시작 focus, 1020/1052/1081행 자유행동 진입 focus, 1124행 위성 장착 createFixedCue 대표 연출. 사용자 명시적 위치 보기 버튼은 삭제 대상 아님. 각 자동 focus는 실제 실행 경로별 조사 후 제거/명시적 위치 보기로 분리. 위성 예시의 실제 시각 합격은 아직 미확인.
- 중앙 fixed-view-cue.mjs blob ddab32108f1afdaba76cc645f180f43cc2a4210b: 단일 obstacle, 고정 최대 2.35배 scale, 11~12px Canvas 글자 및 위성 전용 이동 문구 확인. 전체 보호 영역/동적 경로 충돌/가독성/다중 효과 계약으로 확장해야 한다. 중앙 anchor-layout.mjs blob 5acfa3fdf2c3460db6f05f71632b69c254a39394 재사용. AE 전용 개선은 AE 저장소, 중앙 엔진 변경이 필요할 때는 공통 계약 및 버전 의존성 검수 후 별도 반영. 중앙 임시판/AE 정본 동기화 전 운영 합격 금지.
- 순서: M01~04 공통 계약과 기존 위성 장착 첫 표본 → 발사 E07(14 항목의 실제 동선 및 지역 활성화) → 회수 E03/E08(v99 6장면 연속 의미/독립 선택 및 세 모듈 병렬) → 자유행동 E09(8개, 카드 앞면·사용 완료 포함) → 전투/공습 E10 → 준비 E05/E06 및 진보·이벤트·종료 E11. E12의 원문/자산 연결과 병행하고 E13 통합 검사. 공통 대표 표본에 필요한 최소 검수 후 기능 확장; 전체 완성 후 종합 회귀. 미확인 구성물/판정은 후보·blocked로 유지하며 다른 창의 제작을 중복하지 않는다.

### M06 — 시연 합격 원장 (새 기준, 모든 항목 현재 미검수)
- M-A01 전 프레임 camera pose 고정(명시적 수동 입력 제외), 관련 장면 구도 및 화면 밖 방향 안내.
- M-A02 시각 확대/원복, 실제 시작·도착 위치/수량/상태·충돌/hit 보존, 종료 후 고아 강조 0.
- M-A03 각 프레임 안내-활성 대상/도착지/확대 실루엣/경로/필수 인쇄/HUD 가림 0, 필수 글자 잘림 0, 읽기 가능. 안전 위치 불가 시 접기 및 결과/상세 확인.
- M-A04 빛 출발/도착·복귀, 비용 선행, 병렬/순차, 실제 보상 시점 및 원문/예외 연결.
- M-A05 중앙 일시정지·재생·처음부터·탐색·종료/회전/수동 이동/감소 모션; 실제 게임판 snapshot·저장 보존, 중복 지급 0.
- M-A06 실제 브라우저 시작·확대 최대·이동 중·도착·읽기·종료 캡처를 동일 구도에서 비교, 320/360/390 세로 및 가로/PC, 실제 성능·입력·캐시 회귀. 물리 폰 인수검수 별도. 자동 검사만으로 시각적 합격 금지.
- 이번 변경은 실시설계 통합과 정적 감사만 완료. M01~06 구현/실행·브라우저·운영 배포 미실시. 구현 상태를 임의 승격하지 않는다.

## 0. 제품 목표 및 작업 범위
실물 보드게임을 하는 사람이 게임을 배우고 막힌 규칙을 빠르게 해결한다. 세로·가로·PC 모두 65도 실물 판이 화면 전체를 채우며 실제 행동/효과/위치/기물로 설명하고 글씨를 최소화한다. 조회에 실제 상태 전체 입력, 자동 카메라 이동, 시연, 회전을 강제하지 않는다. 실제 게임을 대신하는 시뮬레이터가 목표가 아님. 기본판+Escalation+Genesis 범위, 공식 원문 근거·한글 본문·전문/예외·승인 디자인·기존 운영 보호. 카메라 AR 아님. 사용자가 요청할 때만 상세 확대. 동일 기능과 world, 화면 방향에 따른 배치만 변경.

## 1. 현재 기준선 (직접 소스 감사, 실행 검수와 구분)
- table.html d82ec3e0706049b105f8bedf64608ae439dba99b: 전체 캔버스, 탭/300ms, 책, 손패 placeholder, 영역 이동, 검색, 선택 안내, 수송선 연습, 주 반응로 예시, 17단계 기본 준비, 저장/복구, 약탈자 선택 카드. flow handler는 연결 예정 메시지. resize가 선택 안내를 지움. setupChecked는 메모리 Set. 공개 373개 자료의 상세는 외부 링크. 실제 준비/카드 상태/전체 행동 판정은 미완료.
- physical-table.mjs a65af46f06c755253707a5631d472a5ec881be3d: v9 자원 5종, 에너지 50개, 나머지 각 1개 샘플; 병행 14종/22기 약탈자 후보 및 15개 개발시설 등. 기존 배포의 189개/40종 숫자를 최신 main에 재사용하지 않는다. table-checkpoint.mjs a47a1cc450c52b9d4fe6f84e56c5e6ef1ce9638a에 21개 신규 약탈자 저장 migration. 기존 test-component-bake에는 189/40 고정 assert 잔존(실행 결과 미확인).
- board-world.mjs 09f23469c732a6db98141d0180cdf54356c49d95: snapshot/moveMany/restore/undo/redo, free 및 내부 review move adapter. 포괄적 게임 규칙 거래 아님. board-table.mjs e0e5d5891bbc8b06a03ed3cff3516bd4a32d6a1d: 기존 pose/focus/시연 API, anchor-layout.mjs planAnchorPanel 재사용. ae-launch-adapter는 authored motion, ae-recall-adapter는 기존 시계 브리지, 공식 판정 아님.
- 373개 제목/route 검색 인덱스 및 정적 자료 목록은 전문 이관·원문 판정 수치가 아니다. 기존 AE 최종 literal 원본에서 B04-01/05, B05-01, B08-01, B09-01, B15-01, B17-01 등 직접 확인. 모든 공식 PDF 조항의 이번 독립 대조는 하지 않음; 구현할 때 해당 원문 및 판본/후속 수정 확인.
- 직접 확인한 Cloudflare 시험판 latest e65b2380-f0c0-4c3a-ba88-97d07b854628 success (commit 62499f4b74b4f4962b539c1b7227d393e8590a15); canonical 14589627-1f81-4e46-b7aa-7b5bf6ba3568. 최신 main의 약탈자 변경과 이 배포는 동일하지 않다. 이전 CI 취소 기록 보존. 이번에는 재배포/실행 테스트하지 않음.

## 2. 한 기능의 실시 계약 (모든 패키지 공통)
- 각 기능은 원본 RuleEntry/atomicDecision, 실제 대상 PieceType/Instance/Zone/Symbol, FunctionEntry, ActionDefinition, PresentationCue, ReferenceEntry, AcceptanceScenario를 ID로 연결. 기존 계약/구현에 맞게 확장하며 동일 규칙 텍스트나 판정 복사본을 만들지 않는다. 새로운 코드 이름은 구현 전 후보; 기존 파일과 API 우선 재사용.
- ReferenceEntry {id, ruleIds, title, shortAnswer, requiredConditions, criticalExceptions, sourceRefs, variantCondition, aliases, targetRefs, actionIds, detailRoute, status}. 짧은 답은 텍스트 키/원자 규칙 참조. 질문 즉답→선택적 위치/시연→전문→복귀, 검색과 기물 메뉴 동일. 기물/인쇄 hit는 실제 SVG viewBox와 기존 투영을 사용. 일반 규칙 질문에는 무관한 위치 강제 이동 금지.
- ActionDefinition {id, ruleIds, variantCondition, requiredFacts, actor/targetRefs, preconditions, cost, effects, optionalChoices, unknownPolicy, visibility}; 실제 판단은 공식 근거 확인된 조건에만. ActionPlan {baseRevision, decision, missingFacts, readSet, writeSet, before/after, events}; 검증→확정/취소→원자 적용→receipt→표현. 자유 위치 이동과 실제 게임 규칙 행동·연습 분리. 단순 조회와 시범은 실제 판 변경 없음. 조건부/정보 부족은 '?'로, 0/false로 보정 금지. 기존 moveMany는 위치 이동 거래에만 사용, 카드/점수/숨은 정보 거래를 지원한다고 가정하지 않음.
- ViewSession: camera CSS scale/center, selectedIds, activeCue, overlay stack, search/scroll, book/hand, scope, lesson/presentation time, return token. 장면별 상태를 보존하고 회전/resize 때 미확정 조작은 취소, 시연 일시정지 및 재개. 비공개 정보 보호. PresentationCue는 기존 계약의 causeEventId/targetRefs/group/timing/holdPolicy. 실제 원인→동작→결과에만 효과를 부여하고 텍스트 중복 제거.
- 대표 화면 규칙: 준비 상태는 얇은 안내, 활성 대상 윤곽/갈 곳/수치, 동작 중 원래 지시 접기, 도착 후 짧은 결과. 주요 말풍선 1개 목표, 독립 효과는 국소 표식. 필수 예외는 바로 표시 또는 명확한 상세 링크. 대상 가림 후보 제외→문장 접기→카메라 보정→단계 분리→임시 가장자리 안내. 세로에서도 판 가득, 가로는 동시 관계, PC는 동일 구조. 44px 조작/14~16px 글자는 초기 검수 후보. 65도/원본 크기·실제 조작 보존.

## 3. 실행 패키지 (의존성이 충족된 작업만; 순서는 다음 번호를 기본으로)
### E00 — 현재 기준선 확정과 회귀 불일치 정리 (P0/P1)
- 선행: 없음.
- 사용 장면: 사용자 승인 자원 v9, 병행 약탈자 14종/22기 소스 및 저장 마이그레이션을 보존. 실제 latest main과 현재 배포 manifest를 대조하고 최신 구성물 포함한 기준 화면/ID별 inventory를 직접 확인.
- 근거/기존 기능: 규칙 변경 없음
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `src/games/andromedas-edge/physical-table.mjs`, `src/games/andromedas-edge/raider-catalog.mjs`, `src/games/andromedas-edge/table-checkpoint.mjs`, `scripts/test-component-bake.mjs`, `scripts/verify-physical-table.mjs`, `.github/workflows/physical-table-regression.yml`.
- 구현: 기존 189개/40종 고정 assert를 새 inventory와 대조(단순히 완화하거나 새로운 개수 추정 금지). 구성물 수는 판본별 catalog/instance manifest에서 검증, cache 한도는 실제 자산과 peak 측정 분리. test-component-bake 등 기존 test의 CI 누락·취소·실패 확인 후 관련 검사 연결. HEAD 및 PNG blob 고정. 최신 소스 전체와 배포를 혼동하지 않는다.
- 완료 검수:
  - 기존 승인 자산 변경 0
  - 최신 구성물별 실제 수량 및 저장 복구 검증
  - 기존 회귀의 진짜 실패 원인 기록 및 필요한 수정만 수행
  - 검수된 동일 소스로 다음 기능 착수
- 금지/중단 경계: 다른 작업의 후보 자산을 임의 승인하거나 연구를 반복하지 않는다. 미검수 기물은 표시 후보로 보존; 핵심 입력/상태 회귀 실패만 다음 패키지를 차단.

### E01 — 세로·가로 공통 화면, 카메라와 안내 세션 (P1a/b/e · I1)
- 선행: E00.
- 사용 장면: 실물 판 전체 화면→수송선 탭→핵심 정보→카메라 수동 이동/회전→선택 안내 재배치→닫기→이전 위치. 우상단 검색/전체 기능, 좌하단 규칙서, 하단 손패, 기존 전체/이전/undo.
- 근거/기존 기능: 기존 입력·공간 명세 V01/V05, UX01/03/08/10
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `src/engine/board-table.mjs`, `src/engine/anchor-layout.mjs`, `src/engine/perspective-board-view.mjs`, `src/games/andromedas-edge/table.html`, `scripts/test-anchor-layout.mjs`, `scripts/test-hold-interaction.mjs`, `scripts/verify-physical-table.mjs`.
- 구현: 기존 registry와 overlay를 유지하고 ViewSession에 selectedIds, activeCue, detailStack, query/scroll, hand/book, camera CSS scale, presentation time 저장. 현재 resize의 activeAnchor 제거를 재배치로 변경. orientation은 진행 거래/난수와 독립. 300ms 잡기 도중 resize/pinch는 원복. CSS safeRect를 실제 HUD rect·visualViewport와 합성, 기존 planAnchorPanel 사용. 카메라 자동 이동 중 수동 입력 우선. 65도 및 기존 world geometry 유지.
- 완료 검수:
  - 320×568·390×844·844×390·1280×900, DPR1/2 실제 대표 화면
  - 탭/잡기 경계·겹침 렌즈·핀치·카메라 뒤로 회귀
  - 회전 시 world snapshot 동일, 선택/검색/책·손패/시연 시간 보존
  - 대상·목표·경로 가림/잘림·유령 입력 없음
- 금지/중단 경계: 세로 전용 별도 화면 엔진/전체 화면 메뉴 신설 금지.

### E02 — 기물·인쇄·검색에서 즉답하는 단일 규칙 카드 (P1e · I0/I2)
- 선행: E01.
- 사용 장면: 에너지 큐브/수송선/지역 탭 또는 검색→이름+핵심 답+중요 조건→관련 위치 보기/시범/전문을 선택→원래 판·검색 결과 복귀. 예: 보관 한도 질문은 실제 자원량 입력 없이 답변.
- 근거/기존 기능: B03-08/B10-01/B04-03/B12-01 및 확인된 연관 예외; 원본 ALL_RULES의 최종 적용 데이터
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `src/games/andromedas-edge/component-reference.mjs`, `src/games/andromedas-edge/ship-reference.mjs`, `src/games/andromedas-edge/table-search.mjs`, `src/games/andromedas-edge/public-reference-index.mjs`, `src/games/andromedas-edge/table.html`, `scripts/test-component-reference.mjs`, `scripts/test-ae-table-search.mjs`.
- 구현: ReferenceEntry/atomicDecision의 안정 ID와 edition/sourceRefs 연결, 기존 snapshot 전문과 원본 runtime 보완 대조. 답변 결과와 대상 위치를 분리: 일반 규칙은 현재 판 위 오버레이, 위치 질문만 자동 focus. 실제 인쇄 hit는 확인된 local polygon부터 등록. 373개 제목 인덱스는 유지하되 검증 전문부터 내장, 기존 외부 링크는 미연결 명시 대체. 정확명/별칭/상황/수치 질의 순위와 중복 제거, 전체 결과와 필터/더 보기.
- 완료 검수:
  - 대표 질문 12개: 자원·함선·지역·시설 각 3개, 원문/조건 대조
  - 기물 탭 1회, 검색 열기+결과 선택 2회 목표(입력 제외)
  - 핵심 답 10초 목표의 실제 소요시간 기록(측정 전 달성 주장 금지)
  - 정확명·별칭·미지원/오탐·판본 분기와 닫기 복귀 검증
- 금지/중단 경계: 12개 표본이 통과해도 전체 373개/모든 규칙 연결 완료로 표시 금지.

### E03 — 대표 학습과 회수 보상의 시각 문법 확정 (P1c/d · I2)
- 선행: E01, E02.
- 사용 장면: 수송선 직접 선택·이동 연습→원복. 회수 주 반응로 예시→순양함·모듈 집중→활성화→실제 에너지 2개 공급처에서 보관 위치로 이동→+2 도착 표시→정지/다시/원위치.
- 근거/기존 기능: B10-01 / B08-01 기존 회수 주 반응로 예시, 기본판 p.12–13 및 적용 조건 대조
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `src/engine/placement-lesson.mjs`, `src/engine/move-presentation.mjs`, `src/games/andromedas-edge/reactor-practice.mjs`, `src/games/andromedas-edge/energy-tray.mjs`, `src/games/andromedas-edge/table.html`, `scripts/test-placement-lesson.mjs`, `scripts/test-reactor-practice.mjs`, `scripts/test-move-presentation.mjs`.
- 구현: 기존 격리 world/receipt/clock 재사용. 현재의 고정 +2 예시를 일반 회수라고 확대 해석하지 않음. 원인→동작→결과 cue 및 카메라 프레이밍을 공유 규격으로 작성. 멀면 출발/도착 연속 표시. 기존 world의 변화는 연습 범위에만. 읽기 중 정지, pause/seek/retry/skip/exit, 감소 모션 동일 결과.
- 완료 검수:
  - 에너지 50→48과 실제 두 토큰 도착 및 표시 시점 일치(해당 예시)
  - 다시 보기/seek/회전 후 보상 중복 0
  - 연습 시작/종료 시 사용자 판·저장본 불변
  - 세로/가로/PC 실제 동작 화면과 텍스트 가독성
- 금지/중단 경계: P1 대표 장면의 효과를 승인된 전체 회수 v99로 표시하지 않는다.

### E04 — 게임 흐름 진입 및 행동별 바로가기 (P1e/P3 · I2/I4)
- 선행: E02, E03.
- 사용 장면: 규칙서→게임 흐름 파악→발사 또는 회수 선택을 실제 정거장/보드 강조로 설명. 자유 행동·전투·종료는 발생 시점에 연결. 원하는 행동 즉시 선택, 언제든 판으로 복귀.
- 근거/기존 기능: B04-01/02/05, B05-01, B08-01~03, B09 계열, B15, B17; 공식 최종 자료 확인
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `src/games/andromedas-edge/table.html`, `src/games/andromedas-edge/table-search.mjs`, `src/engine/ae-launch-adapter.mjs`, `src/engine/ae-recall-adapter.mjs`.
- 구현: 현재 flow placeholder를 실제 FunctionEntry로 연결. 흐름은 고정 영상 강제 재생이 아닌 선택형 SceneManifest; 실행 지원/규칙 상세만/미지원 구분. 기존 발사 14·회수 6 구간·자유 8 행동의 ID/조건/참조를 최종 runtime 등록과 대조하며 순차 연결. 준비/도감으로도 같은 actionId 사용.
- 완료 검수:
  - 발사와 회수가 한 턴의 순차 필수 단계로 표시되지 않음
  - 책/전체 기능/검색/기물에서 동일 항목 접근
  - 선택한 행동만 시연, 미지원은 설명 전문 제공
  - 흐름/시연 취소 시 실제 판 및 카메라 복귀
- 금지/중단 경계: 버튼 수만 늘리고 실제 설명이나 시연 없는 진입을 완료로 표시 금지.

### E05 — 공용·개인 준비 17단계의 실물 안내 (P2 · I3)
- 선행: E04.
- 사용 장면: 책→준비→필요한 인원/길이/판본만 선택→공용 10단계·개인 7단계에서 해당 위치 집중→가져오기/놓기 시범→실물 확인 체크→다음/건너뛰기/재개.
- 근거/기존 기능: 기본판 B02/B03, p.4–7; 인원·게임 길이·확장 분기
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `src/games/andromedas-edge/setup-reference.mjs`, `src/games/andromedas-edge/setup-region-deck.mjs`, `src/games/andromedas-edge/table.html`, `src/games/andromedas-edge/table-checkpoint.mjs`, `scripts/test-ae-setup-checkpoint.mjs`, `scripts/test-ae-setup-region-deck.mjs`.
- 구현: 기존 17단계 체크에 stable stepId/targetRefs/requiredQty/sourceRef/status, 설정별 저장 및 재개 추가. 준비 안내 확인과 가상 판 변경 분리. 대상 기물 미구현이면 확인된 기존 이미지/상세 및 미연결 표시. 현재 행성 종류 뽑기와 실제 타일 인스턴스를 구분. 보유 색·세력·업그레이드·위성·약탈자 조건은 해당 단계에서만 질문. 확장 선택은 확인된 근거 및 실제 자산 있는 범위만.
- 완료 검수:
  - 기본 2/3/4인×3 길이 9조합 및 단계 17개 전수 확인
  - 닫기/회전/재접속 체크 복원, 조건 변경 시 영향받는 체크만 명시 재설정
  - 현재 종류 뽑기의 공개 전 비공개/수량/순서 보존
  - 실제 없는 타일·확장 기능 임의 자동 배치 없음
- 금지/중단 경계: 실제 준비를 앱에서 완전히 재현해야 준비 규칙을 볼 수 있는 구조 금지.

### E06 — 공용 공급처, 실제 자원·토큰·위성·카드 더미 (P2 · I3)
- 선행: E05.
- 사용 장면: 공용 트레이 탭→종류/총량/남은 수량→잡아 꺼내기/반환→동기 수량. 타일·카드 더미→맨 위 공개/뽑기/뒤집기/버림, 숨은 정보는 보호.
- 근거/기존 기능: B01-02/B02-04~10/B03-08/B11/B14 및 확장별 구성물; 기존 트레이/격자·더미 명세
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `src/games/andromedas-edge/physical-table.mjs`, `src/games/andromedas-edge/energy-tray.mjs`, `src/games/andromedas-edge/world-package.mjs`, `src/games/andromedas-edge/setup-region-deck.mjs`, `src/engine/board-world.mjs`, `src/games/andromedas-edge/table-checkpoint.mjs`.
- 구현: 기존 에너지 50개 및 v9 5종 자산 재사용, 나머지 4종 각각 25개(기본판 총150) 실제 인스턴스/컨테이너 추가 시 샘플 중복 제거. 자원별 독립 트레이·네 벽 식별 심볼. 공용/개인/사용 중/미기록 구분. 카드/위성/타일 stable instanceId, owner/container, face, order, visibility. 실제 앞뒤/슬롯 좌표 검증 후 적용. batch move 및 snapshot migration으로 기존 배치 보존. asset 캐시 상주/임시/피크 분리 측정.
- 완료 검수:
  - 기본판 공급량 보존 및 임의 중복/잘못된 종류 반환 방지
  - 트레이 재배치는 수량 불변, 꺼내기/반환/undo 동기
  - 더미 섞기/뽑기/공개/저장 후 숨은 정보 노출 없음
  - v2 저장본과 병행 약탈자 마이그레이션 및 캐시 검수
- 금지/중단 경계: 미확인 원본 앞뒤/판본 수량 추정 및 기존 v9 재디자인 금지.

### E07 — 발사와 지역 활성화 (P3/P4 · I4)
- 선행: E04, E06.
- 사용 장면: 정거장 함선 탭→사거리·이동 가능 위치→목표 지역 선택→함선 이동→활성 지역 윤곽→위성/자원/기지 행동→약탈자 공습·전투 확인. 사용자 직접 선택 또는 짧은 시범.
- 근거/기존 기능: B05-01~05/B06-01~14/B07, B10-01; 기존 발사 14 사례와 조건별 원문
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `src/engine/ae-launch-adapter.mjs`, `src/games/andromedas-edge/physical-table.mjs`, `src/games/andromedas-edge/art/region-layout.mjs`, `src/games/andromedas-edge/component-reference.mjs`, `src/games/andromedas-edge/table.html`.
- 구현: 발사 대상의 소유/출발/사거리/특수 능력/점유·판본 조건을 필요한 경우만 입력. 인접 관계와 타일 인쇄를 기존 실제 격자에 연결. 활성 지역 ID를 처음 발사 위치로 유지. 검증된 행동의 preview/receipt를 기존 이동 시간축에 연결; 자유 드래그와 규칙적 발사 분리. 행성·기지·성운의 차이와 기지 행동 시점/자유행동 허용 조건 원자 매핑. 공습/전투는 실제 조건 충족 시 후속 기능 호출.
- 완료 검수:
  - 기존 발사 14개 예시 개별 매핑·보존; 실제 신규 장면별 검증
  - 합법/불가/정보부족/특수능력과 최초 활성 지역 유지
  - 위성 소진·지역별 보상/행동·공습/전투 진입 정확
  - 직접 시범·취소·원복 및 세로/가로 경로 가림 없음
- 금지/중단 경계: 검증 전 사거리·점유·공습을 임의 자동 판정 금지.

### E08 — 회수 전체와 모듈 활성화·정리 (P3 · I4)
- 선행: E03, E06, E07.
- 사용 장면: 회수 선택→모듈별 활성화→실제 함선 회수→사용 에너지/지속 카드/보관 한도 정리. 원하는 단계 즉시 선택. 독립 모듈 동시 효과는 실제 각 위치에서 구분.
- 근거/기존 기능: B08-01~03/B03-08/B04-05/B11-01 및 회수 v99; 산소·설계자·세관·확장 예외
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `src/engine/ae-recall-adapter.mjs`, `src/engine/move-presentation.mjs`, `src/games/andromedas-edge/reactor-practice.mjs`, `src/games/andromedas-edge/physical-table.mjs`, `src/games/andromedas-edge/table.html`.
- 구현: 기존 v99 6개 구간/곡선/빛·읽기시간·효과·설명을 최종 AE 소스에서 추출해 causeEvent/target/시간으로 이관. 기존 주 반응로 예시를 재사용하고 다른 모듈의 비용·조건·보상은 별도 원자 판정. 이미 활성/손상/입력 위성 없음 등 실패 분기, 함선과 에너지 활성 조건, 복합 의존 효과의 비용 선행. 실제 자원/카드/트랙 위치와 수량 일치. 모듈/카드 미확인은 상세 대체. 사용자는 한 모듈 질문만 선택 가능.
- 완료 검수:
  - 6구간 및 기존 승인 효과·조건·속도·설명 누락 검사
  - 비용→효과, 독립 병렬, 자원 도착/정리/한도 시점 정확
  - 금지·예외·유니티 등 분기별 근거 확인
  - 읽기·pause/seek/재생·회전/취소에 중복 효과 0
- 금지/중단 경계: 기존 v99보다 보기 어렵거나 조건을 삭제한 시연은 합격 금지.

### E09 — 자유행동·개발시설·카드 사용 (P3/P4 · I4)
- 선행: E06, E07, E08.
- 사용 장면: 위성·카드·시설·정거장 탭→현재 가능한 행동과 조건→비용/대상 선택→실제 자원 이동·시설 결합·카드 앞뒤/트랙 변화→결과. 필요할 때만 필수 상태 입력.
- 근거/기존 기능: B09-01~08/B12-01/B11-01, 실제 활성 FREE_ACTIONS 8개, 카드별 조건/개발 및 공식 FAQ
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `src/games/andromedas-edge/component-reference.mjs`, `src/games/andromedas-edge/physical-table.mjs`, `src/games/andromedas-edge/table.html`, `src/engine/board-world.mjs`, `src/games/andromedas-edge/table-checkpoint.mjs`.
- 구현: 기존 자유 행동 8개를 실제 최종 런타임과 대조해 한 행동씩 구현. 수송선과 시설의 물리 결합은 기존 코드 재사용하되 공식 영구 건설/마지막 함선 금지/비용/보상과 구분. 손패 placeholder를 실제 소유 공개 권한이 있는 카드 인스턴스로 단계별 연결, 미기록≠빈 상태. 조회/정렬/드래그가 자동 소비되지 않음. 지속 카드와 버림·엑소테크 덱·사용 시점은 판본별 원자 판정 이후 연결.
- 완료 검수:
  - 8개 행동 개별 정상/조건부/금지/취소 검사
  - 개발시설 결합·수송선 영구 사용·점수/트랙·관련 예외 근거
  - 카드 열기/회전/검색만으로 소비/공개 없음
  - 기존 자유 배치/저장 복구와 공존
- 금지/중단 경계: 공식 판정 없이 자유 배치의 결합을 건설 완료로 처리 금지.

### E10 — 주사위·약탈자 공습·전투 (P2/P3/P4 · I3/I4)
- 선행: E06, E07, E09.
- 사용 장면: 활성 지역→공습 대상/참가자→확전·외교 등 공식 단계→주사위 준비/실물 눈 입력 또는 선택 굴림→조준/재굴림→높은 눈 순서 비교→전술 작전·피해·보상/후속. 해당 단계부터 바로 보기.
- 근거/기존 기능: B07-01~09/B15-01~08/B03-01, 약탈자/전술/확장 공식 부록·FAQ; 기존 주사위 명세
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `src/games/andromedas-edge/raider-catalog.mjs`, `src/games/andromedas-edge/physical-table.mjs`, `src/games/andromedas-edge/table.html`, `src/engine/board-world.mjs`, `src/engine/move-presentation.mjs`.
- 구현: 기본판·확장 약탈자 14종 시각 catalog와 실제 카드/규칙 ID/선택 조건 대조(13개 기존 부록 행과 물리 14종 차이는 미확인, 무단 통합 금지). 주사위 RollTransaction은 결과와 연출 분리, 실제 값 직접 입력 우선 지원; 국소 3D 트레이는 기존 별도 실시명세에 따라 구현하되 기능을 기다리게 하지 않는다. 실제 참가자/조준/추가 결과/동률/외교/전술·피해 순서 및 확장 예외 검증. 비용/피해/보상은 실제 대상 위치에. 전체 세계 자동 전투 금지.
- 완료 검수:
  - 주사위 개수/조준/재굴림/정렬 비교/동률/예외 기준별 확인
  - 공습 대상과 활성 지역·특수 약탈자/확장 판정 검증
  - 수동 눈/디지털 굴림 동일 판정, seek/재진입 난수 불변
  - 예시/실제 입력/미확인 상태 구분과 취소/복구
- 금지/중단 경계: 확률 예측이나 실제 3D 충돌을 전체 전투 정확성으로 대체 금지.

### E11 — 진보·이벤트·종료 및 점수 (P4/P5 · I6)
- 선행: E07, E08, E09, E10.
- 사용 장면: 트랙/표식 탭→다음 칸 효과/조건→실제 표식 이동→해당 이벤트 발생 위치·카드·후속→종료 발동/남은 턴→점수 항목별 실제 기물 강조와 필요한 값만 입력.
- 근거/기존 기능: B04-05/B13-01/B14-01/B16/B17-01~03 및 확장별 정정
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `src/games/andromedas-edge/art/main-board-layout.mjs`, `src/games/andromedas-edge/physical-table.mjs`, `src/games/andromedas-edge/component-reference.mjs`, `src/games/andromedas-edge/table.html`.
- 구현: 트랙 인쇄 hit/순서/표식 인스턴스 및 ruleRef. 이벤트 발생과 턴 종료 해결 구분, 중복 발동 방지. 점수 계산은 공식 항목/동점 규칙만, 누락 수치 unknown. 계산기 선택 사용, 전체 게임 로그 요구 금지. 각 항목 결과와 출처를 실제 대응 기물/트랙에서 표시. 확장별 다른 점수/종료 조건 별도.
- 완료 검수:
  - 트랙/이벤트 조건·처리 순서·재진입 중복 방지
  - 종료 발동과 즉시 종료 혼동 없음, 필요한 턴/동점 확인
  - 점수 중간값·미입력·수정·판본 정상/경계/예외
  - 실제 기물에서 점수 근거 확인 및 원위치
- 금지/중단 경계: 누락 값을 0으로 처리하거나 최종 점수 임의 확정 금지.

### E12 — 자료 전체 연결·확장판·상황 질문 전수화 (P5 · I5/I6)
- 선행: E02, E05, E07, E08, E09, E10, E11.
- 사용 장면: 기물·인쇄·검색·도감·FAQ 어디서든 같은 답/관련 예외/출처→필요한 위치 또는 시연. 공개 카드는 판에 없어도 확인, 현재 적용하지 않는 확장도 자료 조회 가능.
- 근거/기존 기능: 기본판+Escalation+Genesis 공식 영문 룰북/부록/FAQ 및 최종 수정; 기존 한글 본문 유지
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `docs/AE_Tabletop_Source_Inventory.json`, `src/games/andromedas-edge/public-reference-index.mjs`, `src/games/andromedas-edge/table-search.mjs`, `src/games/andromedas-edge/component-reference.mjs`, `src/games/andromedas-edge/table.html`.
- 구현: I0의 정적 인벤토리 209 카드/69 구성물/52 기본 아이콘/140 용어/62 도판/17 초기 FAQ/119 직접 규칙 정의 후보와 225 참조 후보는 시작점. 최종 ALL_RULES/runtime/후속 FAQ·용어 branch·판본을 실제 대조 후 원자 매핑 원장 갱신. 공식 규칙 기반 질문 표본, 잘못된 검색 결과/누락/동명 충돌 추적. 모든 콘텐츠 종류는 해당 앞 패키지에 필요한 범위 먼저 이관; E12는 최종 잔여 전수 검사. 검토는 가능/불가/조건부/판정불가 및 확인 근거, 실제 적용 선택. 기존 전문 손실 금지.
- 완료 검수:
  - 최종 원본 기준 규칙/카드/아이콘/용어/FAQ/도판/route의 미매핑·끊긴 링크 0 또는 명시 blocked
  - 기본·확장 분기와 검색 정답/오탐·질문 조건 전수 확인
  - 권한 없는 손패/덱 정보 검색/저장/공유 노출 없음
  - 사용 가능한 기능만 정확한 상태 표기
- 금지/중단 경계: 정적 항목 수로 완성률 계산 금지.

### E13 — 실사용 검증·복구·오프라인·운영 전환 (P5 · I6)
- 선행: E12.
- 사용 장면: 실제 플레이 중 짧은 질문→답→필요한 시연→종료, 네트워크 끊김/화면 숨김/다시 열기/저장 복구. 처음부터 준비 학습 및 진행의 대표 전체 흐름도 확인.
- 근거/기존 기능: 기존 V01~06, UX01~10, 사용자 실제 게임 보조 목적
- 수정·확장 대상(기존 파일, 추가 파일은 필요시 최소화): `src/games/andromedas-edge/table-checkpoint.mjs`, `src/games/andromedas-edge/table.html`, `src/engine/view-bookmarks.mjs`, `scripts/verify-physical-table.mjs`, `.github/workflows/physical-table-regression.yml`.
- 구현: 상태별 저장 schema와 migration, 권한/예시 구분 및 손상·용량·오프라인 오류 복구. 오프라인/PWA는 실제 필요 자산·버전별 캐시/업데이트 및 롤백 검증. 실제 게임 상황의 사용 시간/탭/답 정확도/불필요한 조작/글 가림·시각 이해를 기록. 핵심 기능 먼저 완료된 시험판을 반복 배포하며 운영 canonical은 승인/게이트 전 유지. 사용자 물리 폰 검수 별도.
- 완료 검수:
  - 대표 사용자 시나리오 실측(검색·준비·진행·전투·종료) 및 주요 실패 해결
  - CI 필수 검사 완료 성공, 실제 세로/가로/PC 화면 증거
  - 오프라인·저장 복구·업데이트/롤백·이전 버전 보존 검증
  - 물리 폰 인수검수와 운영 전환 승인 상태 명시
- 금지/중단 경계: 회귀 취소/미실행, 미검증 판본/규칙 또는 미실측 성능을 합격으로 표기 금지.

## 4. 실제 첫 구현과 전달 순서
- 첫 작업 E00은 최신 배포/소스/저장·회귀의 차이를 해소하는 제한된 기준선 확인. 다음 E01 실제 화면/회전/앵커를 구현하고 E02 기물·규칙 즉답, E03 대표 회수 장면까지 하나의 실제 제품 흐름으로 검수. E01~03 완료 시 첫 기능 묶음 시험판(기존 physical-table)에서 사용자 체험 가능. E04~05 다음 묶음, 이후 각 E06~11 행동군 단위로 기능이 실제 쓸 수 있는 상태에서 시험판 반영. E12 전체 자료/확장/검토 누락 검사 및 E13 안정화. 판본별 원문이나 자산이 미확인인 세부만 blocked, 조회 가능한 기능은 독립 제공. 불필요한 전체 선행 연구 금지.
- 단위별 시나리오: 정상/금지/예외/미입력·취소/복귀·시범 격리·회전/핀치·저장/복구, 필요 시 기존 승인 시연 원본 비교. 320/360/390 세로 및 568/800/844 가로, PC 대표 크기/DPR, 실제 브라우저 캡처. 공통 화면 전수 재검사는 E01/E13, 중간 단계는 관련 정상/예외와 대표 기기 및 기존 자동 회귀. 불필요한 반복 검수 금지. CI에서 실제 실행되지 않은 test 존재 시 명시. 별도 폰 실기기 인수검수. 전체 2D 캐시·GPU 임시 메모리와 실제 체감/FPS는 각각 기록(미측정 추정 금지).
- 단계별 기록: workId, task/subtask, baseline HEAD, 변경 파일·blob, 원문·판본·조건, 테스트 시나리오/결과/실패, 캡처·실제 버전, 상태 및 다음 작업. 원장의 state는 planned/in-progress/implemented/verified/blocked; 배포와 사용자 인수검수는 별도 필드. verified는 실행 증거와 완료 조건 충족 때만. 병행 작업 HEAD 충돌 시 재조회/병합. 기능 진행률은 원장 범위/상태로만, 날짜별 일정/완성률 임의 추정 금지.
- 기존 운영 canonical을 바꾸지 않고 기존 시험판에 배포. 배포 manifest/실제 최신 리소스와 동작 확인 후 성공 표기. 핵심 회귀 실패 시 해당 기능 미완료; 다른 챗의 자산/코드 덮어쓰기 금지. 배포 성공과 모든 게임 규칙 검수 완료는 별개.

## 5. 진행 원장
[기계 판독 가능한 작업 큐](research/AE_Immersive_Function_Work_Queue_20261205.json). 이번 단계에서는 14개 패키지를 계획 상태로 등재하며 실제 기능 코드·CI·배포 변경 없음. 기존 일부 구현을 새로 만들지 않고 수용 검수 및 연결에 활용한다. 세부 변경은 기존 권위 문서/사용자 지시와 충돌하면 지시를 우선하여 개정 기록.
