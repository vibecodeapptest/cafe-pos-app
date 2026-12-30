import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { placePublicOrder } from "../../actions";
import SubmitButton from "@/components/SubmitButton";
import QtyStepper from "@/components/QtyStepper";
import CartBar from "@/components/CartBar";
import VegDot from "@/components/VegDot";
import CategoryChips from "@/components/CategoryChips";
import Link from "next/link";
import { money } from "@/lib/cafe";

export default async function PublicMenu({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ message?: string; error?: string; table?: string }> }) {
  const { slug } = await params;
  const p = await searchParams;
  const s = await createClient();
  const { data: cafe } = await s.from("cafes").select("*").eq("slug", slug).maybeSingle();
  if (!cafe) notFound();
  const { data: items } = await s.from("menu_items").select("*").eq("cafe_id", cafe.id).eq("available", true).order("category").order("name");
  const cats = [...new Set((items || []).map((i: any) => i.category))];

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-24">
      {p.message && <p className="alert-ok">🎉 {p.message}</p>}
      {p.error && <p className="alert-err">{p.error}</p>}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 px-6 py-10 text-center text-white shadow-pop">
        <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-20 -left-8 h-52 w-52 rounded-full bg-white/10" aria-hidden="true" />
        <span className="relative text-5xl" aria-hidden="true">☕</span>
        <h1 className="relative mt-2 text-4xl font-black tracking-tight">{cafe.name}</h1>
        <p className="relative mx-auto mt-2 max-w-md text-sm font-medium text-white/90">
          Tap ADD, place your order — no phone number needed. Pay at counter{cafe.upi_id ? ` or UPI: ${cafe.upi_id}` : ""}. Tax {cafe.tax_percent}% extra.
        </p>
        {p.table && <span className="pill relative mt-4 bg-accent-500 text-ink shadow">🪑 Table {p.table}</span>}
        {(cafe.swiggy_url || cafe.zomato_url) && (
          <div className="relative mt-5 flex flex-wrap justify-center gap-2.5">
            {cafe.swiggy_url && <a className="inline-flex min-h-[48px] items-center rounded-full bg-white px-6 font-black text-brand-600 shadow-card transition active:scale-95" target="_blank" rel="noreferrer" href={cafe.swiggy_url}>Order on Swiggy</a>}
            {cafe.zomato_url && <a className="inline-flex min-h-[48px] items-center rounded-full bg-white px-6 font-black text-tomato-600 shadow-card transition active:scale-95" target="_blank" rel="noreferrer" href={cafe.zomato_url}>Order on Zomato</a>}
          </div>
        )}
      </section>

      <CategoryChips cats={cats} />

      <form action={placePublicOrder} className="space-y-4">
        <input type="hidden" name="cafe_id" value={cafe.id} />
        <input type="hidden" name="slug" value={slug} />
        {cats.map((cat) => (
          <section key={cat} id={`cat-${cat}`} className="card scroll-mt-32 !p-0 overflow-hidden">
            <h2 className="bg-cream px-5 py-3.5 text-sm font-black uppercase tracking-widest text-slate-500">{cat}</h2>
            <ul className="divide-y divide-brand-50 px-5">
              {(items || []).filter((i: any) => i.category === cat).map((i: any) => (
                <li key={i.id} className="flex items-center justify-between gap-3 py-4">
                  <span className="flex min-w-0 items-start gap-2.5">
                    <span className="mt-0.5"><VegDot veg={!!i.is_veg} /></span>
                    <span className="min-w-0">
                      <span className="block font-extrabold leading-snug">{i.name}</span>
                      <span className="mt-0.5 block text-[15px] font-black text-slate-700">{money(Number(i.price), cafe.currency)}</span>
                    </span>
                  </span>
                  <QtyStepper name={`qty_${i.id}`} price={Number(i.price)} label={i.name} />
                </li>
              ))}
            </ul>
          </section>
        ))}
        {!items?.length && <p className="card text-center text-sm font-semibold text-slate-500">Menu coming soon — please order at the counter.</p>}

        <section id="checkout" className="card scroll-mt-32">
          <h2 className="font-black">Almost done</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input name="table_no" placeholder="Table number" defaultValue={p.table || ""} className="input" aria-label="Table number" />
            <input name="customer_name" placeholder="Your name" className="input" aria-label="Your name" />
          </div>
          <SubmitButton className="btn-green mt-4 w-full !min-h-[60px] !text-lg" pendingText="Placing order…">
            Place order →
          </SubmitButton>
          <p className="mt-3 text-center text-xs font-semibold text-slate-400">Pay at counter{cafe.upi_id ? " or by UPI" : ""} · Prices exclude tax; tax {cafe.tax_percent}% extra · Allergies? Ask staff before ordering · Food, pricing and fulfilment are the café’s responsibility</p>
        </section>
        <CartBar currency={cafe.currency} taxPercent={Number(cafe.tax_percent) || 0} />
      </form>
      <p className="text-center text-xs font-semibold text-slate-400">
        Ordering via Café POS · <Link href="/privacy" className="underline">Privacy</Link> · <Link href="/terms" className="underline">Terms</Link>
        {(cafe.swiggy_url || cafe.zomato_url) ? " · Swiggy/Zomato are trademarks of their owners; orders there are under their terms." : ""}
      </p>
    </div>
  );
}
