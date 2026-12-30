import Link from "next/link";
import { updatePassword } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";
import SubmitButton from "@/components/SubmitButton";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="mx-auto max-w-md">
      <section className="overflow-hidden rounded-[2rem] bg-white shadow-card ring-1 ring-brand-100">
        <div className="bg-gradient-to-br from-brand-700 to-brand-500 px-6 py-8 text-white">
          <span className="text-4xl" aria-hidden="true">🔐</span>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Set a new password</h1>
          <p className="mt-1 text-sm font-medium text-white/85">
            {user ? `For ${user.email || user.phone || "your account"}.` : "This page opens from the reset link in your email."}
          </p>
        </div>
        <div className="p-6">
          {params.error && <p className="alert-err">{params.error}</p>}
          {params.message && <p className="alert-ok">{params.message}</p>}
          {user ? (
            <form action={updatePassword} className="mt-5 space-y-4">
              <div>
                <label className="label" htmlFor="password">New password</label>
                <input id="password" name="password" type="password" required minLength={8} className="input"
                  autoComplete="new-password" placeholder="At least 8 characters" />
              </div>
              <div>
                <label className="label" htmlFor="confirm_password">Confirm new password</label>
                <input id="confirm_password" name="confirm_password" type="password" required minLength={8} className="input"
                  autoComplete="new-password" placeholder="Type it again" />
              </div>
              <SubmitButton className="btn-green w-full !min-h-[56px] !text-base" pendingText="Updating password…">
                Update password →
              </SubmitButton>
            </form>
          ) : (
            <div className="mt-5 space-y-4">
              <p className="alert-err">
                This reset link has expired or was already used. Request a fresh link and open it from your email.
              </p>
              <Link href="/forgot-password" className="btn w-full !min-h-[56px] !text-base">
                Request a new reset link →
              </Link>
            </div>
          )}
          <p className="mt-5 text-center text-sm font-semibold text-slate-500">
            Back to <Link href="/login" className="font-black text-brand-600 hover:underline">Log in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
