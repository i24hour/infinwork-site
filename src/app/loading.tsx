export default function Loading() {
  return (
    <main id="content" className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-busy="true">
      <div className="h-8 w-40 rounded-lg bg-muted" />
      <div className="mt-6 h-16 max-w-xl rounded-lg bg-muted" />
      <p className="sr-only">Opening the page.</p>
    </main>
  );
}
