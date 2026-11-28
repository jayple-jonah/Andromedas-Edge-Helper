# 통합 용어 개발 1차 — 2026-11-28

- 기준 main dd3c7c667fd1d5042392374e06d2f39cbfffd719, src/index.html blob bf789b211c084654d7a7925572ca411e6b5f058b, 운영 v0.9.44 / Pages 106610ce-47fc-44da-b6de-c09e1dfb68e3 성공 확인.
- 개발 브랜치 glossary-search-foundation-v0944. 기존 main, 운영 앱, 이미지, Worker 수정 없음.
- 종합 설계 rev34 및 AE_Glossary_Search_Inline_Popup_Master_Plan_20261128.md 적용. 단계 1~2 일부 및 단계 3 독립 엔진 선행 구현. 앱 통합 전에 의미·근거·팝업 경로 원장을 완료한다.

## 실제 후보 원장
- 아이콘 52종, 기존 별칭 102건, 구성물 69종. 구성물 갤러리 ID 누락 0, 신규 독립 용어 수 미확정.
- 정규화된 검색 키 292개, 여러 후보에 연결되는 키 25개. 충돌은 오답 확정 수가 아니라 의미·분류 대조 대상. 동일 의미의 구성물과 아이콘은 하나의 용어에 연결하고 다른 개념은 별도 항목으로 유지한다.

- 이벤트표식: I01-13 이벤트트랙 전진 / event-marker 이벤트 표식
- eventmarker: I01-13 이벤트트랙 전진 / event-marker 이벤트 표식
- 이벤트카드: I01-14 이벤트 카드 / event 이벤트 카드
- 관측소: I01-20 관측소 / obs 관측소
- observatory: I01-20 관측소 / obs 관측소
- 공장: I01-21 공장 / factory 공장
- factory: I01-21 공장 / factory 공장
- 우주항: I01-22 우주항 / spaceport 우주항
- spaceport: I01-22 우주항 / spaceport 우주항
- 발견토큰: I01-23 발견 토큰 / discovery 발견 토큰
- 패권토큰: I01-24 패권 토큰 / supremacy 패권 토큰
- 개발카드: I01-31 개발 카드 앞면 / I01-32 개발 카드 뒷면
- 지도자: I01-38 지도자 / leader 지도자
- 전투주사위: I01-39 개발시설 전투 보너스 / I01-42 전투 주사위 +1
- 오벨리스크: I01-43 오벨리스크 / obelisk 오벨리스크
- obelisk: I01-43 오벨리스크 / obelisk 오벨리스크
- 도시: I01-44 도시 / city 도시
- city: I01-44 도시 / city 도시
- 네더보이드: I01-48 네더보이드 / e-nethervoid 네더보이드
- nethervoid: I01-48 네더보이드 / e-nethervoid 네더보이드
- leaders: leader 지도자 / g-leader 추가 지도자
- factioncards: faction 세력 카드 / g-faction 신규 세력 카드
- 개발능력카드: development-card 개발 능력 카드 / g-dev 개발 능력 카드
- developmentabilitycards: development-card 개발 능력 카드 / g-dev 개발 능력 카드
- 세력함선업그레이드: upgrade-faction 세력 함선 업그레이드 / g-upgrade 세력 함선 업그레이드

## 독립 검색 엔진
- src/glossary-search.mjs: 대표명/영문/별칭 정확 일치 우선, 명칭 부분 일치 제한, ID 중복 방지, 기호 보존, 명시적 관련 분리, 본문 별도 검색, 미사용 항목 조회 지원(검색에서 active 제외 조건을 두지 않음).
- scripts/test-glossary-search.mjs: 합성 테스트 24건 통과(동일 함수를 JS 실행 환경에서 검사). 실제 앱 전체 데이터 역검색 및 브라우저 검수는 미실시.
- 후보 별칭은 원문/문맥 확인 전 그대로 일괄 사용 금지. 예: 이벤트트랙 전진과 이벤트 표식, 개발시설 전투 보너스와 전투 주사위 +1 구분.

## 다음 작업
1. 실행 시점 ALL_RULES 실제 433개 및 209개 부록, 개별 팝업, FAQ, 화면 경로 전수 목록 추출. 런타임 데이터와 정적 원장을 대조.
2. 기존 121개 아이콘/구성물 후보의 충돌 및 규칙 연결 정밀 검수, 독립 termId 확정 및 별칭 원문 근거 대조.
3. 공통 검색·목록·팝업 렌더 연동 및 발사/지역 활성화 표본 검수. 기존 app의 src/index.html, 서비스워커 및 운영 변경은 사용자 배포 요청/승인 범위와 별도 처리.

## 제한
컨테이너에서 GitHub clone 시 DNS 실패. GitHub 커넥터로 소스 조회·브랜치 생성·파일 저장 성공. 실제 앱 브라우저 실행/오프라인, 원문 대조, 표본 페이지 및 전체 페이지 본문 용어 연결은 아직 수행하지 않음. 미완료를 완료로 보고하지 않음.
