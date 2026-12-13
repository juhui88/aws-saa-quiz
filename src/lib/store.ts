"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type QStat = {
  attempts: number;
  correct: number;
  last: boolean; // 마지막 풀이 정답 여부
  at: number; // 마지막 풀이 시각 (ms)
};

export type ExamSession = {
  ids: string[];
  picks: Record<string, string[]>;
  flags: string[];
  current: number;
  startedAt: number;
  endsAt: number;
};

export type ExamResult = {
  ids: string[];
  picks: Record<string, string[]>;
  correct: number;
  total: number;
  usedSec: number;
  at: number;
};

export type State = {
  /** 문항별 풀이 기록 */
  stats: Record<string, QStat>;
  /** 전체 문제 모드에서 마지막으로 보던 위치 */
  allIndex: number;
  /** 진행 중인 실전 모의고사 (새로고침해도 이어서) */
  exam: ExamSession | null;
  /** 마지막으로 제출한 모의고사 상세 */
  lastExam: ExamResult | null;
  /** 모의고사 점수 기록 */
  examHistory: { at: number; correct: number; total: number; usedSec: number }[];
};

type Actions = {
  record: (id: string, correct: boolean) => void;
  setAllIndex: (i: number) => void;
  setExam: (exam: ExamSession | null) => void;
  updateExam: (patch: Partial<ExamSession>) => void;
  finishExam: (result: ExamResult) => void;
};

export const initialState: State = {
  stats: {},
  allIndex: 0,
  exam: null,
  lastExam: null,
  examHistory: [],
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
      setExam: (exam) => set({ exam }),
      updateExam: (patch) => set((s) => (s.exam ? { exam: { ...s.exam, ...patch } } : {})),
      finishExam: (result) =>
        set((s) => ({
          exam: null,
          lastExam: result,
          examHistory: [
            ...s.examHistory,
            { at: result.at, correct: result.correct, total: result.total, usedSec: result.usedSec },
          ],
        })),
    }),
    { name: "aws-saa-quiz", version: 1 },
  ),
);
