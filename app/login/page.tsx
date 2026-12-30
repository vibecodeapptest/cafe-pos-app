import Link from "next/link";
import { signIn, resendConfirmation } from "../actions";
import TurnstileWidget from "@/components/TurnstileWidget";
import SubmitButton from "@/components/SubmitButton";
import SocialAuthButtons from "@/components/SocialAuthButtons";
import PhoneOtpForm from "@/components/PhoneOtpForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string; message?: string; email?: string;
    unconfirmed?: string; phone?: string; otp?: string;
  }>;
}) {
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

          {params.unconfirmed && (
            <form action={resendConfirmation} className="mt-4">
              <input type="hidden" name="back" value="login" />
              <input type="hidden" name="email" value={params.email || ""} />
              <SubmitButton className="btn-accent w-full !min-h-[52px]" pendingText="Resending…">
                ✉️ Resend confirmation email
              </SubmitButton>
            </form>
          )}

          <form action={signIn} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required className="input" autoComplete="email"
                placeholder="you@cafe.in" defaultValue={params.email || ""} />
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <label className="label" htmlFor="password">Password</label>
                <Link href={`/forgot-password${params.email ? `?email=${encodeURIComponent(params.email)}` : ""}`}
                  className="text-sm font-black text-brand-600 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input id="password" name="password" type="password" required className="input" autoComplete="current-password" placeholder="••••••••" />
            </div>
            <TurnstileWidget />
            <SubmitButton className="btn w-full !min-h-[56px] !text-base" pendingText="Logging in…">Log in →</SubmitButton>
          </form>

          <SocialAuthButtons />
          <PhoneOtpForm phone={params.phone} otpSent={params.otp === "1"} />

          <p className="mt-5 text-center text-sm font-semibold text-slate-500">
            No account? <Link href="/signup" className="font-black text-brand-600 hover:underline">Sign up free</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
