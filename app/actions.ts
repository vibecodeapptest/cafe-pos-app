'use server';
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers, cookies } from "next/headers";
import { randomUUID } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { slugify } from "@/lib/cafe";
import { parseMenuText } from "@/lib/menuImport";

const enc = encodeURIComponent;
const clean = (v: FormDataEntryValue | null, max = 200) =>
  String(v || "").trim().slice(0, max);

async function passesTurnstile(fd: FormData) {
  const t = String(fd.get("cf-turnstile-response") || "");
  const h = await headers();
  return verifyTurnstileToken(
    t,
    h.get("cf-connecting-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || null
  );
}

async function siteOrigin() {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  if (configured) return configured;
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host");
  const proto = h.get("x-forwarded-proto") || "https";
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

const emailOf = (fd: FormData) => clean(fd.get("email"), 254).toLowerCase();
const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

function authErrorGuidance(message: string) {
  const m = message.toLowerCase();
  if (m.includes("already registered") || m.includes("already exists") || m.includes("user already"))
    return "An account with this email already exists. Log in instead, or use Forgot password if you don't remember it.";
  if (m.includes("email not confirmed") || m.includes("not confirmed"))
    return "Your email is not confirmed yet. Open the confirmation link we emailed you, or resend it below.";
  if (m.includes("invalid login credentials"))
    return "Email or password is incorrect. If you signed up with Google, Facebook or phone OTP, use that option below — or reset your password.";
  if (m.includes("provider") && (m.includes("not enabled") || m.includes("disabled") || m.includes("unsupported")))
    return "That login option is not enabled yet in Supabase. Use email/password for now (owner: see README auth setup).";
  if (m.includes("phone") || m.includes("sms") || m.includes("otp"))
    return "Phone OTP is not available yet — an SMS provider must be enabled in Supabase first (see README). Use email, Google or Facebook for now.";
  return message;
}

export async function signUp(fd: FormData) {
  if (fd.get("agree_terms") !== "on")
    redirect("/signup?error=" + enc("Please confirm you are 18+ and agree to the Terms and Privacy Policy."));
  if (!(await passesTurnstile(fd)))
    redirect("/signup?error=" + enc("Bot check failed. Please try again."));
  const email = emailOf(fd);
  if (!validEmail(email)) redirect("/signup?error=" + enc("Enter a valid email address."));
  const origin = await siteOrigin();
  const s = await createClient();
  const { data, error } = await s.auth.signUp({
    email,
    password: String(fd.get("password") || ""),
    options: {
      data: { full_name: clean(fd.get("full_name"), 100) },
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
    },
  });
  if (error) {
    const exists = /already|exists/i.test(error.message);
    redirect(`/signup?error=${enc(authErrorGuidance(error.message))}&email=${enc(email)}${exists ? "&exists=1" : ""}`);
  }
  // Supabase returns a user with no identities (and no session) when the
  // email is already registered and confirmation is required — it does not
  // error, to avoid account enumeration. Surface helpful guidance.
  if (!data.session && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    redirect(`/signup?exists=1&email=${enc(email)}&error=${enc(authErrorGuidance("User already registered"))}`);
  }
  revalidatePath("/", "layout");
  if (data.session) redirect("/dashboard?message=" + enc("Account created — welcome! Set up your café below."));
  redirect(`/signup?confirm=1&email=${enc(email)}&message=${enc(
    `Account created for ${email}. We have emailed you a confirmation link — open it to activate your account, then log in. Check spam/promotions if it doesn't arrive in a few minutes.`
  )}`);
}

export async function signIn(fd: FormData) {
  if (!(await passesTurnstile(fd)))
    redirect("/login?error=" + enc("Bot check failed. Please try again."));
  const email = emailOf(fd);
  const s = await createClient();
  const { error } = await s.auth.signInWithPassword({
    email,
    password: String(fd.get("password") || ""),
  });
  if (error) {
    const unconfirmed = /not confirmed/i.test(error.message);
    redirect(`/login?error=${enc(authErrorGuidance(error.message))}&email=${enc(email)}${unconfirmed ? "&unconfirmed=1" : ""}`);
  }
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function requestPasswordReset(fd: FormData) {
  if (!(await passesTurnstile(fd)))
    redirect("/forgot-password?error=" + enc("Bot check failed. Please try again."));
  const email = emailOf(fd);
  if (!validEmail(email)) redirect("/forgot-password?error=" + enc("Enter a valid email address."));
  const origin = await siteOrigin();
  const s = await createClient();
  // Always show the same message, whether or not the account exists.
  await s.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/auth/reset`,
  });
  redirect(`/forgot-password?email=${enc(email)}&message=${enc(
    "If an account exists for that email, a password-reset link is on its way. Open it, set a new password, then log in. Check spam/promotions too."
  )}`);
}

