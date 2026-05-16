---
title: react-native-fast-tflite v3
description: 그리니 Phase 2 온디바이스 추론. TensorFlow Lite 모델을 RN에서 GPU/NPU 가속으로 실행. iOS CoreML+Metal, Android NNAPI+GPU.
sidebar:
  order: 40
sources:
  - https://github.com/mrousavy/react-native-fast-tflite
status: in-progress
lastUpdated: 2026-05-16
---

> **Tier**: Phase 2 · **분류**: 온디바이스 추론

## 무엇인가

`react-native-fast-tflite`는 TensorFlow Lite(`.tflite`) 모델을 RN에서
실행하는 JSI 기반 라이브러리입니다. 플랫폼별 가속 백엔드를 자동 선택:

- **iOS**: CoreML + Metal
- **Android**: NNAPI + GPU delegate

vision-camera의 Frame Processor에서 호출하면 JS 쓰레드를 거치지 않고
매 프레임 추론이 가능합니다.

## 그리니에서의 역할

- Phase 2: 식물 카테고리 자동 분류 (예: MobileNet 파인튜닝 모델)
- Phase 2: 잎/줄기 검출 → 타임랩스 자동 정렬에 활용

## 핵심 사용 흐름

```tsx
import { useTensorflowModel } from 'react-native-fast-tflite';

const model = useTensorflowModel(require('./plant_classifier.tflite'));

const frameProcessor = useFrameProcessor((frame) => {
  'worklet';
  if (model.state !== 'loaded') return;
  const output = model.model.runSync([/* 입력 텐서 */]);
  // output 으로 라벨/스코어 처리
}, [model]);
```

## 라이선스 / 가속

- **MIT 라이선스** — 상용 배포 가능
- 가속 백엔드를 사용하려면 빌드 시 추가 옵션 설정 필요 (Podfile / Gradle)

## 대안

- **TensorFlow.js for React Native** — JS 런타임 추론. 가벼운 모델 한정.
- **react-native-mlkit** — Google ML Kit 래핑. 사전 빌드된 기능 위주(텍스트
  인식, 얼굴 검출 등). 커스텀 모델 자유도는 낮음.

## 출처

- [react-native-fast-tflite (GitHub)](https://github.com/mrousavy/react-native-fast-tflite)
