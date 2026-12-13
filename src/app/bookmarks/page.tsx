import type { Metadata } from "next";
import { ClientOnly } from "@/components/ClientOnly";
import { Bookmarks } from "./Bookmarks";

export const metadata: Metadata = { title: "북마크 · AWS SAA-C03 Quiz" };

export default function Page() {
  return (
    <ClientOnly>
      <Bookmarks />
    </ClientOnly>
  );
}
