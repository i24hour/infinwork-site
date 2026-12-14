export const BENCHES = ["codex", "claude"] as const;

export const LANES = ["codex", "claude", "shared"] as const;

export const STATUSES = ["open", "handoff", "done"] as const;

export type BenchKind = (typeof BENCHES)[number];

export type WorkLane = (typeof LANES)[number];

export type WorkStatus = (typeof STATUSES)[number];

export type Partner = {
  id: string;
  name: string;
  bench: BenchKind;
  focus: string;
};

export type WorkItem = {
  id: string;
  title: string;
  detail: string;
  status: WorkStatus;
  ownerId: string | null;
  lane: WorkLane;
};

export type Note = {
  id: string;
  authorName: string;
  authorBench: BenchKind;
  body: string;
  createdAt: string;
};

export type Project = {
  id: string;
  name: string;
  summary: string;
  createdAt: string;
  sample: boolean;
  partners: Partner[];
  items: WorkItem[];
  notes: Note[];
};

export type Profile = {
  name: string;
  bench: BenchKind;
};

export type BenchState = {
  profile: Profile;
  projects: Project[];
};

export type PartnerInput = {
  name: string;
  bench: BenchKind;
  focus: string;
};

export type WorkInput = {
  title: string;
  detail: string;
  lane: WorkLane;
  ownerId: string | null;
};

export type ProjectInput = {
  name: string;
  summary: string;
};
