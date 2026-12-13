"use client";

import { useState, type ReactNode } from "react";
import { isCorrect, useQuestions } from "@/lib/questions";
import { GRADUATE_STREAK, useStore } from "@/lib/store";
import { useHotkeys } from "@/lib/useHotkeys";
import { QuestionCard, togglePick } from "./QuestionCard";
import { BookmarkButton, NoteEditor } from "./QuestionExtras";

export type PracticeResult = Record<string, boolean>;

type Props = {
  ids: string[];
  initialIndex?: number;
  onIndexChange?: (i: number) => void;
  /** 마지막 문제를 확인한 뒤 "결과 보기" 를 누르면 호출 */
  onFinish?: (result: PracticeResult) => void;
  /** 진행 바 위에 들어갈 영역 (번호 이동 등) */
  header?: ReactNode;
};

/** 한 문제씩 풀고 바로 정답을 확인하는 풀이 화면 (전체/랜덤/오답노트/북마크 공용) */
export function Practice({ ids, initialIndex = 0, onIndexChange, onFinish, header }: Props) {
  const { byId } = useQuestions();
  const record = useStore((s) => s.record);
  const wrong = useStore((s) => s.wrong);

  const [index, setIndexState] = useState(() => Math.min(initialIndex, ids.length - 1));
  const [picked, setPicked] = useState<Record<string, string[]>>({});
  const [result, setResult] = useState<PracticeResult>({});

  const id = ids[index];
  const q = byId.get(id);
  const myPick = picked[id] ?? [];
  const revealed = id in result;
  const ready = !!q && myPick.length === q.answer.length;
  const isLast = index === ids.length - 1;

  function setIndex(i: number) {
    if (i < 0 || i >= ids.length) return;
    setIndexState(i);
    onIndexChange?.(i);
    window.scrollTo({ top: 0 });
  }

  function check() {
    if (!q || revealed || !ready) return;
    const ok = isCorrect(q, myPick);
    setResult((r) => ({ ...r, [id]: ok }));
    record(id, ok);
  }

  function next() {
    if (isLast) {
      if (onFinish) onFinish(result);
    } else setIndex(index + 1);
  }

  useHotkeys({
    onOption: (i) => {
      const o = q?.options[i];
      if (q && o && !revealed) setPicked((p) => ({ ...p, [id]: togglePick(q, myPick, o.key) }));
    },
    onEnter: () => (revealed ? next() : check()),
    onPrev: () => setIndex(index - 1),
    onNext: () => setIndex(index + 1),
  });

  if (!q) return <p className="text-sm text-zinc-500">문제를 찾을 수 없습니다.</p>;

  const solved = Object.keys(result).length;
  const correct = Object.values(result).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {header}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-zinc-500">
          <span>
            {index + 1} / {ids.length}
          </span>
          <span>
            이번 풀이 {solved}문제 중 {correct}개 정답
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div
            className="h-full bg-blue-600 transition-all"
            style={{ width: `${((index + 1) / ids.length) * 100}%` }}
          />
        </div>
      </div>

      <QuestionCard
        key={id}
        q={q}
        picked={myPick}
        revealed={revealed}
        onPick={(p) => setPicked((s) => ({ ...s, [id]: p }))}
        tools={<BookmarkButton id={id} />}
      />

      {revealed && (
        <p
          className={`rounded-lg p-3 text-sm font-semibold ${
            result[id]
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
          }`}
        >
          {result[id] ? "정답입니다!" : "틀렸습니다. 오답노트에 저장했어요."}
          {result[id] && wrong[id] && (
            <span className="ml-1 font-normal">
              (오답노트 연속 정답 {wrong[id].streak}/{GRADUATE_STREAK} · {GRADUATE_STREAK - wrong[id].streak}번 더 맞히면
              오답노트에서 빠져요)
            </span>
          )}
        </p>
      )}

      {revealed && <NoteEditor key={`note-${id}`} id={id} />}

      <nav className="sticky bottom-0 -mx-4 flex gap-2 border-t border-zinc-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <button type="button" className="btn-secondary" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          ← 이전
        </button>
        <div className="flex-1" />
        {!revealed ? (
          <button type="button" className="btn-primary" onClick={check} disabled={!ready}>
            {ready ? "정답 확인" : `${q.answer.length}개 선택하세요`}
          </button>
        ) : isLast && !onFinish ? null : (
          <button type="button" className="btn-primary" onClick={next}>
            {isLast ? "결과 보기" : "다음 →"}
          </button>
        )}
        {!revealed && !isLast && (
          <button type="button" className="btn-secondary" onClick={() => setIndex(index + 1)}>
            건너뛰기
          </button>
        )}
      </nav>
    </div>
  );
}
