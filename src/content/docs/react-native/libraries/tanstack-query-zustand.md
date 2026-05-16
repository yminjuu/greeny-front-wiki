---
title: TanStack Query + Zustand
description: 그리니 상태 관리. 서버 상태(타임랩스 작업 폴링)는 TanStack Query, UI 상태는 Zustand로 분리.
sidebar:
  order: 70
sources:
  - https://tanstack.com/query/latest/docs/framework/react/overview
  - https://zustand.docs.pmnd.rs/
status: in-progress
lastUpdated: 2026-05-16
---

> **Tier**: MVP · **분류**: 상태 관리

## 무엇인가

**TanStack Query**(구 React Query)는 서버 상태 라이브러리입니다. fetch,
캐싱, 폴링, 재시도, 캐시 무효화를 선언적으로 처리합니다.

**Zustand**는 가벼운 클라이언트 상태 라이브러리입니다. Provider 트리 없이
훅으로 직접 store에 접근. ~1KB.

두 라이브러리는 **상태의 종류**(서버/UI)를 기준으로 역할이 갈립니다.

## 그리니에서의 역할

- **TanStack Query** — 타임랩스 영상 생성 작업의 폴링 (작업 ID로 진행률
  주기적 조회), 사용자 프로필/식물 목록 fetch, 캐시 관리
- **Zustand** — 카메라 모달 열림 여부, 선택된 식물 ID, 정렬 모드 등 UI
  상태

## 핵심 사용 흐름

### TanStack Query — 타임랩스 작업 폴링

```tsx
import { useQuery } from '@tanstack/react-query';

const useTimelapseJob = (jobId: string) =>
  useQuery({
    queryKey: ['timelapse', jobId],
    queryFn: () => fetch(`/api/jobs/${jobId}`).then((r) => r.json()),
    refetchInterval: (q) => (q.state.data?.status === 'done' ? false : 3000),
  });
```

### Zustand — UI store

```tsx
import { create } from 'zustand';

type UIStore = {
  cameraOpen: boolean;
  setCameraOpen: (open: boolean) => void;
};

export const useUIStore = create<UIStore>((set) => ({
  cameraOpen: false,
  setCameraOpen: (cameraOpen) => set({ cameraOpen }),
}));
```

## 왜 분리하나

- 서버 상태는 캐시·정합성·invalidation이 핵심. Zustand로 직접 관리하면
  매번 동기화 로직을 작성해야 함.
- UI 상태는 단순 가변값. Query에 욱여넣으면 캐시 키·queryFn이 의미 없어짐.

## 대안

- **Redux Toolkit + RTK Query** — 단일 스택 선호 시. 보일러플레이트 더 큼.
- **Jotai** — atom 단위 UI 상태 관리. Zustand보다 세밀.

## 출처

- [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview)
- [Zustand](https://zustand.docs.pmnd.rs/)
