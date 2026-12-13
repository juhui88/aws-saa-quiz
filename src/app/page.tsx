import Link from "next/link";
import { ClientOnly } from "@/components/ClientOnly";
import { Dashboard } from "@/components/Dashboard";

const MODES: { href: string; title: string; desc: string; emoji: string }[] = [
  {
    href: "/exam/",
    emoji: "🎯",
    title: "실전 모의고사",
    desc: "실제 시험처럼 65문항 / 130분. 제출 후 한 번에 채점하고 합격 여부를 알려줘요.",
  },
  {
    href: "/all/",
    emoji: "📚",
    title: "전체 문제",
    desc: "Q1부터 순서대로 풀기. 마지막으로 보던 문제부터 이어서 풀 수 있어요.",
  },
  {
    href: "/random/",
    emoji: "🎲",
    title: "랜덤 10문제",
    desc: "무작위 10문제를 풀고 바로 채점. 짧게 감 잡기 좋아요.",
  },
  {
    href: "/wrong/",
    emoji: "❌",
    title: "오답노트",
    desc: "틀린 문제가 자동으로 모여요. 연속 2번 맞히면 졸업!",
  },
  {
    href: "/bookmarks/",
    emoji: "★",
    title: "북마크 · 메모",
    desc: "맞혔지만 헷갈렸던 문제, 직접 정리한 메모를 모아 다시 풀기.",
  },
];

export default function Home() {
  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-extrabold tracking-tight">AWS SAA-C03 문제 풀이</h1>
        <p className="mt-1 text-sm text-zinc-500">
          724문항 · 풀이 기록은 이 기기의 브라우저에만 저장됩니다.{" "}
          <Link href="/settings/" className="underline">
            백업하기
          </Link>
        </p>
      </section>

      <ClientOnly fallback={<div className="h-40" />}>
        <Dashboard />
      </ClientOnly>

      <section className="grid gap-3 sm:grid-cols-2">
        {MODES.map((m) => (
          <Link key={m.href} href={m.href} className="card transition-colors hover:border-blue-500">
            <div className="text-2xl">{m.emoji}</div>
            <h2 className="mt-2 font-bold">{m.title}</h2>
            <p className="mt-1 text-sm text-zinc-500">{m.desc}</p>
          </Link>
        ))}
      </section>

      <p className="text-xs text-zinc-400">
        단축키: 1~6 또는 A~F 보기 선택 · Enter 정답 확인/다음 · ←/→ 이전/다음
      </p>
    </div>
  );
}
