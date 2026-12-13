"use client";

import { useRef, useState } from "react";
import { initialState, useStore, type State } from "@/lib/store";

const APP = "aws-saa-quiz";

type Backup = { app: typeof APP; version: 1; exportedAt: string; data: State };

function snapshot(): State {
  const s = useStore.getState();
  const data = {} as Record<string, unknown>;
  for (const k of Object.keys(initialState)) data[k] = s[k as keyof State];
  return data as State;
}

function isBackup(x: unknown): x is Backup {
  if (!x || typeof x !== "object") return false;
  const b = x as Partial<Backup>;
  return b.app === APP && !!b.data && typeof b.data === "object" && typeof b.data.stats === "object";
}

export function Settings() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const stats = useStore((s) => s.stats);
  const wrong = useStore((s) => s.wrong);
  const bookmarks = useStore((s) => s.bookmarks);
  const notes = useStore((s) => s.notes);
  const history = useStore((s) => s.examHistory);

  function exportJson() {
    const backup: Backup = { app: APP, version: 1, exportedAt: new Date().toISOString(), data: snapshot() };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `aws-saa-quiz-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg({ ok: true, text: "백업 파일을 저장했어요." });
  }

  async function importJson(file: File) {
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isBackup(parsed)) throw new Error("이 앱의 백업 파일이 아니에요.");
      if (!window.confirm("지금 기기의 기록을 백업 파일 내용으로 덮어쓸까요?")) return;
      useStore.setState({ ...initialState, ...parsed.data });
      setMsg({ ok: true, text: `${parsed.exportedAt.slice(0, 10)} 백업을 불러왔어요.` });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "불러오기에 실패했어요." });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function reset() {
    if (!window.confirm("모든 풀이 기록, 오답노트, 북마크, 메모, 모의고사 기록을 지울까요? 되돌릴 수 없어요.")) return;
    useStore.setState({ ...initialState });
    setMsg({ ok: true, text: "모든 기록을 지웠어요." });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-extrabold">⚙️ 백업 · 설정</h1>

      <section className="card space-y-2 text-sm">
        <h2 className="font-bold">저장된 기록</h2>
        <p className="text-zinc-500">
          푼 문제 {Object.keys(stats).length} · 오답노트 {Object.keys(wrong).length} · 북마크{" "}
          {Object.keys(bookmarks).length} · 메모 {Object.keys(notes).length} · 모의고사 {history.length}회
        </p>
        <p className="text-xs text-zinc-400">
          기록은 이 브라우저(localStorage)에만 저장돼요. 다른 기기로 옮기거나 브라우저 데이터를 지우기 전에 백업하세요.
        </p>
      </section>

      <section className="card space-y-3 text-sm">
        <h2 className="font-bold">백업</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={exportJson}>
            백업 파일 내보내기
          </button>
          <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>
            백업 파일 불러오기
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])}
          />
        </div>
        {msg && <p className={msg.ok ? "text-emerald-600" : "text-rose-600"}>{msg.text}</p>}
      </section>

      <section className="card space-y-3 text-sm">
        <h2 className="font-bold">초기화</h2>
        <button type="button" className="btn-danger" onClick={reset}>
          모든 기록 지우기
        </button>
      </section>
    </div>
  );
}
