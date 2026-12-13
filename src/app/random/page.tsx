import type { Metadata } from "next";
import { ClientOnly } from "@/components/ClientOnly";
import { RandomMode } from "./RandomMode";

export const metadata: Metadata = { title: "랜덤 10문제 · AWS SAA-C03 Quiz" };

export default function Page() {
  return (
    <ClientOnly>
      <RandomMode />
    </ClientOnly>
  );
}
