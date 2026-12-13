"use client";

import { Suspense, use, type ReactNode } from "react";
import { browser } from "react-dom";

function BrowserGate({ children }: { children: ReactNode }) {
  // 풀이 기록이 localStorage 에 있으므로 서버 프리렌더 없이 브라우저에서만 그린다.
  use(browser("Quiz state lives in localStorage."));
  return children;
}

export function Loading() {
  return (
    <div className="flex flex-1 items-center justify-center py-24 text-sm text-zinc-500">
      불러오는 중…
    </div>
  );
}

/** 브라우저 전용 + 문제 데이터 로딩 대기 영역 */
export function ClientOnly({ children, fallback = <Loading /> }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <Suspense fallback={fallback}>
      <BrowserGate>{children}</BrowserGate>
    </Suspense>
  );
}
