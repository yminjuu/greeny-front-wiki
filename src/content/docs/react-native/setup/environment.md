---
title: 개발 환경 셋업
description: React Native 개발 환경 셋업 — Expo vs bare workflow, 필수 도구
sidebar:
  order: 1
lastUpdated: 2026-05-16
---

> **상태**: placeholder (큐레이터가 첫 실 컨텐츠로 교체 예정)

## 왜 이 페이지가 있나요

이 페이지는 새 엔트리가 어떻게 보이는지 보여주기 위한 placeholder
입니다. 큐레이터가 실제 조사 내용을 받으면 이 자리를 채웁니다.

## 표준 엔트리 구조

```markdown
---
title: 한글 제목
description: 한두 문장 설명
sidebar:
  order: 1                # 사이드바 내 순서
sources:                  # (선택) 출처
  - https://reactnative.dev/...
status: draft | in-progress | stable
lastUpdated: 2026-05-16
---

본문 마크다운.

## 섹션

코드 예제:

​```tsx
import { View, Text } from 'react-native';

export const Hello = () => (
  <View>
    <Text>안녕</Text>
  </View>
);
​```
```

## 다음 단계

큐레이터에게 다음과 같이 요청하면 됩니다:

```
"react-native/setup/environment 에 Expo vs bare workflow 비교 정리해줘.
출처는 https://docs.expo.dev/ 와 https://reactnative.dev/ 둘 다 참고."
```
