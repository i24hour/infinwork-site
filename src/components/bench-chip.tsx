import { cn } from "cn";

import { benchLabel, laneLabel } from "@/lib/labels";
import type { WorkLane } from "@/lib/types";

export function BenchChip({ lane }: { lane: WorkLane }) {
  const label = lane === "shared" ? laneLabel(lane) : benchLabel(lane);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
        lane === "codex" && "border-codex/40 text-codex",
        lane === "claude" && "border-claude/40 text-claude",
        lane === "shared" && "border-foreground/20 text-foreground",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          lane === "codex" && "bg-codex",
          lane === "claude" && "bg-claude",
          lane === "shared" && "bg-foreground",
        )}
      />
      {label}
    </span>
  );
}
