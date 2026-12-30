export default function DashboardLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <section className="card">
        <div className="flex items-center gap-3">
          <span
            className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-slate-300 border-t-brand-500"
            aria-hidden="true"
          />
          <p className="font-medium text-slate-700">Loading…</p>
        </div>
        <div className="mt-5 space-y-3" aria-hidden="true">
          <div className="h-7 w-2/3 rounded-lg bg-brand-100" />
          <div className="h-4 w-full rounded bg-orange-50" />
          <div className="h-4 w-4/5 rounded bg-orange-50" />
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3" aria-hidden="true">
          {[0, 1, 2].map((item) => (
            <div key={item} className="rounded skeleton-xl bg-orange-50 p-4">
              <div className="mx-auto h-7 w-10 rounded bg-brand-100" />
              <div className="mx-auto mt-2 h-3 w-14 rounded bg-brand-100" />
            </div>
          ))}
        </div>
      </section>

      <section className="card" aria-hidden="true">
        <div className="h-5 w-28 rounded skeleton bg-brand-100" />
        <div className="mt-3 flex gap-2">
          <div className="h-10 flex-1 rounded skeleton-lg bg-orange-50" />
          <div className="h-10 w-16 rounded skeleton-lg bg-brand-100" />
        </div>
        <div className="mt-4 space-y-3">
          <div className="h-4 w-3/4 rounded skeleton bg-orange-50" />
          <div className="h-4 w-1/2 rounded skeleton bg-orange-50" />
        </div>
      </section>

      <section className="card" aria-hidden="true">
        <div className="h-5 w-20 rounded skeleton bg-brand-100" />
        <div className="mt-3 flex gap-2">
          <div className="h-10 flex-1 rounded skeleton-lg bg-orange-50" />
          <div className="h-10 w-16 rounded skeleton-lg bg-brand-100" />
        </div>
      </section>
    </div>
  );
}
