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
