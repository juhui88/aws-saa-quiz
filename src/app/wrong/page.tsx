import type { Metadata } from "next";
import { ClientOnly } from "@/components/ClientOnly";
import { WrongNote } from "./WrongNote";

export const metadata: Metadata = { title: "오답노트 · AWS SAA-C03 Quiz" };

export default function Page() {
  return (
    <ClientOnly>
      <WrongNote />
    </ClientOnly>
  );
}
