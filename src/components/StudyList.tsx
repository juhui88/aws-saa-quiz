"use client";

import { useState, type ReactNode } from "react";
import { shuffle, useQuestions } from "@/lib/questions";
import { Practice } from "./Practice";

type Props = {
  title: string;
  /** 목록에 보여줄 문제 id (순서대로) */
  ids: string[];
  empty: ReactNode;
  /** 문항 오른쪽에 붙는 정보 */
  meta?: (id: string) => ReactNode;
  onRemove?: (id: string) => void;
  removeLabel?: string;
};

/** 오답노트·북마크처럼 문제 묶음을 목록으로 보여주고 다시 풀게 하는 화면 */
export function StudyList({ title, ids, empty, meta, onRemove, removeLabel = "삭제" }: Props) {
  const { byId } = useQuestions();
  // 풀이 중에는 시작할 때의 목록을 고정해 둔다 (풀면서 목록이 바뀌어도 순서 유지)
  const [session, setSession] = useState<{ ids: string[]; start: number } | null>(null);

  if (session) {
    return (
      <Practice
        ids={session.ids}
        initialIndex={session.start}
        onFinish={() => setSession(null)}
        header={
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-extrabold">{title}</h1>
            <button type="button" className="btn-secondary !py-1.5" onClick={() => setSession(null)}>
              목록으로
            </button>
          </div>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-extrabold">{title}</h1>
      {ids.length === 0 ? (
        <div className="card text-center text-sm text-zinc-500">{empty}</div>
      ) : (
        <>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn-primary flex-1"
              onClick={() => setSession({ ids: shuffle(ids), start: 0 })}
            >
              {ids.length}문제 섞어서 풀기
            </button>
            <button type="button" className="btn-secondary" onClick={() => setSession({ ids, start: 0 })}>
              순서대로
            </button>
          </div>
          <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {ids.map((id, i) => {
              const q = byId.get(id);
              if (!q) return null;
              const first = q.stem.find((b) => b.t === "text");
              return (
                <li key={id} className="flex items-center gap-3 p-3 text-sm">
                  <button
                    type="button"
                    className="flex min-w-0 flex-1 items-center gap-3 text-left hover:text-blue-600"
                    onClick={() => setSession({ ids, start: i })}
                  >
                    <span className="w-16 shrink-0 font-semibold">{q.label}</span>
                    <span className="line-clamp-1 text-zinc-500">{first?.t === "text" ? first.v : "(이미지 문제)"}</span>
                  </button>
                  {meta && <span className="shrink-0 text-xs text-zinc-500">{meta(id)}</span>}
                  {onRemove && (
                    <button
                      type="button"
                      className="shrink-0 rounded px-1.5 text-xs text-zinc-400 hover:bg-zinc-100 hover:text-rose-600 dark:hover:bg-zinc-800"
                      onClick={() => onRemove(id)}
                      aria-label={`${q.label} ${removeLabel}`}
                    >
                      {removeLabel}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
