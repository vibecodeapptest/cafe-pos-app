import { redirect } from "next/navigation";
import Link from "next/link";
import { getOwnerCafe } from "@/lib/owner";
import { setupCafe, selectCafe } from "../actions";
import SubmitButton from "@/components/SubmitButton";
import { money } from "@/lib/cafe";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const p = await searchParams;
  const { s, user, cafe, cafes } = await getOwnerCafe();
  if (!user) redirect("/login");
  let today: any[] = [], items: any[] = [];
  if (cafe) {
    const start = new Date(Date.now() + 5.5 * 3600000); start.setUTCHours(0, 0, 0, 0); const istStart = new Date(start.getTime() - 5.5 * 3600000);
    const [{ data: o }, { data: i }] = await Promise.all([
      s.from("orders").select("*,order_items(*)").eq("cafe_id", cafe.id).gte("created_at", istStart.toISOString()),
      s.from("menu_items").select("*").eq("cafe_id", cafe.id),
    ]);
    today = o || []; items = i || [];
  }
  const paid = today.filter((o: any) => o.payment_status === "paid");
  const revenue = paid.reduce((a: number, o: any) => a + Number(o.total), 0);
  const counts: Record<string, number> = {};
  today.forEach((o: any) => (o.order_items || []).forEach((i: any) => (counts[i.name] = (counts[i.name] || 0) + i.qty)));
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const origin = (process.env.NEXT_PUBLIC_SITE_URL || "https://cafe-pos-app-one.vercel.app").replace(/\/$/, "");
  const menuUrl = cafe ? `${origin}/menu/${cafe.slug}` : "";
  const repeatTable = (() => {
    const tc: Record<string, number> = {};
    today.forEach((o: any) => { if (o.table_no) tc[o.table_no] = (tc[o.table_no] || 0) + 1; });
    const top = Object.entries(tc).sort((a, b) => b[1] - a[1])[0];
    return top ? `Table ${top[0]} (${top[1]} orders)` : "—";
  })();
  const bySource = ["qr", "counter", "swiggy", "zomato", "manual"]
    .map((src) => {
      const os = paid.filter((o: any) => (o.source || "qr") === src);
      return os.length ? { src, total: os.reduce((a: number, o: any) => a + Number(o.total), 0), n: os.length } : null;
    })
    .filter(Boolean) as { src: string; total: number; n: number }[];
  const sourceLabel = (src: string) => (src === "qr" ? "QR" : src[0].toUpperCase() + src.slice(1));

  return (
    <div className="space-y-5">
      {p.message && <p className="alert-ok">✓ {p.message}</p>}
      {p.error && <p className="alert-err">{p.error}</p>}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 p-6 text-white shadow-pop sm:p-8">
        <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-white/10" aria-hidden="true" />
        <p className="relative text-xs font-black uppercase tracking-widest text-white/80">{cafe ? "Your café" : "Get started"}</p>
        <h1 className="relative mt-1 text-3xl font-black tracking-tight sm:text-4xl">{cafe ? cafe.name : "Set up your café"} ☕</h1>
        {cafe && (
          <div className="relative mt-5 grid grid-cols-3 gap-3">
            {[["Today revenue", money(revenue, cafe.currency)], ["Orders today", String(today.length)], ["Menu items", String(items.length)]].map(([l, v]) => (
              <div key={l} className="rounded-3xl bg-white/15 p-4 backdrop-blur">
                <div className="truncate text-xl font-black sm:text-2xl">{v}</div>
                <div className="mt-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white/75">{l}</div>
              </div>
            ))}
          </div>
        )}
        {cafes.length > 0 && (
          <div className="relative mt-5 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {cafes.map((c: any) => (
              <form key={c.id} action={selectCafe}>
                <input type="hidden" name="cafe_id" value={c.id} />
                <SubmitButton className={cafe?.id === c.id ? "chip !border-white !bg-white !text-brand-700" : "chip !border-white/40 !bg-white/15 !text-white"} pendingText="Switching…">{c.name}</SubmitButton>
              </form>
            ))}
            <form action={selectCafe}>
              <input type="hidden" name="cafe_id" value="" />
              <SubmitButton className="chip !border-dashed !border-white/50 !bg-transparent !text-white" pendingText="…">+ New outlet</SubmitButton>
            </form>
          </div>
        )}
      </section>

      <section className="card">
        <h2 className="text-lg font-black">Café settings</h2>
        <form action={setupCafe} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="cafe_id" value={cafe?.id || ""} />
          <input name="name" required defaultValue={cafe?.name || ""} placeholder="Cafe name e.g. Sea Breeze Cafe Goa" className="input" aria-label="Cafe name" />
          <input name="slug" defaultValue={cafe?.slug || ""} placeholder="Menu link name e.g. sea-breeze-goa" className="input" aria-label="Menu link name" />
          <input name="currency" value="INR (₹) — India only" readOnly className="input opacity-70" aria-label="Currency" />
          <input name="tax_percent" type="number" step="0.01" defaultValue={cafe?.tax_percent ?? 5} placeholder="Tax % e.g. 5" className="input" aria-label="Tax percent" />
          <input name="upi_id" defaultValue={cafe?.upi_id || ""} placeholder="UPI ID (optional) e.g. cafe@okhdfc" className="input" aria-label="UPI ID" />
          <input name="swiggy_url" type="url" defaultValue={cafe?.swiggy_url || ""} placeholder="Swiggy restaurant link (optional)" className="input" aria-label="Swiggy link" />
          <input name="zomato_url" type="url" defaultValue={cafe?.zomato_url || ""} placeholder="Zomato restaurant link (optional)" className="input sm:col-span-2" aria-label="Zomato link" />
          <SubmitButton className="btn sm:col-span-2" pendingText="Saving…">Save café</SubmitButton>
        </form>
      </section>

      {cafe && (
        <>
          <section className="grid gap-3 sm:grid-cols-3">
            {[["/dashboard/menu", "☰", "Menu builder", "bg-brand-50"], ["/dashboard/orders", "▦", "Orders", "bg-tomato-50"], ["/dashboard/counter", "₹", "Counter billing", "bg-leaf-50"]].map(([h, icon, l, bg]) => (
              <Link key={h} href={h} className="card flex items-center gap-4 !p-5 transition hover:-translate-y-0.5">
                <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-3xl ${bg} text-2xl font-black`} aria-hidden="true">{icon}</span>
                <span className="font-black">{l}<span className="block text-sm font-bold text-brand-600">Open →</span></span>
              </Link>
            ))}
          </section>

          <section className="card">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-black">📈 Profit Snapshot — today</h2>
              <span className="pill bg-leaf-50 text-leaf-700">{paid.length} paid</span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-3xl bg-cream p-4 ring-1 ring-brand-100"><div className="text-xl font-black">{money(paid.length ? revenue / paid.length : 0, cafe.currency)}</div><div className="text-xs font-extrabold uppercase tracking-wide text-slate-400">Average bill</div></div>
              <div className="rounded-3xl bg-cream p-4 ring-1 ring-brand-100"><div className="text-xl font-black">{repeatTable}</div><div className="text-xs font-extrabold uppercase tracking-wide text-slate-400">Repeat table</div></div>
              <div className="rounded-3xl bg-cream p-4 ring-1 ring-brand-100"><div className="truncate text-xl font-black">{items.filter((i: any) => i.available && !counts[i.name]).slice(0, 3).map((i: any) => i.name).join(", ") || "none"}</div><div className="text-xs font-extrabold uppercase tracking-wide text-slate-400">Slow movers</div></div>
            </div>
            <h3 className="mt-6 font-black">Best items today</h3>
            {best.length ? (
              <ul className="mt-2 divide-y divide-brand-50">
                {best.map(([n, c], idx) => (
                  <li key={n} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="font-semibold"><span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-xs font-black text-brand-600">{idx + 1}</span>{n}</span>
                    <span className="pill bg-ink text-white">{c} sold</span>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-sm font-semibold text-slate-500">No orders yet today.</p>}
            <h3 className="mt-6 font-black">Profit by source today</h3>
            {bySource.length ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {bySource.map(({ src, total, n }) => (
                  <span key={src} className="chip !cursor-default">{sourceLabel(src)} · {money(total, cafe.currency)} ({n})</span>
                ))}
              </div>
            ) : <p className="mt-2 text-sm font-semibold text-slate-500">No paid orders yet.</p>}
          </section>

          <section className="card text-center">
            <h2 className="text-lg font-black">Your QR menu</h2>
            <p className="mx-auto mt-1 max-w-md break-all rounded-full bg-cream px-4 py-2 text-sm font-bold text-slate-600 ring-1 ring-brand-100">{menuUrl}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="QR code for menu" className="mx-auto mt-5 h-52 w-52 rounded-3xl ring-1 ring-brand-100" src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(menuUrl)}`} />
            <p className="mt-3 text-sm font-semibold text-slate-500">Print this QR for tables and counter. Customers order without downloading an app.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link className="btn-ghost" href={`/menu/${cafe.slug}`}>Open public menu</Link>
              <a className="btn-green" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent("Order from " + cafe.name + ": " + menuUrl)}`}>Share on WhatsApp</a>
            </div>
            <p className="mt-4 text-xs font-semibold text-slate-400">Table QR example: {menuUrl}?table=1 — print a QR per table so orders arrive with the right table number.</p>
          </section>
        </>
      )}
    </div>
  );
}
