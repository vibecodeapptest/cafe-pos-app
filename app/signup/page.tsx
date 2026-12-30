import Link from "next/link";
import { signUp, resendConfirmation } from "../actions";
import SocialAuthButtons from "@/components/SocialAuthButtons";
import PhoneOtpForm from "@/components/PhoneOtpForm";
import TurnstileWidget from "@/components/TurnstileWidget";
import SubmitButton from "@/components/SubmitButton";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string; email?: string; exists?: string; confirm?: string }> }) {
  const params = await searchParams;
  return (
    <div className="mx-auto max-w-md">
      <section className="overflow-hidden rounded-[2rem] bg-white shadow-card ring-1 ring-brand-100">
        <div className="bg-gradient-to-br from-brand-700 to-brand-500 px-6 py-8 text-white">
          <span className="pill bg-white/20 text-white">Free · 10-minute launch</span>
          <h1 className="mt-3 text-3xl font-black tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm font-medium text-white/85">For cafés and restaurants in India. Use a strong, unique password.</p>
        </div>
        <div className="p-6">
          {params.error && <p className="alert-err">{params.error}</p>}
          {params.message && <p className="alert-ok">{params.message}</p>}
          {params.exists && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link href={`/login${params.email ? `?email=${encodeURIComponent(params.email)}` : ""}`} className="btn !min-h-[52px]">Log in →</Link>
              <Link href={`/forgot-password${params.email ? `?email=${encodeURIComponent(params.email)}` : ""}`} className="btn-ghost !min-h-[52px]">Forgot password?</Link>
            </div>
          )}
          {params.confirm && (
            <form action={resendConfirmation} className="mt-4">
              <input type="hidden" name="back" value="signup" />
              <input type="hidden" name="email" value={params.email || ""} />
              <SubmitButton className="btn-accent w-full !min-h-[52px]" pendingText="Resending…">
                ✉️ Resend confirmation email
              </SubmitButton>
            </form>
          )}
          <form action={signUp} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="full_name">Full name</label>
              <input id="full_name" name="full_name" type="text" className="input" autoComplete="name" placeholder="Your name" />
            </div>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required className="input" autoComplete="email" placeholder="you@cafe.in" defaultValue={params.email || ""} />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" name="password" type="password" required minLength={8} className="input" autoComplete="new-password" placeholder="At least 8 characters" />
            </div>
            <label className="flex items-start gap-3 text-sm font-semibold text-slate-600">
              <input name="agree_terms" type="checkbox" required className="mt-1 h-5 w-5 shrink-0 accent-brand-600" />
              <span>I am 18 or above and agree to the <Link href="/terms" className="font-black text-brand-600 hover:underline">Terms of Service</Link> and <Link href="/privacy" className="font-black text-brand-600 hover:underline">Privacy Policy</Link>.</span>
            </label>
            <TurnstileWidget />
            <SubmitButton className="btn-green w-full !min-h-[56px] !text-base" pendingText="Creating account…">Sign up free →</SubmitButton>
          </form>
          <SocialAuthButtons />
          <PhoneOtpForm />
          <p className="mt-5 text-center text-sm font-semibold text-slate-500">
            Already registered? <Link href="/login" className="font-black text-brand-600 hover:underline">Log in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
