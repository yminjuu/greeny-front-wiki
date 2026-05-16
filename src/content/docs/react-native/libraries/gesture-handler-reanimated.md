---
title: react-native-gesture-handler + reanimated
description: 그리니 수동 정렬 UI 표준 스택. 드래그/회전/핀치 등 제스처 + 60fps 애니메이션. Worklets 기반으로 JS 쓰레드 부담 없음.
sidebar:
  order: 50
sources:
  - https://docs.swmansion.com/react-native-gesture-handler/
  - https://docs.swmansion.com/react-native-reanimated/
status: in-progress
lastUpdated: 2026-05-16
---

> **Tier**: MVP · **분류**: 제스처 / 애니메이션

## 무엇인가

**gesture-handler**는 네이티브 쓰레드에서 동작하는 제스처 시스템입니다.
RN 기본 `PanResponder`보다 정확하고 빠르며, 동시 제스처(예: 핀치+회전)를
조합할 수 있습니다.

**reanimated** v3+는 워클릿 기반 애니메이션 라이브러리입니다. 애니메이션
로직이 UI 쓰레드에서 실행돼 JS 쓰레드 정체 시에도 60fps를 유지합니다.

두 라이브러리는 Software Mansion 같은 팀에서 만들고 함께 사용하는 것이
표준 패턴입니다.

## 그리니에서의 역할

- **사진 수동 정렬 UI**: 이전 프레임과 현재 프레임을 겹쳐 놓고 사용자가
  드래그/회전/핀치로 위치를 맞추는 화면
- **부드러운 진입/퇴장**: 화면 전환 애니메이션, 시트 슬라이드 등

## 핵심 사용 흐름

```tsx
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle } from 'react-native-reanimated';

export const AlignmentTool = () => {
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  const pan = Gesture.Pan().onChange((e) => {
    x.value += e.changeX;
    y.value += e.changeY;
  });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.Image source={prevFrame} style={[{ opacity: 0.5 }, style]} />
    </GestureDetector>
  );
};
```

## 의존성 주의

- Reanimated은 Babel 플러그인 설정 필요 (`react-native-reanimated/plugin`)
- gesture-handler는 root component를 `GestureHandlerRootView`로 감싸야 함

## 대안

- 기본 `PanResponder` + `Animated` — 간단한 경우만 권장. 60fps 보장 어려움.

## 출처

- [Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/)
- [Reanimated](https://docs.swmansion.com/react-native-reanimated/)
