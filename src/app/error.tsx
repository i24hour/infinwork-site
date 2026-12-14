"use client";

import { useEffect } from "react";

import { ButtonLink } from "@/components/button-link";
import { Button } from "@/components/ui/button";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/site";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="content" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
      <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
        Something broke
      </p>
      <h1 className="mt-4 max-w-xl font-serif text-5xl tracking-tight">
        The page did not finish opening.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
        Try it again. If it keeps failing, write to {SUPPORT_EMAIL} and say which page you were on.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button type="button" className="h-11 px-4" onClick={() => retry()}>
          Try again
        </Button>
        <ButtonLink href={SUPPORT_MAILTO} variant="outline" className="h-11 px-4">
          Email support
        </ButtonLink>
      </div>
    </main>
  );
}
