---
title: 앱 스토어 기기 제한 (LiDAR 등 특정 하드웨어 의존 시)
description: 특정 기종에서만 동작하는 기능(LiDAR, ARKit 등)을 쓸 때 App Store / Play Store에서 자동으로 비지원 기기를 필터링하는 방법. iOS UIRequiredDeviceCapabilities, Android uses-feature 비교.
sidebar:
  order: 1
sources:
  - https://developer.apple.com/documentation/bundleresources/information-property-list/uirequireddevicecapabilities
  - https://developer.android.com/guide/topics/manifest/uses-feature-element
  - https://docs.expo.dev/versions/latest/config/app/
status: in-progress
lastUpdated: 2026-05-16
---

## TL;DR

| 항목 | iOS | Android |
|------|-----|---------|
| 설정 위치 | `Info.plist` → `UIRequiredDeviceCapabilities` (배열) | `AndroidManifest.xml` → `<uses-feature>` |
| 스토어 필터링 | App Store가 호환 기기에만 노출 + 설치 시 검증 | Play Store가 호환 기기에만 노출 |
| LiDAR 명시 | ✅ `lidar` 키 존재 (iOS 12 Pro 이상) | ❌ 공식 LiDAR feature 없음. `android.hardware.sensor.depth` (API 29+)가 가장 가까움 |
| 권장 패턴 | 필수만 명시 + 런타임 재확인 | `required="true/false"` 신중히 + `PackageManager.hasSystemFeature()`로 런타임 확인 |
| Expo 적용 | `app.config.js`의 `ios.infoPlist` | `android.manifestPlaceholders` 또는 config plugin |

## 왜 이 설정이 필요한가

특정 하드웨어(예: LiDAR 스캐너) 없이는 핵심 기능이 동작하지 않는 앱은,
**호환되지 않는 기기에서 다운로드 자체를 막아야** 한다:

- 사용자 입장: 설치 후 "내 폰에선 안 됨" 발견 → 별점 1점
- 개발자 입장: 환불·문의 폭주
- 스토어 입장: 양쪽이 다 손해 → 호환 기기에만 노출하는 정책이 표준

iOS와 Android 모두 매니페스트에 하드웨어 요구사항을 선언하면 스토어가
자동으로 필터링한다.

## iOS — UIRequiredDeviceCapabilities

### 동작 방식

`Info.plist`에 `UIRequiredDeviceCapabilities` 배열로 필수 키를 나열하면:

1. **App Store**가 비호환 기기에 앱을 노출하지 않거나, 다운로드 시 차단
2. 설치된 기기에서 누군가 기기 변경(예: 백업 복원) 시 호환성 검증

### 주요 키

| 키 | 의미 |
|------|------|
| `arkit` | ARKit 지원 (대부분의 A9 이상 기기) |
| `lidar` | **LiDAR 스캐너** (iPhone 12 Pro+, iPad Pro 2020+) |
| `camera` | 카메라 |
| `microphone` | 마이크 |
| `gps` | GPS |
| `metal` | Metal API |
| `telephony` | 셀룰러 |
| `wifi` | Wi-Fi |
| `iphone-performance-gaming-tier` | 게이밍 등급 성능 |

### Info.plist 직접 예시

```xml
<key>UIRequiredDeviceCapabilities</key>
<array>
  <string>arkit</string>
  <string>lidar</string>
  <string>camera</string>
</array>
```

### 주의

- "있으면 좋은" 기능까지 넣지 말 것 → **다운로드 가능 기기 수 급감**
- 키는 **AND 조건** — 명시한 모든 키가 있어야 설치 가능
- 누락 시 App Store Connect 업로드는 통과해도 사용자 기기에서 크래시
  유발 가능 → **런타임 재확인도 병행**

```swift
// iOS 네이티브 — LiDAR 가용성 런타임 체크
import ARKit

let hasLiDAR = ARWorldTrackingConfiguration.supportsSceneReconstruction(.mesh)
```

```tsx
// RN — 네이티브 모듈 통해 노출 또는 기기 모델로 판단
// expo-device 의 modelName 으로 우회 가능
import * as Device from 'expo-device';
// e.g., 'iPhone14,2' (iPhone 13 Pro) 등으로 매핑
```

## Android — `<uses-feature>`

### 동작 방식

`AndroidManifest.xml`에 `<uses-feature>` 요소로 필요 기능을 선언:

- `android:required="true"` (기본값) → Play Store가 **해당 기능 없는 기기에서 앱을 숨김**
- `android:required="false"` → 필터링하지 않음. 런타임에 직접 확인 필요

### 권한이 기능을 암묵적으로 요구함

특정 권한 선언만으로도 Play Store는 해당 기능을 필수로 간주한다:

| 권한 | 암묵적 feature |
|------|----------------|
| `CAMERA` | `android.hardware.camera` + `android.hardware.camera.autofocus` |
| `RECORD_AUDIO` | `android.hardware.microphone` |
| `ACCESS_FINE_LOCATION` | `android.hardware.location.gps` |
| `BLUETOOTH` (legacy) | `android.hardware.bluetooth` |

