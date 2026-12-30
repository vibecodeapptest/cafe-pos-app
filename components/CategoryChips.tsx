"use client";
import { useEffect, useState } from "react";

/** Sticky category chips with scrollspy active state (Zomato menu pattern, our own styling). */
export default function CategoryChips({ cats }: { cats: string[] }) {
  const [active, setActive] = useState(cats[0] || "");
  useEffect(() => {
    const sections = cats.map((c) => document.getElementById(`cat-${c}`)).filter(Boolean) as HTMLElement[];
    if (!sections.length) return;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id.replace(/^cat-/, "")); }),
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, [cats]);
  if (!cats.length) return null;
  return (
    <div className="sticky top-[68px] z-30 -mx-4 flex gap-2 overflow-x-auto bg-cream/95 px-4 py-2 backdrop-blur no-scrollbar" aria-label="Categories">
      {cats.map((c) => (
        <a key={c} href={`#cat-${c}`} onClick={() => setActive(c)} aria-current={active === c ? "true" : undefined}
          className={`chip min-h-[48px] transition-all duration-200 active:scale-95 ${active === c ? "!border-brand-600 !bg-brand-600 !text-white shadow-card" : ""}`}>
          {c}
        </a>
      ))}
    </div>
  );
}
