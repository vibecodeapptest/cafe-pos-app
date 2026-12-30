import Link from "next/link";
import { signIn } from "../actions";
import TurnstileWidget from "@/components/TurnstileWidget";
import SubmitButton from "@/components/SubmitButton";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;
  return (
    <div className="mx-auto max-w-md">
      <section className="overflow-hidden rounded-[2rem] bg-white shadow-card ring-1 ring-brand-100">
        <div className="bg-gradient-to-br from-brand-700 to-brand-500 px-6 py-8 text-white">
          <span className="text-4xl" aria-hidden="true">☕</span>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Welcome back</h1>
          <p className="mt-1 text-sm font-medium text-white/85">Log in to your café dashboard.</p>
        </div>
        <div className="p-6">
          {params.error && <p className="alert-err">{params.error}</p>}
          {params.message && <p className="alert-ok">{params.message}</p>}
          <form action={signIn} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required className="input" autoComplete="email" placeholder="you@cafe.in" />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" name="password" type="password" required className="input" autoComplete="current-password" placeholder="••••••••" />
            </div>
            <TurnstileWidget />
            <SubmitButton className="btn w-full !min-h-[56px] !text-base" pendingText="Logging in…">Log in →</SubmitButton>
          </form>
          <p className="mt-5 text-center text-sm font-semibold text-slate-500">
            No account? <Link href="/signup" className="font-black text-brand-600 hover:underline">Sign up free</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
