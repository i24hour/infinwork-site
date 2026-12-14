import type { Metadata } from "next";
import Link from "next/link";

import { ButtonLink } from "@/components/button-link";
import { EfStamp } from "@/components/ef-stamp";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact and support",
  description: `Contact and support for InfinWork: ${SUPPORT_EMAIL}. InfinWork is backed by EF.`,
};

const TOPICS = [
  {
    title: "Access",
    body: "Ask for a place on a project, or say which co-partners should be on it.",
  },
  {
    title: "A stuck handoff",
    body: "Tell us the project name, whether you are in Codex or Claude, and what the other bench is waiting on.",
  },
  {
    title: "The product",
    body: "Questions about InfinWork itself, including the fact that it is backed by EF, come to the same address.",
  },
] as const;

export default function SupportPage() {
  return (
    <main id="content" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <EfStamp />
      <p className="mt-6 text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
        Contact and support
      </p>
      <h1 className="mt-4 max-w-full font-serif text-[clamp(1.35rem,6.5vw,4.25rem)] leading-[1.05] tracking-tight break-all">
        {SUPPORT_EMAIL}
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
        This is the contact and support address for InfinWork. Write from whichever bench you use.
      </p>
      <div className="mt-8">
        <ButtonLink
          href={SUPPORT_MAILTO}
          className="h-auto min-h-11 max-w-full px-4 py-2.5 text-center break-all whitespace-normal"
        >
          Email {SUPPORT_EMAIL}
        </ButtonLink>
      </div>
      <ul className="mt-14 grid gap-6 md:grid-cols-3">
        {TOPICS.map((topic) => (
          <li key={topic.title} className="border-t border-foreground/20 pt-5">
            <h2 className="font-serif text-2xl">{topic.title}</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{topic.body}</p>
          </li>
        ))}
      </ul>
      <p className="mt-14 max-w-xl text-sm leading-6 text-muted-foreground">
        InfinWork is backed by EF. The bench is where co-partners keep one project, whether they work in Codex, Claude, or both.
      </p>
      <p className="mt-6">
        <Link href="/bench" className="text-sm underline underline-offset-4">
          Open the bench
        </Link>
      </p>
    </main>
  );
}
