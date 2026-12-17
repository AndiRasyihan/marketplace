# Marketplace

A small Facebook-style marketplace built with React, Next.js, Supabase and Stripe Connect. Anyone can list an item with a photo, browse by category, search, open a listing, message the seller, and buy items from sellers who have connected Stripe. No account is needed. Payments run in Stripe test mode, so no real money moves.

Live site: https://marketplace-andirasyihan.vercel.app/

![Marketplace home page](docs/home.png)

## Stack

- Next.js 16 (App Router, Cache Components), React 19, TypeScript
- Tailwind CSS, shadcn/ui and Lucide icons
- Supabase: Postgres for listings, messages, sellers and orders, Storage for photos
- Stripe Connect (Accounts v2, Checkout, webhooks)
- Deployed on Vercel

## Features

- Create a listing with a photo, title, description, price, email and category. Photos go to a public Supabase Storage bucket that only accepts images up to 5 MB.
- Browse every listing in a grid, filter with category tabs, and search titles and descriptions.
- Each listing has its own page with the photo and full details.
- Message Seller stores the buyer's email and message in the `messages` table.

## Payments (Stripe Connect)

1. A seller opens **Get paid**, enters the email used on their listings, and clicks **Connect with Stripe**. The app creates a Stripe connected account (Accounts v2, merchant configuration, full Stripe Dashboard) and sends the seller through Stripe's hosted onboarding. The account ID is saved in the `sellers` table.
2. Listings whose seller can accept charges show **Buy Now**. Everything else, including sold items and items under $0.50, can't be bought.
3. **Buy Now** creates a Checkout Session as a direct charge on the seller's connected account with a 10% `application_fee_amount`, so the seller is paid and the platform keeps the fee.
4. After payment the buyer lands on a success page. The order is written to the `orders` table and the listing gets `sold_at`. A Connect webhook (`/api/stripe/webhook`, `checkout.session.completed`) does the same thing, so the order is recorded even if the buyer closes the tab. Both paths are idempotent on the Checkout Session ID. The webhook also keeps `sellers.charges_enabled` current through `account.updated`.

The `sellers` and `orders` tables have no public access. Only server code, using the Supabase secret key, reads or writes them.

To try it, buy any listing and pay with card `4242 4242 4242 4242`, any future expiry date and any CVC.

| Seller onboarding | Checkout | Success | Order in Supabase |
|---|---|---|---|
| ![](docs/stripe-1-seller-connected.png) | ![](docs/stripe-3-checkout.png) | ![](docs/stripe-4-success.png) | ![](docs/stripe-6-order-in-supabase.png) |

Known limitation: with no login, anyone who knows a seller's email can start onboarding for it. A real marketplace would verify the email first.

## Privacy

The seller's email is never sent to the browser. Row Level Security plus column grants let the public role read every listing column except `seller_email`, and buyers can add messages but cannot read anyone's messages. The full setup is in `supabase/schema.sql`.

## Run locally

1. Create a Supabase project and run `supabase/schema.sql` and then `supabase/stripe.sql` in the SQL editor.
2. Create `.env.local`:

   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SECRET_KEY=your-supabase-secret-key
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

3. Install and start:

   ```bash
   npm install
   npm run dev
   ```

Sample listing photos are from Unsplash via Picsum.
