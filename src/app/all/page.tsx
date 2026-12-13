import type { Metadata } from "next";
import { ClientOnly } from "@/components/ClientOnly";
import { AllMode } from "./AllMode";

export const metadata: Metadata = { title: "전체 문제 · AWS SAA-C03 Quiz" };

export default function Page() {
  return (
    <ClientOnly>
      <AllMode />
    </ClientOnly>
  );
}
