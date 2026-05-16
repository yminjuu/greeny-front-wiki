---
name: wiki-curator
description: 그리니 프론트 위키 컨텐츠 인입 스킬. 마크다운/URL/대화 3가지 입력을 받아 구조화된 위키 엔트리로 변환. curator 에이전트가 호출. 출처 무손실 + 상태 추적(draft→in-progress→stable) + 한국어 우선 + slug 영문 kebab-case를 강제한다.
---

# Wiki Curator Skill — 컨텐츠 인입

curator 에이전트가 사용하는 인입 변환 스킬.

## 입력 모드 3가지

### 1. 마크다운 직접

사용자가 본문 마크다운을 제공:
```
"이 노트 RN/hooks 아래 정리해서 넣어줘:
# useEffect cleanup
..."
```

처리:
1. 본문에서 제목 추출 → `title` frontmatter
2. 첫 한두 문장 → `description`
3. 헤딩 구조 점검 (h1 1개, h2 이상 1개)
4. 코드 블록 언어 태그 확인
5. architect에 경로 제안

### 2. URL

```
"https://reactnative.dev/docs/environment-setup 요약해서 추가해줘"
```

처리:
1. WebFetch로 본문 가져옴
2. 핵심 섹션 5~10개로 한국어 요약
3. 원문 URL을 `sources`에 추가
4. 원문 코드 샘플 보존 (의역 금지)
5. 의역한 부분에 `> 메모:` 주석 명시 (선택)

### 3. 대화 / 구두 설명

```
"오늘 expo router 처음 써봤는데, file-based routing이고 _layout.tsx로
공통 레이아웃을 잡더라. 동적 라우트는 [id].tsx ..."
```

처리:
1. 사용자 발화에서 핵심 사실 추출
2. 카테고리·소제목 후보 작성
3. 빈 부분이 있으면 사용자에게 follow-up 질문
4. 출처가 사용자 본인 경험이므로 `sources`는 비우거나 "본인 경험" 명시

## 프론트매터 표준

```yaml
---
title: <한글 제목>
description: <검색·hover 미리보기에 노출될 한두 문장>
sidebar:
  order: 1                # 선택
sources:                  # URL 인입 시 필수
  - https://reactnative.dev/docs/environment-setup
status: draft
lastUpdated: 2026-05-16
---
```

## slug 작명 규칙

- 영문 kebab-case
- 짧고 검색 친화적 (3단어 이하 권장)
- 카테고리 이름 중복 회피 (`react-native/setup/setup.md` 금지 → `react-native/setup/index.md` 또는 `react-native/setup/overview.md`)

## 변환 로그

`_workspace/02_curator_<slug>.md` 작성:

```markdown
# Curator Log: <slug>

## 입력 모드
URL | 마크다운 | 대화

## 입력 원본
<URL 또는 사용자 메시지 그대로>

## 추출한 출처
- https://...

## 변환 결정
- 카테고리: react-native/setup
- slug: environment
- 상태: draft

## 의역/요약 처리
<원문 → 요약 매핑 메모>
```

## 충돌 처리

- 동일 slug 존재 → architect에게 머지/리네이밍 질의
- 카테고리 미존재 → architect에게 신규 카테고리 생성 요청
- URL 접근 실패 → 사용자에게 본문 복붙 요청 메시지
