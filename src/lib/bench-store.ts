import { isBenchKind, isWorkLane, isWorkStatus } from "@/lib/labels";
import { sampleProjects } from "@/lib/sample";
import type {
  BenchState,
  Note,
  Partner,
  PartnerInput,
  Profile,
  Project,
  ProjectInput,
  WorkInput,
  WorkItem,
  WorkStatus,
} from "@/lib/types";

const STORAGE_KEY = "infinwork.bench.v1";

const LIMITS = {
  projects: 12,
  partners: 12,
  items: 40,
  notes: 80,
  name: 60,
  summary: 280,
  focus: 80,
  title: 120,
  detail: 400,
  note: 600,
  id: 80,
} as const;

export type StoreResult =
  | { ok: true; state: BenchState; projectId?: string }
  | { ok: false; message: string };

export type LoadResult = {
  state: BenchState;
  persistence: "saved" | "memory";
  notice: string | null;
};

function fail(message: string): StoreResult {
  return { ok: false, message };
}

function success(state: BenchState, projectId?: string): StoreResult {
  return projectId ? { ok: true, state, projectId } : { ok: true, state };
}

function createId(): string {
  return crypto.randomUUID();
}

export function sampleState(): BenchState {
  return {
    profile: { name: "", bench: "claude" },
    projects: sampleProjects(),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clip(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function parseId(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const id = value.trim();
  if (id.length === 0 || id.length > LIMITS.id) {
    return null;
  }
  return id;
}

function parsePartner(value: unknown): Partner | null {
  if (!isRecord(value)) {
    return null;
  }
  const id = parseId(value.id);
  if (!id || typeof value.name !== "string" || !isBenchKind(value.bench)) {
    return null;
  }
  const name = clip(value.name, LIMITS.name);
  if (!name) {
    return null;
  }
  const focus = typeof value.focus === "string" ? clip(value.focus, LIMITS.focus) : "";
  return { id, name, bench: value.bench, focus };
}

function parseItem(value: unknown): WorkItem | null {
  if (!isRecord(value)) {
    return null;
  }
  const id = parseId(value.id);
  if (
    !id ||
    typeof value.title !== "string" ||
    !isWorkStatus(value.status) ||
    !isWorkLane(value.lane)
  ) {
    return null;
  }
  const title = clip(value.title, LIMITS.title);
  if (!title) {
    return null;
  }
  const detail = typeof value.detail === "string" ? clip(value.detail, LIMITS.detail) : "";
  const ownerId =
    value.ownerId === null || value.ownerId === undefined ? null : parseId(value.ownerId);
  if (value.ownerId !== null && value.ownerId !== undefined && !ownerId) {
    return null;
  }
  return {
    id,
    title,
    detail,
    status: value.status,
    ownerId,
    lane: value.lane,
  };
}

function parseNote(value: unknown): Note | null {
  if (!isRecord(value)) {
    return null;
  }
  const id = parseId(value.id);
  if (
    !id ||
    typeof value.authorName !== "string" ||
    !isBenchKind(value.authorBench) ||
    typeof value.body !== "string" ||
    typeof value.createdAt !== "string"
  ) {
    return null;
  }
  const authorName = clip(value.authorName, LIMITS.name);
  const body = clip(value.body, LIMITS.note);
  if (!authorName || !body || Number.isNaN(new Date(value.createdAt).getTime())) {
    return null;
  }
  return {
    id,
    authorName,
    authorBench: value.authorBench,
    body,
    createdAt: value.createdAt,
  };
}

function uniqueById<T extends { id: string }>(items: T[]): T[] | null {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) {
      return null;
    }
    seen.add(item.id);
  }
  return items;
}

function parseProject(value: unknown): Project | null {
  if (!isRecord(value) || !Array.isArray(value.partners) || !Array.isArray(value.items)) {
    return null;
  }
  if (!Array.isArray(value.notes)) {
    return null;
  }
  const id = parseId(value.id);
  if (!id || typeof value.name !== "string" || typeof value.createdAt !== "string") {
    return null;
  }
  const name = clip(value.name, LIMITS.name);
  if (!name || Number.isNaN(new Date(value.createdAt).getTime())) {
    return null;
  }
  const partners = uniqueById(
    value.partners
      .map(parsePartner)
      .filter((partner): partner is Partner => partner !== null)
      .slice(0, LIMITS.partners),
  );
  const items = uniqueById(
    value.items
      .map(parseItem)
      .filter((item): item is WorkItem => item !== null)
      .slice(0, LIMITS.items),
  );
  const notes = uniqueById(
    value.notes
      .map(parseNote)
      .filter((note): note is Note => note !== null)
      .slice(0, LIMITS.notes),
  );
  if (!partners || !items || !notes) {
    return null;
  }
  const partnerIds = new Set(partners.map((partner) => partner.id));
  return {
    id,
    name,
    summary: typeof value.summary === "string" ? clip(value.summary, LIMITS.summary) : "",
    createdAt: value.createdAt,
    sample: value.sample === true,
    partners,
    items: items.map((item) =>
      item.ownerId && !partnerIds.has(item.ownerId) ? { ...item, ownerId: null } : item,
    ),
    notes,
  };
}

export function parseBenchState(value: unknown): BenchState | null {
  if (!isRecord(value) || !Array.isArray(value.projects)) {
    return null;
  }
  const projects: Project[] = [];
  for (const entry of value.projects) {
    const project = parseProject(entry);
    if (project) {
      projects.push(project);
    }
  }
  if (projects.length === 0 && value.projects.length > 0) {
    return null;
  }
  const ids = new Set(projects.map((project) => project.id));
  if (ids.size !== projects.length) {
    return null;
  }
  let profile: Profile = { name: "", bench: "claude" };
  if (isRecord(value.profile) && isBenchKind(value.profile.bench)) {
    const name = typeof value.profile.name === "string" ? value.profile.name.slice(0, LIMITS.name) : "";
    profile = { name, bench: value.profile.bench };
  }
  return { profile, projects: projects.slice(0, LIMITS.projects) };
}

export function loadBench(): LoadResult {
  const fresh = sampleState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return { state: fresh, persistence: "saved", notice: null };
    }
    const parsed = parseBenchState(JSON.parse(raw) as unknown);
    if (!parsed) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return {
        state: fresh,
        persistence: "saved",
        notice: "The saved bench could not be read, so the sample projects were restored.",
      };
    }
    return { state: parsed, persistence: "saved", notice: null };
  } catch {
    return {
      state: fresh,
      persistence: "memory",
      notice: "This browser is not keeping the bench. Changes last until you refresh.",
    };
  }
}

