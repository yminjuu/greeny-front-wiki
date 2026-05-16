---
name: wiki-qa
description: 그리니 프론트 위키 통합 검증 스킬. pnpm build 통과, MDX 컴파일, 깨진 링크 0건, 사이드바 누락, 프론트매터 스키마, 코드 블록 언어 태그, 톤 가이드, 페이지 제목 중복, 배포 스모크 등 10항목 매트릭스로 검증. qa 에이전트가 호출.
---

# Wiki QA Skill — 통합 검증

qa 에이전트가 사용하는 검증 스킬.

## 10항목 검증 매트릭스

| # | 항목 | 자동/수동 | 합격 기준 |
|---|------|----------|----------|
| 1 | `pnpm build` 통과 | 자동 | exit 0 |
| 2 | MDX 컴파일 | 자동 | 모든 .mdx 오류 0건 |
| 3 | 깨진 내부 링크 | 자동 | grep 기반 검사 |
| 4 | 사이드바 누락 | 자동 | docs/ 하위 모든 파일이 사이드바에 노출 |
| 5 | 프론트매터 필수키 | 자동 | title/description 누락 0건 |
| 6 | 프론트매터 스키마 | 자동 | status/sources/lastUpdated 형식 |
| 7 | 코드 블록 언어 태그 | 자동 | 모든 ``` 다음에 언어 |
| 8 | 한국어 톤 | 수동 | 과한 이모지/구어체 0건 |
| 9 | 페이지 제목 중복 | 자동 | 카테고리 내 title 중복 0건 |
| 10 | 배포 스모크 | 수동 | preview URL 200 |

## 자동 검증 명령

### 1. 빌드 + MDX 컴파일

```bash
pnpm build 2>&1 | tee /tmp/qa-build.log
echo "exit: $?"
```

### 3. 깨진 내부 링크

```bash
# 모든 마크다운에서 (../...) 와 (/...) 추출 후 실제 파일 존재 확인
find src/content/docs -name '*.md' -o -name '*.mdx' \
  | xargs grep -oE '\]\([^)]+\)' \
  | grep -v 'http' | sort -u
```

### 5, 6. 프론트매터 검증

```bash
# 모든 엔트리에 title/description 존재 확인
for f in $(find src/content/docs -name '*.md' -o -name '*.mdx'); do
  if ! grep -q '^title:' "$f"; then echo "MISSING title: $f"; fi
  if ! grep -q '^description:' "$f"; then echo "MISSING description: $f"; fi
done
```

### 7. 코드 블록 언어 태그

```bash
# ``` 다음에 언어 없는 경우 탐지
grep -nE '^```$' src/content/docs/**/*.md*
```

### 9. 제목 중복

```bash
grep -h '^title:' src/content/docs/**/*.md* | sort | uniq -c | sort -rn | awk '$1 > 1'
```

## 보고서 템플릿

`_workspace/05_qa_report.md`:

```markdown
# QA Report — <날짜>

## FINAL: Yes | No

## 매트릭스
| # | 항목 | 결과 | 결함 |
|---|------|------|------|
| 1 | pnpm build | ✅ PASS | - |
| 2 | MDX 컴파일 | ✅ PASS | - |
| 3 | 깨진 링크 | ⚠️ 1건 | react-native/overview.mdx:42 |
| ... |

## 결함 (심각도)
- 🔴 blocker: <0건>
- 🟠 major: <N건>
- 🟡 minor: <N건>

## 권장 액션
- writer: react-native/overview.mdx 깨진 링크 수정
```

## 결함 라우팅

| 결함 유형 | 담당 에이전트 |
|----------|--------------|
| 빌드 오류 (의존성) | builder |
| MDX 문법 | writer |
| 깨진 링크 | writer 또는 curator |
| 사이드바 누락 | architect |
| 프론트매터 누락 | curator |
| 톤 위반 | writer |

## 재실행 정책

- 1차 실패 → 담당자에 1회 수정 요청
- 2차 실패 → 결함 그대로 두고 보고서에 명시, 사용자 컨펌
