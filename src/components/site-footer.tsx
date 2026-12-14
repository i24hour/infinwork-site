import Link from "next/link";

import { EfStamp } from "@/components/ef-stamp";
import { Mark } from "@/components/mark";
import { PRODUCT_NAME, SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <div className="flex items-center gap-2">
            <Mark className="size-7" />
            <p className="font-serif text-xl">{PRODUCT_NAME}</p>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Co-partners on one project, whether they build in Codex, Claude, or both.
          </p>
          <div className="mt-4">
            <EfStamp />
          </div>
        </div>
        <div className="flex flex-col gap-3 text-sm">
          <Link href="/bench" className="hover:underline">
            The bench
          </Link>
          <Link href="/#how" className="hover:underline">
            How it works
          </Link>
          <Link href="/support" className="hover:underline">
            Contact and support
          </Link>
          <a href={SUPPORT_MAILTO} className="font-medium hover:underline">
            {SUPPORT_EMAIL}
          </a>
        </div>
      </div>
    </footer>
  );
}
