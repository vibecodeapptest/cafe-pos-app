
import Link from "next/link";
export default function Home(){return(<div className="space-y-8">
<section className="card text-center"><p className="text-sm font-bold uppercase tracking-wide text-indigo-600">Launch in 10 minutes · No hardware · No training</p>
<h1 className="mt-2 text-4xl font-bold">Café POS for small to big cafés ☕</h1>
<p className="mx-auto mt-3 max-w-2xl text-slate-600">Paste your menu, print one QR, start taking orders. QR + WhatsApp ordering included, counter billing, profit snapshot and multi-outlet ready — free to start, no contract, no add-on fatigue.</p>
<div className="mt-6 flex justify-center gap-3"><Link href="/signup" className="btn">Create free account</Link><Link href="/login" className="btn-ghost">Log in</Link></div></section>
<section className="grid gap-4 sm:grid-cols-3">{[["Paste-your-menu importer","Paste lines like “Masala Chai - 60” and your menu is live. No PDF menus, no data entry."],["QR + WhatsApp included","Table QR ordering with table number built in, WhatsApp share buttons, no forced phone number for guests."],["Profit Snapshot","Revenue, average bill, best/worst items and repeat tables — know what actually makes money."]].map(([t,d])=>(<div key={t} className="card"><h2 className="font-bold">{t}</h2><p className="mt-1 text-sm text-slate-600">{d}</p></div>))}</section>
<section className="card"><h2 className="text-xl font-bold">Why cafés switch from Petpooja-style POS</h2>
<p className="mt-2 text-sm text-slate-600">Typical legacy POS pricing can stack up: base plans around ₹12,000/year, QR/captain/KDS features in higher plans around ₹20,000, WhatsApp/loyalty as separate add-ons, plus hardware, printers, setup and training days. Global systems often add monthly per-screen fees, contracts or payment-processing percentages. Café POS v1 is transparent: free start, no hardware, no contract, QR + WhatsApp included, multi-outlet ready when you grow.</p>
<p className="mt-2 text-xs text-slate-500">Comparison is indicative of typical market pricing, not a claim about every plan. Check competitor pricing for your outlet.</p></section>

<section className="card"><h2 className="text-xl font-bold">Simple pricing — 0% commission</h2><p className="mt-1 text-sm text-slate-600">14-day full trial, no card. Cancel anytime. Free QR menu in 10 minutes.</p>
<div className="mt-4 grid gap-4 sm:grid-cols-4">{[["Free Starter","₹0","QR menu + WhatsApp ordering, counter billing"],["Growth","₹499/mo","or ₹4,990/yr · Profit Snapshot, alerts, big-button mode"],["Pro","₹999/mo","or ₹9,990/yr · Everything + priority support"],["Multi-outlet","₹1,999/mo","Multiple outlets, outlet switcher, consolidated view"]].map(([n,p,d])=>(<div key={n} className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200"><h3 className="font-bold">{n}</h3><p className="mt-1 text-2xl font-bold">{p}</p><p className="mt-1 text-sm text-slate-600">{d}</p></div>))}</div>
<p className="mt-3 text-xs text-slate-500">Global pricing later: $9 / $19 / $39 per month. No payment collected in v1 — plans shown for launch pricing transparency.</p></section>
</div>)}
