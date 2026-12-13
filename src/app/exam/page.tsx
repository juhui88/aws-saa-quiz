import type { Metadata } from "next";
import { ClientOnly } from "@/components/ClientOnly";
import { ExamMode } from "./ExamMode";

export const metadata: Metadata = { title: "실전 모의고사 · AWS SAA-C03 Quiz" };

export default function Page() {
  return (
    <ClientOnly>
      <ExamMode />
    </ClientOnly>
  );
}
