import type Stripe from "stripe";
import { admin, recordOrder, stripe } from "@/lib/server";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return new Response("Missing signature", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed" && event.account) {
    await recordOrder(event.data.object, event.account);
  }

  if (event.type === "account.updated") {
    const account = event.data.object;
    await admin
      .from("sellers")
      .update({ charges_enabled: Boolean(account.charges_enabled), updated_at: new Date().toISOString() })
      .eq("stripe_account_id", account.id);
  }

  return Response.json({ received: true });
}
