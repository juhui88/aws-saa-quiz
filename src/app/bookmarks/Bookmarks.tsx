"use client";

import { useState } from "react";
import { StudyList } from "@/components/StudyList";
import { useQuestions } from "@/lib/questions";
import { useStore } from "@/lib/store";

export function Bookmarks() {
  const { list } = useQuestions();
  const bookmarks = useStore((s) => s.bookmarks);
  const notes = useStore((s) => s.notes);
  const toggleBookmark = useStore((s) => s.toggleBookmark);
  const [tab, setTab] = useState<"bookmarks" | "notes">("bookmarks");

  const ids = list.filter((q) => (tab === "bookmarks" ? bookmarks[q.id] : notes[q.id])).map((q) => q.id);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(
          [
            ["bookmarks", `★ 북마크 (${Object.keys(bookmarks).length})`],
            ["notes", `✏️ 메모한 문제 (${Object.keys(notes).length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={tab === key ? "btn-primary !py-1.5" : "btn-secondary !py-1.5"}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <StudyList
        key={tab}
        title={tab === "bookmarks" ? "★ 북마크" : "✏️ 메모한 문제"}
        ids={ids}
        empty={
          tab === "bookmarks"
            ? "문제 화면에서 ☆ 북마크를 누르면 여기 모여요."
            : "정답 확인 후 메모를 남기면 여기 모여요."
        }
        meta={(id) => (tab === "bookmarks" && notes[id] ? "메모 있음" : null)}
        onRemove={tab === "bookmarks" ? toggleBookmark : undefined}
        removeLabel="해제"
      />
    </div>
  );
}
