"use client";

import type { ReactNode } from "react";
import type { Question } from "@/lib/types";
import { Blocks } from "./Blocks";

type Props = {
  q: Question;
  picked: string[];
  onPick: (picked: string[]) => void;
  /** true 면 정답/오답을 색으로 표시하고 선택을 잠근다 */
  revealed: boolean;
  /** 제목 줄 오른쪽에 붙는 도구 (북마크 등) */
  tools?: ReactNode;
  /** 카드 아래에 붙는 영역 (메모 등) */
  footer?: ReactNode;
};

export function togglePick(q: Question, picked: string[], key: string): string[] {
  if (q.answer.length === 1) return [key];
  if (picked.includes(key)) return picked.filter((k) => k !== key);
  if (picked.length >= q.answer.length) return picked; // 정해진 개수 초과 선택 방지
  return [...picked, key].sort();
}

export function QuestionCard({ q, picked, onPick, revealed, tools, footer }: Props) {
  const multi = q.answer.length > 1;

  return (
    <article className="space-y-5">
      <header className="flex items-center gap-2">
        <h2 className="text-lg font-bold">{q.label}</h2>
        {multi && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
            {q.answer.length}개 선택
          </span>
        )}
        <div className="ml-auto flex items-center gap-1">{tools}</div>
      </header>

      <div className="text-[15px]">
        <Blocks blocks={q.stem} />
      </div>

      <ul className="space-y-2" role={multi ? "group" : "radiogroup"}>
        {q.options.map((o, i) => {
          const isPicked = picked.includes(o.key);
          const isAnswer = q.answer.includes(o.key);
          let tone =
            "border-zinc-200 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-500";
          if (isPicked && !revealed)
            tone = "border-blue-500 bg-blue-50 ring-1 ring-blue-500 dark:bg-blue-950/40";
          if (revealed && isAnswer)
            tone = "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500 dark:bg-emerald-950/40";
          else if (revealed && isPicked)
            tone = "border-rose-500 bg-rose-50 ring-1 ring-rose-500 dark:bg-rose-950/40";
          else if (revealed) tone = "border-zinc-200 opacity-60 dark:border-zinc-800";

          return (
            <li key={o.key}>
              <button
                type="button"
                role={multi ? "checkbox" : "radio"}
                aria-checked={isPicked}
                disabled={revealed}
                onClick={() => onPick(togglePick(q, picked, o.key))}
                className={`flex w-full gap-3 rounded-lg border p-3 text-left text-[15px] transition-colors disabled:cursor-default ${tone}`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center text-xs font-bold ${
                    multi ? "rounded" : "rounded-full"
                  } ${isPicked ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"}`}
                  title={`단축키 ${i + 1}`}
                >
                  {o.key}
                </span>
                <span className="min-w-0 flex-1">
                  <Blocks blocks={o.blocks} />
                </span>
                {revealed && isAnswer && <span className="shrink-0 text-emerald-600">✓</span>}
                {revealed && isPicked && !isAnswer && <span className="shrink-0 text-rose-600">✗</span>}
              </button>
            </li>
          );
        })}
      </ul>

      {revealed && (
        <p className="text-sm font-semibold">
          정답: <span className="text-emerald-600">{q.answer.join(", ")}</span>
        </p>
      )}

      {footer}
    </article>
  );
}
