"use client";

import { useEffect, useState } from "react";
import { QuestionCard, togglePick } from "@/components/QuestionCard";
import { BookmarkButton, NoteEditor } from "@/components/QuestionExtras";
import { isCorrect, shuffle, useQuestions } from "@/lib/questions";
import { useStore, type ExamResult, type ExamSession } from "@/lib/store";
import { useHotkeys } from "@/lib/useHotkeys";

// 실제 SAA-C03: 65문항, 130분, 1000점 만점 중 720점 이상 합격
const EXAM_COUNT = 65;
const EXAM_MINUTES = 130;
const PASS_RATIO = 0.72;

function fmt(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${h ? `${h}:` : ""}${pad(m)}:${pad(s % 60)}`;
}

export function ExamMode() {
  const exam = useStore((s) => s.exam);
  const lastExam = useStore((s) => s.lastExam);
  const [showResult, setShowResult] = useState(false);

  if (exam) return <Running exam={exam} onSubmitted={() => setShowResult(true)} />;
  if (showResult && lastExam) return <Result result={lastExam} onBack={() => setShowResult(false)} />;
  return <Start onShowLast={lastExam ? () => setShowResult(true) : undefined} />;
}

function Start({ onShowLast }: { onShowLast?: () => void }) {
  const { list } = useQuestions();
  const setExam = useStore((s) => s.setExam);
  const history = useStore((s) => s.examHistory);

  function start() {
    const now = Date.now();
    setExam({
      ids: shuffle(list.map((q) => q.id)).slice(0, EXAM_COUNT),
      picks: {},
      flags: [],
      current: 0,
      startedAt: now,
      endsAt: now + EXAM_MINUTES * 60_000,
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-extrabold">🎯 실전 모의고사</h1>
      <div className="card space-y-3 text-sm">
        <ul className="list-inside list-disc space-y-1 text-zinc-600 dark:text-zinc-400">
          <li>
            실제 SAA-C03 시험처럼 <b>{EXAM_COUNT}문항 / {EXAM_MINUTES}분</b>
          </li>
          <li>풀이 중에는 정답을 보여주지 않고, 제출 후 한 번에 채점합니다</li>
          <li>헷갈리는 문제는 🚩 표시해 두고 제출 전 검토 화면에서 다시 볼 수 있어요</li>
          <li>합격 기준: 정답률 {PASS_RATIO * 100}% (720 / 1000점)</li>
          <li>시간이 끝나면 자동으로 제출됩니다. 새로고침해도 이어서 풀 수 있어요</li>
        </ul>
        <button type="button" className="btn-primary w-full" onClick={start}>
          시험 시작
        </button>
        {onShowLast && (
          <button type="button" className="btn-secondary w-full" onClick={onShowLast}>
            지난 시험 결과 보기
          </button>
        )}
      </div>

      {history.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-zinc-500">응시 기록</h2>
          <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 text-sm dark:divide-zinc-800 dark:border-zinc-800">
            {[...history].reverse().map((h) => {
              const ratio = h.correct / h.total;
              return (
                <li key={h.at} className="flex items-center gap-3 p-3">
                  <span className="text-zinc-500">{new Date(h.at).toLocaleString("ko-KR")}</span>
                  <span className="ml-auto font-semibold">
                    {h.correct}/{h.total} ({Math.round(ratio * 100)}%)
                  </span>
                  <span className={ratio >= PASS_RATIO ? "text-emerald-600" : "text-rose-600"}>
                    {ratio >= PASS_RATIO ? "합격" : "불합격"}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

function Running({ exam, onSubmitted }: { exam: ExamSession; onSubmitted: () => void }) {
  const { byId } = useQuestions();
  const updateExam = useStore((s) => s.updateExam);
  const finishExam = useStore((s) => s.finishExam);
  const setExam = useStore((s) => s.setExam);
  const record = useStore((s) => s.record);
  const [now, setNow] = useState(() => Date.now());
  const [reviewing, setReviewing] = useState(false);

  const remaining = (exam.endsAt - now) / 1000;
  const id = exam.ids[exam.current];
  const q = byId.get(id)!;
  const picked = exam.picks[id] ?? [];
  const flagged = exam.flags.includes(id);
  const answered = exam.ids.filter((i) => (exam.picks[i]?.length ?? 0) > 0).length;

  function submit() {
    let correct = 0;
    for (const qid of exam.ids) {
      const p = exam.picks[qid];
      const qq = byId.get(qid);
      if (!qq || !p?.length) continue; // 안 푼 문제는 오답 처리, 풀이 기록에는 남기지 않음
      const ok = isCorrect(qq, p);
      if (ok) correct++;
      record(qid, ok);
    }
    const result: ExamResult = {
      ids: exam.ids,
      picks: exam.picks,
      correct,
      total: exam.ids.length,
      usedSec: Math.round((Math.min(Date.now(), exam.endsAt) - exam.startedAt) / 1000),
      at: Date.now(),
    };
    finishExam(result);
    onSubmitted();
    window.scrollTo({ top: 0 });
  }

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // 시간 종료 시 자동 제출
  useEffect(() => {
    if (remaining <= 0) submit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining <= 0]);

  function go(i: number) {
    if (i < 0 || i >= exam.ids.length) return;
    updateExam({ current: i });
    setReviewing(false);
    window.scrollTo({ top: 0 });
  }

  function pick(p: string[]) {
    updateExam({ picks: { ...exam.picks, [id]: p } });
  }

  useHotkeys({
    onOption: (i) => {
      const o = q.options[i];
      if (o && !reviewing) pick(togglePick(q, picked, o.key));
    },
    onEnter: () => !reviewing && go(exam.current + 1),
    onPrev: () => !reviewing && go(exam.current - 1),
    onNext: () => !reviewing && go(exam.current + 1),
  });

  function confirmSubmit() {
    const left = exam.ids.length - answered;
    const msg = left > 0 ? `아직 ${left}문제를 풀지 않았어요. 제출할까요?` : "제출하고 채점할까요?";
    if (window.confirm(msg)) submit();
  }

  function quit() {
    if (window.confirm("시험을 중단할까요? 지금까지 푼 답은 저장되지 않아요.")) setExam(null);
  }

  const timer = (
    <span
      className={`font-mono text-sm font-bold tabular-nums ${remaining < 600 ? "text-rose-600" : ""}`}
      aria-label="남은 시간"
    >
      ⏱ {fmt(remaining)}
    </span>
  );

  if (reviewing) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold">검토</h1>
          {timer}
        </div>
        <p className="text-sm text-zinc-500">
          {exam.ids.length}문제 중 {answered}문제 답함 · 🚩 {exam.flags.length}개 표시
        </p>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
          {exam.ids.map((qid, i) => {
            const done = (exam.picks[qid]?.length ?? 0) > 0;
            const f = exam.flags.includes(qid);
            return (
              <button
                key={qid}
                type="button"
                onClick={() => go(i)}
                className={`relative rounded-md border py-2 text-sm font-semibold ${
                  done
                    ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                    : "border-zinc-300 text-zinc-500 dark:border-zinc-700"
                }`}
              >
                {i + 1}
                {f && <span className="absolute -top-1.5 -right-1 text-xs">🚩</span>}
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-secondary" onClick={() => setReviewing(false)}>
            문제로 돌아가기
          </button>
          <div className="flex-1" />
          <button type="button" className="btn-primary" onClick={confirmSubmit}>
            제출하기
          </button>
        </div>
        <button type="button" className="text-xs text-zinc-400 underline" onClick={quit}>
          시험 중단
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold">
          {exam.current + 1} / {exam.ids.length}
        </span>
        <span className="text-xs text-zinc-400">답함 {answered}</span>
        <div className="flex-1" />
        {timer}
      </div>

      <QuestionCard
        key={id}
        q={q}
        picked={picked}
        revealed={false}
        onPick={pick}
        tools={
          <button
            type="button"
            onClick={() =>
              updateExam({ flags: flagged ? exam.flags.filter((f) => f !== id) : [...exam.flags, id] })
            }
            className={`rounded-md px-2 py-1 text-sm ${
              flagged ? "bg-amber-100 dark:bg-amber-900/50" : "text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            🚩 {flagged ? "표시됨" : "나중에 검토"}
          </button>
        }
      />

      <nav className="sticky bottom-0 -mx-4 flex gap-2 border-t border-zinc-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <button type="button" className="btn-secondary" onClick={() => go(exam.current - 1)} disabled={exam.current === 0}>
          ← 이전
        </button>
        <button type="button" className="btn-secondary" onClick={() => setReviewing(true)}>
          검토
        </button>
        <div className="flex-1" />
        {exam.current < exam.ids.length - 1 ? (
          <button type="button" className="btn-primary" onClick={() => go(exam.current + 1)}>
            다음 →
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={() => setReviewing(true)}>
            검토 후 제출
          </button>
        )}
      </nav>
    </div>
  );
}

