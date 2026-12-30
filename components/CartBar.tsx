"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import SubmitButton from "@/components/SubmitButton";

type Line = { name: string; label: string; price: number; qty: number };

/**
 * Sticky bottom cart bar.
 * - mode="anchor" (counter): CTA scrolls to the #checkout billing panel.
 * - mode="sheet" (customer menu): CTA opens a cart drawer/sheet listing
 *   items with qty steppers + remove, subtotal/GST/total, and the
 *   table/name place-order form (submitted with the surrounding form).
 * Reads qty inputs in the same form; sheet steppers sync back to the
 * menu QtySteppers via a "qty-set" event so both stay in agreement.
 */
export default function CartBar({
  currency = "INR",
  taxPercent = 0,
  mode = "anchor",
  defaultTable = "",
  upiId = "",
}: {
  currency?: string;
  taxPercent?: number;
  mode?: "anchor" | "sheet";
  defaultTable?: string;
  upiId?: string;
}) {
  const [lines, setLines] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);
  const [table, setTable] = useState(defaultTable);
  const [customerName, setCustomerName] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);

  const compute = useCallback(() => {
    const next: Line[] = [];
    document.querySelectorAll<HTMLInputElement>("[data-qty-input]").forEach((el) => {
      const qty = Number(el.value) || 0;
      if (qty > 0) {
        next.push({
          name: el.name,
          label: el.dataset.label || "Item",
          price: Number(el.dataset.price) || 0,
          qty,
        });
      }
    });
    setLines(next);
  }, []);

  useEffect(() => {
    compute();
    window.addEventListener("qty-change", compute);
    return () => window.removeEventListener("qty-change", compute);
  }, [compute]);

  // Lock body scroll + close on Escape while the sheet is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const count = lines.reduce((a, l) => a + l.qty, 0);
  const subtotal = lines.reduce((a, l) => a + l.qty * l.price, 0);
  const tax = subtotal * (taxPercent / 100);
  const total = subtotal + tax;
  const fmt = (n: number) => {
    try { return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(n); }
    catch { return `${currency} ${n.toFixed(2)}`; }
  };

  const setQty = (name: string, qty: number) => {
    const v = Math.max(0, Math.min(99, qty));
    // Optimistic local update so the sheet reacts instantly…
    setLines((prev) =>
      prev.map((l) => (l.name === name ? { ...l, qty: v } : l)).filter((l) => l.qty > 0),
    );
    // …and sync the matching menu stepper (which re-dispatches qty-change).
    window.dispatchEvent(new CustomEvent("qty-set", { detail: { name, qty: v } }));
  };

  const barInner = (
    <>
      <span key={count} className="animate-pop text-sm font-bold leading-tight">
        {count} item{count > 1 ? "s" : ""}<br />
        <span className="text-lg font-black">{fmt(total)}</span>
      </span>
      <span className="rounded-full bg-accent-500 px-4 py-2 text-base font-black uppercase tracking-wide text-ink">View cart →</span>
    </>
  );
  const barClass =
    "flex w-full items-center justify-between gap-3 rounded-3xl bg-brand-600 px-5 py-4 text-left text-white shadow-bar transition hover:bg-brand-500 active:scale-[.99]";

  const bar = count > 0 && (
    <div className="animate-slide-up fixed inset-x-0 bottom-[4.25rem] z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:bottom-0 md:pb-[max(1rem,env(safe-area-inset-bottom))] sm:left-1/2 sm:right-auto sm:w-full sm:max-w-xl sm:-translate-x-1/2">
      {mode === "sheet" ? (
        <button type="button" onClick={() => { compute(); setOpen(true); }} aria-haspopup="dialog" className={barClass}>
          {barInner}
        </button>
      ) : (
        <a href="#checkout" className={barClass}>{barInner}</a>
      )}
    </div>
  );

  if (mode !== "sheet") return bar || null;

  return (
    <>
      {bar}
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Your cart" id="checkout">
          <button
            type="button"
            aria-label="Close cart"
            onClick={() => setOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-ink/60 backdrop-blur-[2px]"
          />
          <div className="bottom-sheet !z-10">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-brand-100" aria-hidden="true" />
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl font-black tracking-tight">Your cart</h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close cart"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cream text-xl font-black text-slate-600 ring-1 ring-brand-100 transition active:scale-95"
              >
                ✕
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-4xl" aria-hidden="true">🧺</p>
                <p className="mt-2 font-extrabold">Your cart is empty</p>
                <p className="mt-1 text-sm font-semibold text-slate-500">Tap ADD on the menu to add items.</p>
                <button type="button" onClick={() => setOpen(false)} className="btn mt-5">Browse menu</button>
              </div>
            ) : (
              <>
                <ul className="mt-4 divide-y divide-brand-50">
                  {lines.map((l) => (
                    <li key={l.name} className="flex items-center justify-between gap-3 py-3.5">
                      <span className="min-w-0">
                        <span className="block truncate font-extrabold leading-snug">{l.label}</span>
                        <span className="mt-0.5 block text-sm font-bold text-slate-500">
                          {fmt(l.price)} each · <span className="font-black text-ink">{fmt(l.price * l.qty)}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(l.name, 0)}
                          aria-label={`Remove ${l.label} from cart`}
                          className="mt-1 inline-flex min-h-[36px] items-center text-sm font-extrabold text-tomato-600 underline-offset-2 hover:underline"
                        >
                          Remove
                        </button>
                      </span>
                      <span className="inline-flex h-12 shrink-0 items-center overflow-hidden rounded-2xl bg-brand-600 font-black text-white shadow-pop">
                        <button type="button" onClick={() => setQty(l.name, l.qty - 1)} aria-label={`Remove one ${l.label}`} className="h-full w-12 text-xl transition hover:bg-brand-500 active:scale-90">−</button>
                        <span key={l.qty} className="animate-pop min-w-[2rem] text-center text-base tabular-nums" aria-live="polite">{l.qty}</span>
                        <button type="button" onClick={() => setQty(l.name, l.qty + 1)} aria-label={`Add one more ${l.label}`} className="h-full w-12 text-xl transition hover:bg-brand-500 active:scale-90">+</button>
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-2 space-y-1.5 border-t-2 border-dashed border-brand-100 pt-4 text-sm font-bold text-slate-600">
                  <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{fmt(subtotal)}</dd></div>
                  <div className="flex justify-between"><dt>GST ({taxPercent}%)</dt><dd className="tabular-nums">{fmt(tax)}</dd></div>
                  <div className="flex justify-between border-t-2 border-dashed border-brand-100 pt-2 text-xl font-black text-ink">
                    <dt>Total to pay</dt><dd className="tabular-nums">{fmt(total)}</dd>
                  </div>
                </dl>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <input
                    name="table_no"
                    placeholder="Table number"
                    value={table}
                    onChange={(e) => setTable(e.target.value)}
                    className="input"
                    aria-label="Table number"
                    autoComplete="off"
                  />
                  <input
                    name="customer_name"
                    placeholder="Your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="input"
                    aria-label="Your name"
                    autoComplete="name"
                  />
                </div>
                <SubmitButton className="btn-green mt-4 w-full !min-h-[60px] !text-lg" pendingText="Placing order…">
                  Place order · {fmt(total)} →
                </SubmitButton>
                <button type="button" onClick={() => setOpen(false)} className="btn-ghost mt-3 w-full">
                  Add more items
                </button>
                <p className="mt-3 text-center text-xs font-semibold text-slate-400">
                  Pay at counter{upiId ? ` or UPI: ${upiId}` : ""} · Allergies? Ask staff before ordering
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
