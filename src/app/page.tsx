import Link from "next/link";

import { BenchChip } from "@/components/bench-chip";
import { ButtonLink } from "@/components/button-link";
import { EfStamp } from "@/components/ef-stamp";
import { getSampleProject } from "@/lib/sample";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/site";

const PROBLEMS = [
  {
    number: "01",
    title: "Two threads, one product.",
    body: "A Codex session and a Claude session do not know they are building the same thing. The project should be the thing they share.",
  },
  {
    number: "02",
    title: "Handoffs die in chat.",
    body: "The reason a change was made disappears when the tab closes. On InfinWork the handoff is a note on the project, and the next person can read it.",
  },
  {
    number: "03",
    title: "Ownership goes fuzzy.",
    body: "Who is on the work, and whether they are in Codex or Claude, should be visible before anyone starts another run.",
  },
] as const;

const STEPS = [
  {
    number: "1",
    title: "Open a project.",
    body: "Name the work. It belongs to the co-partners, not to one agent.",
  },
  {
    number: "2",
    title: "Name each bench.",
    body: "Add the people on the project, and mark whether they work in Codex or Claude. They keep the agent they already use.",
  },
  {
    number: "3",
    title: "Work one list.",
    body: "Tasks and notes stay on the project, so the next person starts from the bench instead of a pasted transcript.",
  },
] as const;

export default function HomePage() {
  const northline = getSampleProject("northline");
  const jonah = northline?.items.find((item) => item.id === "rounding");
  const meera = northline?.items.find((item) => item.id === "receipt");

  return (
    <main id="content">
      <section className="mx-auto grid max-w-6xl items-end gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div>
          <EfStamp />
          <h1 className="mt-6 max-w-3xl font-serif text-[clamp(3rem,7vw,5.5rem)] leading-[0.92] tracking-[-0.035em] text-balance">
            Co-partners, on the <em>same</em> project.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            Some of you build in Codex. Some of you build in Claude. InfinWork keeps the work on one bench: the people, the agent each person uses, and the handoff between them.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/bench" className="h-11 px-4">
              Open the bench
            </ButtonLink>
            <ButtonLink href="/bench#northline" variant="outline" className="h-11 px-4">
              See Northline
            </ButtonLink>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            Contact and support:{" "}
            <a
              href={SUPPORT_MAILTO}
              className="text-foreground underline decoration-foreground/30 underline-offset-4"
            >
              {SUPPORT_EMAIL}
            </a>
          </p>
        </div>

        {northline && jonah && meera ? (
          <Link
            href="/bench#northline"
            className="block rounded-xl border border-border bg-card p-5 shadow-[6px_6px_0_0_var(--border)] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-muted-foreground">
                Sample project
              </p>
              <BenchChip lane="shared" />
            </div>
            <p className="mt-4 font-serif text-3xl tracking-tight">{northline.name}</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{northline.summary}</p>
            <ul className="mt-5 grid gap-3">
              {[jonah, meera].map((item) => {
                const owner = northline.partners.find((partner) => partner.id === item.ownerId);
                return (
                  <li key={item.id} className="rounded-lg border border-border px-3 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <BenchChip lane={item.lane} />
                      <span className="text-xs text-muted-foreground">
                        {owner?.name} · {item.status === "handoff" ? "Handoff" : "Open"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-medium">{item.title}</p>
                  </li>
                );
              })}
            </ul>
          </Link>
        ) : null}
      </section>

      <section className="border-t border-border bg-muted/60">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="max-w-xl font-serif text-4xl tracking-tight sm:text-5xl">
            The split is what stalls the work.
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {PROBLEMS.map((problem) => (
              <article key={problem.number} className="border-t border-foreground/20 pt-5">
                <p className="font-serif text-4xl text-muted-foreground">{problem.number}</p>
                <h3 className="mt-3 font-serif text-2xl tracking-tight">{problem.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{problem.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="scroll-mt-24">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="font-serif text-4xl tracking-tight sm:text-5xl">How a bench works</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <li key={step.number} className="rounded-xl border border-border bg-card p-5">
                <p className="font-serif text-3xl text-signal">{step.number}</p>
                <h3 className="mt-3 font-serif text-2xl tracking-tight">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="max-w-2xl font-serif text-4xl tracking-tight sm:text-5xl">
            Two benches. One project.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
            Jonah is in Codex, handing over tax rounding. Meera is in Claude, writing the receipt sentence. Leela, also in Claude, has already closed the duplicate-payment guard. Whether credits expire is still shared, and unassigned, so neither bench invents a policy in a side chat.
          </p>
          <div className="mt-10 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
            <article className="rounded-xl border border-border bg-card p-5">
              <BenchChip lane="codex" />
              <h3 className="mt-4 font-serif text-3xl">Codex</h3>
              <p className="mt-4 text-sm text-muted-foreground">Jonah Adeyemi</p>
              <p className="mt-1 font-medium">Tax rounding on partial credits</p>
              <p className="mt-3 text-sm text-signal">Handoff, waiting on the receipt.</p>
            </article>
            <div className="flex items-center justify-center px-2">
              <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Together
              </p>
            </div>
            <article className="rounded-xl border border-border bg-card p-5">
              <BenchChip lane="claude" />
              <h3 className="mt-4 font-serif text-3xl">Claude</h3>
              <p className="mt-4 text-sm text-muted-foreground">Meera Shah</p>
              <p className="mt-1 font-medium">Receipt sentence for a credit</p>
              <p className="mt-3 text-sm text-muted-foreground">Open, on her bench.</p>
            </article>
          </div>
          <div className="mt-4 rounded-xl bg-foreground px-5 py-6 text-background">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-background/70">
              The project
            </p>
            <p className="mt-2 font-serif text-4xl tracking-tight">Northline</p>
            <p className="mt-3 max-w-xl text-sm leading-6 text-background/80">
              Both notes sit on this project. Neither person has to paste a transcript into the other agent.
            </p>
            <ButtonLink href="/bench#northline" variant="secondary" className="mt-5 h-11 px-4">
              Open Northline
            </ButtonLink>
          </div>
        </div>
      </section>

      <section id="backing" className="scroll-mt-24 bg-foreground text-background">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-background/60">Backing</p>
          <h2 className="mt-4 font-serif text-[clamp(3.2rem,8vw,6rem)] leading-none tracking-[-0.04em]">
            Backed by EF.
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-8 text-background/80">
            InfinWork is backed by EF. The bench is for people who already work in Codex, Claude, or both, and need one project to share.
          </p>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Contact and support
          </p>
          <h2 className="mt-4 max-w-xl font-serif text-4xl tracking-tight sm:text-5xl">
            Write about the project, from either bench.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
            Access, a stuck handoff, or a question about putting co-partners on the same work. Include the project name, and say whether you use Codex or Claude.
          </p>
          <a
            href={SUPPORT_MAILTO}
            className="mt-8 block font-serif text-[clamp(1.7rem,4vw,3.2rem)] tracking-tight break-all underline decoration-foreground/20 underline-offset-8 hover:decoration-foreground"
          >
            {SUPPORT_EMAIL}
          </a>
          <p className="mt-6 text-sm text-muted-foreground">
            InfinWork is backed by EF.{" "}
            <Link href="/support" className="text-foreground underline underline-offset-4">
              Support details
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
