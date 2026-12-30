# Café POS v1 — simple POS for small cafés

Next.js + Tailwind + Supabase Auth/DB + Cloudflare Turnstile, cloned from the proven vibecode-test-app patterns (SubmitButton spinner, loading skeletons, RLS + GRANTS).

## Features
- Owner sign-up/login (Turnstile protected)
- Café setup: name, menu slug, currency (default INR), tax % (default 5), optional UPI ID
- Menu builder: add/hide/show/delete items, veg flag, category, Goa café template seed button
- Public QR menu `/menu/[slug]` — no login, quantity cart, table number + name, place order
- Owner orders: new → preparing → done, mark paid cash/UPI/card
- Counter billing: quantities + payment method → paid order
- Daily sales: today paid revenue, order count, best items, Profit Snapshot by source (QR/counter/Swiggy/Zomato/manual)
- Aggregator Hub: Swiggy/Zomato restaurant links on café setup, "Order on Swiggy/Zomato" buttons on public menu, manual aggregator quick-entry on counter page (source select) so aggregator orders join the same orders/profit view
- QR code image (api.qrserver.com) for the public menu link — print for tables
- No Stripe / no financial processing; payments are recorded only (cash/UPI/card)

## Deploy (same stack as vibecode-test-app)
1. Supabase: create project (or reuse test project with new tables), run `supabase/schema.sql` in SQL Editor. It creates cafes/menu_items/orders/order_items, RLS, owner policies, public menu read + public QR order insert, and required GRANTs.
2. Supabase Auth: set Site URL + redirect `/auth/callback` to your Vercel domain. For testing, Confirm email can be OFF.
3. GitHub: push this folder to a new repo `cafe-pos-app`.
4. Vercel: import repo, Next.js preset, env vars from `.env.example`:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`,
   `NEXT_PUBLIC_SITE_URL=https://<your-vercel-domain>`
5. Cloudflare Turnstile: create widget for the Vercel domain, copy site/secret keys to Vercel.
6. Deploy, then real-user test: sign up → save café → seed template → open public menu in private window → place QR order → owner marks preparing/done/paid → counter bill → check daily sales → logout/login persistence.

## Notes / v1 limits
- Public order insert is open by design for QR ordering; add rate-limit/Turnstile on public order + order status page in v2.
- Prices/totals are computed server-side from menu_items, not trusted from the browser.
- One café per owner account in v1.

## USP
Launch in 10 minutes, no hardware, no training. Paste-your-menu importer, QR+WhatsApp included, table-number QR (?table=1), no forced guest phone, unattended-order age alert, Profit Snapshot (revenue/avg bill/best/worst/repeat table), staff big-button counter mode, multi-outlet ready (owner can create/switch outlets).

## Aggregator Hub roadmap (Swiggy / Zomato)
- v1 (now): link-out buttons + manual quick-entry with source tracking. No aggregator account/API needed; owner pastes their public Swiggy/Zomato restaurant URLs.
- Direct Swiggy/Zomato order API integration requires partner approval, typically volume/chain criteria, commercial agreement and technical certification — not self-serve for a new single café.
- Practical v2 path: middleware aggregators (e.g. UrbanPiper, DotPe, Restroworks-style channel managers) that already hold Swiggy/Zomato integrations, or official partner onboarding once outlet volume justifies it. Schema already stores source per order, so API orders can drop into the same orders/profit-by-source view without migration.
- Migration for existing DBs: run the Aggregator Hub alter statements at the end of `supabase/schema.sql`.

## Legal launch checklist (India)
- `app/privacy` + `app/terms` are comprehensive launch templates (DPDP Act 2023, data rights, cookies, security, GST/FSSAI/service-charge responsibilities, Swiggy/Zomato trademark/no-affiliation disclaimer, UPI recorded-only, subscription/refund/cancellation, liability, Indian governing law, grievance officer, 18+ age, acceptable use, IP) — **not legal advice**.
- Before charging or collecting real data at scale: replace every [PLACEHOLDER] (legal entity, address, support/grievance contacts, refund policy, liability cap, jurisdiction, retention periods, data regions), confirm sub-processors, and get Indian counsel review.
- Existing DBs: re-run the legal/security hardening migration at the end of `supabase/schema.sql` (drops public order-read policy, revokes anon select on orders, qty cap).

