import { redirect } from "next/navigation";
import { getOwnerCafe } from "@/lib/owner";
import { counterOrder } from "../../actions";
import SubmitButton from "@/components/SubmitButton";
import QtyStepper from "@/components/QtyStepper";
import CartBar from "@/components/CartBar";
import VegDot from "@/components/VegDot";
import CategoryChips from "@/components/CategoryChips";
import { money } from "@/lib/cafe";

export default async function CounterPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string; big?: string }> }) {
  const p = await searchParams;
  const { s, user, cafe } = await getOwnerCafe();
  if (!user) redirect("/login");
  if (!cafe) redirect("/dashboard");
  const { data: items } = await s.from("menu_items").select("*").eq("cafe_id", cafe.id).eq("available", true).order("category").order("name");
  const cats = [...new Set((items || []).map((i: any) => i.category))];
  const big = !!p.big;

  return (
    <div className="space-y-4">
      {p.message && <p className="alert-ok">✓ {p.message}</p>}
      {p.error && <p className="alert-err">{p.error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Counter billing</h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">Tap ADD, choose source &amp; payment, bill done. Tax {cafe.tax_percent}% added.</p>
        </div>
        <a href={big ? "/dashboard/counter" : "/dashboard/counter?big=1"} className={big ? "btn !min-h-[48px]" : "btn-ghost"}>
          {big ? "Normal mode" : "🔠 Staff big-button mode"}
        </a>
      </div>

      <CategoryChips cats={cats} />

      <form action={counterOrder} className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-4">
        <input type="hidden" name="cafe_id" value={cafe.id} />
        {cats.map((cat) => (
          <section key={cat} id={`cat-${cat}`} className="scroll-mt-32">
            <h2 className="mb-3 text-sm font-black uppercase tracking-widest text-slate-400">{cat}</h2>
            <div className={`grid gap-3 ${big ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
              {(items || []).filter((i: any) => i.category === cat).map((i: any) => (
                <div key={i.id} className={`flex items-center justify-between gap-3 rounded-3xl bg-white shadow-card ring-1 ring-brand-100/70 ${big ? "p-5" : "p-4"}`}>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2"><VegDot veg={!!i.is_veg} /><span className={`truncate font-extrabold ${big ? "text-xl" : ""}`}>{i.name}</span></span>
                    <span className={`mt-1 block font-black text-slate-600 ${big ? "text-lg" : "text-sm"}`}>{money(Number(i.price), cafe.currency)}</span>
                  </span>
                  <QtyStepper name={`qty_${i.id}`} price={Number(i.price)} label={i.name} big={big} />
                </div>
              ))}
            </div>
          </section>
        ))}
        {!items?.length && <p className="card text-sm font-semibold text-slate-500">No available items — add some in the Menu builder.</p>}
        </div>

        {/* Right billing panel on desktop (POS pattern); stacks below items on mobile, sticky cart bar covers the gap. */}
        <aside id="checkout" className="card billing-panel scroll-mt-32">
          <h2 className="font-black">Bill details</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <input name="customer_name" placeholder="Customer name (optional)" className="input" aria-label="Customer name" />
            <input name="table_no" placeholder="Table (optional)" className="input" aria-label="Table number" />
            <select name="source" className="input" aria-label="Order source">
              <option value="counter">Counter</option>
              <option value="swiggy">Swiggy (manual entry)</option>
              <option value="zomato">Zomato (manual entry)</option>
              <option value="manual">Manual / phone</option>
            </select>
            <select name="payment_method" className="input" aria-label="Payment method">
              <option value="cash">💵 Cash</option>
              <option value="upi">📱 UPI</option>
              <option value="card">💳 Card</option>
            </select>
          </div>
          <SubmitButton className={`btn-green mt-4 w-full ${big ? "!min-h-[72px] !text-2xl" : "!min-h-[56px] !text-base"}`} pendingText="Billing…">
            Bill &amp; mark paid ✓
          </SubmitButton>
          <p className="mt-3 text-xs font-semibold text-slate-500">Source + payment stay in this panel so staff never hunt for the bill button mid-rush.</p>
        </aside>
        <CartBar currency={cafe.currency} taxPercent={Number(cafe.tax_percent) || 0} />
      </form>
    </div>
  );
}
