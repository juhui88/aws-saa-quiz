"use client";

import { useState } from "react";
import { Practice, type PracticeResult } from "@/components/Practice";
import { shuffle, useQuestions } from "@/lib/questions";
import { useStore } from "@/lib/store";

const COUNT = 10;

type Phase = { kind: "start" } | { kind: "play"; ids: string[]; round: number } | { kind: "done"; ids: string[]; result: PracticeResult };

export function RandomMode() {
  const { list, byId } = useQuestions();
  const stats = useStore((s) => s.stats);
  const [unseenOnly, setUnseenOnly] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: "start" });

  const unseen = list.filter((q) => !stats[q.id]);
  const pool = unseenOnly ? unseen : list;

  function start() {
    const ids = shuffle(pool.map((q) => q.id)).slice(0, COUNT);
    setPhase((p) => ({ kind: "play", ids, round: p.kind === "play" ? p.round + 1 : 0 }));
  }

  if (phase.kind === "play") {
    return (
      <Practice
        key={phase.round + phase.ids.join()}
        ids={phase.ids}
        onFinish={(result) => setPhase({ kind: "done", ids: phase.ids, result })}
        header={<h1 className="text-xl font-extrabold">🎲 랜덤 {phase.ids.length}문제</h1>}
      />
    );
  }

  if (phase.kind === "done") {
    const correct = phase.ids.filter((id) => phase.result[id]).length;
    const total = phase.ids.length;
    return (
      <div className="space-y-6">
        <div className="card text-center">
          <p className="text-sm text-zinc-500">결과</p>
          <p className="mt-1 text-4xl font-extrabold">
            {correct} <span className="text-xl text-zinc-400">/ {total}</span>
          </p>
          <p className="mt-1 text-sm text-zinc-500">정답률 {Math.round((correct / total) * 100)}%</p>
        </div>
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {phase.ids.map((id) => {
            const q = byId.get(id)!;
            const r = phase.result[id];
            const first = q.stem.find((b) => b.t === "text");
            return (
              <li key={id} className="flex gap-3 p-3 text-sm">
                <span className={r ? "text-emerald-600" : r === false ? "text-rose-600" : "text-zinc-400"}>
                  {r ? "✓" : r === false ? "✗" : "–"}
                </span>
                <span className="w-16 shrink-0 font-semibold">{q.label}</span>
                <span className="line-clamp-1 text-zinc-500">{first?.t === "text" ? first.v : ""}</span>
              </li>
            );
          })}
        </ul>
        <div className="flex gap-2">
          <button type="button" className="btn-primary flex-1" onClick={start}>
            새로운 {COUNT}문제 풀기
          </button>
          <button type="button" className="btn-secondary" onClick={() => setPhase({ kind: "start" })}>
            처음으로
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-extrabold">🎲 랜덤 {COUNT}문제</h1>
      <div className="card space-y-4">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          전체 문제에서 무작위로 {COUNT}문제를 뽑아요. 한 문제씩 풀고 바로 정답을 확인합니다.
        </p>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={unseenOnly} onChange={(e) => setUnseenOnly(e.target.checked)} />
          아직 안 푼 문제에서만 뽑기 <span className="text-zinc-400">({unseen.length}문제 남음)</span>
        </label>
        <button type="button" className="btn-primary w-full" onClick={start} disabled={pool.length === 0}>
          시작하기
        </button>
      </div>
    </div>
  );
}
