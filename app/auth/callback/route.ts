import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function safeNext(next: string | null): string {
  if (!next) return "/dashboard";
  // Internal paths only: must start with single / and contain no backslash/control chars.
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return "/dashboard";
  }
  try {
    const url = new URL(next, "http://internal.invalid");
    if (url.origin !== "http://internal.invalid") return "/dashboard";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/dashboard";
  }
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));
  // OAuth / email-link providers can return errors instead of a code
  // (e.g. provider not enabled, link expired, user cancelled).
  const providerError = searchParams.get("error_description") || searchParams.get("error");
  if (providerError) {
    const friendly = /not enabled|unsupported|disabled/i.test(providerError)
      ? "That login option is not enabled yet. Use email/password, or ask the owner to finish auth setup (README)."
      : /expired|invalid/i.test(providerError)
        ? "That link has expired or was already used. Log in, or request a fresh link from Forgot password."
        : providerError;
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(friendly)}`);
  }
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(error.message)}`
      );
    }
  }
  return NextResponse.redirect(`${origin}${next}`);
}
