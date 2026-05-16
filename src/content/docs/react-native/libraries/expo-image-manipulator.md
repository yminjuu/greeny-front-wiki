---
title: expo-image-manipulator
description: 그리니 이미지 처리 표준. crop/resize/회전/플립/포맷 변환을 RN에서 수행. 추가 네이티브 모듈 불필요.
sidebar:
  order: 60
sources:
  - https://docs.expo.dev/versions/latest/sdk/imagemanipulator/
status: in-progress
lastUpdated: 2026-05-16
---

> **Tier**: MVP · **분류**: 이미지 처리

## 무엇인가

`expo-image-manipulator`는 Expo 공식 이미지 변환 모듈입니다.
`manipulateAsync(uri, actions, options)` 호출 한 번으로 다음을 수행:

- `crop` — 직사각형 영역 잘라내기
- `resize` — 너비/높이 변경
- `rotate` — 회전
- `flip` — 수평/수직 뒤집기
- 출력 포맷: JPEG / PNG / WebP, 압축 품질 지정

추가 네이티브 모듈 설치 없이 기본 Expo SDK로 동작합니다.

## 그리니에서의 역할

- **타임랩스 입력 정규화**: 사용자가 다양한 해상도로 찍은 사진을 동일
  해상도로 통일 (자세한 활용은
  [해상도 제어](../../image-processing/resolution-control/) 참고)
- **수동 정렬 후 결과 저장**: gesture-handler로 정렬한 좌표를 crop으로 적용

## 핵심 사용 흐름

```tsx
import * as ImageManipulator from 'expo-image-manipulator';

// 1080×1080 정사각형으로 통일
const result = await ImageManipulator.manipulateAsync(
  photoUri,
  [
    { crop: { originX: 0, originY: 0, width: 1080, height: 1080 } },
    { resize: { width: 1080, height: 1080 } },
  ],
  { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG },
);

// result.uri 를 타임랩스 입력 큐에 넣음
```

## 한계 / 대안

- 단일 이미지 처리만. **여러 이미지 합성/필터링**은 별도 라이브러리
  (예: `react-native-image-filter-kit`)
- 동영상 생성/타임랩스 합성 자체는 별도 — 서버 처리 또는 `ffmpeg-kit-react-native`

## 출처

- [ImageManipulator (Expo Docs)](https://docs.expo.dev/versions/latest/sdk/imagemanipulator/)
