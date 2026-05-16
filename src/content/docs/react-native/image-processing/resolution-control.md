---
title: 타임랩스용 사진 해상도 일관성 확보
description: 사용자가 찍은 사진을 타임랩스로 합치려면 해상도가 동일해야 한다. React Native(Expo)에서 iOS/Android 공통으로 해상도를 통일하는 방법과 권장 파이프라인.
sidebar:
  order: 1
sources:
  - https://docs.expo.dev/versions/latest/sdk/imagemanipulator/
  - https://docs.expo.dev/versions/latest/sdk/camera/
  - https://react-native-vision-camera.com/docs/guides/taking-photos
status: in-progress
lastUpdated: 2026-05-16
---

## TL;DR

| 결론 | 근거 |
|------|------|
| **캡처 시점 제어만으로는 부족하다** | expo-camera의 `pictureSize` 값이 기기별로 달라서 iOS/Android 합집합으로 동일 값 강제 불가 |
| **캡처 후 `expo-image-manipulator`로 정규화하는 게 표준** | `crop` + `resize`가 iOS/Android에서 **동일 API·동일 동작** |
| **권장 파이프라인**: 네이티브 비율로 캡처 → 1080×1080(또는 9:16) 으로 크롭+리사이즈 → 타임랩스 입력 큐 | 두 OS 공통 동작 보장 + 손실 최소 |
| **LiDAR/ToF 같은 깊이 기반 자동 정렬은 Phase 2** | iOS만 LiDAR 표준화. Android는 깊이 센서 통일 안 됨 |

## 왜 해상도 일관성이 필요한가

타임랩스는 N장의 정지 이미지를 동영상 코덱(H.264/H.265 등)으로 합치는
작업이다. 인코더는 입력 프레임이 **동일한 폭·높이·픽셀 포맷**임을
요구한다. 한 장이라도 다르면:

- `ffmpeg`/`AVAssetWriter`/`MediaCodec` 어느 쪽이든 에러 또는 강제
  스케일링 → 가장자리 잘림·왜곡
- 보간 처리로 인한 품질 저하
- 처리 시간 증가

따라서 **인코딩 이전 단계에서 입력 이미지를 정규화**해야 한다.

## 캡처 시점 제어 (옵션 1) — 부분적으로만 작동

### expo-camera

`takePictureAsync(options)`의 해상도 관련 옵션:

| 옵션 | 타입 | iOS | Android | 비고 |
|------|------|-----|---------|------|
| `quality` | 0~1 | ✅ | ✅ | JPEG 압축 품질. **해상도와 무관** |
| `pictureSize` | 문자열 | ✅ | ✅ | 기기별로 지원 값 다름 |
| `skipProcessing` | bool | ✅ | ✅ | 방향 보정 건너뜀. quality 옵션 무시됨 |
| `ratio` (CameraView prop) | `'4:3' \| '16:9' \| '1:1'` | ❌ | ✅ | **Android 전용** |

#### 사용 가능한 pictureSize 조회

```tsx
const cameraRef = useRef<CameraView>(null);

// 마운트 후
const sizes = await cameraRef.current?.getAvailablePictureSizesAsync();
// 예시 결과: ['1920x1080', '1280x720', '640x480', ...]
```

**문제**: 반환 값이 기기별로 다르다. 예를 들어 `1080x1080`이 어떤 기기엔
있고 어떤 기기엔 없다. 따라서 "동일한 pictureSize 강제"는 불가능.

### vision-camera (Phase 2)

`PhotoFile` 캡처 시 `format`을 통해 해상도 범위를 지정할 수 있다(예:
`videoWidth`/`videoHeight`로 포맷 필터). 하지만 결국 **기기가 지원하는
포맷 집합 안에서 선택**이므로, 두 OS·다양한 기종에서 동일 해상도를
보장하려면 여전히 후처리가 필요하다.

## 캡처 후 후처리 (옵션 2) — 권장

### expo-image-manipulator

`manipulateAsync(uri, actions, options)`로 crop과 resize를 한 호출로
적용. **iOS·Android·Web에서 동일 동작** (공식 문서 명시).

