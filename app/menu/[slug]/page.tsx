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

type Receipt = {
  token: string; table: string | null; name: string | null;
  items: { name: string; qty: number; price: number }[];
  subtotal: number; tax: number; taxPercent: number; total: number; at: string;
};

function parseReceipt(raw?: string): Receipt | null {
  if (!raw || raw.length > 4000) return null;
  try {
    const r = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    const num = (v: any) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : null);
    const items = Array.isArray(r.items) ? r.items.slice(0, 50).map((i: any) => ({
      name: String(i?.name || "").slice(0, 120),
      qty: Math.min(99, Math.max(0, parseInt(i?.qty, 10) || 0)),
      price: num(i?.price) ?? 0,
    })).filter((i: any) => i.name && i.qty > 0) : [];
    const subtotal = num(r.subtotal), tax = num(r.tax), total = num(r.total);
    if (!items.length || subtotal === null || tax === null || total === null) return null;
    return {
      token: String(r.token || "").replace(/[^a-z0-9]/gi, "").slice(0, 8).toUpperCase(),
      table: r.table ? String(r.table).slice(0, 20) : null,
      name: r.name ? String(r.name).slice(0, 80) : null,
      items, subtotal, tax, total,
      taxPercent: num(r.taxPercent) ?? 0,
      at: Number.isNaN(Date.parse(r.at)) ? new Date().toISOString() : r.at,
    };
  } catch { return null; }
}

export default async function PublicMenu({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ message?: string; error?: string; table?: string; receipt?: string }> }) {
  const { slug } = await params;
  const p = await searchParams;
  const receipt = parseReceipt(p.receipt);
  const s = await createClient();
  const { data: cafe } = await s.from("cafes").select("*").eq("slug", slug).maybeSingle();
  if (!cafe) notFound();
  const { data: items } = await s.from("menu_items").select("*").eq("cafe_id", cafe.id).eq("available", true).order("category").order("name");
  const cats = [...new Set((items || []).map((i: any) => i.category))];

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-24">
      {p.message && !receipt && <p className="alert-ok">🎉 {p.message}</p>}
      {p.error && <p className="alert-err">{p.error}</p>}

      {receipt && (
        <section aria-label="Order receipt" className="card !p-0 overflow-hidden ring-2 ring-leaf-500">
          <div className="bg-leaf-600 px-5 py-4 text-center text-white">
            <p className="text-2xl font-black">🎉 Order placed!</p>
            <p className="mt-1 text-sm font-bold text-white/90">Show this receipt at the counter</p>
            <p className="mt-3 inline-block rounded-full bg-white px-5 py-2 text-2xl font-black tracking-widest text-brand-700">Token #{receipt.token}</p>
          </div>
          <div className="space-y-3 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-slate-600">
              <span>{cafe.name}</span>
              <span className="pill bg-tomato-500 text-white">● New order</span>
            </div>
            <dl className="grid grid-cols-2 gap-2 text-sm font-semibold text-slate-600">
              <div><dt className="text-xs uppercase tracking-wider text-slate-400">Table</dt><dd className="font-black text-ink">{receipt.table || "Counter"}</dd></div>
              <div><dt className="text-xs uppercase tracking-wider text-slate-400">Name</dt><dd className="font-black text-ink">{receipt.name || "Guest"}</dd></div>
              <div className="col-span-2"><dt className="text-xs uppercase tracking-wider text-slate-400">Time</dt>
                <dd className="font-black text-ink">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(receipt.at))}</dd></div>
            </dl>
            <ul className="space-y-2 border-y-2 border-dashed border-brand-100 py-3 text-sm font-semibold text-slate-600">
              {receipt.items.map((i, idx) => (
                <li key={idx} className="flex items-baseline justify-between gap-3">
                  <span><span className="pill mr-2 bg-cream text-slate-600 ring-1 ring-brand-100">{i.qty} ×</span>{i.name}
                    <span className="block pl-1 text-xs font-bold text-slate-400">{money(i.price, cafe.currency)} each</span></span>
                  <span className="font-extrabold tabular-nums text-ink">{money(i.price * i.qty, cafe.currency)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 text-sm font-bold text-slate-600">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{money(receipt.subtotal, cafe.currency)}</dd></div>
              <div className="flex justify-between"><dt>GST ({receipt.taxPercent}%)</dt><dd className="tabular-nums">{money(receipt.tax, cafe.currency)}</dd></div>
              <div className="flex justify-between border-t-2 border-dashed border-brand-100 pt-2 text-xl font-black text-ink">
                <dt>Total to pay</dt><dd className="tabular-nums">{money(receipt.total, cafe.currency)}</dd></div>
            </dl>
            <p className="rounded-2xl bg-accent-50 px-4 py-3 text-center text-sm font-extrabold text-accent-700">
              💳 Pay at counter{cafe.upi_id ? ` or UPI: ${cafe.upi_id}` : ""} · Quote token #{receipt.token}
            </p>
          </div>
        </section>
      )}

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