암묵적 필수 처리를 **해제하려면** 명시적으로 `required="false"`로 선언:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-feature android:name="android.hardware.camera" android:required="false" />
```

### 자주 쓰는 feature

```xml
<!-- 카메라 -->
<uses-feature android:name="android.hardware.camera.any" android:required="true" />
<uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />

<!-- AR -->
<uses-feature android:name="android.hardware.camera.ar" android:required="false" />

<!-- 깊이 센서 (LiDAR 유사 기능에 가장 가까움) -->
<uses-feature android:name="android.hardware.sensor.depth" android:required="false" />

<!-- 자이로/가속도/나침반 -->
<uses-feature android:name="android.hardware.sensor.gyroscope" android:required="false" />
```

### LiDAR/ToF 한계

**Android에는 LiDAR 전용 표준 feature가 없다.** 가장 가까운 것은:

- `android.hardware.sensor.depth` (API 29+) — 깊이 데이터를 제공하는 센서
  존재 여부
- 그 외 ToF 센서는 기기별 비표준. 런타임 체크 필수:

```kotlin
val hasDepth = packageManager.hasSystemFeature("android.hardware.sensor.depth")
```

```tsx
// RN — PermissionsAndroid 또는 expo-modules 로 노출 필요
```

### 검증

빌드한 APK/AAB의 실제 필터링 요구사항 확인:

```bash
aapt2 dump badging app-release.apk
```

출력에서 `uses-feature:'android.hardware.xxx'` 라인을 확인.

## LiDAR 케이스 비교

| 항목 | iOS | Android |
|------|-----|---------|
| 표준 식별자 | `lidar` (UIRequiredDeviceCapabilities) | 없음 (`sensor.depth`가 유사) |
| 지원 기기 | iPhone 12 Pro/Pro Max 이상, iPad Pro 2020+ | Pixel 4 (Soli), 일부 Samsung Note 10+/S20 Ultra ToF, 등 — 통일성 낮음 |
| 스토어 자동 필터링 | 가능 | 부분적 (depth 센서 기준만) |
| **그리니에 미치는 영향** | LiDAR 의존 기능 → 자동 필터링으로 비호환 기기 차단 | 자동 차단 불가 → 런타임 체크 + 대체 플로우 필수 |

## Expo 환경에서 적용하기

순수 RN처럼 Info.plist/AndroidManifest.xml을 직접 수정하면 EAS Build가
덮어쓴다. Expo에서는 `app.config.js`(또는 `app.json`)의 prebuild
필드를 사용:

```js
// app.config.js
export default {
  expo: {
    name: 'Greeny',
    slug: 'greeny',
    ios: {
      infoPlist: {
        UIRequiredDeviceCapabilities: ['arkit', 'lidar', 'camera'],
      },
    },
    android: {
      // uses-feature는 plugins 또는 manifestPlaceholders 가 일반적
      // 복잡하면 config plugin 작성
    },
  },
};
```

복잡한 Android `<uses-feature>` 조작이 필요하면 **Expo Config Plugin**을
작성한다(`withAndroidManifest` 모디파이어 사용).

## 결정 가이드 (그리니용)

| 요구사항 | iOS 처리 | Android 처리 |
|---------|---------|------------|
| 카메라(필수) | `camera` 선언 | `<uses-feature android:name="android.hardware.camera.any" required="true"/>` |
| ARKit 평면 트래킹(있으면 좋음) | 미선언 + 런타임 확인 | 미선언 + 런타임 확인 |
| LiDAR 정밀 측정(특정 기종 only) | `lidar` 선언 → 자동 필터 | 별도 빌드 분기 또는 런타임 차단 |
| 가속도계/자이로(센서 융합) | 보통 미선언 (전 기기 존재) | 보통 미선언 |

**그리니 권장**: LiDAR 의존 기능을 만든다면, iOS에선 별도 빌드 타깃을
파거나 `lidar` 키를 추가하되 **Android에서는 같은 기능을 비활성화**하고
대체 흐름(예: 수동 정렬)을 노출. 두 OS를 같은 빌드/스토어 페이지로
유지하면서 기능 패리티는 런타임 체크로 조절하는 게 일반적.

## 런타임 검사 vs 설치 차단 — Trade-off

| 전략 | 장점 | 단점 |
|------|------|------|
| 매니페스트 차단만 | 설치 자체 방지 → 평점 보호 | 동일 OS 내 기능 분기 어려움 |
| 런타임 검사만 | 유연한 UX (기능 없으면 다른 화면) | 별점 1점 받기 쉬움 ("내 폰에선 안 됨") |
| **둘 다** ✅ | 견고함. 설치 차단으로 1차 방어 + 런타임으로 엣지 케이스 처리 | 약간의 설정 비용 |

## 출처

- [UIRequiredDeviceCapabilities (Apple Developer)](https://developer.apple.com/documentation/bundleresources/information-property-list/uirequireddevicecapabilities)
- [`<uses-feature>` (Android Developer)](https://developer.android.com/guide/topics/manifest/uses-feature-element)
- [Expo app config](https://docs.expo.dev/versions/latest/config/app/)
