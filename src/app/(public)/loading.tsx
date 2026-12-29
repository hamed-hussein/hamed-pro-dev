/**
 * Skeleton shown while a public page streams in.
 *
 * A centred spinner leaves the screen empty on a slow connection; a skeleton in
 * the page's own shape makes the same wait feel shorter and avoids a layout
 * jump when the real content arrives. Pure CSS, no motion beyond a gentle pulse
 * (disabled by the global reduced-motion guard).
 */
export default function PublicLoading() {
  return (
    <div className="container-wide animate-pulse py-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>

      {/* hero */}
      <div className="grid gap-7 md:grid-cols-[1.04fr_0.96fr] md:gap-14">
        <div className="order-2 space-y-3 md:order-1 md:self-center">
          <div className="h-5 w-32 rounded-full bg-surface-tertiary" />
          <div className="h-4 w-20 rounded bg-surface-tertiary" />
          <div className="h-9 w-3/4 rounded-lg bg-surface-tertiary" />
          <div className="h-4 w-1/2 rounded bg-surface-tertiary" />
          <div className="flex gap-2 pt-2">
            <div className="h-10 w-32 rounded-lg bg-surface-tertiary" />
            <div className="h-10 w-40 rounded-lg bg-surface-tertiary" />
          </div>
          <div className="mt-4 h-36 w-full rounded-xl bg-surface-tertiary" />
        </div>
        <div className="order-1 aspect-[4/5] w-full rounded-[1.6rem] bg-surface-tertiary md:order-2" />
      </div>

      {/* cards */}
      <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-40 rounded-xl bg-surface-tertiary" />
        ))}
      </div>
    </div>
  )
}
