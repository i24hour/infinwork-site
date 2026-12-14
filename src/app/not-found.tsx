import { ButtonLink } from "@/components/button-link";

export default function NotFound() {
  return (
    <main id="content" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
      <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">404</p>
      <h1 className="mt-4 max-w-xl font-serif text-5xl tracking-tight">That page is not on the bench.</h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
        The link does not match a page. The shared projects and support address are still here.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/" className="h-11 px-4">
          Home
        </ButtonLink>
        <ButtonLink href="/bench" variant="outline" className="h-11 px-4">
          The bench
        </ButtonLink>
      </div>
    </main>
  );
}
