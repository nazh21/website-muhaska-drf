export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6"
    >
      <span className="sr-only">Memuat data…</span>
      <div aria-hidden="true" className="space-y-8 motion-safe:animate-pulse">
        <div className="space-y-3">
          <div className="h-8 w-2/3 rounded-lg bg-[#dde5de] sm:w-1/3" />
          <div className="h-4 w-full rounded bg-[#dde5de]/70 sm:w-1/2" />
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-2xl border border-[#dde5de] bg-white"
            >
              <div className="aspect-16/10 bg-[#dde5de]" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-3/4 rounded bg-[#dde5de]" />
                <div className="h-3 w-full rounded bg-[#dde5de]/70" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
