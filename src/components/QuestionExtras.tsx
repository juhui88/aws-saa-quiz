"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";

export function BookmarkButton({ id }: { id: string }) {
  const on = useStore((s) => !!s.bookmarks[id]);
  const toggle = useStore((s) => s.toggleBookmark);
  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      aria-pressed={on}
      title={on ? "북마크 해제" : "북마크"}
      className={`rounded-md px-2 py-1 text-sm ${
        on ? "bg-yellow-100 dark:bg-yellow-900/40" : "text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
      }`}
    >
      {on ? "★ 북마크됨" : "☆ 북마크"}
    </button>
  );
}

export function NoteEditor({ id }: { id: string }) {
  const note = useStore((s) => s.notes[id] ?? "");
  const setNote = useStore((s) => s.setNote);
  const [open, setOpen] = useState(!!note);

  if (!open) {
    return (
      <button type="button" className="text-sm text-zinc-500 hover:text-blue-600" onClick={() => setOpen(true)}>
        ✏️ 메모 추가
      </button>
    );
  }
  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold">✏️ 내 메모</span>
      <textarea
        value={note}
        onChange={(e) => setNote(id, e.target.value)}
        rows={3}
        placeholder="헷갈린 포인트, 정답 근거 등을 적어두세요. 자동 저장됩니다."
        className="w-full rounded-lg border border-zinc-300 bg-transparent p-2 text-sm dark:border-zinc-700"
      />
    </label>
  );
}
