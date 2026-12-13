import type { Block } from "@/lib/types";

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-3">
      {blocks.map((b, i) =>
        b.t === "text" ? (
          <p key={i} className="whitespace-pre-line leading-relaxed">
            {b.v}
          </p>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- 정적 export, 원본 크기 그대로 사용
          <img
            key={i}
            src={b.src}
            alt="문제 이미지"
            className="max-w-full rounded-md border border-zinc-200 bg-white dark:border-zinc-700"
          />
        ),
      )}
    </div>
  );
}
