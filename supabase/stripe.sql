-- Test 4: Stripe Connect. Run after schema.sql.

-- Sellers who connected Stripe, keyed by the email on their listings.
create table if not exists sellers (
  email text primary key check (email = lower(email)),
  stripe_account_id text unique not null,
  charges_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One row per paid Checkout Session.
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings (id) on delete restrict,
  stripe_session_id text unique not null,
  stripe_payment_intent text,
  seller_account_id text not null,
  buyer_email text,
  amount_cents integer not null,
  platform_fee_cents integer not null,
  currency text not null default 'usd',
  status text not null default 'paid',
  created_at timestamptz not null default now()
);

alter table listings add column if not exists sold_at timestamptz;

-- Sellers and orders hold emails and payment data, so only the server
-- (using the secret key, which bypasses RLS) can touch them.
alter table sellers enable row level security;
alter table orders enable row level security;
revoke all on sellers from anon, authenticated;
revoke all on orders from anon, authenticated;

-- Let visitors see which listings are sold.
grant select (sold_at) on listings to anon, authenticated;