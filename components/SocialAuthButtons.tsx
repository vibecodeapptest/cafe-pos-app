import Link from "next/link";
import { signInWithOAuth } from "@/app/actions";
import SubmitButton from "@/components/SubmitButton";

/** Google + Facebook login via Supabase OAuth. Providers must be enabled in
 *  Supabase Dashboard → Authentication → Providers (see README). If a
 *  provider is not enabled, the server action returns a friendly error. */
export default function SocialAuthButtons() {
  return (
    <div className="mt-6">
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-0.5 flex-1 rounded bg-brand-100" />
        <span className="text-xs font-black uppercase tracking-wider text-slate-400">or continue with</span>
        <span className="h-0.5 flex-1 rounded bg-brand-100" />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <form action={signInWithOAuth}>
          <input type="hidden" name="provider" value="google" />
          <SubmitButton className="btn-ghost w-full !min-h-[52px]" pendingText="Opening Google…">
            <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-base font-black shadow ring-1 ring-slate-200">
              <span className="text-[#4285F4]">G</span>
            </span>
            Google
          </SubmitButton>
        </form>
        <form action={signInWithOAuth}>
          <input type="hidden" name="provider" value="facebook" />
          <SubmitButton className="btn-ghost w-full !min-h-[52px]" pendingText="Opening Facebook…">
            <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1877F2] text-base font-black text-white">f</span>
            Facebook
          </SubmitButton>
        </form>
      </div>
      <p className="mt-3 text-center text-xs font-semibold text-slate-400">
        By continuing you confirm you are 18+ and agree to the{" "}
        <Link href="/terms" className="font-black text-brand-600 hover:underline">Terms</Link> and{" "}
        <Link href="/privacy" className="font-black text-brand-600 hover:underline">Privacy Policy</Link>.
      </p>
    </div>
  );
}
