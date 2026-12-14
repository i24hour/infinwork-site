import { cn } from "cn";

import { BACKING_LINE } from "@/lib/site";

export function EfStamp({
  inverted = false,
  className,
}: {
  inverted?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-2 py-1 text-[0.65rem] font-medium tracking-[0.16em] uppercase",
        inverted
          ? "border-background/40 text-background"
          : "border-foreground/25 text-foreground",
        className,
      )}
    >
      {BACKING_LINE}
    </span>
  );
}
