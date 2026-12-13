"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type QStat = {
  attempts: number;
  correct: number;
  last: boolean; // 마지막 풀이 정답 여부
  at: number; // 마지막 풀이 시각 (ms)
};

/** 오답노트에서 연속으로 이만큼 맞히면 졸업 */
export const GRADUATE_STREAK = 2;

export type WrongEntry = {
  misses: number; // 틀린 횟수
  streak: number; // 오답노트에 들어온 뒤 연속 정답 수
  addedAt: number;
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
  /** 오답노트 */
  wrong: Record<string, WrongEntry>;
  /** 북마크 (값: 추가 시각) */
  bookmarks: Record<string, number>;
  /** 문항별 내 메모 */
  notes: Record<string, string>;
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
  removeWrong: (id: string) => void;
  toggleBookmark: (id: string) => void;
  setNote: (id: string, text: string) => void;
  setAllIndex: (i: number) => void;
  setExam: (exam: ExamSession | null) => void;
  updateExam: (patch: Partial<ExamSession>) => void;
  finishExam: (result: ExamResult) => void;
};

export const initialState: State = {
  stats: {},
  wrong: {},
  bookmarks: {},
  notes: {},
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
          const wrong = { ...s.wrong };
          const w = wrong[id];
          if (!correct) wrong[id] = { misses: (w?.misses ?? 0) + 1, streak: 0, addedAt: w?.addedAt ?? Date.now() };
          else if (w) {
            if (w.streak + 1 >= GRADUATE_STREAK) delete wrong[id];
            else wrong[id] = { ...w, streak: w.streak + 1 };
          }
          return {
            wrong,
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
      removeWrong: (id) =>
        set((s) => {
          const wrong = { ...s.wrong };
          delete wrong[id];
          return { wrong };
        }),
      toggleBookmark: (id) =>
        set((s) => {
          const bookmarks = { ...s.bookmarks };
          if (bookmarks[id]) delete bookmarks[id];
          else bookmarks[id] = Date.now();
          return { bookmarks };
        }),
      setNote: (id, text) =>
        set((s) => {
          const notes = { ...s.notes };
          if (text.trim()) notes[id] = text;
          else delete notes[id];
          return { notes };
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
