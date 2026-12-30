import Link from "next/link";
import { requestPasswordReset, resendConfirmation } from "../actions";
import TurnstileWidget from "@/components/TurnstileWidget";
import SubmitButton from "@/components/SubmitButton";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string; email?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="mx-auto max-w-md">
      <section className="overflow-hidden rounded-[2rem] bg-white shadow-card ring-1 ring-brand-100">
        <div className="bg-gradient-to-br from-brand-700 to-brand-500 px-6 py-8 text-white">
          <span className="text-4xl" aria-hidden="true">🔑</span>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Forgot password?</h1>
          <p className="mt-1 text-sm font-medium text-white/85">
            We&apos;ll email you a secure link to set a new password.
          </p>
        </div>
        <div className="p-6">
          {params.error && <p className="alert-err">{params.error}</p>}
          {params.message && <p className="alert-ok">{params.message}</p>}
          <form action={requestPasswordReset} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="email">Account email</label>
              <input id="email" name="email" type="email" required className="input" autoComplete="email"
                placeholder="you@cafe.in" defaultValue={params.email || ""} />
            </div>
            <TurnstileWidget />
            <SubmitButton className="btn w-full !min-h-[56px] !text-base" pendingText="Sending reset link…">
              Email me a reset link →
            </SubmitButton>
          </form>

          <section className="mt-6 rounded-3xl bg-brand-50 p-4 ring-1 ring-brand-100">
            <h2 className="text-sm font-black text-ink">✉️ Didn&apos;t get the confirmation email?</h2>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              If you just signed up and the activation link never arrived, resend it here.
            </p>
            <form action={resendConfirmation} className="mt-3 space-y-3">
              <input type="hidden" name="back" value="signup" />
              <input name="email" type="email" required className="input" autoComplete="email"
                placeholder="you@cafe.in" defaultValue={params.email || ""} aria-label="Email for confirmation link" />
              <SubmitButton className="btn-ghost w-full !min-h-[52px]" pendingText="Resending…">
                Resend confirmation link
              </SubmitButton>
            </form>
          </section>

          <p className="mt-5 text-center text-sm font-semibold text-slate-500">
            Remembered it? <Link href="/login" className="font-black text-brand-600 hover:underline">Log in</Link>
            {" · "}No account? <Link href="/signup" className="font-black text-brand-600 hover:underline">Sign up free</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
