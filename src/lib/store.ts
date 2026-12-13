"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type QStat = {
  attempts: number;
  correct: number;
  last: boolean; // 마지막 풀이 정답 여부
  at: number; // 마지막 풀이 시각 (ms)
};

export type State = {
  /** 문항별 풀이 기록 */
  stats: Record<string, QStat>;
  /** 전체 문제 모드에서 마지막으로 보던 위치 */
  allIndex: number;
};

type Actions = {
  record: (id: string, correct: boolean) => void;
  setAllIndex: (i: number) => void;
};

export const initialState: State = {
  stats: {},
  allIndex: 0,
};

export const useStore = create<State & Actions>()(
  persist(
    (set) => ({
      ...initialState,
      record: (id, correct) =>
        set((s) => {
          const prev = s.stats[id] ?? { attempts: 0, correct: 0, last: false, at: 0 };
          return {
            stats: {
              ...s.stats,
              [id]: {
                attempts: prev.attempts + 1,
                correct: prev.correct + (correct ? 1 : 0),
                last: correct,
                at: Date.now(),
              },
            },
          };
        }),
      setAllIndex: (allIndex) => set({ allIndex }),
    }),
    { name: "aws-saa-quiz", version: 1 },
  ),
);
