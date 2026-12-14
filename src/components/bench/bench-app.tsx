"use client";

import { useEffect, useRef, useState } from "react";

import { ProjectList } from "@/components/bench/project-list";
import { ProjectRoom } from "@/components/bench/project-room";
import {
  addNote,
  addPartner,
  addWorkItem,
  createProject,
  loadBench,
  removePartner,
  removeProject,
  removeWorkItem,
  sampleState,
  saveBench,
  setItemStatus,
  updateProfile,
  type StoreResult,
} from "@/lib/bench-store";
import { prefersReducedMotion } from "@/lib/labels";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/site";
import type { BenchState, PartnerInput, Profile, ProjectInput, WorkInput, WorkStatus } from "@/lib/types";

function readHash(): string | null {
  const raw = window.location.hash.replace(/^#/, "");
  if (!raw) {
    return null;
  }
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function applyResult(
  result: StoreResult,
  commit: (state: BenchState) => void,
): string | null {
  if (!result.ok) {
    return result.message;
  }
  commit(result.state);
  return null;
}

export function BenchApp() {
  const loaded = useRef(false);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<BenchState | null>(null);
  const [persistence, setPersistence] = useState<"saved" | "memory">("saved");
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileRoom, setMobileRoom] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  function commit(next: BenchState) {
    setState(next);
    if (!saveBench(next)) {
      setPersistence("memory");
      setNotice("This browser is not keeping the bench. Changes last until you refresh.");
      return;
    }
    setPersistence("saved");
    setNotice(null);
  }

  useEffect(() => {
    if (loaded.current) {
      return;
    }
    loaded.current = true;
    const result = loadBench();
    const hash = readHash();
    const match = result.state.projects.find((project) => project.id === hash);
    setState(result.state);
    setPersistence(result.persistence);
    setNotice(result.notice);
    setSelectedId(match?.id ?? result.state.projects[0]?.id ?? null);
    setMobileRoom(Boolean(match));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || !selectedId) {
      return;
    }
    const nextUrl = `${window.location.pathname}${window.location.search}#${encodeURIComponent(selectedId)}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (current !== nextUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [ready, selectedId]);

  function selectProject(id: string) {
    setSelectedId(id);
    setMobileRoom(true);
    if (window.innerWidth >= 768) {
      return;
    }
    window.requestAnimationFrame(() => {
      document.getElementById("project")?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  if (!ready || !state) {
    return (
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-[17rem_minmax(0,1fr)]" aria-busy="true">
        <div className="h-64 rounded-xl bg-muted" />
        <div className="h-96 rounded-xl bg-muted" />
        <p className="sr-only">Loading the bench.</p>
      </div>
    );
  }

  const selected = state.projects.find((project) => project.id === selectedId) ?? null;

  function onCreate(input: ProjectInput): string | null {
    const result = createProject(state!, input);
    const message = applyResult(result, commit);
    if (!message && result.ok && result.projectId) {
      selectProject(result.projectId);
    }
    return message;
  }

  function onRestore() {
    const next = sampleState();
    commit(next);
    setSelectedId(next.projects[0]?.id ?? null);
    setMobileRoom(false);
    setProfileError(null);
    setNotice("Sample projects restored in this browser.");
  }

  function onProfile(profile: Profile) {
    if (!state) {
      return;
    }
    const result = updateProfile(state, profile);
    if (!result.ok) {
      setProfileError(result.message);
      return;
    }
    setProfileError(null);
    commit(result.state);
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6">
      <header className="max-w-2xl">
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">The bench</p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">One project, both agents.</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Sample projects live in this browser. What you add stays on this machine. InfinWork is backed by EF.
          Contact and support:{" "}
          <a href={SUPPORT_MAILTO} className="text-foreground underline decoration-foreground/30 underline-offset-4">
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
        {persistence === "memory" || notice ? (
          <p role="status" className="mt-4 rounded-lg border border-border bg-card px-3 py-2 text-sm">
            {notice ?? "This browser is not keeping the bench. Changes last until you refresh."}
          </p>
        ) : null}
      </header>

      <div className="grid items-start gap-8 md:grid-cols-[17rem_minmax(0,1fr)]">
        <div className={mobileRoom ? "hidden md:block" : "block"}>
          <ProjectList
            projects={state.projects}
            selectedId={selected?.id ?? null}
            onSelect={selectProject}
            onCreate={onCreate}
            onRestore={onRestore}
          />
        </div>
        <div className={!mobileRoom ? "hidden md:block" : "block"}>
          {selected ? (
            <ProjectRoom
              project={selected}
              profile={state.profile}
              profileError={profileError}
              onProfile={onProfile}
              onAddPartner={(input: PartnerInput) => {
                if (!state) {
                  return "The bench is still opening.";
                }
                return applyResult(addPartner(state, selected.id, input), commit);
              }}
              onRemovePartner={(partnerId) => {
                const result = removePartner(state, selected.id, partnerId);
                applyResult(result, commit);
              }}
              onAddWork={(input: WorkInput) =>
                applyResult(addWorkItem(state, selected.id, input), commit)
              }
              onStatus={(itemId, status: WorkStatus) => {
                applyResult(setItemStatus(state, selected.id, itemId, status), commit);
              }}
              onRemoveWork={(itemId) => {
                applyResult(removeWorkItem(state, selected.id, itemId), commit);
              }}
              onAddNote={(body) => {
                const result = addNote(state, selected.id, body);
                if (!result.ok && result.message.startsWith("Put your name")) {
                  setProfileError(result.message);
                }
                return applyResult(result, commit);
              }}
              onRemoveProject={() => {
                const result = removeProject(state, selected.id);
                if (!result.ok) {
                  return;
                }
                commit(result.state);
                const next = result.state.projects[0]?.id ?? null;
                setSelectedId(next);
                setMobileRoom(false);
              }}
              onBack={() => setMobileRoom(false)}
            />
          ) : (
            <div className="rounded-xl border border-dashed border-border px-4 py-8">
              <p className="font-medium">Choose a project, or open a new one.</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                A project is the shared place. Codex and Claude stay where they are. The work is listed here.
              </p>
              <button
                type="button"
                onClick={() => setMobileRoom(false)}
                className="mt-4 text-sm underline-offset-4 hover:underline md:hidden"
              >
                Back to projects
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
