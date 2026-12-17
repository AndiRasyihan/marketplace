# Marketplace

A small Facebook-style marketplace built with React, Next.js and Supabase. Anyone can list an item with a photo, browse listings by category, search by keyword, open a listing, and message the seller. No account is needed.

Live site: https://marketplace-andirasyihan.vercel.app/

![Marketplace home page](docs/home.png)

## Stack

- Next.js 16 (App Router, Cache Components), React 19, TypeScript
- Tailwind CSS, shadcn/ui and Lucide icons
- Supabase: Postgres for listings and messages, Storage for photos
- Deployed on Vercel

## Features

- Create a listing with a photo, title, description, price, email and category. Photos go to a public Supabase Storage bucket that only accepts images up to 5 MB.
- Browse every listing in a grid, filter with category tabs, and search titles and descriptions.
- Each listing has its own page with the photo and full details.
- Message Seller stores the buyer's email and message in the `messages` table.

## Privacy

The seller's email is never sent to the browser. Row Level Security plus column grants let the public role read every listing column except `seller_email`, and buyers can add messages but cannot read anyone's messages. The full setup is in `supabase/schema.sql`.

## Run locally

1. Create a Supabase project and run `supabase/schema.sql` in the SQL editor.
2. Create `.env.local`:

   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

3. Install and start:

   ```bash
   npm install
   npm run dev
   ```

Sample listing photos are from Unsplash via Picsum.
