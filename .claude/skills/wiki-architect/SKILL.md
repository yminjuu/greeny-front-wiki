---
name: wiki-architect
description: 그리니 프론트 위키 IA/Taxonomy 설계 스킬. 카테고리 트리, 사이드바 규칙, 프론트매터 스키마, 크로스링크 규약을 결정. architect 에이전트가 호출. 컨텐츠 누적에 따라 카테고리 점진 확장 + 슬러그 안정성 + 사이드바 자동생성 우선을 강제한다.
---

# Wiki Architect Skill — IA / Taxonomy

architect 에이전트가 사용하는 도메인 지식 스킬.

## 카테고리 트리 룰

1. **2뎁스로 시작** — `<category>/<entry>.md`
2. **5개 이상 누적 시 3뎁스로 분기** — `<category>/<subcategory>/<entry>.md`
3. **빈 카테고리 금지** — 첫 컨텐츠가 들어올 때 비로소 생성
4. **카테고리 명 규칙** — kebab-case 영문, 단수형 우선 (`react-native`, `css`)

## 사이드바 규칙

`astro.config.mjs`의 `sidebar` 배열:

```js
sidebar: [
  {
    label: 'React Native',           // 한글 또는 공식 영문 표기
    autogenerate: { directory: 'react-native' },  // 우선
  },
  // 수동 정렬이 필요한 항목만 items: [...] 명시
],
```

**원칙**: `autogenerate` 우선. 순서 강제는 엔트리 frontmatter의 `sidebar.order`로.

## 프론트매터 스키마

모든 엔트리:

```yaml
---
title: <한글 제목>
description: <한두 문장>
sidebar:
  order: <숫자 선택>
sources:                 # URL 기반 엔트리 필수
  - https://...
status: draft | in-progress | stable
lastUpdated: YYYY-MM-DD
---
```

스키마 변경 시 모든 기존 엔트리 마이그레이션 작업을 TaskCreate로 만든다.

## 크로스링크 규약

- **같은 카테고리**: 상대경로 `./other-entry/`
- **다른 카테고리**: 절대경로 `/react-native/setup/environment/`
- **외부 링크**: 그냥 `https://...`, Starlight가 자동으로 외부 표시
- 모든 내부 링크는 끝에 `/` 붙임 (Astro trailing slash 기본값과 맞춤)

## 작업 흐름

1. 큐레이터가 신규 엔트리 경로 제안 받음 → 기존 트리와 충돌 검사
2. 충돌 시 대안 경로 2개 회신
3. 신규 카테고리 필요 → `astro.config.mjs` sidebar 항목 추가
4. 핸드오프 문서 `_workspace/01_architect_handoff.md` 갱신

## 핸드오프 문서 템플릿

```markdown
# Architect Handoff

## 카테고리 트리 (현재)
- react-native/
  - overview.mdx
  - setup/

## 사이드바 결정
- autogenerate 사용
- 수동 정렬: 없음

## 프론트매터 스키마 버전
v1 (2026-05-16)

## 변경 이력
| 날짜 | 변경 | 사유 |
|------|------|------|
| 2026-05-16 | 초기 | - |
```