export async function resendConfirmation(fd: FormData) {
  const email = emailOf(fd);
  const back = clean(fd.get("back"), 20) === "login" ? "/login" : "/signup";
  if (!validEmail(email)) redirect(`${back}?error=${enc("Enter your email first, then resend the confirmation link.")}`);
  const origin = await siteOrigin();
  const s = await createClient();
  const { error } = await s.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${origin}/auth/callback?next=/dashboard` },
  });
  if (error && !/already confirmed/i.test(error.message))
    redirect(`${back}?email=${enc(email)}&error=${enc(authErrorGuidance(error.message))}`);
  redirect(`${back}?email=${enc(email)}&message=${enc(
    error
      ? "That email is already confirmed — just log in below."
      : `Confirmation link resent to ${email}. Open it to activate your account, then log in.`
  )}`);
}

export async function updatePassword(fd: FormData) {
  const password = String(fd.get("password") || "");
  const confirm = String(fd.get("confirm_password") || "");
  if (password.length < 8)
    redirect("/auth/reset?error=" + enc("Password must be at least 8 characters."));
  if (password !== confirm)
    redirect("/auth/reset?error=" + enc("Passwords do not match. Try again."));
  const s = await createClient();
  const { data: { user } } = await s.auth.getUser();
  if (!user)
    redirect("/forgot-password?error=" + enc("That reset link has expired or was already used. Request a fresh one."));
  const { error } = await s.auth.updateUser({ password });
  if (error) redirect("/auth/reset?error=" + enc(authErrorGuidance(error.message)));
  await s.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login?message=" + enc("Password updated. Log in with your new password."));
}

export async function signInWithOAuth(fd: FormData) {
  const provider = clean(fd.get("provider"), 20);
  if (provider !== "google" && provider !== "facebook")
    redirect("/login?error=" + enc("Unsupported login provider."));
  const origin = await siteOrigin();
  const s = await createClient();
  const { data, error } = await s.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${origin}/auth/callback?next=/dashboard`,
      ...(provider === "google"
        ? { queryParams: { access_type: "offline", prompt: "select_account" } }
        : {}),
    },
  });
  if (error || !data?.url)
    redirect("/login?error=" + enc(authErrorGuidance(error?.message || "provider not enabled")));
  redirect(data.url);
}

function normalizePhone(raw: string) {
  let p = raw.replace(/[\s()-]/g, "");
  if (/^\d{10}$/.test(p)) p = "+91" + p;            // Indian mobile without code
  else if (/^91\d{10}$/.test(p)) p = "+" + p;
  else if (/^0\d{10}$/.test(p)) p = "+91" + p.slice(1);
  return p;
}

export async function sendPhoneOtp(fd: FormData) {
  if (fd.get("agree_terms") !== "on")
    redirect("/login?error=" + enc("Please confirm you are 18+ and agree to the Terms and Privacy Policy."));
  if (!(await passesTurnstile(fd)))
    redirect("/login?error=" + enc("Bot check failed. Please try again."));
  const phone = normalizePhone(clean(fd.get("phone"), 20));
  if (!/^\+[1-9]\d{7,14}$/.test(phone))
    redirect("/login?error=" + enc("Enter a valid mobile number, e.g. 98765 43210 or +91 98765 43210."));
  const s = await createClient();
  const { error } = await s.auth.signInWithOtp({
    phone,
    options: { shouldCreateUser: true, channel: "sms" },
  });
  if (error)
    redirect(`/login?phone=${enc(phone)}&error=${enc(authErrorGuidance(error.message))}`);
  redirect(`/login?otp=1&phone=${enc(phone)}&message=${enc(`OTP sent by SMS to ${phone}. Enter the 6-digit code below.`)}`);
}

