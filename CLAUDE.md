# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 하네스: 그리니 프론트 위키 (Astro Starlight)

**목표:** 단계적으로 조사·학습한 프론트엔드 지식을 큐레이션해 누적하는 위키 사이트(`greeny-front-wiki.vercel.app`). 5명의 전문 에이전트(architect / curator / writer / builder / qa) 팀으로 컨텐츠 인입·정리·검증·배포를 처리한다.

**트리거:** 위키 컨텐츠 추가/정리·카테고리 재편·사이드바·테마·의존성·Vercel 배포·신규 엔트리·URL 정리·대화 정리·빌드·검증·"다시 실행"·"재실행"·"업데이트"·"수정"·"보완"·"이전 결과 기반"·"결과 개선" 같은 요청 시 `wiki-build-orchestrator` 스킬을 사용한다. 단순 질문(예: "이 컴포넌트 뭐 쓰는거야?")은 직접 응답 가능.

**변경 이력:**

| 날짜 | 변경 내용 | 대상 | 사유 |
|------|----------|------|------|
| 2026-05-16 | 초기 구성 (5 에이전트 + 6 스킬 + 1 오케스트레이터 + Astro Starlight 스캐폴드 + React Native 카테고리 placeholder + Vercel 배포) | 전체 | 그리니 프론트 위키 신규 하네스 구축 |
| 2026-05-16 | 컨텐츠 1차 인입 (11 페이지) — `react-native/libraries/` 카탈로그 + 8 라이브러리 스텁, `react-native/image-processing/resolution-control`, `react-native/distribution/device-restrictions` | 컨텐츠 | 그리니 라이브러리 카탈로그 + 타임랩스 해상도 제어 리서치 + 앱 스토어 기기 제한 리서치. 빌드 PASS (15 페이지) |
| 2026-05-16 | i18n locale=root 패치 | `astro.config.mjs` | `defaultLocale: 'ko'` + `locales: { ko }` 조합이 컨텐츠를 `docs/ko/` 아래에서 찾아 사이드바 autogenerate가 비어버린 버그. 단일 비영어 로케일 표준 `root` 키로 교체 |
| 2026-05-17 | "수동 크롭 + 자동 해상도 통일" 패턴 섹션 추가 | `react-native/image-processing/resolution-control.md` | gesture-handler로 사용자 시각화 + image-manipulator로 실제 크롭+resize를 한 호출로 결합하는 패턴. 화면 px ↔ 원본 px 환산 함정 포함 |

---

## Repository state

이 리포는 **Astro Starlight 위키 사이트**입니다. 단계적으로 누적되는 프론트엔드 지식을 카테고리별로 정리합니다.

- `src/content/docs/` — 모든 위키 엔트리
- `src/content/docs/index.mdx` — 위키 홈
- `src/content/docs/react-native/` — 첫 카테고리 (점진 확장)
- `astro.config.mjs` — Starlight 설정 (사이드바, 소셜, i18n)
- `vercel.json` — Vercel 빌드 설정

## Stack

- Astro 6 + Starlight 0.39
- React/Tailwind 미사용 (Starlight 기본 스타일)
- 패키지 매니저: **pnpm** (lockfile은 pnpm 전용). Node 22 LTS+
- 배포: **Vercel** — `main` 푸시 시 자동 production 배포

## Commands

```bash
pnpm install
pnpm dev        # 로컬 dev (http://localhost:4321)
pnpm build      # → dist/ 정적 자산
pnpm preview    # 빌드 결과 로컬 서빙
```

## Architecture

### 컨텐츠가 곧 라우트

`src/content/docs/<category>/<entry>.md(x)` 파일을 추가하면:
- 자동으로 사이드바에 등장 (`autogenerate` 설정)
- `<site>/<category>/<entry>/` 라우트 생성
- 빌드 시 정적 HTML로 변환

별도의 라우팅 코드는 없습니다.

### MDX vs Markdown

- 인터랙티브 컴포넌트(Aside, Tabs, Steps, Card 등) 필요 → `.mdx`
- 순수 텍스트/코드 블록 → `.md`

### 프론트매터 스키마

```yaml
---
title: <한글 제목>
description: <한두 문장>
sidebar:
  order: <숫자, 선택>
sources:                 # URL 인입 시 필수
  - https://...
status: draft | in-progress | stable
lastUpdated: YYYY-MM-DD
---
```

### 두 가지 작업 모드

**Bootstrap (1회)**: 사이트 골격 + 첫 카테고리 + 배포 → 완료
**Content-flow (상시)**: 새 엔트리/카테고리 추가, 다듬기, 검증

오케스트레이터 스킬이 모드를 자동 분기합니다.

## What not to add

- 별도의 라우팅 코드 (Starlight가 처리)
- React/Vue 컴포넌트 (Starlight 내장 컴포넌트 우선)
- Tailwind (Starlight 기본 토큰 우선, 부족하면 `src/styles/custom.css`)
- 백엔드/DB (정적 위키)
- 환경변수/시크릿 (모든 컨텐츠는 코드에)