## Auth setup — email confirmation, password reset, Google, Facebook, phone OTP

Code is complete for all of these; each provider must also be switched on in
Supabase. Until a provider is enabled, its button/form shows a friendly
"not enabled yet" error instead of breaking.

### 1. URL configuration (required for every email/OAuth flow)
Supabase Dashboard → Authentication → URL Configuration:
- Site URL: `https://cafe-pos-app-one.vercel.app` (your production domain)
- Redirect URLs (add each):
  - `https://cafe-pos-app-one.vercel.app/auth/callback`
  - `http://localhost:3000/auth/callback` (local dev)
- Vercel env `NEXT_PUBLIC_SITE_URL=https://cafe-pos-app-one.vercel.app`
  (used to build confirmation/reset/OAuth redirect links).

### 2. Email confirmation + password reset (built in)
- Sign-up sends a confirmation email (Authentication → Providers → Email →
  "Confirm email" ON for production; OFF only for throwaway testing, in
  which case sign-up logs the user straight in and no email is sent).
  The app shows an "account created — check your email" message, a Resend
  confirmation button, and "user already exists → Log in / Forgot password"
  guidance.
- Forgot password: `/forgot-password` → Supabase `resetPasswordForEmail`
  → email link → `/auth/callback?next=/auth/reset` → set new password at
  `/auth/reset` → log in. Works with the default Supabase email sender;
  for production volume/reliability configure custom SMTP in
  Authentication → Emails → SMTP Settings (e.g. Resend/Postmark/SES with
  your own domain, SPF/DKIM set up) and customise the Confirm signup /
  Reset password templates there.

### 3. Google login
1. Google Cloud Console → APIs & Services → Credentials → Create OAuth
   client ID (Web application).
2. Authorised JavaScript origins: `https://cafe-pos-app-one.vercel.app`
3. Authorised redirect URI (Supabase shows this exact value):
   `https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback`
4. Supabase Dashboard → Authentication → Providers → Google: enable,
   paste Client ID + Client Secret, save.
5. Test: Log in → Google → account chooser → lands on `/dashboard`.

### 4. Facebook login
1. developers.facebook.com → Create App (Consumer) → add Facebook Login.
2. Facebook Login → Settings → Valid OAuth Redirect URIs:
   `https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback`
3. App Settings → Basic: copy App ID + App Secret. Add your domain
   (`cafe-pos-app-one.vercel.app`) to App Domains; switch the app to Live
   mode (needs Privacy Policy URL — use `/privacy` — and may need Meta app
   review for public use).
4. Supabase Dashboard → Authentication → Providers → Facebook: enable,
   paste App ID (Client ID) + App Secret, save.
5. Test: Log in → Facebook → consent → lands on `/dashboard`.
   Note: Facebook may not return an email for every user; such accounts
   still work, but password reset by email won't apply to them.

### 5. Phone OTP login (SMS)
1. Supabase Dashboard → Authentication → Providers → Phone: enable.
2. Choose an SMS provider Supabase supports (Twilio, MessageBird, Vonage,
   or Textlocal — Textlocal is India-focused) and paste its credentials
   (e.g. Twilio Account SID, Auth Token, and a Messaging Service SID or
   sender number). SMS is billed by that provider per message.
3. India note: for Indian numbers at scale you typically need a DLT-
   registered sender ID + approved OTP template with your SMS provider;
   test numbers work first while that is arranged.
4. Set OTP expiry / rate limits in the same Phone provider settings.
5. Test: Log in → mobile number (10-digit Indian numbers auto-get +91)
   → Send OTP → enter 6-digit code → lands on `/dashboard`.
   New phone numbers create an account automatically.
