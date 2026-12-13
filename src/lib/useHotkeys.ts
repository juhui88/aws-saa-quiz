"use client";

import { useEffect, useRef } from "react";

export type HotkeyHandlers = {
  /** 보기 선택: 0 부터 시작하는 보기 순번 */
  onOption?: (index: number) => void;
  onEnter?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
};

/** 1~6 / a~f: 보기 선택, Enter: 확인·다음, ←/→: 이전·다음 */
export function useHotkeys(handlers: HotkeyHandlers) {
  const ref = useRef(handlers);
  useEffect(() => {
    ref.current = handlers;
  });

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const h = ref.current;
      const k = e.key.toLowerCase();
      if (/^[1-6]$/.test(k)) h.onOption?.(Number(k) - 1);
      else if (/^[a-f]$/.test(k)) h.onOption?.(k.charCodeAt(0) - 97);
      else if (k === "enter") {
        // 포커스된 버튼의 기본 클릭과 겹치지 않게
        e.preventDefault();
        h.onEnter?.();
      } else if (k === "arrowleft") h.onPrev?.();
      else if (k === "arrowright") h.onNext?.();
      else return;
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
