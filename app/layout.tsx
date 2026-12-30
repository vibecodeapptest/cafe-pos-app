import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";
import SubmitButton from "@/components/SubmitButton";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "Café POS — Launch in 10 minutes",
  description: "QR ordering, counter billing and profit snapshot for Indian cafés. No hardware, no training.",
  icons: { icon: "/favicon.svg" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return (
    <html lang="en-IN">
      <body>
        <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/90 shadow-soft backdrop-blur">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-700 to-brand-500 text-xl shadow-pop" aria-hidden="true">☕</span>
              <span className="leading-none">
                <span className="block text-lg font-black tracking-tight">Café<span className="text-brand-600">POS</span></span>
                <span className="block text-[11px] font-bold text-slate-400">India · QR · Billing</span>
              </span>
            </Link>
            <div className="flex items-center gap-2 text-sm">
              {user ? (
                <>
                  <span className="hidden gap-1 md:flex">
                    {[["/dashboard","Dashboard"],["/dashboard/menu","Menu"],["/dashboard/orders","Orders"],["/dashboard/counter","Counter"]].map(([h,l])=>(
                      <Link key={h} href={h} className="inline-flex min-h-[48px] items-center rounded-full px-4 py-2 font-bold text-slate-600 transition hover:bg-brand-50 hover:text-brand-600">{l}</Link>
                    ))}
                  </span>
                  <span className="hidden max-w-[180px] truncate text-xs font-semibold text-slate-400 lg:inline">{user.email}</span>
                  <form action={signOut}>
                    <SubmitButton className="btn-ghost !min-h-[48px] !px-4" pendingText="Logging out…">Log out</SubmitButton>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className="inline-flex min-h-[48px] items-center rounded-full px-4 py-2 font-extrabold text-slate-700 transition hover:bg-brand-50 hover:text-brand-600">Log in</Link>
                  <Link href="/signup" className="btn !min-h-[48px] !px-5">Sign up free</Link>
                </>
              )}
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:pt-8 md:pb-16">{children}</main>
        <footer className="border-t border-brand-100 bg-white pb-24 md:pb-0">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm font-semibold text-slate-500">
            <span>☕ Café POS India — launch in 10 minutes. No hardware. No training. Third-party names are trademarks of their owners; no affiliation implied.</span>
            <span className="flex gap-5">
              <Link href="/privacy" className="inline-flex min-h-[48px] items-center hover:text-brand-600">Privacy Policy</Link>
              <Link href="/terms" className="inline-flex min-h-[48px] items-center hover:text-brand-600">Terms of Service</Link>
            </span>
          </div>
        </footer>
        {user && <BottomNav />}
      </body>
    </html>
  );
}
