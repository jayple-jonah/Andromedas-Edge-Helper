---
name: physical-component-design
description: 안드로메다 엣지 및 보드게임 실물 구성물 제작·그리기·디자인·개선·검수·등재·HTML/SVG/CSS 구현과 해당 작업의 계속 진행에 사용한다. 함선, 약탈자, 지역 타일, 카드, 토큰, 보드, 정거장, 주사위, 트랙 등. 단순 규칙 질문·독립 이미지 생성은 제외한다.
---

# 공통 실물 구성물 제작 스킬 — AE 연결

이 파일은 중앙 스킬의 진입점이며 별도 품질 기준이 아니다.

1. 현재 HEAD와 AGENTS.md를 확인한다. 중앙 원격 main SHA를 별도로 확인하고 같은 커밋의 스킬·가이드·프로필·검사기를 읽는다. 중앙 체크아웃에서 `node .agents/skills/physical-component-design/scripts/check-skill-entry.mjs --expected-head <독립 확인한 main SHA>`로 일관성을 확인한다. 커넥터 전용 환경은 동일 SHA의 실제 파일 내용과 blob을 확인하고 CLI 미실행을 기록한다. 원격 확인 없이 최신이라고 단정하지 않는다. 반드시 중앙 저장소 jayple-jonah/Board-Game-Helper의 최신 main에 있는 [.agents/skills/physical-component-design/SKILL.md](https://github.com/jayple-jonah/Board-Game-Helper/blob/main/.agents/skills/physical-component-design/SKILL.md) 및 [제작 가이드](https://github.com/jayple-jonah/Board-Game-Helper/blob/main/.agents/skills/physical-component-design/references/production-guide.md)를 실제 읽고 그 안의 최신 문서·연구·검수·실물 원본 경로를 따른다. 링크 제목만 읽거나 오래된 대화 기억에 의존하지 않는다.
2. 실물 게임판 작업의 정본 및 신규 제작물 저장 위치는 이 AE 저장소이다(2026-12-08 사용자 확정). 이 저장소의 src/games/andromedas-edge/table.html, physical-table.mjs, physical-art.mjs, world-package.mjs, art/ 를 직접 제작·수정한다. 중앙의 동일 경로는 임시 표시본 및 과거 대조용이다. 2026-12-08 이관 원장 docs/research/AE_Physical_Repository_Migration_20261208.json의 blob과 고정 공통 엔진 의존성을 확인한다. 중앙 공통 엔진 및 제작 기준은 재사용하되 AE 전용 산출물을 중앙에만 저장하지 않는다. 이관 중 기존 운영과 승인 자산을 보존한다. AE 규칙 헬퍼/기존 발사·회수 시연을 수정하는 요청이면 이 저장소의 src/launcher 및 해당 규칙 소스를 사용한다. 최신 작업 원장으로 실제 대상과 배포 범위를 확인한다.
3. 승인 함선 기준은 이 저장소 assets/design-masters/AE_ship_vectors_20261203.svg, blob b2065bf52980355aa22b764c4ff13ce7f89eca02. 중앙 master와 동일. 사용자 승인 자산·규칙·배치·시간축·기존 운영 보호. 실물 원본을 개별 확인하고 대표 1종의 원본-실제 렌더 대조 합격 뒤 나머지를 개별 제작. 모든 노출 글자 한글. 실제 시각·규칙·회귀 검수, 실패 수정, 후보 분리, 기존 시험판/운영 검증, 원장 기록까지 수행한다.
4. 중앙 유형별 프로필 선택과 대표 자원 v9 통합 회귀는 중앙 저장소 작업 디렉터리에서 실행한다. 신규 형상/문양의 실제 대상 자산에 대한 추적 및 개별 품질 검사는 대상 작업 디렉터리와 실제 원본 기준으로 실행한다. AE 저장소만 수정하는 경우 중앙 저장소에서 최신 scripts/check-quality.mjs 및 필요한 check-source-trace.mjs를 읽어 동일 검사를 실행할 수 있게 임시 파일로 가져오고 AE 저장소 루트에서 실행한다. 코드 확인 후 실행하고 중앙 사본과의 차이를 만들지 않는다. 실제 원본·렌더 미확보는 후보/차단으로 남기며 완료 주장 금지. 중앙 접근 실패 시 가능한 접근 경로를 시도한 뒤 차단 사유를 기록한다.
5. 기술 선택과 품질 검사 기록은 중앙 가이드가 단일 기준이다. 대상 HEAD·중앙 HEAD·가이드 버전·선택 프로필·관련 원장·접근 제한을 간단히 남긴다. 자동 스킬 선택이 안 되면 직접 읽고 동일 공정 적용. 기존 기능의 '계속'을 구성물 제작으로 임의 변경하지 않는다. 기술을 무조건 탑재하거나 새 연구실을 만들지 않는다. 사용자에게 긴 지시/반복 승인을 요구하지 않는다.
