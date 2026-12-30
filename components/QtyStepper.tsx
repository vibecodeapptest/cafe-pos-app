"use client";
import { useEffect, useState } from "react";

/** Stepper morph: ADD button morphs into − qty + stepper. Submits qty_<id> exactly like the old number input. */
export default function QtyStepper({ name, price, label, big = false }: { name: string; price: number; label: string; big?: boolean }) {
  const [qty, setQty] = useState(0);
  const set = (n: number) => {
    const v = Math.max(0, Math.min(99, n));
    setQty(v);
    // Let the sticky cart bar recompute totals.
    requestAnimationFrame(() => window.dispatchEvent(new CustomEvent("qty-change")));
  };
  // Cart sheet steppers sync back here so menu and cart never disagree.
  useEffect(() => {
    const onSet = (e: Event) => {
      const d = (e as CustomEvent).detail;
      if (d && d.name === name) set(Number(d.qty) || 0);
    };
    window.addEventListener("qty-set", onSet);
    return () => window.removeEventListener("qty-set", onSet);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);
  const h = big ? "h-16" : "h-12"; // >=48px touch target
  return (
    <span className="inline-flex shrink-0 items-center" data-qty-wrap>
      <input type="hidden" name={name} value={qty} data-price={price} data-label={label} data-qty-input aria-label={`Quantity ${label}`} />
      {qty === 0 ? (
        <button type="button" onClick={() => set(1)} aria-label={`Add ${label}`}
          className={`${h} ${big ? "min-w-[120px] text-xl" : "min-w-[92px] text-sm"} rounded-2xl border-2 border-brand-600 bg-brand-50 px-5 font-black uppercase tracking-wide text-brand-700 shadow-sm transition hover:bg-brand-600 hover:text-white active:scale-95`}>
          Add +
        </button>
      ) : (
        <span className={`${h} inline-flex items-center overflow-hidden rounded-2xl bg-brand-600 font-black text-white shadow-pop`}>
          <button type="button" onClick={() => set(qty - 1)} aria-label={`Remove one ${label}`} className={`${big ? "w-14 text-3xl" : "w-12 text-xl"} h-full transition hover:bg-brand-500 active:scale-90`}>−</button>
          <span key={qty} className={`animate-pop ${big ? "min-w-[3rem] text-2xl" : "min-w-[2rem] text-base"} text-center tabular-nums`} aria-live="polite">{qty}</span>
          <button type="button" onClick={() => set(qty + 1)} aria-label={`Add one more ${label}`} className={`${big ? "w-14 text-3xl" : "w-12 text-xl"} h-full transition hover:bg-brand-500 active:scale-90`}>+</button>
        </span>
      )}
    </span>
  );
}
