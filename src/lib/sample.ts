import type { Project } from "@/lib/types";

// The home page describes these Northline items by name. Keep the two in step.
const SAMPLE: Project[] = [
  {
    id: "northline",
    name: "Northline",
    summary:
      "A billing desk for a three-person studio. Receipts, credits, and the tax rounding that keeps getting reopened.",
    createdAt: "2026-12-08T04:30:00.000Z",
    sample: true,
    partners: [
      {
        id: "meera",
        name: "Meera Shah",
        bench: "claude",
        focus: "Receipt language and the client-facing ledger",
      },
      {
        id: "jonah",
        name: "Jonah Adeyemi",
        bench: "codex",
        focus: "Invoice pipeline and tax rounding",
      },
      {
        id: "leela",
        name: "Leela Voss",
        bench: "claude",
        focus: "Edge cases, duplicates, and review",
      },
    ],
    items: [
      {
        id: "rounding",
        title: "Tax rounding on partial credits",
        detail:
          "Round half-up on the line, not on the total. The Codex draft is ready for the receipt sentence.",
        status: "handoff",
        ownerId: "jonah",
        lane: "codex",
      },
      {
        id: "receipt",
        title: "Receipt sentence for a credit",
        detail:
          "One sentence a client can read without a glossary. Leave the expiry question on its own item.",
        status: "open",
        ownerId: "meera",
        lane: "claude",
      },
      {
        id: "duplicate",
        title: "Duplicate payment guard",
        detail:
          "If the same reference arrives twice, keep the first and show the second as already recorded.",
        status: "done",
        ownerId: "leela",
        lane: "claude",
      },
      {
        id: "expiry",
        title: "Do credits expire?",
        detail:
          "A shared decision. Neither bench should invent a policy in a side chat.",
        status: "open",
        ownerId: null,
        lane: "shared",
      },
    ],
    notes: [
      {
        id: "note-jonah",
        authorName: "Jonah Adeyemi",
        authorBench: "codex",
        body: "Codex run landed the rounding fix on the draft. I am handing the receipt sentence to Meera. Please do not reopen rounding until that sentence is on the project.",
        createdAt: "2026-12-12T08:10:00.000Z",
      },
      {
        id: "note-meera",
        authorName: "Meera Shah",
        authorBench: "claude",
        body: "Claude draft of the receipt: “This credit applies to your next invoice and does not expire.” I left expiry as its own item so we decide it together.",
        createdAt: "2026-12-13T11:40:00.000Z",
      },
      {
        id: "note-leela",
        authorName: "Leela Voss",
        authorBench: "claude",
        body: "Duplicate guard is done. I checked the twice-sent reference from the studio sample file. The next person can treat that item as closed.",
        createdAt: "2026-12-13T15:05:00.000Z",
      },
    ],
  },
  {
    id: "kiln",
    name: "Kiln",
    summary:
      "A small component kit. One co-partner builds the primitives in Codex. The other writes the empty, error, and loading states in Claude.",
    createdAt: "2026-12-10T06:00:00.000Z",
    sample: true,
    partners: [
      {
        id: "anika",
        name: "Anika Rao",
        bench: "codex",
        focus: "Button, field, and dialog primitives",
      },
      {
        id: "samir",
        name: "Samir Qureshi",
        bench: "claude",
        focus: "Empty, error, and loading copy",
      },
    ],
    items: [
      {
        id: "empty-copy",
        title: "Empty state when a project has no co-partners",
        detail:
          "Say who is missing, and that each person brings Codex or Claude.",
        status: "open",
        ownerId: "samir",
        lane: "claude",
      },
      {
        id: "focus-ring",
        title: "Focus ring on the dialog close control",
        detail: "The close control needs a visible ring before the kit is shared.",
        status: "handoff",
        ownerId: "anika",
        lane: "codex",
      },
      {
        id: "loading-copy",
        title: "Name the loading state in words",
        detail: "The label should say what is opening, not only the word loading.",
        status: "done",
        ownerId: "samir",
        lane: "claude",
      },
    ],
    notes: [
      {
        id: "note-anika",
        authorName: "Anika Rao",
        authorBench: "codex",
        body: "Codex pass moved the focus ring onto the close control. Samir, the empty-state copy is yours.",
        createdAt: "2026-12-12T13:20:00.000Z",
      },
      {
        id: "note-samir",
        authorName: "Samir Qureshi",
        authorBench: "claude",
        body: "Claude draft: “No co-partners on this project yet. Add the people on the work, and the bench each of them uses.”",
        createdAt: "2026-12-14T04:15:00.000Z",
      },
    ],
  },
];

export function sampleProjects(): Project[] {
  return structuredClone(SAMPLE);
}

export function getSampleProject(id: string): Project | undefined {
  return sampleProjects().find((project) => project.id === id);
}
