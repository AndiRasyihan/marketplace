import Stripe from "stripe";

// Run once: node --env-file=.env.local scripts/create-webhook.mjs
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const endpoint = await stripe.webhookEndpoints.create({
  url: "https://marketplace-andirasyihan.vercel.app/api/stripe/webhook",
  connect: true,
  enabled_events: ["checkout.session.completed", "account.updated"],
});

console.log("Signing secret:", endpoint.secret);