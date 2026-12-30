import { redirect } from "next/navigation";
import { getOwnerCafe } from "@/lib/owner";
import { updateOrder } from "../../actions";
import SubmitButton from "@/components/SubmitButton";
import { money, orderToken } from "@/lib/cafe";

const SOURCE: Record<string, [string, string]> = {
  qr: ["QR", "bg-brand-50 text-brand-700"],
  swiggy: ["Swiggy", "bg-orange-100 text-orange-700"],
  zomato: ["Zomato", "bg-tomato-50 text-tomato-700"],
  manual: ["Manual", "bg-slate-100 text-slate-600"],
  counter: ["Counter", "bg-leaf-50 text-leaf-700"],
};
const STATUS: Record<string, string> = {
  new: "bg-tomato-500 text-white",
  preparing: "bg-accent-500 text-ink",
  done: "bg-leaf-600 text-white",
  cancelled: "bg-slate-300 text-slate-600",
};

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const p = await searchParams;
  const { s, user, cafe } = await getOwnerCafe();
  if (!user) redirect("/login");
  if (!cafe) redirect("/dashboard");
  const { data: orders } = await s.from("orders").select("*,order_items(*)").eq("cafe_id", cafe.id).order("created_at", { ascending: false }).limit(100);
  const newCount = (orders || []).filter((o: any) => o.status === "new").length;

  return (
    <div className="space-y-4">
      {p.message && <p className="alert-ok">✓ {p.message}</p>}
      {p.error && <p className="alert-err">{p.error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-black tracking-tight">Orders</h1>
        {newCount > 0 && <span className="pill animate-pulse bg-tomato-500 text-white">{newCount} new</span>}
      </div>

      {/* KOT columns by status; card age colour escalates marigold -> amber -> red. */}
      <div className="grid items-start gap-4 lg:grid-cols-3">
        {([["new", "New"], ["preparing", "Preparing"], ["done", "Done"]] as const).map(([status, label]) => {
          const col = (orders || []).filter((o: any) => o.status === status || (status === "done" && o.status === "cancelled"));
          return (
            <section key={status} aria-label={`${label} orders`} className="space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-slate-500">
                <span className={`pill ${STATUS[status]}`}>{label}</span>
                <span className="tabular-nums">{col.length}</span>
              </h2>
              {col.map((o: any) => {
                const waitMin = Math.max(0, Math.round((Date.now() - new Date(o.created_at).getTime()) / 60000));
                const unattended = o.status === "new" && waitMin > 10;
                const ageing = o.status !== "done" && o.status !== "cancelled" && waitMin > 5 && !unattended;
                const [srcLabel, srcCls] = SOURCE[o.source] || SOURCE.counter;
                return (
                  <article key={o.id} className={`card !p-4 ${unattended ? "!ring-2 !ring-tomato-500" : ageing ? "!ring-2 !ring-accent-500" : ""}`}>
                    <div className="flex items-start gap-3">
                      <span className="table-tile" aria-label={`Table ${o.table_no || "counter"}`}>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-accent-200">Table</span>
                        <span className="text-lg font-black leading-none">{o.table_no || "—"}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="pill bg-brand-600 font-black tracking-wider text-white">{orderToken(o.id)}</span>
                          <span className={`pill ${srcCls}`}>{srcLabel}</span>
                          <span className={`pill ${o.payment_status === "paid" ? "bg-leaf-50 text-leaf-700" : "bg-accent-100 text-accent-700"}`}>
                            {o.payment_status}{o.payment_method ? ` · ${o.payment_method}` : ""}
                          </span>
                        </span>
                        <span className="mt-1.5 block truncate font-black">{o.customer_name || "Guest"}</span>
                        <span className="text-lg font-black tabular-nums">{money(Number(o.total), cafe.currency)}</span>
                      </span>
                    </div>
                    {o.status !== "done" && o.status !== "cancelled" && (
                      <p className={`mt-3 rounded-2xl px-4 py-2.5 text-sm font-extrabold ${unattended ? "bg-tomato-50 text-tomato-700" : ageing ? "bg-accent-50 text-accent-700" : "bg-brand-50 text-brand-700"}`}>
                        ⏰ Waiting {waitMin} min{unattended ? " — unattended order alert!" : ageing ? " — getting old" : ""}
                      </p>
                    )}
                    <ul className="mt-3 space-y-1.5 text-sm font-semibold text-slate-600">
                      {(o.order_items || []).map((i: any) => (
                        <li key={i.id} className="flex justify-between gap-3">
                          <span><span className="pill mr-2 bg-cream text-slate-600 ring-1 ring-brand-100">{i.qty} ×</span>{i.name}</span>
                          <span className="font-extrabold tabular-nums text-ink">{money(Number(i.price) * i.qty, cafe.currency)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-2 border-t-2 border-dashed border-brand-100 pt-4">
                      {o.status !== "done" && o.status !== "cancelled" && ["preparing", "done"].map((st) => (
                        <form key={st} action={updateOrder}>
                          <input type="hidden" name="id" value={o.id} />
                          <input type="hidden" name="status" value={st} />
                          <SubmitButton className={st === "done" ? "btn-green !px-5 text-sm" : "btn-ghost text-sm"} pendingText="Saving…">
                            {st === "done" ? "✓ Mark done" : "👨‍🍳 Mark preparing"}
                          </SubmitButton>
                        </form>
                      ))}
                      {o.payment_status !== "paid" && o.status !== "cancelled" && ["cash", "upi", "card"].map((m) => (
                        <form key={m} action={updateOrder}>
                          <input type="hidden" name="id" value={o.id} />
                          <input type="hidden" name="payment_method" value={m} />
                          <SubmitButton className="btn !px-5 text-sm" pendingText="Saving…">Paid {m.toUpperCase()}</SubmitButton>
                        </form>
                      ))}
                    </div>
                  </article>
                );
              })}
              {!col.length && <p className="rounded-3xl border-2 border-dashed border-brand-100 bg-white/60 p-5 text-center text-sm font-bold text-slate-400">No {label.toLowerCase()} orders</p>}
            </section>
          );
        })}
      </div>
      {!orders?.length && (
        <div className="card py-12 text-center">
          <p className="text-5xl" aria-hidden="true">▦</p>
          <p className="mt-3 font-extrabold">No orders yet</p>
          <p className="mt-1 text-sm font-semibold text-slate-500">Share your QR menu and orders will land here.</p>
        </div>
      )}
    </div>
  );
}
