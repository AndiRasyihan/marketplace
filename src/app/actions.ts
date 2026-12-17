"use server";

import { redirect } from "next/navigation";
import { EMAIL_PATTERN } from "@/lib/listing";
import { admin, MIN_CHARGE_CENTS, platformFee, sellerByEmail, siteUrl, stripe } from "@/lib/server";
import { imageUrl } from "@/lib/supabase";

export async function connectSeller(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) redirect("/sell?error=email");

  let seller = await sellerByEmail(email);

  if (!seller) {
    const account = await stripe.v2.core.accounts.create({
      contact_email: email,
      display_name: email.split("@")[0],
      identity: { country: "US" },
      dashboard: "full",
      defaults: { responsibilities: { fees_collector: "stripe", losses_collector: "stripe" } },
      configuration: { merchant: { capabilities: { card_payments: { requested: true } } } },
    });
    const { error } = await admin.from("sellers").insert({ email, stripe_account_id: account.id });
    if (error) {
      // Another request saved this email first; use that account instead.
      seller = await sellerByEmail(email);
      if (!seller) throw new Error(`Could not save seller: ${error.message}`);
    } else {
      seller = { email, stripe_account_id: account.id, charges_enabled: false };
    }
  }

  const base = await siteUrl();
  const link = await stripe.v2.core.accountLinks.create({
    account: seller.stripe_account_id,
    use_case: {
      type: "account_onboarding",
      account_onboarding: {
        refresh_url: `${base}/sell?email=${encodeURIComponent(email)}&expired=1`,
        return_url: `${base}/sell/return?account=${seller.stripe_account_id}`,
      },
    },
  });
  redirect(link.url);
}

export async function buyListing(formData: FormData) {
  const id = String(formData.get("listing_id") ?? "");

  const { data: listing } = await admin
    .from("listings")
    .select("id, title, price, image_path, seller_email, sold_at")
    .eq("id", id)
    .maybeSingle();
  if (!listing) redirect("/");
  if (listing.sold_at) redirect(`/listings/${id}`);

  const seller = await sellerByEmail(listing.seller_email);
  const cents = Math.round(Number(listing.price) * 100);
  if (!seller?.charges_enabled || cents < MIN_CHARGE_CENTS) redirect(`/listings/${id}`);

  const fee = platformFee(cents);
  const base = await siteUrl();

  // Direct charge: the payment lives on the seller's connected account and
  // the platform keeps application_fee_amount.
  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: cents,
            product_data: { name: listing.title, images: [imageUrl(listing.image_path)] },
          },
        },
      ],
      payment_intent_data: { application_fee_amount: fee },
      metadata: { listing_id: listing.id, platform_fee_cents: String(fee) },
      success_url: `${base}/orders/success?session_id={CHECKOUT_SESSION_ID}&account=${seller.stripe_account_id}`,
      cancel_url: `${base}/listings/${listing.id}`,
    },
    { stripeAccount: seller.stripe_account_id },
  );

  redirect(session.url!);
}
