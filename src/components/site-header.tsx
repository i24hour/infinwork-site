"use client";

import Link from "next/link";

import { ButtonLink } from "@/components/button-link";
import { EfStamp } from "@/components/ef-stamp";
import { Mark } from "@/components/mark";
import { PRODUCT_NAME } from "@/lib/site";

const LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/bench", label: "The bench" },
  { href: "/support", label: "Support" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-foreground" aria-label={`${PRODUCT_NAME}, home`}>
          <Mark />
          <span className="font-serif text-xl tracking-tight">{PRODUCT_NAME}</span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-6 text-sm md:flex">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-foreground/80 hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/#backing" className="hidden sm:inline-flex">
            <EfStamp />
          </Link>
          <ButtonLink href="/bench" className="h-11 px-3">
            Open the bench
          </ButtonLink>
        </div>
      </div>
      <nav aria-label="Mobile" className="flex flex-wrap gap-x-4 gap-y-2 px-4 pb-3 text-sm md:hidden">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="shrink-0 text-foreground/80">
            {link.label}
          </Link>
        ))}
        <Link href="/#backing" className="shrink-0 text-foreground/80">
          Backed by EF
        </Link>
      </nav>
    </header>
  );
}
