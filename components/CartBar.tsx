"use client";
import { useEffect, useState } from "react";

/** Sticky bottom cart bar. Reads qty inputs in the same form; CTA scrolls to checkout. */
export default function CartBar({ currency = "INR", taxPercent = 0 }: { currency?: string; taxPercent?: number }) {
  const [count, setCount] = useState(0);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    const compute = () => {
      let c = 0, t = 0;
      document.querySelectorAll<HTMLInputElement>("[data-qty-input]").forEach((el) => {
        const q = Number(el.value) || 0;
        c += q; t += q * (Number(el.dataset.price) || 0);
      });
      setCount(c); setTotal(t * (1 + taxPercent / 100));
    };
    compute();
    window.addEventListener("qty-change", compute);
    return () => window.removeEventListener("qty-change", compute);
  }, [taxPercent]);
  if (!count) return null;
  let formatted: string;
  try { formatted = new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(total); }
  catch { formatted = `${currency} ${total.toFixed(2)}`; }
  return (
    <div className="animate-slide-up fixed inset-x-0 bottom-[4.25rem] z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:bottom-0 md:pb-[max(1rem,env(safe-area-inset-bottom))] sm:left-1/2 sm:right-auto sm:w-full sm:max-w-xl sm:-translate-x-1/2">
      <a href="#checkout" className="flex items-center justify-between gap-3 rounded-3xl bg-brand-600 px-5 py-4 text-white shadow-bar transition hover:bg-brand-500 active:scale-[.99]">
        <span key={count} className="animate-pop text-sm font-bold leading-tight">{count} item{count > 1 ? "s" : ""}<br /><span className="text-lg font-black">{formatted}</span></span>
        <span className="rounded-full bg-accent-500 px-4 py-2 text-base font-black uppercase tracking-wide text-ink">View cart →</span>
      </a>
    </div>
  );
}
