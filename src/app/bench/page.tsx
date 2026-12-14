import type { Metadata } from "next";

import { BenchApp } from "@/components/bench/bench-app";

export const metadata: Metadata = {
  title: "The bench",
  description:
    "A shared InfinWork project for co-partners on Codex and Claude. Sample projects stay in this browser. Backed by EF.",
};

export default function BenchPage() {
  return (
    <main id="content">
      <BenchApp />
    </main>
  );
}