function Result({ result, onBack }: { result: ExamResult; onBack: () => void }) {
  const { byId } = useQuestions();
  const [filter, setFilter] = useState<"wrong" | "all">("wrong");
  const ratio = result.correct / result.total;
  const pass = ratio >= PASS_RATIO;
  const items = result.ids
    .map((id) => {
      const q = byId.get(id);
      const p = result.picks[id] ?? [];
      return q ? { q, p, ok: isCorrect(q, p) } : null;
    })
    .filter((x) => x !== null);
  const shown = filter === "wrong" ? items.filter((x) => !x.ok) : items;

  return (
    <div className="space-y-6">
      <div className="card text-center">
        <p className={`text-lg font-extrabold ${pass ? "text-emerald-600" : "text-rose-600"}`}>
          {pass ? "🎉 합격" : "불합격"}
        </p>
        <p className="mt-1 text-4xl font-extrabold">
          {result.correct} <span className="text-xl text-zinc-400">/ {result.total}</span>
        </p>
        <p className="mt-1 text-sm text-zinc-500">
          정답률 {Math.round(ratio * 100)}% · 환산 약 {Math.round(ratio * 1000)}점 (합격선 720) · 소요{" "}
          {fmt(result.usedSec)}
        </p>
        <p className="mt-1 text-xs text-zinc-400">실제 시험은 비례 환산이 아니라서 참고용이에요.</p>
      </div>

      <div className="flex items-center gap-2">
        <h2 className="font-bold">문항 다시 보기</h2>
        <div className="flex-1" />
        <button
          type="button"
          className={filter === "wrong" ? "btn-primary !py-1" : "btn-secondary !py-1"}
          onClick={() => setFilter("wrong")}
        >
          틀린 문제 ({items.filter((x) => !x.ok).length})
        </button>
        <button
          type="button"
          className={filter === "all" ? "btn-primary !py-1" : "btn-secondary !py-1"}
          onClick={() => setFilter("all")}
        >
          전체
        </button>
      </div>

      <div className="space-y-10">
        {shown.map(({ q, p }) => (
          <div key={q.id} className="border-t border-zinc-200 pt-6 dark:border-zinc-800">
            {p.length === 0 && <p className="mb-2 text-xs font-semibold text-rose-600">풀지 않은 문제</p>}
            <QuestionCard
              q={q}
              picked={p}
              revealed
              onPick={() => {}}
              tools={<BookmarkButton id={q.id} />}
              footer={<NoteEditor id={q.id} />}
            />
          </div>
        ))}
        {shown.length === 0 && <p className="text-center text-sm text-zinc-500">틀린 문제가 없어요!</p>}
      </div>

      <button type="button" className="btn-secondary w-full" onClick={onBack}>
        모의고사 처음으로
      </button>
    </div>
  );
}
