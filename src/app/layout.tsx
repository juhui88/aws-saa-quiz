import type { Metadata, Viewport } from "next";
import { Suspense, type ReactNode } from "react";
import { Nav } from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "AWS SAA-C03 Quiz",
  description: "AWS Solutions Architect Associate (SAA-C03) 문제 풀이",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <Suspense>
          <Nav />
        </Suspense>
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
