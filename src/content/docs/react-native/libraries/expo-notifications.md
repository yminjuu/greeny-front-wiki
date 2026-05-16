---
title: Expo Notifications
description: 그리니 푸시 알림. 영상 생성 완료 알림용. Expo 푸시 서비스가 APNS/FCM 토큰 라우팅을 추상화.
sidebar:
  order: 80
sources:
  - https://docs.expo.dev/versions/latest/sdk/notifications/
  - https://docs.expo.dev/push-notifications/overview/
status: in-progress
lastUpdated: 2026-05-16
---

> **Tier**: MVP · **분류**: 푸시 알림

## 무엇인가

`expo-notifications`는 로컬/원격 푸시 알림 SDK입니다. 백엔드는 Expo Push
Service가 무료로 제공되며, APNs(iOS)와 FCM(Android) 토큰 라우팅을
대신 처리합니다.

## 그리니에서의 역할

- **타임랩스 영상 생성 완료 알림** — 서버에서 인코딩 완료 시 Expo Push로
  사용자에게 알림 발송
- 향후: 사진 촬영 리마인더, 식물 케어 알림 (현재는 정책상 미촬영 시 침묵)

## 핵심 사용 흐름

### 1. 권한 + 토큰 발급

```tsx
import * as Notifications from 'expo-notifications';

const registerForPush = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return null;
  const { data: token } = await Notifications.getExpoPushTokenAsync();
  return token; // 'ExponentPushToken[...]'
};
```

### 2. 백엔드에서 알림 전송 (예: Node)

```bash
curl -X POST https://exp.host/--/api/v2/push/send \
  -H 'Content-Type: application/json' \
  -d '{
    "to": "ExponentPushToken[...]",
    "title": "영상이 준비됐어요",
    "body": "라비의 14일 타임랩스가 완성됐어요",
    "data": { "jobId": "abc123" }
  }'
```

### 3. 알림 수신 → 화면 이동

```tsx
const sub = Notifications.addNotificationResponseReceivedListener((res) => {
  const jobId = res.notification.request.content.data?.jobId;
  router.push(`/timelapse/${jobId}`);
});
```

## 주의

- 토큰 발급 후 서버에 저장하고, 사용자 이탈 시 정리
- iOS는 별도 APNs 키 업로드 필요(EAS Build가 단순화)
- 백그라운드/포그라운드별 동작 차이 — 핸들러 명시

## 대안

- **react-native-firebase/messaging** — FCM 직접 사용. Expo 의존 회피 시.
- **OneSignal** — 분석 통합. 사용자가 적을 땐 오버킬.

## 출처

- [Notifications (Expo Docs)](https://docs.expo.dev/versions/latest/sdk/notifications/)
- [Push Notifications Overview](https://docs.expo.dev/push-notifications/overview/)
