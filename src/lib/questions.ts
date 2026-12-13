"use client";

import { use } from "react";
import type { Question } from "./types";

type QuestionSet = { list: Question[]; byId: Map<string, Question> };

let promise: Promise<QuestionSet> | null = null;

function load(): Promise<QuestionSet> {
  promise ??= fetch("/data/questions.json")
    .then((r) => {
      if (!r.ok) throw new Error(`문제 데이터를 불러오지 못했습니다 (${r.status})`);
      return r.json() as Promise<Question[]>;
    })
    .then((list) => ({ list, byId: new Map(list.map((q) => [q.id, q])) }))
    .catch((e) => {
      promise = null; // 다음 렌더에서 재시도
      throw e;
    });
  return promise;
}

/** 문제 전체를 읽는다. <Suspense> 안에서 사용. */
export function useQuestions(): QuestionSet {
  return use(load());
}

export function isCorrect(q: Question, picked: string[]): boolean {
  return picked.length === q.answer.length && q.answer.every((a) => picked.includes(a));
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
