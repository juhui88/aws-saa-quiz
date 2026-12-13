import type { Metadata } from "next";
import { ClientOnly } from "@/components/ClientOnly";
import { Settings } from "./Settings";

export const metadata: Metadata = { title: "백업 · 설정 · AWS SAA-C03 Quiz" };

export default function Page() {
  return (
    <ClientOnly>
      <Settings />
    </ClientOnly>
  );
}
