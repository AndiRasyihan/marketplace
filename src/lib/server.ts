import "server-only";
import { headers } from "next/headers";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const secretKey = process.env.STRIPE_SECRET_KEY;
const supabaseSecret = process.env.SUPABASE_SECRET_KEY;
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

if (!secretKey || !supabaseSecret || !supabaseUrl) {
  throw new Error("Missing STRIPE_SECRET_KEY, SUPABASE_SECRET_KEY or NEXT_PUBLIC_SUPABASE_URL");
}

export const stripe = new Stripe(secretKey);

// Bypasses RLS. Only ever import this from server code.
export const admin = createClient(supabaseUrl, supabaseSecret, { auth: { persistSession: false } });

export const PLATFORM_FEE_PERCENT = 10;
// Stripe won't create a USD charge below 50 cents.
export const MIN_CHARGE_CENTS = 50;

export function platformFee(cents: number) {
  return Math.round((cents * PLATFORM_FEE_PERCENT) / 100);
}

export async function siteUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

export type Seller = { email: string; stripe_account_id: string; charges_enabled: boolean };

export async function sellerByEmail(email: string) {
  const { data } = await admin
    .from("sellers")
    .select("email, stripe_account_id, charges_enabled")
    .eq("email", email.toLowerCase())
    .maybeSingle();
  return (data as Seller | null) ?? null;
}

// Reads the live status from Stripe and stores it, so pages don't wait on a webhook.
export async function refreshSeller(accountId: string) {
  const account = await stripe.accounts.retrieve(accountId);
  const enabled = Boolean(account.charges_enabled);
  await admin
    .from("sellers")
    .update({ charges_enabled: enabled, updated_at: new Date().toISOString() })
    .eq("stripe_account_id", accountId);
  return { enabled, detailsSubmitted: Boolean(account.details_submitted) };
}

// Safe to call more than once for the same session: the webhook and the
// success page both call it, and whichever runs second changes nothing.
export async function recordOrder(session: Stripe.Checkout.Session, accountId: string) {
  const listingId = session.metadata?.listing_id;
  if (!listingId || session.payment_status !== "paid") return false;

  const amount = session.amount_total ?? 0;
  const paymentIntent = typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? null);

  const { error } = await admin.from("orders").upsert(
    {
      listing_id: listingId,
      stripe_session_id: session.id,
      stripe_payment_intent: paymentIntent,
      seller_account_id: accountId,
      buyer_email: session.customer_details?.email ?? null,
      amount_cents: amount,
      platform_fee_cents: Number(session.metadata?.platform_fee_cents ?? platformFee(amount)),
      currency: session.currency ?? "usd",
      status: "paid",
    },
    { onConflict: "stripe_session_id", ignoreDuplicates: true },
  );
  if (error) throw new Error(`Could not save order: ${error.message}`);

  await admin.from("listings").update({ sold_at: new Date().toISOString() }).eq("id", listingId).is("sold_at", null);
  return true;
}
