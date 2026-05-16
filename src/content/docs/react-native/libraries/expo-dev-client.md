---
title: React Native + Expo Dev Client
description: 그리니 앱 프레임워크. Expo 모듈을 포함한 네이티브 dev 빌드. EAS Build로 iOS/Android 빌드 자동화, EAS Update로 OTA 배포.
sidebar:
  order: 10
sources:
  - https://docs.expo.dev/develop/development-builds/introduction/
  - https://docs.expo.dev/build/introduction/
  - https://docs.expo.dev/eas-update/introduction/
status: in-progress
lastUpdated: 2026-05-16
---

> **Tier**: MVP · **분류**: 앱 프레임워크

## 무엇인가

**Expo Dev Client**는 Expo Go 대신 사용하는 커스텀 개발 빌드입니다.
Expo SDK + 직접 추가한 네이티브 모듈을 모두 포함한 자체 앱 바이너리를
만들어 개발 단계에서 띄웁니다. 즉 "Expo의 개발 편의성"과 "맨바닥 RN의
네이티브 자유도"를 둘 다 가져가는 절충안입니다.

**EAS Build**는 이 빌드를 클라우드에서 자동화합니다(iOS·Android 동시).
**EAS Update**는 자바스크립트 번들만 OTA로 사용자 기기에 배포해 앱 스토어
심사 없이 핫픽스가 가능합니다(네이티브 변경이 없는 경우).

## 그리니에서의 역할

- iOS/Android **동시 지원** 최소 비용
- 네이티브 모듈(vision-camera, fast-tflite 등) **자유 추가**
- 발표·시연 직전 핫픽스를 **EAS Update**로 처리

## 핵심 사용 흐름

```bash
# 프로젝트에 dev client 추가
npx expo install expo-dev-client

# 빌드 (EAS — 클라우드)
eas build --profile development --platform all

# 사용자 기기에 설치 → 일반 expo run 처럼 사용
npx expo start --dev-client
```

```bash
# JS 번들만 OTA 배포 (네이티브 변경 없을 때)
eas update --branch production --message "fix: 타임랩스 정렬 버그"
```

## 대안

- **Expo Go** — 네이티브 모듈 자유도 없음. 데모/학습용으로만.
- **순수 React Native CLI** — 모든 네이티브 자유. 단, EAS 같은 빌드/배포
  자동화는 별도 구축 필요.

## 출처

- [Development Builds (Expo Docs)](https://docs.expo.dev/develop/development-builds/introduction/)
- [EAS Build](https://docs.expo.dev/build/introduction/)
- [EAS Update](https://docs.expo.dev/eas-update/introduction/)
