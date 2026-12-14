import type { BenchKind, WorkLane, WorkStatus } from "@/lib/types";

export function benchLabel(bench: BenchKind): string {
  switch (bench) {
    case "codex":
      return "Codex";
    case "claude":
      return "Claude";
    default: {
      const unreachable: never = bench;
      throw new Error(`Unhandled bench: ${String(unreachable)}`);
    }
  }
}

export function laneLabel(lane: WorkLane): string {
  switch (lane) {
    case "codex":
      return "Codex";
    case "claude":
      return "Claude";
    case "shared":
      return "Shared";
    default: {
      const unreachable: never = lane;
      throw new Error(`Unhandled lane: ${String(unreachable)}`);
    }
  }
}

export function statusLabel(status: WorkStatus): string {
  switch (status) {
    case "open":
      return "Open";
    case "handoff":
      return "Handoff";
    case "done":
      return "Done";
    default: {
      const unreachable: never = status;
      throw new Error(`Unhandled status: ${String(unreachable)}`);
    }
  }
}

export function isBenchKind(value: unknown): value is BenchKind {
  return value === "codex" || value === "claude";
}

export function isWorkLane(value: unknown): value is WorkLane {
  return value === "codex" || value === "claude" || value === "shared";
}

export function isWorkStatus(value: unknown): value is WorkStatus {
  return value === "open" || value === "handoff" || value === "done";
}

export function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
