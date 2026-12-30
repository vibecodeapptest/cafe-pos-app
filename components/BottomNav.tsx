"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/dashboard", label: "Home", icon: "⌂" },
  { href: "/dashboard/menu", label: "Menu", icon: "☰" },
  { href: "/dashboard/orders", label: "Orders", icon: "▦" },
  { href: "/dashboard/counter", label: "Counter", icon: "₹" },
];

export default function BottomNav() {
  const path = usePathname();
  if (!path.startsWith("/dashboard")) return null;
  return (
    <nav aria-label="Dashboard" className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-100 bg-white/95 shadow-bar backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-4 px-2 pb-[env(safe-area-inset-bottom)]">
        {ITEMS.map((i) => {
          const active = i.href === "/dashboard" ? path === "/dashboard" : path.startsWith(i.href);
          return (
            <Link key={i.href} href={i.href} aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-extrabold ${active ? "text-brand-600" : "text-slate-400"}`}>
              <span className={`flex h-8 w-14 items-center justify-center rounded-full text-lg leading-none ${active ? "bg-brand-50" : ""}`} aria-hidden="true">{i.icon}</span>
              {i.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
