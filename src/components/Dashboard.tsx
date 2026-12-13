"use client";

import Link from "next/link";
import { useQuestions } from "@/lib/questions";
import { useStore } from "@/lib/store";

const PASS = 0.72;

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-zinc-400">{sub}</p>}
    </div>
  );
}

export function Dashboard() {
  const { list } = useQuestions();
  const stats = useStore((s) => s.stats);
  const wrong = useStore((s) => s.wrong);
  const bookmarks = useStore((s) => s.bookmarks);
  const allIndex = useStore((s) => s.allIndex);
  const exam = useStore((s) => s.exam);
  const history = useStore((s) => s.examHistory);

  const solvedIds = list.filter((q) => stats[q.id]);
  const solved = solvedIds.length;
  const lastCorrect = solvedIds.filter((q) => stats[q.id].last).length;
  const recent = history.slice(-10);
  const lastExam = history.at(-1);

  return (
    <section className="space-y-4">
      {(exam || allIndex > 0) && (
        <div className="flex flex-wrap gap-2">
          {exam && (
            <Link href="/exam/" className="btn-primary">
              ⏱ 진행 중인 모의고사 이어하기 ({exam.current + 1}/{exam.ids.length})
            </Link>
          )}
          {allIndex > 0 && list[allIndex] && (
            <Link href="/all/" className="btn-secondary">
              📚 전체 문제 이어서 풀기 ({list[allIndex].label}부터)
            </Link>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="푼 문제" value={`${solved}`} sub={`전체 ${list.length}문제 중 ${Math.round((solved / list.length) * 100)}%`} />
        <Stat
          label="정답률"
          value={solved ? `${Math.round((lastCorrect / solved) * 100)}%` : "–"}
          sub="문항별 마지막 풀이 기준"
        />
        <Stat label="오답노트" value={`${Object.keys(wrong).length}`} sub={`북마크 ${Object.keys(bookmarks).length}개`} />
        <Stat
          label="최근 모의고사"
          value={lastExam ? `${Math.round((lastExam.correct / lastExam.total) * 100)}%` : "–"}
          sub={lastExam ? (lastExam.correct / lastExam.total >= PASS ? "합격선 통과" : "합격선 72% 미만") : "아직 응시 기록 없음"}
        />
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" title="진도">
        <div className="flex h-full" style={{ width: `${(solved / list.length) * 100}%` }}>
          <div className="h-full bg-emerald-500" style={{ width: `${solved ? (lastCorrect / solved) * 100 : 0}%` }} />
          <div className="h-full flex-1 bg-rose-400" />
        </div>
      </div>
      <p className="-mt-2 flex gap-3 text-xs text-zinc-500">
        <span>
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-500" />
          맞힘 {lastCorrect}
        </span>
        <span>
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-rose-400" />
          틀림 {solved - lastCorrect}
        </span>
        <span>
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />안 푼 문제{" "}
          {list.length - solved}
        </span>
      </p>

      {recent.length > 1 && (
        <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <p className="mb-3 text-xs text-zinc-500">모의고사 점수 추이 (최근 {recent.length}회)</p>
          <div className="relative flex h-28 items-end gap-2">
            <div
              className="absolute inset-x-0 border-t border-dashed border-amber-500"
              style={{ bottom: `${PASS * 100}%` }}
              title="합격선 72%"
            />
            {recent.map((h) => {
              const r = h.correct / h.total;
              return (
                <div key={h.at} className="flex h-full flex-1 flex-col justify-end" title={`${Math.round(r * 100)}%`}>
                  <div
                    className={`rounded-t ${r >= PASS ? "bg-emerald-500" : "bg-zinc-400 dark:bg-zinc-600"}`}
                    style={{ height: `${r * 100}%` }}
                  />
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-right text-[11px] text-amber-600">--- 합격선 72%</p>
        </div>
      )}
    </section>
  );
}
