"use client";

import { useState } from "react";

import { cn } from "cn";

import { CreateProjectDialog, ConfirmDialog } from "@/components/bench/dialogs";
import { Button } from "@/components/ui/button";
import type { Project, ProjectInput } from "@/lib/types";

function goingCount(project: Project): number {
  return project.items.filter((item) => item.status !== "done").length;
}

export function ProjectList({
  projects,
  selectedId,
  onSelect,
  onCreate,
  onRestore,
}: {
  projects: Project[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCreate: (input: ProjectInput) => string | null;
  onRestore: () => void;
}) {
  const [restoreOpen, setRestoreOpen] = useState(false);

  return (
    <aside className="grid content-start gap-4">
      <div className="flex items-end justify-between gap-3">
        <h2 className="font-serif text-2xl tracking-tight">Projects</h2>
        <p className="text-xs text-muted-foreground">{projects.length} on this bench</p>
      </div>
      <CreateProjectDialog onCreate={onCreate} />
      {projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card px-4 py-6">
          <p className="font-medium">No projects in this browser.</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Open a project, then add the co-partners and the bench each of them uses.
          </p>
        </div>
      ) : (
        <ul className="grid gap-2">
          {projects.map((project) => {
            const selected = project.id === selectedId;
            const going = goingCount(project);
            return (
              <li key={project.id}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelect(project.id)}
                  className={cn(
                    "w-full rounded-xl border border-border bg-card px-3 py-3 text-left text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                    selected &&
                      "md:border-foreground md:bg-foreground md:text-background md:hover:bg-foreground",
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-medium">{project.name}</span>
                    {project.sample ? (
                      <span
                        className={cn(
                          "text-[0.65rem] tracking-[0.14em] text-muted-foreground uppercase",
                          selected && "md:text-background/70",
                        )}
                      >
                        Sample
                      </span>
                    ) : null}
                  </span>
                  <span
                    className={cn(
                      "mt-1 block text-xs text-muted-foreground",
                      selected && "md:text-background/75",
                    )}
                  >
                    {project.partners.length} co-partners · {going} not done
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <Button variant="ghost" size="sm" className="justify-start px-2" onClick={() => setRestoreOpen(true)}>
        Restore sample projects
      </Button>
      <ConfirmDialog
        open={restoreOpen}
        onOpenChange={setRestoreOpen}
        title="Restore sample projects?"
        description="This replaces every project in this browser with the Northline and Kiln samples. Projects you opened here will be removed."
        confirmLabel="Restore samples"
        onConfirm={onRestore}
      />
    </aside>
  );
}