export async function verifyPhoneOtp(fd: FormData) {
  const phone = normalizePhone(clean(fd.get("phone"), 20));
  const token = clean(fd.get("token"), 10).replace(/\D/g, "");
  if (!token) redirect(`/login?otp=1&phone=${enc(phone)}&error=${enc("Enter the OTP code from the SMS.")}`);
  const s = await createClient();
  const { error } = await s.auth.verifyOtp({ phone, token, type: "sms" });
  if (error)
    redirect(`/login?otp=1&phone=${enc(phone)}&error=${enc("That OTP is incorrect or expired. Request a new code and try again.")}`);
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signOut() {
  const s = await createClient();
  await s.auth.signOut();
  (await cookies()).delete("selected_cafe");
  revalidatePath("/", "layout");
  redirect("/login");
}

async function ownerCafe() {
  const s = await createClient();
  const { data: { user } } = await s.auth.getUser();
  if (!user) redirect("/login");
  const sel = (await cookies()).get("selected_cafe")?.value;
  if (sel === "new") return { s, user, cafe: null };
  let q = s.from("cafes").select("*").eq("owner_id", user.id);
  if (sel) q = q.eq("id", sel);
  const { data: cafe } = await q.order("created_at").limit(1).maybeSingle();
  return { s, user, cafe };
}

const cookieOpts = {
  path: "/",
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge: 60 * 60 * 24 * 365,
};

export async function selectCafe(fd: FormData) {
  const { s, user } = await ownerCafe();
  const id = clean(fd.get("cafe_id"), 64);
  const c = await cookies();
  if (!id) {
    c.set("selected_cafe", "new", cookieOpts);
  } else {
    // Only select an outlet this owner actually owns.
    const { data } = await s.from("cafes").select("id").eq("id", id).eq("owner_id", user.id).maybeSingle();
    if (!data) redirect("/dashboard?error=" + enc("Outlet not found."));
    c.set("selected_cafe", id, cookieOpts);
  }
  redirect("/dashboard");
}

function aggregatorUrl(raw: string, hostPart: string, label: string) {
  if (!raw) return null;
  let u: URL;
  try { u = new URL(raw); } catch { return { error: `${label} link is not a valid URL.` }; }
  if (u.protocol !== "https:" || !u.hostname.toLowerCase().includes(hostPart))
    return { error: `${label} link must be an https://${hostPart}… restaurant URL.` };
  return u.toString();
}

export async function setupCafe(fd: FormData) {
  const { s, user } = await ownerCafe();
  const name = clean(fd.get("name"), 120);
  if (!name) redirect("/dashboard?error=" + enc("Cafe name required"));
  const slug = slugify(clean(fd.get("slug"), 80) || name);
  if (!slug) redirect("/dashboard?error=" + enc("Menu link name is invalid. Use letters, numbers and hyphens."));
  const tax = Number(fd.get("tax_percent"));
  if (!Number.isFinite(tax) || tax < 0 || tax > 100)
    redirect("/dashboard?error=" + enc("Tax % must be between 0 and 100."));
  const swiggy = aggregatorUrl(clean(fd.get("swiggy_url"), 500), "swiggy", "Swiggy");
  if (typeof swiggy === "object" && swiggy) redirect("/dashboard?error=" + enc(swiggy.error));
  const zomato = aggregatorUrl(clean(fd.get("zomato_url"), 500), "zomato", "Zomato");
  if (typeof zomato === "object" && zomato) redirect("/dashboard?error=" + enc(zomato.error));
  const cafeId = clean(fd.get("cafe_id"), 64);
  const payload = {
    owner_id: user.id,
    name,
    slug,
    currency: "INR", // India-only v1
    tax_percent: tax,
    upi_id: clean(fd.get("upi_id"), 100) || null,
    swiggy_url: swiggy as string | null,
    zomato_url: zomato as string | null,
  };
  const { data: saved, error } = cafeId
    ? await s.from("cafes").update(payload).eq("id", cafeId).eq("owner_id", user.id).select().single()
    : await s.from("cafes").insert(payload).select().single();
  if (error) redirect("/dashboard?error=" + enc(error.message));
  if (saved) (await cookies()).set("selected_cafe", saved.id, cookieOpts);
  revalidatePath("/dashboard");
  redirect("/dashboard?message=" + enc("Cafe saved. Share your QR menu link below."));
}

export async function addMenuItem(fd: FormData) {
  const { s, cafe } = await ownerCafe();
  if (!cafe) redirect("/dashboard?error=" + enc("Set up cafe first"));
  const name = clean(fd.get("name"), 120);
  const price = Number(fd.get("price"));
  if (!name || !Number.isFinite(price) || price < 0 || price > 1000000)
    redirect("/dashboard/menu?error=" + enc("Enter an item name and a valid price."));
  const { error } = await s.from("menu_items").insert({
    cafe_id: cafe.id, name, price,
    category: clean(fd.get("category"), 60) || "General",
    is_veg: fd.get("is_veg") === "on", available: true,
  });
  if (error) redirect("/dashboard/menu?error=" + enc(error.message));
  revalidatePath("/dashboard/menu");
  redirect("/dashboard/menu?message=" + enc("Item added."));
}

export async function updateMenuItem(fd: FormData) {
  const { s, cafe } = await ownerCafe();
  if (!cafe) redirect("/dashboard?error=" + enc("Set up cafe first"));
  const name = clean(fd.get("name"), 120);
  const price = Number(fd.get("price"));
  if (!name || !Number.isFinite(price) || price < 0 || price > 1000000)
    redirect("/dashboard/menu?error=" + enc("Enter an item name and a valid price."));
  const { error } = await s.from("menu_items").update({
    name, price,
    category: clean(fd.get("category"), 60) || "General",
    is_veg: fd.get("is_veg") === "on",
  }).eq("id", clean(fd.get("id"), 64)).eq("cafe_id", cafe.id);
  if (error) redirect("/dashboard/menu?error=" + enc(error.message));
  revalidatePath("/dashboard/menu");
  redirect("/dashboard/menu?message=" + enc("Item updated."));
}

export async function toggleItem(fd: FormData) {
  const { s, cafe } = await ownerCafe();
  if (!cafe) redirect("/dashboard?error=" + enc("Set up cafe first"));
  const { error } = await s.from("menu_items")
    .update({ available: fd.get("available") !== "true" })
    .eq("id", clean(fd.get("id"), 64)).eq("cafe_id", cafe.id);
  if (error) redirect("/dashboard/menu?error=" + enc(error.message));
  revalidatePath("/dashboard/menu");
  redirect("/dashboard/menu");
}

export async function deleteItem(fd: FormData) {
  const { s, cafe } = await ownerCafe();
  if (!cafe) redirect("/dashboard?error=" + enc("Set up cafe first"));
  const { error } = await s.from("menu_items").delete()
    .eq("id", clean(fd.get("id"), 64)).eq("cafe_id", cafe.id);
  if (error) redirect("/dashboard/menu?error=" + enc(error.message));
  revalidatePath("/dashboard/menu");
  redirect("/dashboard/menu?message=" + enc("Item deleted."));
}

const TEMPLATE: [string, number, string, boolean][] = [
  ["Masala Chai", 60, "Drinks", true], ["Cold Coffee", 149, "Drinks", true],
  ["Cappuccino", 129, "Drinks", true], ["Fresh Lime Soda", 79, "Drinks", true],
  ["Veg Grilled Sandwich", 149, "Food", true], ["Chicken Cafreal Sandwich", 199, "Food", false],
  ["Goan Fish Thali", 349, "Food", false], ["Prawn Rava Fry", 299, "Food", false],
  ["Bebinca Slice", 119, "Desserts", true], ["Brownie with Ice Cream", 179, "Desserts", true],
];

export async function seedTemplate() {
  const { s, cafe } = await ownerCafe();
  if (!cafe) redirect("/dashboard?error=" + enc("Set up cafe first"));
  const { data: existing } = await s.from("menu_items").select("name").eq("cafe_id", cafe.id);
  const have = new Set((existing || []).map((i: any) => i.name.toLowerCase()));
  const rows = TEMPLATE.filter(([name]) => !have.has(name.toLowerCase()))
    .map(([name, price, category, is_veg]) => ({ cafe_id: cafe.id, name, price, category, is_veg, available: true }));
  if (!rows.length) redirect("/dashboard/menu?message=" + enc("Goa template already added."));
  const { error } = await s.from("menu_items").insert(rows);
  if (error) redirect("/dashboard/menu?error=" + enc(error.message));
  revalidatePath("/dashboard/menu");
  redirect("/dashboard/menu?message=" + enc("Goa cafe template added."));
}

async function createOrder(fd: FormData, source: string, paidMethod?: string, ownedCafeId?: string) {
  const s = await createClient();
  const cafeId = clean(fd.get("cafe_id"), 64);
  if (ownedCafeId && cafeId !== ownedCafeId) return { error: "Outlet mismatch. Refresh and try again." };
  const { data: cafe } = await s.from("cafes").select("*").eq("id", cafeId).maybeSingle();
  if (!cafe) return { error: "Cafe not found" };
  const { data: items, error: itemsError } = await s.from("menu_items")
    .select("*").eq("cafe_id", cafeId).eq("available", true);
  if (itemsError) return { error: itemsError.message };
  const lines = (items || [])
    .map((i: any) => ({
      item: i,
      // Cap quantity per line to stop prank/abuse orders (e.g. qty=999999).
      qty: Math.min(99, Math.max(0, parseInt(String(fd.get("qty_" + i.id) || "0"), 10) || 0)),
    }))
    .filter((l: any) => l.qty > 0);
  if (!lines.length) return { error: "Add at least one item" };
  const subtotal = +lines.reduce((a: number, l: any) => a + Number(l.item.price) * l.qty, 0).toFixed(2);
  const tax = +(subtotal * Number(cafe.tax_percent) / 100).toFixed(2);
  const total = +(subtotal + tax).toFixed(2);
  const customerName = clean(fd.get("customer_name"), 80) || null;
  const tableNo = clean(fd.get("table_no"), 20) || null;
  if (source === "qr") {
    // Guest QR orders go through a SECURITY DEFINER RPC that inserts the
    // order + items atomically and re-validates cafe/items/prices in SQL.
    // Direct anon inserts fail with "permission denied for table orders"
    // (FK/policy checks against orders, which anon must not be able to
    // read), and a public read policy would expose every café's orders.
    const { data, error } = await s.rpc("create_qr_order", {
      p_cafe_id: cafeId,
      p_customer_name: customerName,
      p_table_no: tableNo,
      p_lines: lines.map((l: any) => ({ menu_item_id: l.item.id, qty: l.qty })),
    });
    if (error) return { error: error.message };
    const r: any = data || {};
    if (!r.order_id) return { error: "Order could not be placed. Please try again." };
    return {
      order: { id: r.order_id }, cafe,
      total: Number(r.total ?? total),
      subtotal: Number(r.subtotal ?? subtotal),
      tax: Number(r.tax ?? tax),
      customerName, tableNo,
      lines: Array.isArray(r.lines) && r.lines.length
        ? r.lines.map((l: any) => ({ name: l.name, qty: Number(l.qty), price: Number(l.price) }))
        : lines.map((l: any) => ({ name: l.item.name, qty: l.qty, price: Number(l.item.price) })),
      placedAt: new Date().toISOString(),
    };
  }
  // Counter/aggregator orders: owner-authenticated direct insert.
  const orderId = randomUUID();
  const { error } = await s.from("orders").insert({
    id: orderId, cafe_id: cafeId,
    customer_name: customerName,
    table_no: tableNo,
    source, subtotal, tax, total,
    status: source === "qr" ? "new" : "done",
    payment_status: paidMethod ? "paid" : "unpaid",
    payment_method: paidMethod || null,
  });
  if (error) return { error: error.message };
  const { error: e2 } = await s.from("order_items").insert(
    lines.map((l: any) => ({
      order_id: orderId, menu_item_id: l.item.id,
      name: l.item.name, price: l.item.price, qty: l.qty,
    }))
  );
  if (e2) return { error: e2.message };
  return {
    order: { id: orderId }, cafe, total, subtotal, tax,
    customerName, tableNo,
    lines: lines.map((l: any) => ({ name: l.item.name, qty: l.qty, price: Number(l.item.price) })),
    placedAt: new Date().toISOString(),
  };
}

export async function placePublicOrder(fd: FormData) {
  const slug = slugify(clean(fd.get("slug"), 80));
  const r: any = await createOrder(fd, "qr");
  if (r.error) redirect(`/menu/${slug}?error=${enc(r.error)}`);
  // Receipt data for the customer's own confirmation screen only — no
  // sensitive data (no ids beyond the short token, no contact details).
  const receipt = Buffer.from(JSON.stringify({
    token: String(r.order.id).replace(/[^a-z0-9]/gi, "").slice(0, 8).toUpperCase(),
    table: r.tableNo, name: r.customerName, items: r.lines,
    subtotal: r.subtotal, tax: r.tax, taxPercent: Number(r.cafe.tax_percent) || 0,
    total: r.total, at: r.placedAt,
  }), "utf8").toString("base64url");
  redirect(`/menu/${r.cafe.slug}?receipt=${receipt}${r.tableNo ? `&table=${enc(r.tableNo)}` : ""}`);
}

export async function counterOrder(fd: FormData) {
  // Counter/aggregator bills are owner-only: without this check anyone who
  // knows a café id could inject fake paid orders into its reports.
  const { cafe } = await ownerCafe();
  if (!cafe) redirect("/dashboard?error=" + enc("Set up cafe first"));
  const method = ["cash", "upi", "card"].includes(String(fd.get("payment_method")))
    ? String(fd.get("payment_method")) : "cash";
  const src = ["counter", "swiggy", "zomato", "manual"].includes(String(fd.get("source")))
    ? String(fd.get("source")) : "counter";
  const r: any = await createOrder(fd, src, method, cafe.id);
  if (r.error) redirect("/dashboard/counter?error=" + enc(r.error));
  revalidatePath("/dashboard");
  redirect("/dashboard/counter?message=" + enc("Bill paid. Total ₹" + Number(r.total).toFixed(2)));
}

export async function updateOrder(fd: FormData) {
  const { s } = await ownerCafe();
  const patch: any = {};
  const status = String(fd.get("status") || "");
  if (["new", "preparing", "done", "cancelled"].includes(status)) patch.status = status;
  const method = String(fd.get("payment_method") || "");
  if (["cash", "upi", "card"].includes(method)) {
    patch.payment_status = "paid";
    patch.payment_method = method;
  }
  if (!Object.keys(patch).length)
    redirect("/dashboard/orders?error=" + enc("Nothing to update."));
  const { error } = await s.from("orders").update(patch).eq("id", clean(fd.get("id"), 64));
  if (error) redirect("/dashboard/orders?error=" + enc(error.message));
  revalidatePath("/dashboard/orders");
  redirect("/dashboard/orders?message=" + enc("Order updated."));
}

export async function importMenu(fd: FormData) {
  const { s, cafe } = await ownerCafe();
  if (!cafe) redirect("/dashboard?error=" + enc("Set up cafe first"));
  const text = String(fd.get("menu_text") || "").slice(0, 20000);
  // Auto-detects veg/non-veg (chicken/fish/egg/prawn/mutton…) and category
  // (headings like "Drinks", inline "| Mains", or keyword guessing).
  const { items, skipped } = parseMenuText(text, clean(fd.get("category"), 60));
  if (!items.length)
    redirect("/dashboard/menu?error=" + enc("No lines recognised. Use: Masala Chai - 60 (headings like Drinks on their own line work too)"));
  // Skip items already on the menu (same name + category) so re-pasting
  // a full menu doesn't duplicate everything.
  const { data: existing } = await s.from("menu_items")
    .select("name,category").eq("cafe_id", cafe.id);
  const have = new Set((existing || []).map((i: any) =>
    `${String(i.name).toLowerCase()}|${String(i.category).toLowerCase()}`));
  const seen = new Set<string>();
  const rows = items.filter((i) => {
    const key = `${i.name.toLowerCase()}|${i.category.toLowerCase()}`;
    if (have.has(key) || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map((i) => ({ cafe_id: cafe.id, ...i, available: true }));
  const duplicates = items.length - rows.length;
  if (!rows.length)
    redirect("/dashboard/menu?message=" + enc("Nothing new imported — those items are already on your menu."));
  const { error } = await s.from("menu_items").insert(rows);
  if (error) redirect("/dashboard/menu?error=" + enc(error.message));
  revalidatePath("/dashboard/menu");
  const veg = rows.filter((r) => r.is_veg).length;
  const cats = [...new Set(rows.map((r) => r.category))];
  redirect("/dashboard/menu?message=" + enc(
    `${rows.length} items imported (${veg} veg, ${rows.length - veg} non-veg) in ${cats.join(", ")}.` +
    (duplicates ? ` ${duplicates} already on menu, skipped.` : "") +
    (skipped ? ` ${skipped} line${skipped > 1 ? "s" : ""} not recognised.` : "")
  ));
}
