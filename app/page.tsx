import Link from "next/link";

const FEATURES: [string, string, string][] = [
  ["📋", "Paste-your-menu importer", "Paste lines like “Masala Chai - 60” and your menu is live. No PDF menus, no data entry."],
  ["▦", "QR + WhatsApp included", "Table QR ordering with table number built in, WhatsApp share buttons, no forced phone number for guests."],
  ["📈", "Profit Snapshot", "Revenue, average bill, best/worst items and repeat tables — know what actually makes money."],
];
const PLANS: [string, string, string, boolean][] = [
  ["Free Starter", "₹0", "QR menu + WhatsApp ordering, counter billing", false],
  ["Growth", "₹499/mo", "or ₹4,990/yr · Profit Snapshot, alerts, big-button mode", true],
  ["Pro", "₹999/mo", "or ₹9,990/yr · Everything + priority support", false],
  ["Multi-outlet", "₹1,999/mo", "Multiple outlets, outlet switcher, consolidated view", false],
];

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 px-6 py-12 text-center text-white shadow-pop sm:px-10 sm:py-16">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 h-64 w-64 rounded-full bg-white/10" aria-hidden="true" />
        <p className="relative inline-flex rounded-full bg-white/20 px-4 py-1.5 text-xs font-black uppercase tracking-widest">Launch in 10 minutes · No hardware · No training</p>
        <h1 className="relative mx-auto mt-5 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">Café POS for small to big cafés ☕</h1>
        <p className="relative mx-auto mt-4 max-w-2xl text-base font-medium text-white/90 sm:text-lg">
          Paste your menu, print one QR, start taking orders. QR + WhatsApp ordering included, counter billing,
          profit snapshot and multi-outlet ready — free to start, no contract, no add-on fatigue.
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/signup" className="inline-flex min-h-[56px] items-center rounded-full bg-white px-8 text-base font-black text-brand-700 shadow-card transition hover:scale-[1.02] active:scale-95">Create free account →</Link>
          <Link href="/login" className="inline-flex min-h-[56px] items-center rounded-full border-2 border-white/60 px-8 text-base font-black text-white transition hover:bg-white/10 active:scale-95">Log in</Link>
        </div>
        <div className="relative mt-8 flex flex-wrap justify-center gap-2 text-xs font-extrabold">
          {["0% commission", "Swiggy/Zomato hub", "UPI + GST ready", "Cancel anytime"].map((t) => (
            <span key={t} className="rounded-full bg-ink/20 px-3.5 py-1.5">✓ {t}</span>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {FEATURES.map(([icon, t, d]) => (
          <div key={t} className="card transition hover:-translate-y-0.5">
            <span className="flex h-14 w-14 items-center justify-center rounded-3xl bg-brand-50 text-2xl" aria-hidden="true">{icon}</span>
            <h2 className="mt-4 text-lg font-black">{t}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{d}</p>
          </div>
        ))}
      </section>

      <section className="card">
        <h2 className="text-2xl font-black tracking-tight">Why cafés switch from Petpooja-style POS</h2>
        <p className="mt-3 leading-relaxed text-slate-600">
          Typical legacy POS pricing can stack up: base plans around ₹12,000/year, QR/captain/KDS features in higher
          plans around ₹20,000, WhatsApp/loyalty as separate add-ons, plus hardware, printers, setup and training days.
          Many systems add monthly per-screen fees, contracts or payment-processing percentages. Café POS v1 is
          transparent: free start, no hardware, no contract, QR + WhatsApp included, multi-outlet ready when you grow.
        </p>
        <p className="mt-3 text-xs font-semibold text-slate-400">Comparison is indicative of typical market pricing, not a claim about every plan. Check competitor pricing for your outlet.</p>
      </section>

      <section className="card">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-2xl font-black tracking-tight">Simple pricing — 0% commission</h2>
          <span className="pill bg-leaf-50 text-leaf-700">14-day full trial · no card</span>
        </div>
        <p className="mt-1.5 text-sm font-semibold text-slate-500">Cancel anytime. Free QR menu in 10 minutes.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map(([n, p, d, hot]) => (
            <div key={n} className={`relative rounded-3xl p-5 ${hot ? "bg-ink text-white shadow-card" : "bg-cream ring-1 ring-brand-100"}`}>
              {hot && <span className="pill absolute -top-3 left-5 bg-accent-500 text-ink shadow">Most popular</span>}
              <h3 className="font-extrabold">{n}</h3>
              <p className="mt-2 text-3xl font-black tracking-tight">{p}</p>
              <p className={`mt-2 text-sm leading-relaxed ${hot ? "text-white/75" : "text-slate-600"}`}>{d}</p>
              <Link href="/signup" className={`mt-5 w-full ${hot ? "btn" : "btn-ghost"}`}>Start free</Link>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs font-semibold text-slate-400">India only in v1. Prices in INR, exclusive of GST unless stated otherwise. No payment collected in v1 — plans shown for launch pricing transparency. Swiggy/Zomato/Petpooja are trademarks of their owners; Café POS is not affiliated with them.</p>
      </section>
    </div>
  );
}
