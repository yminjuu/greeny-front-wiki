---
name: wiki-builder
description: 그리니 프론트 위키 인프라 스킬. Astro Starlight 설정, Vercel 배포, GitHub 워크플로우, 테마/플러그인, 의존성 업데이트. builder 에이전트가 호출. 공식 가이드 우선 + 최소 의존성 + 빌드 통과 후 커밋 + 시크릿 보호를 강제한다.
---

# Wiki Builder Skill — 인프라

builder 에이전트가 사용하는 인프라 운영 스킬.

## 핵심 파일

| 파일 | 역할 |
|------|------|
| `astro.config.mjs` | Starlight 설정 (사이드바 외 전체) |
| `package.json` | 의존성, 스크립트 |
| `vercel.json` | Vercel 빌드 명령, 출력 디렉토리 |
| `.github/workflows/*.yml` | GitHub Actions (필요 시) |
| `src/styles/custom.css` | 커스텀 스타일 (선택) |

## Astro Starlight 표준 설정

```js
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://greeny-front-wiki.vercel.app',
  integrations: [
    starlight({
      title: 'Greeny Front Wiki',
      description: '...',
      defaultLocale: 'ko',
      locales: { ko: { label: '한국어', lang: 'ko' } },
      social: [{ icon: 'github', label: 'GitHub', href: '...' }],
      lastUpdated: true,
      pagination: true,
      sidebar: [/* architect가 관리 */],
    }),
  ],
});
```

## Vercel 배포

`vercel.json` (선택, 명시 시 우선):

```json
{
  "framework": "astro",
  "buildCommand": "pnpm build",
  "outputDirectory": "dist",
  "installCommand": "pnpm install"
}
```

연결 절차:
1. `gh repo create <name> --public --source=. --remote=origin --push`
2. Vercel 대시보드에서 GitHub 리포 import (또는 `vercel` CLI)
3. 자동 감지된 framework: Astro
4. `main` 브랜치 → production, 그 외 → preview

## 의존성 추가 시 체크리스트

1. 공식 Starlight 플러그인이 있는지 먼저 확인 (`@astrojs/starlight-...`)
2. 번들 사이즈 영향 평가
3. peer dependency 충돌 검사
4. 추가 후 `pnpm build` 통과 확인
5. qa에 검증 요청

## 흔히 추가하는 플러그인

| 목적 | 패키지 |
|------|--------|
| 사이트 검색 강화 | Starlight 기본 검색 → 부족 시 Pagefind/Algolia |
| 이미지 최적화 | Astro 기본 `<Image>` |
| OG 이미지 자동 | `@astrojs/og` 또는 starlight-og |
| 다국어 | Starlight 내장 i18n |

추가는 사용자 컨펌 필수.

## 빌드 검증

```bash
pnpm install
pnpm build       # exit 0 + dist/ 생성
pnpm preview     # 로컬에서 dist/ 서빙
```

## 시크릿 / 환경변수

- 코드/리포에 절대 커밋 금지
- Vercel 환경변수로만 등록
- `.env` 는 `.gitignore`에 포함

## 핸드오프 문서

`_workspace/04_builder_handoff.md`:

```markdown
# Builder Handoff

## 현재 스택
- Astro 6.3.1
- Starlight 0.39.2
- pnpm 10.x, Node 22 LTS

## 배포
- 호스트: Vercel
- 프로덕션 URL: https://...
- main → auto deploy

## 의존성 변경 이력
| 날짜 | 추가/제거 | 패키지 | 사유 |

## 결정 메모
<왜 X 플러그인을 선택/거절했는지>
```
