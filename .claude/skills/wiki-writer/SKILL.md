---
name: wiki-writer
description: 그리니 프론트 위키 본문 다듬기 스킬. 큐레이터 초안의 가독성/톤/코드 샘플/MDX 컴포넌트 활용을 정비. writer 에이전트가 호출. 간결·정중·중립 톤 + 코드 직전 1줄 설명 + Aside/Tabs/Steps 능동 활용을 강제한다.
---

# Wiki Writer Skill — 본문 다듬기

writer 에이전트가 사용하는 폴리시 스킬.

## 톤 가이드

| 기준 | 합격 | 불합격 |
|------|------|--------|
| 종결어미 | "~합니다" / "~하세요" | "~해요" / "~함" |
| 인칭 | 객관 / "이 페이지" | "당신" / "우리" 남발 |
| 이모지 | 없음 (단, 상태 표시 `✅` 등은 허용) | 문장마다 이모지 |
| 길이 | 한 문장 60자 이하 권장 | 100자 이상 장문 |
| 주관 표현 | Aside note/tip 분리 | 본문에 섞임 |

## MDX 컴포넌트 활용

`.mdx` 확장자에서 사용 가능:

```mdx
import { Aside, Tabs, TabItem, Steps, Code, LinkCard, Card, CardGrid } from '@astrojs/starlight/components';
```

### 언제 어떤 컴포넌트를 쓰나

| 상황 | 컴포넌트 |
|------|---------|
| 팁/주의/위험 | `<Aside type="tip|caution|danger|note">` |
| 두 방식 비교 (Expo vs bare) | `<Tabs>` + `<TabItem>` |
| 순서가 중요한 절차 | `<Steps>` |
| 관련 페이지 카드 링크 | `<LinkCard>` |
| 카드 그리드 (개요 페이지) | `<CardGrid>` + `<Card>` |

## 코드 샘플 품질

- 언어 태그 필수: ` ```tsx `, ` ```bash `, ` ```json `, ` ```yaml `
- 가장 작은 동작 단위 (import + 본체)
- 코드 직전 1줄 설명: "다음은 X를 Y하는 코드입니다."
- 코드 직후 핵심 라인 해설 (필요 시)

## 다듬기 체크리스트

1. 한 문단이 5줄 이상이면 분할 검토
2. 같은 단어 반복 (3회 이상) → 동의어/구조 변경
3. 인용/링크는 첫 등장 시만 풀 URL, 이후 짧은 텍스트
4. heading 레벨이 점프(h2 → h4)하지 않는지
5. 빈 섹션 / "TBD" 잔존 0건
6. frontmatter `status`를 `in-progress`로 업데이트

## 변경 로그

`_workspace/03_writer_<slug>.md`:

```markdown
# Writer Log: <slug>

## 변경 요약
- 톤 (X곳): "~해요" → "~합니다"
- 코드 (Y곳): 언어 태그 추가, 직전 설명 추가
- 컴포넌트 적용: <Aside type="tip"> 도입 N곳
- 구조: h3 추가 / 단락 분리 M곳

## 결정 사유 메모
<왜 이 컴포넌트를 썼는지, 왜 잘랐는지>
```
