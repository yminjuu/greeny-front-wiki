---
title: expo-camera
description: 그리니 MVP 카메라. Expo 표준 카메라 컴포넌트. 학습 곡선 낮고 사진/비디오 캡처와 RN View 오버레이 합성에 충분.
sidebar:
  order: 20
sources:
  - https://docs.expo.dev/versions/latest/sdk/camera/
status: in-progress
lastUpdated: 2026-05-16
---

> **Tier**: MVP · **분류**: 카메라

## 무엇인가

`expo-camera`는 Expo 공식 카메라 모듈입니다. `<CameraView>` 컴포넌트를
JSX 트리에 두면 미리보기·사진 캡처·비디오 녹화가 가능합니다. 권한
요청 훅(`useCameraPermissions`) 포함.

## 그리니에서의 역할

- MVP 단계 사진 촬영 UI
- 카메라 위에 가이드/오버레이는 **RN View 합성**으로 처리(별도 네이티브
  모듈 불필요)
- Phase 2에서 실시간 AI 처리 필요해지면 **vision-camera v5**로 교체

## 핵심 사용 흐름

```tsx
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef } from 'react';
import { View, Button } from 'react-native';

export const ShotScreen = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const ref = useRef<CameraView>(null);

  if (!permission?.granted) {
    return <Button title="카메라 권한 요청" onPress={requestPermission} />;
  }

  const handleShoot = async () => {
    const photo = await ref.current?.takePictureAsync({ quality: 0.9 });
    // photo.uri 로 활용
  };

  return (
    <View style={{ flex: 1 }}>
      <CameraView ref={ref} style={{ flex: 1 }} facing="back" />
      <Button title="촬영" onPress={handleShoot} />
    </View>
  );
};
```

## 한계 / 대안

- 실시간 프레임 처리(AI 추론) 불가 → **vision-camera v5**
- 더 세밀한 노출/화이트밸런스 제어가 필요하면 vision-camera

## 출처

- [Camera (Expo Docs)](https://docs.expo.dev/versions/latest/sdk/camera/)
