"use client";

import { useState } from "react";
import { Practice } from "@/components/Practice";
import { useQuestions } from "@/lib/questions";
import { useStore } from "@/lib/store";

export function AllMode() {
  const { list } = useQuestions();
  const allIndex = useStore((s) => s.allIndex);
  const setAllIndex = useStore((s) => s.setAllIndex);
  // 번호 이동 시 Practice 를 새로 마운트해서 위치를 바꾼다
  const [jump, setJump] = useState({ index: allIndex, key: 0 });
  const [input, setInput] = useState("");

  const ids = list.map((q) => q.id);

  function go(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(input.replace(/[^0-9]/g, ""));
    // 같은 번호가 (1)/(2)로 나뉜 경우 첫 번째로
    const i = list.findIndex((q) => q.num >= n);
    if (!n || i < 0) return;
    setAllIndex(i);
    setJump((j) => ({ index: i, key: j.key + 1 }));
    setInput("");
  }

  return (
    <Practice
      key={jump.key}
      ids={ids}
      initialIndex={jump.index}
      onIndexChange={setAllIndex}
      header={
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-xl font-extrabold">📚 전체 문제</h1>
          <form onSubmit={go} className="flex gap-1">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              inputMode="numeric"
              placeholder="문제 번호"
              className="w-24 rounded-lg border border-zinc-300 bg-transparent px-2 py-1.5 text-sm dark:border-zinc-700"
            />
            <button type="submit" className="btn-secondary !px-3 !py-1.5">
              이동
            </button>
          </form>
        </div>
      }
    />
  );
}
