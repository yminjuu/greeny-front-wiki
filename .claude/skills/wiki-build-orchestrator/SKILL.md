---
name: wiki-build-orchestrator
description: 그리니 프론트 위키(Astro Starlight) 빌드/수정/검증/배포를 5 에이전트 팀(architect/curator/writer/builder/qa)으로 파이프라인 오케스트레이션. 위키 컨텐츠 추가/정리·카테고리 재편·사이드바·테마·의존성·Vercel 배포·신규 엔트리·URL 정리·대화 정리·도감·정리·재실행·업데이트·수정·보완·이전 결과 기반·결과 개선 요청 시 반드시 이 스킬을 사용한다. 단순 질문은 직접 응답 가능.
---

# 그리니 프론트 위키 빌드 오케스트레이터

## 트리거 키워드

- **컨텐츠 인입**: "엔트리 추가", "이거 정리해줘", "이 URL 요약", "RN/...에 추가", "노트 정리", "조사한 거 올려줘"
- **재편**: "카테고리 합쳐", "이 폴더로 옮겨", "사이드바 정리"
- **인프라**: "테마 바꿔", "검색 켜자", "도메인 연결", "Vercel 설정"
- **검증**: "빌드 확인", "QA 돌려", "링크 깨졌나"
- **후속 작업**: "다시 실행", "재실행", "업데이트", "수정", "보완", "이전 결과 기반", "결과 개선"

## 실행 모드

### Bootstrap 모드 (최초 1회)
초기 사이트 구축. architect → builder → qa 순서. 컨텐츠 비어있음 → 카테고리 골격 + 사이트 배포까지.

### Content-flow 모드 (상시)
신규 엔트리 추가 / 기존 갱신. curator → architect(경로 확정) → writer(폴리시) → qa.

### Infra 모드 (간헐)
사이트 설정 변경. builder → qa.

## Phase 0: 컨텍스트 확인 (필수 첫 단계)

매 실행 시작 시 다음을 확인:

1. `_workspace/` 디렉토리 존재 여부
2. 직전 산출물 파일들(`01_architect_handoff.md`, `04_builder_handoff.md` 등)
3. 사용자 요청 유형 (인입 / 재편 / 인프라 / 검증)

분기:
- `_workspace/` 미존재 + Bootstrap 요청 → **초기 실행**
- `_workspace/` 존재 + 부분 수정 요청 → **부분 재실행** (해당 에이전트만 호출)
- `_workspace/` 존재 + 새 입력 → **새 실행** (기존 `_workspace`를 `_workspace_prev_<날짜>/`로 이동)

## Phase 1: 도메인 분석

사용자 입력을 파싱:
- 입력 형태: 마크다운/URL/대화/구두 설명/기타
- 카테고리 힌트: 사용자가 명시한 경로 (`react-native/setup/...`)
- 작업 범위: 신규 엔트리 1개 / 다수 엔트리 / 카테고리 재편 / 인프라 변경

## Phase 2: 팀 구성 및 작업 할당

**실행 모드: 에이전트 팀**

`TeamCreate`로 모드별 팀 구성:

- **Bootstrap**: architect + builder + qa (3인)
- **Content-flow**: architect + curator + writer + qa (4인)
- **Infra**: builder + qa (2인)

`TaskCreate`로 작업 의존성 명시. 팀원은 SendMessage로 자체 조율.

## Phase 3: 실행

### Content-flow 표준 파이프라인

1. **curator** — 입력 수신 → 본문 변환 + frontmatter 초안 + 추천 경로 → architect에게 경로 확정 요청
2. **architect** — 경로 검토, 카테고리 트리 갱신 필요 시 사이드바 수정 → curator에 확정 경로 회신
3. **curator** — 최종 경로에 파일 저장 → writer에게 폴리시 요청
4. **writer** — 톤·코드 샘플·MDX 컴포넌트 다듬기 → qa에게 검증 요청
5. **qa** — 10항목 매트릭스 검증 → FINAL = Yes/No
   - No → 결함 담당자에게 수정 요청 → 1회 재시도
   - Yes → 사용자에게 보고

### Bootstrap 파이프라인

1. **architect** — 초기 카테고리 트리 + 프론트매터 스키마 설계
2. **builder** — Starlight 설정, Vercel 연결, git+gh repo
3. **qa** — 빌드 + 배포 스모크 검증

## Phase 4: 결과 보고

사용자에게 다음을 보고:
- 변경 파일 리스트
- 사이드바 변경 (있다면)
- QA 매트릭스 요약
- 다음 액션 (있다면)
- 배포 URL (변경 발생 시)

## Phase 5: CLAUDE.md 변경 이력 갱신

변경 사항을 `CLAUDE.md`의 "변경 이력" 테이블에 한 줄 추가:

```markdown
| 2026-MM-DD | <변경 내용> | <대상 파일/카테고리> | <사유> |
```

## 에러 핸들링

| 상황 | 대응 |
|------|------|
| URL fetch 실패 | curator가 사용자에게 본문 복붙 요청 |
| 빌드 실패 | qa가 stack trace를 builder/writer에게 라우팅 |
| 사이드바 누락 | architect 재호출 |
| 동일 에이전트 2회 연속 실패 | 결함 그대로 두고 사용자 컨펌 요청 |

## 데이터 전달 프로토콜

- **메시지**: 팀원 간 실시간 조율 (경로 확정, 폴리시 완료 등)
- **태스크**: 작업 의존성/진행상황 추적
- **파일**: 모든 산출물은 `_workspace/<phase>_<agent>_<artifact>.<ext>`
  - 예: `_workspace/02_curator_setup-environment.md`

## 테스트 시나리오

### 정상: 신규 URL 1개 인입
- 입력: "https://reactnative.dev/docs/environment-setup 정리해서 RN/setup 아래 추가해줘"
- 기대: curator(URL fetch + 요약) → architect(경로 confirm) → writer(다듬기) → qa(PASS)
- 산출물: `src/content/docs/react-native/setup/environment-setup.md`, `_workspace/02~05_*.md`

### 에러: URL 접근 실패
- 입력: 사이트가 404 반환
- 기대: curator가 에러 보고 + 사용자에게 본문 복붙 요청 메시지

## 후속 작업 지원

"다시 실행", "수정", "보완" 등 후속 표현 모두 이 스킬이 받는다. Phase 0에서 기존 `_workspace/` 존재 시 부분/새 실행을 자동 분기한다.
