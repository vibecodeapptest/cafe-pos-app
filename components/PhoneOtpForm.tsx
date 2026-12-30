import Link from "next/link";
import { sendPhoneOtp, verifyPhoneOtp } from "@/app/actions";
import TurnstileWidget from "@/components/TurnstileWidget";
import SubmitButton from "@/components/SubmitButton";

/** Phone-number OTP login via Supabase (signInWithOtp + verifyOtp).
 *  Needs an SMS provider enabled in Supabase (see README); until then the
 *  server action returns a graceful "not available yet" error. */
export default function PhoneOtpForm({ phone, otpSent }: { phone?: string; otpSent?: boolean }) {
  return (
    <section className="mt-6 rounded-3xl bg-brand-50 p-4 ring-1 ring-brand-100">
      <h2 className="text-sm font-black text-ink">📱 Login with mobile OTP</h2>
      {!otpSent ? (
        <form action={sendPhoneOtp} className="mt-3 space-y-3">
          <div>
            <label className="label" htmlFor="phone">Mobile number</label>
            <input id="phone" name="phone" type="tel" required className="input" autoComplete="tel"
              inputMode="tel" placeholder="98765 43210" defaultValue={phone || ""} />
          </div>
          <label className="flex items-start gap-3 text-xs font-semibold text-slate-600">
            <input name="agree_terms" type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-brand-600" />
            <span>I am 18 or above and agree to the <Link href="/terms" className="font-black text-brand-600 hover:underline">Terms</Link> and <Link href="/privacy" className="font-black text-brand-600 hover:underline">Privacy Policy</Link>.</span>
          </label>
          <TurnstileWidget />
          <SubmitButton className="btn w-full !min-h-[52px]" pendingText="Sending OTP…">Send OTP →</SubmitButton>
        </form>
      ) : (
        <form action={verifyPhoneOtp} className="mt-3 space-y-3">
          <input type="hidden" name="phone" value={phone || ""} />
          <div>
            <label className="label" htmlFor="token">OTP sent to {phone}</label>
            <input id="token" name="token" type="text" required className="input text-center !text-xl tracking-[0.4em]"
              autoComplete="one-time-code" inputMode="numeric" maxLength={8} placeholder="••••••" />
          </div>
          <SubmitButton className="btn-green w-full !min-h-[52px]" pendingText="Verifying…">Verify &amp; log in →</SubmitButton>
          <p className="text-center text-xs font-semibold text-slate-500">
            Didn&apos;t get it? <Link href="/login" className="font-black text-brand-600 hover:underline">Request a new OTP</Link>
          </p>
        </form>
      )}
    </section>
  );
}
