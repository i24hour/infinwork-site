"use client";

import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { isBenchKind, isWorkLane } from "@/lib/labels";
import type { BenchKind, Partner, PartnerInput, ProjectInput, WorkInput, WorkLane } from "@/lib/types";

function FormError({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }
  return (
    <p role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}

function CreateProjectForm({
  onCreate,
  onClose,
}: {
  onCreate: (input: ProjectInput) => string | null;
  onClose: () => void;
}) {
  const nameId = useId();
  const summaryId = useId();
  const [name, setName] = useState("");
  const [summary, setSummary] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="grid gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const message = onCreate({ name, summary });
        if (message) {
          setError(message);
          return;
        }
        onClose();
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor={nameId}>Project name</Label>
        <Input
          id={nameId}
          value={name}
          maxLength={60}
          className="h-10"
          placeholder="Field notes"
          onChange={(event) => setName(event.target.value)}
          aria-invalid={Boolean(error)}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={summaryId}>Summary</Label>
        <Textarea
          id={summaryId}
          value={summary}
          maxLength={280}
          placeholder="What the co-partners are finishing"
          onChange={(event) => setSummary(event.target.value)}
        />
      </div>
      <FormError message={error} />
      <DialogFooter>
        <DialogClose render={<Button variant="outline" type="button" />}>Cancel</DialogClose>
        <Button type="submit">Create project</Button>
      </DialogFooter>
    </form>
  );
}

export function CreateProjectDialog({
  onCreate,
}: {
  onCreate: (input: ProjectInput) => string | null;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="w-full" />}>Open a project</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Open a project</DialogTitle>
          <DialogDescription>
            Name the work the co-partners share. People and tasks come after this.
          </DialogDescription>
        </DialogHeader>
        {open ? <CreateProjectForm onCreate={onCreate} onClose={() => setOpen(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

const BENCH_ITEMS = [
  { value: "codex", label: "Codex" },
  { value: "claude", label: "Claude" },
] as const;

function PartnerForm({
  prefill,
  onAdd,
  onClose,
}: {
  prefill: { name: string; bench: BenchKind } | null;
  onAdd: (input: PartnerInput) => string | null;
  onClose: () => void;
}) {
  const nameId = useId();
  const focusId = useId();
  const [name, setName] = useState(prefill?.name ?? "");
  const [bench, setBench] = useState<BenchKind>(prefill?.bench ?? "claude");
  const [focus, setFocus] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="grid gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const message = onAdd({ name, bench, focus });
        if (message) {
          setError(message);
          return;
        }
        onClose();
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor={nameId}>Name</Label>
        <Input
          id={nameId}
          value={name}
          maxLength={60}
          className="h-10"
          autoComplete="off"
          onChange={(event) => setName(event.target.value)}
          aria-invalid={Boolean(error)}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={`${nameId}-bench`}>Bench</Label>
        <Select
          modal={false}
          value={bench}
          items={BENCH_ITEMS}
          onValueChange={(value) => {
            if (isBenchKind(value)) {
              setBench(value);
            }
          }}
        >
          <SelectTrigger id={`${nameId}-bench`} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {BENCH_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={focusId}>What they are handling</Label>
        <Input
          id={focusId}
          value={focus}
          maxLength={80}
          className="h-10"
          placeholder="Receipt language"
          onChange={(event) => setFocus(event.target.value)}
        />
      </div>
      <FormError message={error} />
      <DialogFooter>
        <DialogClose render={<Button variant="outline" type="button" />}>Cancel</DialogClose>
        <Button type="submit">Add co-partner</Button>
      </DialogFooter>
    </form>
  );
}

export function PartnerDialog({
  open,
  onOpenChange,
  prefill,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefill: { name: string; bench: BenchKind } | null;
  onAdd: (input: PartnerInput) => string | null;
}) {
  const formKey = prefill ? `${prefill.name}:${prefill.bench}` : "blank";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a co-partner</DialogTitle>
          <DialogDescription>
            They keep the agent they already use. The project records whether that is Codex or Claude.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <PartnerForm
            key={formKey}
            prefill={prefill}
            onAdd={onAdd}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

const LANE_ITEMS = [
  { value: "shared", label: "Shared" },
  { value: "codex", label: "Codex" },
  { value: "claude", label: "Claude" },
] as const;

function WorkForm({
  partners,
  defaultLane,
  onAdd,
  onClose,
}: {
  partners: Partner[];
  defaultLane: BenchKind;
  onAdd: (input: WorkInput) => string | null;
  onClose: () => void;
}) {
  const titleId = useId();
  const detailId = useId();
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [lane, setLane] = useState<WorkLane>(defaultLane);
  const [ownerId, setOwnerId] = useState("unassigned");
  const [error, setError] = useState<string | null>(null);
  const ownerItems = [
    { value: "unassigned", label: "Unassigned" },
    ...partners.map((partner) => ({ value: partner.id, label: partner.name })),
  ];

  return (
    <form
      className="grid gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const message = onAdd({
          title,
          detail,
          lane,
          ownerId: ownerId === "unassigned" ? null : ownerId,
        });
        if (message) {
          setError(message);
          return;
        }
        onClose();
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor={titleId}>Title</Label>
        <Input
          id={titleId}
          value={title}
          maxLength={120}
          className="h-10"
          placeholder="What needs doing"
          onChange={(event) => setTitle(event.target.value)}
          aria-invalid={Boolean(error)}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={detailId}>Detail</Label>
        <Textarea
          id={detailId}
          value={detail}
          maxLength={400}
          placeholder="What the next person needs to know"
          onChange={(event) => setDetail(event.target.value)}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor={`${titleId}-lane`}>Bench</Label>
          <Select
            modal={false}
            value={lane}
            items={LANE_ITEMS}
            onValueChange={(value) => {
              if (isWorkLane(value)) {
                setLane(value);
              }
            }}
          >
            <SelectTrigger id={`${titleId}-lane`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANE_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={`${titleId}-owner`}>Owner</Label>
          <Select
            modal={false}
            value={ownerId}
            items={ownerItems}
            onValueChange={(value) => {
              if (value) {
                setOwnerId(value);
              }
            }}
          >
            <SelectTrigger id={`${titleId}-owner`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ownerItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <FormError message={error} />
      <DialogFooter>
        <DialogClose render={<Button variant="outline" type="button" />}>Cancel</DialogClose>
        <Button type="submit">Add to the project</Button>
      </DialogFooter>
    </form>
  );
}

export function WorkDialog({
  partners,
  defaultLane,
  onAdd,
}: {
  partners: Partner[];
  defaultLane: BenchKind;
  onAdd: (input: WorkInput) => string | null;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Add work</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add work</DialogTitle>
          <DialogDescription>
            Put the task on this project so both benches can see the owner and the status.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <WorkForm
            partners={partners}
            defaultLane={defaultLane}
            onAdd={onAdd}
            onClose={() => setOpen(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" type="button" />}>Cancel</DialogClose>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