```tsx
import * as ImageManipulator from 'expo-image-manipulator';

const normalizeForTimelapse = async (photoUri: string) => {
  return ImageManipulator.manipulateAsync(
    photoUri,
    [
      // 1) 정사각형으로 center crop
      // (사전에 가로/세로 정보로 originX/Y 계산 필요)
      { crop: { originX: 420, originY: 0, width: 1080, height: 1080 } },
      // 2) 최종 목표 크기로 resize
      { resize: { width: 1080, height: 1080 } },
    ],
    {
      compress: 0.9,
      format: ImageManipulator.SaveFormat.JPEG,
    }
  );
};
```

### Center crop 보조 함수

원본 크기에서 정사각형/특정 비율을 자동 추출:

```tsx
import { Image } from 'react-native';

const getCenterSquareCrop = (uri: string) =>
  new Promise<{ originX: number; originY: number; size: number }>(
    (resolve, reject) => {
      Image.getSize(
        uri,
        (width, height) => {
          const size = Math.min(width, height);
          resolve({
            originX: Math.floor((width - size) / 2),
            originY: Math.floor((height - size) / 2),
            size,
          });
        },
        reject
      );
    }
  );

const normalizeSquare = async (uri: string, target = 1080) => {
  const { originX, originY, size } = await getCenterSquareCrop(uri);
  return ImageManipulator.manipulateAsync(
    uri,
    [
      { crop: { originX, originY, width: size, height: size } },
      { resize: { width: target, height: target } },
    ],
    { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG }
  );
};
```

## 권장 파이프라인

```
[expo-camera takePictureAsync]
       │  (기기 네이티브 비율 그대로, 가능한 큰 해상도)
       ▼
[expo-image-manipulator]
       │  1. center crop (정사각형 또는 9:16)
       │  2. resize (예: 1080×1080)
       │  3. JPEG quality 0.9
       ▼
[로컬 캐시]
       │
       ▼
[타임랩스 인코더 입력 (서버 또는 ffmpeg-kit-react-native)]
```

### 왜 이 순서인가

- **크게 찍고 줄이는** 것이 작게 찍고 늘리는 것보다 항상 품질이 좋음
- crop을 resize 앞에 두면 원본 해상도에서 작업 → 픽셀 손실 최소
- JPEG 압축은 마지막에 한 번만 — 중간 단계 재압축 회피

## iOS/Android 차이 매트릭스

| 항목 | iOS | Android | 권장 처리 |
|------|-----|---------|----------|
| expo-image-manipulator crop/resize | 동일 | 동일 | ✅ 그대로 사용 |
| expo-camera pictureSize | 기기별 다름 | 기기별 다름 | ❌ 강제 불가, 후처리로 |
| expo-camera ratio | 미지원 | 지원 (`4:3/16:9/1:1`) | ⚠️ Android만 적용해도 후처리 필요 |
| skipProcessing (회전 보정) | 지원 | 지원 | EXIF 방향 메타 직접 처리 시만 |
| EXIF 메타 보존 | 보존 | 보존 | manipulateAsync 후 일부 손실 가능 |

## 주의: EXIF 회전 메타

iOS는 사진을 가로로 찍어도 파일 자체는 landscape로 저장되고 EXIF
`Orientation` 태그로 회전을 표시한다. expo-image-manipulator는 변환 후
정방향 픽셀로 정규화하면서 EXIF를 비울 수 있다. 타임랩스 인코더가 EXIF
회전을 적용하지 않는 환경(서버 ffmpeg 등)에서 오히려 일관성이 좋아짐.

## Phase 2: 자동 정렬과의 관계

해상도 통일은 1단계. 그 다음은 **프레임 간 정렬**(같은 식물이 같은 위치에
오게 하기):

- **수동 정렬**: gesture-handler로 이전 프레임 오버레이를 핀치/드래그
  ([gesture-handler + reanimated](../../libraries/gesture-handler-reanimated/) 참고)
- **자동 정렬 (Phase 2)**: vision-camera Frame Processor + fast-tflite로
  식물 영역 검출 → 중심점 일치하도록 자동 crop offset 계산

LiDAR/깊이 센서를 활용한 3D 정렬은 [기종 제한](../../distribution/device-restrictions/)
참고. iOS Pro 시리즈 한정.

## 출처

- [ImageManipulator (Expo Docs)](https://docs.expo.dev/versions/latest/sdk/imagemanipulator/)
- [Camera (Expo Docs)](https://docs.expo.dev/versions/latest/sdk/camera/)
- [Vision Camera — Taking Photos](https://react-native-vision-camera.com/docs/guides/taking-photos)