export function saveBench(state: BenchState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function requireProject(state: BenchState, projectId: string): Project | StoreResult {
  const project = state.projects.find((entry) => entry.id === projectId);
  if (!project) {
    return fail("That project is no longer on this bench.");
  }
  return project;
}

function isProject(value: Project | StoreResult): value is Project {
  return !("ok" in value);
}

function mapProject(
  state: BenchState,
  projectId: string,
  update: (project: Project) => Project,
): BenchState {
  return {
    ...state,
    projects: state.projects.map((project) =>
      project.id === projectId ? update(project) : project,
    ),
  };
}

export function createProject(state: BenchState, input: ProjectInput): StoreResult {
  const name = input.name.trim();
  const summary = input.summary.trim();
  if (!name) {
    return fail("Name the project.");
  }
  if (name.length > LIMITS.name) {
    return fail(`Keep the name under ${LIMITS.name} characters.`);
  }
  if (summary.length > LIMITS.summary) {
    return fail(`Keep the summary under ${LIMITS.summary} characters.`);
  }
  if (state.projects.length >= LIMITS.projects) {
    return fail("This bench already has 12 projects. Remove one before opening another.");
  }
  if (state.projects.some((project) => project.name.toLowerCase() === name.toLowerCase())) {
    return fail("A project with that name is already on this bench.");
  }
  const project: Project = {
    id: createId(),
    name,
    summary,
    createdAt: new Date().toISOString(),
    sample: false,
    partners: [],
    items: [],
    notes: [],
  };
  return success({ ...state, projects: [project, ...state.projects] }, project.id);
}

export function removeProject(state: BenchState, projectId: string): StoreResult {
  if (!state.projects.some((project) => project.id === projectId)) {
    return fail("That project is no longer on this bench.");
  }
  return success({
    ...state,
    projects: state.projects.filter((project) => project.id !== projectId),
  });
}

export function addPartner(
  state: BenchState,
  projectId: string,
  input: PartnerInput,
): StoreResult {
  const project = requireProject(state, projectId);
  if (!isProject(project)) {
    return project;
  }
  const name = input.name.trim();
  const focus = input.focus.trim();
  if (!name) {
    return fail("Add the co-partner’s name.");
  }
  if (name.length > LIMITS.name) {
    return fail(`Keep the name under ${LIMITS.name} characters.`);
  }
  if (focus.length > LIMITS.focus) {
    return fail(`Keep the focus under ${LIMITS.focus} characters.`);
  }
  if (!isBenchKind(input.bench)) {
    return fail("Choose Codex or Claude.");
  }
  if (project.partners.length >= LIMITS.partners) {
    return fail("This project already has 12 co-partners.");
  }
  if (project.partners.some((partner) => partner.name.toLowerCase() === name.toLowerCase())) {
    return fail("That co-partner is already on this project.");
  }
  const partner: Partner = { id: createId(), name, bench: input.bench, focus };
  return success(
    mapProject(state, projectId, (current) => ({
      ...current,
      partners: [...current.partners, partner],
    })),
  );
}

export function removePartner(
  state: BenchState,
  projectId: string,
  partnerId: string,
): StoreResult {
  const project = requireProject(state, projectId);
  if (!isProject(project)) {
    return project;
  }
  if (!project.partners.some((partner) => partner.id === partnerId)) {
    return fail("That co-partner is no longer on this project.");
  }
  return success(
    mapProject(state, projectId, (current) => ({
      ...current,
      partners: current.partners.filter((partner) => partner.id !== partnerId),
      items: current.items.map((item) =>
        item.ownerId === partnerId ? { ...item, ownerId: null } : item,
      ),
    })),
  );
}

export function addWorkItem(
  state: BenchState,
  projectId: string,
  input: WorkInput,
): StoreResult {
  const project = requireProject(state, projectId);
  if (!isProject(project)) {
    return project;
  }
  const title = input.title.trim();
  const detail = input.detail.trim();
  if (!title) {
    return fail("Name the work.");
  }
  if (title.length > LIMITS.title) {
    return fail(`Keep the title under ${LIMITS.title} characters.`);
  }
  if (detail.length > LIMITS.detail) {
    return fail(`Keep the detail under ${LIMITS.detail} characters.`);
  }
  if (!isWorkLane(input.lane)) {
    return fail("Choose Codex, Claude, or shared.");
  }
  if (project.items.length >= LIMITS.items) {
    return fail("This project already has 40 pieces of work.");
  }
  if (input.ownerId && !project.partners.some((partner) => partner.id === input.ownerId)) {
    return fail("Choose a co-partner who is on this project, or leave it unassigned.");
  }
  const item: WorkItem = {
    id: createId(),
    title,
    detail,
    status: "open",
    ownerId: input.ownerId,
    lane: input.lane,
  };
  return success(
    mapProject(state, projectId, (current) => ({
      ...current,
      items: [...current.items, item],
    })),
  );
}

export function setItemStatus(
  state: BenchState,
  projectId: string,
  itemId: string,
  status: WorkStatus,
): StoreResult {
  const project = requireProject(state, projectId);
  if (!isProject(project)) {
    return project;
  }
  if (!isWorkStatus(status)) {
    return fail("Choose open, handoff, or done.");
  }
  if (!project.items.some((item) => item.id === itemId)) {
    return fail("That work is no longer on the project.");
  }
  return success(
    mapProject(state, projectId, (current) => ({
      ...current,
      items: current.items.map((item) => (item.id === itemId ? { ...item, status } : item)),
    })),
  );
}

export function removeWorkItem(
  state: BenchState,
  projectId: string,
  itemId: string,
): StoreResult {
  const project = requireProject(state, projectId);
  if (!isProject(project)) {
    return project;
  }
  if (!project.items.some((item) => item.id === itemId)) {
    return fail("That work is no longer on the project.");
  }
  return success(
    mapProject(state, projectId, (current) => ({
      ...current,
      items: current.items.filter((item) => item.id !== itemId),
    })),
  );
}

export function addNote(state: BenchState, projectId: string, body: string): StoreResult {
  const project = requireProject(state, projectId);
  if (!isProject(project)) {
    return project;
  }
  const name = state.profile.name.trim();
  const text = body.trim();
  if (!name) {
    return fail("Put your name on the note so the other bench knows who wrote it.");
  }
  if (name.length > LIMITS.name) {
    return fail(`Keep your name under ${LIMITS.name} characters.`);
  }
  if (!text) {
    return fail("Write the note before adding it.");
  }
  if (text.length > LIMITS.note) {
    return fail(`Keep the note under ${LIMITS.note} characters.`);
  }
  if (!isBenchKind(state.profile.bench)) {
    return fail("Choose Codex or Claude for yourself first.");
  }
  if (project.notes.length >= LIMITS.notes) {
    return fail("This project already has 80 notes.");
  }
  const note: Note = {
    id: createId(),
    authorName: name,
    authorBench: state.profile.bench,
    body: text,
    createdAt: new Date().toISOString(),
  };
  return success(
    mapProject(state, projectId, (current) => ({
      ...current,
      notes: [...current.notes, note],
    })),
  );
}

export function updateProfile(state: BenchState, profile: Profile): StoreResult {
  if (!isBenchKind(profile.bench)) {
    return fail("Choose Codex or Claude.");
  }
  return success({
    ...state,
    profile: {
      name: profile.name.slice(0, LIMITS.name),
      bench: profile.bench,
    },
  });
}
