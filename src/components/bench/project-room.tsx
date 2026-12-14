"use client";

import { useId, useState } from "react";

import { BenchChip } from "@/components/bench-chip";
import { ConfirmDialog, PartnerDialog, WorkDialog } from "@/components/bench/dialogs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { benchLabel, formatWhen, statusLabel } from "@/lib/labels";
import { STATUSES, type BenchKind, type PartnerInput, type Profile, type Project, type WorkInput, type WorkStatus } from "@/lib/types";

function ownerName(project: Project, ownerId: string | null): string {
  if (!ownerId) {
    return "Unassigned";
  }
  return project.partners.find((partner) => partner.id === ownerId)?.name ?? "Unassigned";
}

export function ProjectRoom({
  project,
  profile,
  profileError,
  onProfile,
  onAddPartner,
  onRemovePartner,
  onAddWork,
  onStatus,
  onRemoveWork,
  onAddNote,
  onRemoveProject,
  onBack,
}: {
  project: Project;
  profile: Profile;
  profileError: string | null;
  onProfile: (profile: Profile) => void;
  onAddPartner: (input: PartnerInput) => string | null;
  onRemovePartner: (partnerId: string) => void;
  onAddWork: (input: WorkInput) => string | null;
  onStatus: (itemId: string, status: WorkStatus) => void;
  onRemoveWork: (itemId: string) => void;
  onAddNote: (body: string) => string | null;
  onRemoveProject: () => void;
  onBack: () => void;
}) {
  const nameId = useId();
  const noteId = useId();
  const [partnerOpen, setPartnerOpen] = useState(false);
  const [prefill, setPrefill] = useState<{ name: string; bench: BenchKind } | null>(null);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [noteNotice, setNoteNotice] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);

  const you = profile.name.trim().toLowerCase();
  const going = project.items.filter((item) => item.status !== "done").length;

  function openPartner(next: { name: string; bench: BenchKind } | null) {
    setPrefill(next);
    setPartnerOpen(true);
  }

  return (
    <section id="project" className="scroll-mt-24 grid min-w-0 gap-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="mb-3 text-sm text-muted-foreground underline-offset-4 hover:underline md:hidden"
          >
            All projects
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-serif text-4xl tracking-tight">{project.name}</h2>
            {project.sample ? (
              <span className="rounded-full border border-border px-2 py-0.5 text-[0.65rem] tracking-[0.14em] uppercase text-muted-foreground">
                Sample
              </span>
            ) : null}
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            {project.summary || "No summary yet."}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            {project.partners.length} co-partners · {going} not done · {project.items.length - going} done
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setRemoveOpen(true)}>
          Remove project
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="font-medium">Your place on this bench</h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Notes are signed with this name and the agent you use. Co-partners still see Codex and Claude on the same project.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="grid gap-1.5">
            <Label htmlFor={nameId}>Your name</Label>
            <Input
              id={nameId}
              value={profile.name}
              maxLength={60}
              className="h-10"
              autoComplete="name"
              placeholder="The name co-partners should see"
              aria-invalid={Boolean(profileError)}
              onChange={(event) => {
                setJoinError(null);
                onProfile({ ...profile, name: event.target.value });
              }}
            />
          </div>
          <div className="grid gap-1.5">
            <span className="text-sm font-medium" id={`${nameId}-bench`}>
              Your bench
            </span>
            <div role="group" aria-labelledby={`${nameId}-bench`} className="flex gap-2">
              {(["codex", "claude"] as const).map((bench) => {
                const pressed = profile.bench === bench;
                return (
                  <button
                    key={bench}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => onProfile({ ...profile, bench })}
                    className={`h-10 rounded-lg border px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                      pressed
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background"
                    }`}
                  >
                    {benchLabel(bench)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        {profileError || joinError ? (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {profileError ?? joinError}
          </p>
        ) : null}
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => {
            const name = profile.name.trim();
            if (!name) {
              setJoinError("Add your name first, then join this project.");
              return;
            }
            setJoinError(null);
            openPartner({ name, bench: profile.bench });
          }}
        >
          Add me to this project
        </Button>
      </div>

      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-2xl">Co-partners</h3>
          <Button variant="outline" size="sm" onClick={() => openPartner(null)}>
            Add a co-partner
          </Button>
        </div>
        {project.partners.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-4 py-6">
            <p className="font-medium">No co-partners on this project yet.</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Add the people on the work, and mark whether each of them uses Codex or Claude.
            </p>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {project.partners.map((partner) => {
              const isYou = you.length > 0 && partner.name.toLowerCase() === you;
              return (
                <li key={partner.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium break-words">
                        {partner.name}
                        {isYou ? <span className="text-muted-foreground"> · You</span> : null}
                      </p>
                      <div className="mt-2">
                        <BenchChip lane={partner.bench} />
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => onRemovePartner(partner.id)}>
                      Remove
                    </Button>
                  </div>
                  <p className="mt-3 text-sm leading-6 break-words text-muted-foreground">
                    {partner.focus || "No focus written yet."}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-2xl">Work</h3>
          <WorkDialog partners={project.partners} defaultLane={profile.bench} onAdd={onAddWork} />
        </div>
        {project.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-4 py-6">
            <p className="font-medium">Nothing is on the list.</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Add the next piece of work, and mark it Codex, Claude, or shared.
            </p>
          </div>
        ) : (
          <>
            {going === 0 ? (
              <p className="text-sm text-done">Everything on this list is done.</p>
            ) : null}
            <ul className="grid gap-3">
              {project.items.map((item) => (
                <li key={item.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <BenchChip lane={item.lane} />
                    <span className="text-sm text-muted-foreground">{ownerName(project, item.ownerId)}</span>
                  </div>
                  <h4 className="mt-3 font-medium break-words">{item.title}</h4>
                  {item.detail ? (
                    <p className="mt-2 text-sm leading-6 break-words text-muted-foreground">{item.detail}</p>
                  ) : null}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div role="group" aria-label={`Status for ${item.title}`} className="flex flex-wrap gap-1.5">
                      {STATUSES.map((status) => {
                        const pressed = item.status === status;
                        return (
                          <button
                            key={status}
                            type="button"
                            aria-pressed={pressed}
                            onClick={() => onStatus(item.id, status)}
                            className={`rounded-full border px-2.5 py-1 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                              pressed
                                ? "border-foreground bg-foreground text-background"
                                : "border-border text-muted-foreground"
                            }`}
                          >
                            {statusLabel(status)}
                          </button>
                        );
                      })}
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => onRemoveWork(item.id)}>
                      Remove
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="grid gap-4">
        <h3 className="font-serif text-2xl">Notes</h3>
        <p className="text-sm leading-6 text-muted-foreground">
          A note is the handoff. The person on the other bench should be able to pick up without opening your agent.
        </p>
        {project.notes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-4 py-6">
            <p className="font-medium">No notes yet.</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              This is where a Codex session hands work to a Claude session, and back.
            </p>
          </div>
        ) : (
          <ol className="grid gap-4">
            {project.notes.map((entry) => (
              <li key={entry.id} className="border-t border-border pt-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium break-words">
                    {entry.authorName}{" "}
                    <span className="font-normal text-muted-foreground">· {benchLabel(entry.authorBench)}</span>
                  </p>
                  <time dateTime={entry.createdAt} className="text-xs text-muted-foreground">
                    {formatWhen(entry.createdAt)}
                  </time>
                </div>
                <p className="mt-2 text-sm leading-6 break-words">{entry.body}</p>
              </li>
            ))}
          </ol>
        )}
        <form
          className="grid gap-3"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const message = onAddNote(note);
            if (message) {
              setNoteError(message);
              setNoteNotice(null);
              return;
            }
            setNote("");
            setNoteError(null);
            setNoteNotice("Added to the project.");
          }}
        >
          <Label htmlFor={noteId}>Leave a note</Label>
          <Textarea
            id={noteId}
            value={note}
            maxLength={600}
            placeholder="What the other bench should pick up"
            aria-invalid={Boolean(noteError)}
            onChange={(event) => {
              setNote(event.target.value);
              setNoteNotice(null);
            }}
          />
          {noteError ? (
            <p role="alert" className="text-sm text-destructive">
              {noteError}
            </p>
          ) : null}
          {noteNotice ? (
            <p role="status" className="text-sm text-done">
              {noteNotice}
            </p>
          ) : null}
          <div>
            <Button type="submit">Add note</Button>
          </div>
        </form>
      </div>

      <PartnerDialog
        open={partnerOpen}
        onOpenChange={setPartnerOpen}
        prefill={prefill}
        onAdd={onAddPartner}
      />
      <ConfirmDialog
        open={removeOpen}
        onOpenChange={setRemoveOpen}
        title="Remove this project?"
        description={
          project.sample
            ? `${project.name} will leave this browser. You can restore the samples later, but notes you added on this copy go with it.`
            : `${project.name} will leave this browser. It is not part of the sample set, so restore will not bring it back.`
        }
        confirmLabel="Remove project"
        onConfirm={onRemoveProject}
      />
    </section>
  );
}
