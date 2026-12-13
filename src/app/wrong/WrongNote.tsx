"use client";

import { StudyList } from "@/components/StudyList";
import { useQuestions } from "@/lib/questions";
import { GRADUATE_STREAK, useStore } from "@/lib/store";

export function WrongNote() {
  const { list } = useQuestions();
  const wrong = useStore((s) => s.wrong);
  const removeWrong = useStore((s) => s.removeWrong);

  // 많이 틀린 순, 같으면 문제 번호 순
  const ids = list
    .filter((q) => wrong[q.id])
    .sort((a, b) => wrong[b.id].misses - wrong[a.id].misses)
    .map((q) => q.id);

  return (
    <StudyList
      title="❌ 오답노트"
      ids={ids}
      empty={
        <>
          아직 틀린 문제가 없어요.
          <br />
          틀린 문제는 자동으로 여기 모이고, 연속 {GRADUATE_STREAK}번 맞히면 빠져요.
        </>
      }
      meta={(id) => (
        <>
          {wrong[id].misses}번 틀림 · 연속 {wrong[id].streak}/{GRADUATE_STREAK}
        </>
      )}
      onRemove={removeWrong}
      removeLabel="빼기"
    />
  );
}
