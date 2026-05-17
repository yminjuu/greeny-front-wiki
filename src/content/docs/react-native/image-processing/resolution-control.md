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

## 수동 크롭 + 자동 해상도 통일 (사용자에게 보여주는 패턴)

`expo-image-manipulator`는 **백그라운드 네이티브 변환 엔진** — 호출하는
순간 사용자에겐 아무것도 안 보인다. 사용자가 크롭 동작 자체를 인지하길
원한다면(예: 인스타그램처럼 자르는 영역을 손가락으로 조정), 두 단계로
역할을 나눠야 한다.

### 역할 분담

| 단계 | 도구 | 책임 |
|------|------|------|
| 1. 보여주기 | [gesture-handler + reanimated](../../libraries/gesture-handler-reanimated/) | 사진 + 크롭 박스 UI. 드래그/핀치/회전을 시각화. **실제 픽셀은 안 건드림** |
| 2. 좌표 환산 | 일반 JS | 박스의 최종 `translateX/Y`, `scale` → 픽셀 좌표 (`originX/Y/width/height`) |
| 3. 실제 크롭 + 해상도 통일 | [expo-image-manipulator](../../libraries/expo-image-manipulator/) | 환산된 좌표로 `crop` 후 같은 호출에 `resize` |

핵심은 1단계는 "보이는 위치"만 갱신하고, 3단계에서 한 번의
`manipulateAsync` 호출에 `crop` + `resize`를 함께 넣는다는 것. 사용자가
고른 영역을 자르면서 동시에 1080×1080으로 통일된다.

### 코드 예시

```tsx
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle } from 'react-native-reanimated';
import * as ImageManipulator from 'expo-image-manipulator';

type Props = {
  photoUri: string;
  displayedW: number;  // 화면에 보이는 크기
  displayedH: number;
  originalW: number;   // 원본 픽셀 크기
  originalH: number;
};

export const CropEditor = ({ photoUri, displayedW, displayedH, originalW, originalH }: Props) => {
  // 1. 제스처 — 화면 위치만 갱신 (픽셀은 안 건드림)
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);

  const pan = Gesture.Pan().onChange((e) => {
    tx.value += e.changeX;
    ty.value += e.changeY;
  });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }],
  }));

  // 2 + 3. 확인 → 좌표 환산 → manipulateAsync 한 번
  const handleConfirm = async () => {
    const scaleX = originalW / displayedW;
    const scaleY = originalH / displayedH;
    const cropOriginX = Math.round(-tx.value * scaleX);
    const cropOriginY = Math.round(-ty.value * scaleY);
    const cropSize = Math.min(originalW, originalH); // 정사각 가정

    const result = await ImageManipulator.manipulateAsync(
      photoUri,
      [
        { crop: { originX: cropOriginX, originY: cropOriginY,
                  width: cropSize, height: cropSize } },  // 사용자 선택 영역
        { resize: { width: 1080, height: 1080 } },        // 해상도 통일
      ],
      { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG },
    );
    // result.uri 를 타임랩스 큐에 push
  };

  return (
    <GestureDetector gesture={pan}>
      <Animated.Image
        source={{ uri: photoUri }}
        style={[{ width: displayedW, height: displayedH }, style]}
      />
    </GestureDetector>
  );
};
```

### 자주 빠지는 함정: 화면 px ≠ 원본 px

사용자가 화면에서 50px을 드래그했다고 원본 이미지에서도 50px이 아니다.
원본이 4032×3024이고 화면 표시가 390×293이면 환산 비율
(`scaleX = 4032/390 ≈ 10.3`)을 곱해야 정확하다. 비율을 무시하면
"잘린 위치가 어긋남" 버그가 난다.

### 언제 이 패턴을 쓰나

- ✅ 사용자가 **무엇이 잘리는지 인지해야 할 때** (인스타 스타일)
- ✅ 자동 정렬이 부정확한 케이스의 **수동 보정 단계**
- ❌ 모든 사진을 백그라운드 자동 정규화로 처리할 때 → 위
  [권장 파이프라인](#권장-파이프라인)의 center crop 사용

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
