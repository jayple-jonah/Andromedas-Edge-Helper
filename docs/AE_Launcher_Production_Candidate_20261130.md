# 운영 전환 후보 및 복구 절차 (17차)

> **역사 기록 전용:** 스마트폰형 런처의 당시 구현·검증·배포 및 저장 호환 기록. 신규 제품 UI/다음 작업의 지시가 아니다. **현행 신규 기능의 단일 기준:** [종합 기능 설계 v1.3](https://github.com/jayple-jonah/Board-Game-Helper/blob/main/docs/BGH_Practical_Helper_Function_Master_20261203.md), [상세 구현 명세](https://github.com/jayple-jonah/Board-Game-Helper/blob/main/docs/BGH_Tabletop_Interaction_Spec.md). 실물 게임판 상시, 행동·효과 중심, 대상 연결 안내. 기존 자료·규칙·승인 시연·소스·운영 보호. 과거 스마트폰형 런처와 고정 설명창/자동 반복의 배치·동작 지시는 신규 UI에 적용하지 않는다.
상태: 시험판만 배포. 운영 Pages 변경 금지. 실제 기기 검수 전 운영 전환하지 않는다.

## 확인된 운영 기준
- 주소: https://andromedas-edge-helper.pages.dev/
- Pages canonical deployment: 3e67c9e2-0f5b-426f-9d7d-068540c9512e
- AE_SOURCE: andromedas-edge-helper-source-v0946 (production)
- 기존 설치 manifest id /, start_url /, scope /, standalone, 앱 이름 및 4개 아이콘 경로 유지.
- 규칙 문서의 ae-config, 홈 배치 ae.launcher.preview.v1 및 .page/.beforeImport 유지. 출처가 다른 시험판과 운영 앱은 파일 백업·복원으로만 배치 이전.

## 전환 후보
- '/'는 런처, '/index.html'은 원래 규칙 문서(직접 접속 및 긴급 대체 진입). '/#B08-01' 같은 기존 공유 경로는 런처에서 해당 규칙 열기. 공유 프래그먼트는 홈 복귀 시 반복 진입 방지를 위해 한 번 소비하고, 규칙 별도 창 링크는 '/index.html#규칙ID' 유지.
- OG 및 Twitter 메타데이터와 기존 share-card-v2.jpg 유지. 시험 서버는 호스트만 시험 주소로 바꾸고 noindex 유지. 실제 카카오톡 캐시/미리보기 앱은 별도 확인.
- 운영 매니페스트 원본 유지. 시험 매니페스트의 이름은 시험판 구분용.
- 운영 전환 전에 별도 운영 후보 서비스 워커 작성: 운영 기존 ae-helper-* 이미지 캐시에서 동일 출처의 검증된 이미지 응답만 승계, 이전 캐시를 즉시 삭제하지 않는다. 시험판 캐시를 운영으로 자동 전송하지 않는다. 루트와 규칙 응답을 별도 키로 저장. HTML과 JS/CSS 버전 일치 확인, 기존 규칙 내부 SW 등록과 범위 충돌 점검.
- 현재 운영 Pages 실제 라우터 소스와 배포 파이프라인 확보 및 후보 분리 배포 이후, 기존 운영 소스 서비스에 대한 읽기 전용 프록시와 신설 런처를 원자적으로 연결. 시험 Worker를 그대로 운영에 덮어쓰지 않는다.

## 복구 계획
1. 변경 직전 Pages canonical deployment ID, 바인딩, 기존 설치 매니페스트와 SW 버전 재확인. 동시 작업의 최신 규칙 소스 보존.
2. 후보의 홈/직접 규칙/공유 링크/설정·배치·설치·오프라인·업데이트 검수 중 하나라도 실패하면 운영 전환하지 않는다.
3. 운영 전환 뒤 심각한 오류 발생 시 기존 Pages 배포 및 기존 AE_SOURCE 바인딩으로 복귀. 기존 주소 유지, 사용자 localStorage 삭제 금지.
4. 설치 기기에 남은 런처 SW는 서버 롤백만으로 즉시 복구된다고 가정하지 않는다. 원래 규칙 문서를 제공하는 복구용 SW를 별도 검증하고 같은 /sw.js 경로에 공급, 루트 문서 갱신 및 제어 전환을 확인한다. 복구 SW는 사용자 저장소를 삭제하지 않고 런처 캐시만 안전하게 무효화한다.
5. 직접 규칙 URL /index.html 확인, 공유 이미지·기존 설정·기존 설치 ID 확인. 실제 설치 업데이트/오프라인/복구 검수 결과를 기록한 뒤 전환 완료 판단.

## 18차 구현
- `scripts/build-delegated.mjs`의 Pages wrapper 및 `src/worker-router.js` 확인. `src/launcher/candidate-router.js`는 기존 AE_SOURCE 전체 경로를 위임하는 후보 래퍼(시험용 noindex). `production-candidate-sw.js` / `recovery-sw.js`는 서로 분리. 복구 SW는 기존 규칙 문서 검증에 실패하면 설치하지 않는다. 실제 운영 전환 전 후보 origin/기존 운영 SW/설치 기기 테스트와 실제 배포 검증 필수.

## 19차 추가 안전 조건
- `scripts/build-launcher-candidate.mjs launcher|recovery`는 후보 코드 조립만 수행한다. 기존 Pages 래퍼/바인딩 변경은 수행하지 않는다. 운영 배포 전 noindex 정책 및 OG 호스트 처리 재검토.
- 동일 시험 출처의 전환 검수는 `src/launcher/transition-test-router.js`를 별도 Worker에 조립하여 진행. 브라우저별 쿠키는 전환 시험 전용이며 운영 라우터에는 포함하지 않는다. 이전 SW에서 새 SW로 교체하고 동일 localStorage 및 기존 이미지 캐시를 확인한다.
