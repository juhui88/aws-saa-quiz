"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { ClientOnly } from "./ClientOnly";

function WrongBadge() {
  const n = useStore((s) => Object.keys(s.wrong).length);
  if (!n) return null;
  return (
    <span className="ml-1 rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white tabular-nums">{n}</span>
  );
}

const ITEMS: { href: string; label: string }[] = [
  { href: "/", label: "홈" },
  { href: "/all/", label: "전체" },
  { href: "/random/", label: "랜덤 10" },
  { href: "/exam/", label: "실전" },
  { href: "/wrong/", label: "오답노트" },
  { href: "/bookmarks/", label: "북마크" },
  { href: "/settings/", label: "백업" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex max-w-3xl items-center gap-1 overflow-x-auto px-4 py-2 text-sm">
        <Link href="/" className="mr-3 shrink-0 font-extrabold tracking-tight">
          AWS SAA <span className="text-blue-600">Quiz</span>
        </Link>
        {ITEMS.map((it) => {
          const active = it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`shrink-0 rounded-md px-2.5 py-1.5 ${
                active
                  ? "bg-zinc-100 font-semibold dark:bg-zinc-800"
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              {it.label}
              {it.href === "/wrong/" && (
                <ClientOnly fallback={null}>
                  <WrongBadge />
                </ClientOnly>
              )}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
