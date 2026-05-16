---
title: react-native-vision-camera v5
description: 그리니 Phase 2 카메라. Frame Processor + Worklets/JSI로 실시간 프레임에 AI 추론 적용 가능한 고성능 카메라.
sidebar:
  order: 30
sources:
  - https://react-native-vision-camera.com/
  - https://react-native-vision-camera.com/docs/guides/frame-processors
status: in-progress
lastUpdated: 2026-05-16
---

> **Tier**: Phase 2 · **분류**: 카메라

## 무엇인가

`react-native-vision-camera`는 RN 진영의 고성능 카메라 라이브러리입니다.
**Frame Processor**라는 워클릿(JSI 기반)을 통해 매 프레임을 JS 쓰레드를
거치지 않고 처리할 수 있어, 실시간 AI 추론·검출에 적합합니다.
react-native-worklets-core와 함께 사용.

## 그리니에서의 역할

- Phase 2: **실시간 식물 정렬 가이드** (전 프레임과 비교해 카메라가
  올바른 각도/거리인지 안내)
- Phase 2: **자동 식물 인식** — 프레임에 식물이 있는지 실시간 추론

## 핵심 사용 흐름

```tsx
import { Camera, useCameraDevice, useFrameProcessor } from 'react-native-vision-camera';

export const AutoAlignCamera = () => {
  const device = useCameraDevice('back');

  const frameProcessor = useFrameProcessor((frame) => {
    'worklet';
    // 매 프레임이 여기로 — JS 쓰레드 건너뜀
    // 예: tflite 모델로 식물 영역 검출
  }, []);

  if (!device) return null;
  return (
    <Camera
      device={device}
      isActive
      frameProcessor={frameProcessor}
      style={{ flex: 1 }}
    />
  );
};
```

## 의존성 / 호환성 주의

- iOS 13+, Android API 24+
- `react-native-worklets-core` 필수 동반
- Reanimated worklets와 충돌 없음 (별개 런타임)

## 대안

- **expo-camera** — 학습 곡선 낮지만 실시간 추론 불가
- 그리니는 MVP에서 expo-camera로 시작, Phase 2에서 vision-camera로 교체

## 출처

- [Vision Camera 공식](https://react-native-vision-camera.com/)
- [Frame Processors](https://react-native-vision-camera.com/docs/guides/frame-processors)
