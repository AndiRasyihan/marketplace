-- Listings: anyone can post and browse, no login.
create table if not exists listings (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 1000),
  price numeric(12, 2) not null check (price >= 0 and price <= 1000000000),
  category text not null check (category in ('electronics', 'vehicles', 'home', 'clothing', 'hobbies', 'other')),
  seller_email text not null check (seller_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  image_path text not null,
  created_at timestamptz not null default now()
);

-- Messages from buyers to sellers.
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings (id) on delete cascade,
  buyer_email text not null check (buyer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  body text not null check (char_length(trim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists listings_created_at_idx on listings (created_at desc);
create index if not exists listings_category_idx on listings (category);
create index if not exists messages_listing_id_idx on messages (listing_id);

alter table listings enable row level security;
alter table messages enable row level security;

drop policy if exists "Anyone can browse listings" on listings;
create policy "Anyone can browse listings" on listings for select to anon, authenticated using (true);
drop policy if exists "Anyone can create a listing" on listings;
create policy "Anyone can create a listing" on listings for insert to anon, authenticated with check (true);

-- Buyers can send a message but nobody can read other people's messages through the public API.
drop policy if exists "Anyone can message a seller" on messages;
create policy "Anyone can message a seller" on messages for insert to anon, authenticated with check (true);

-- Keep seller emails private: the public role can read every listing column except seller_email.
revoke select on listings from anon, authenticated;
grant select (id, title, description, price, category, image_path, created_at) on listings to anon, authenticated;
grant insert on listings to anon, authenticated;
grant insert on messages to anon, authenticated;

-- Public bucket for listing photos, images only, 5 MB max.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-images', 'listing-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can upload listing photos" on storage.objects;
create policy "Anyone can upload listing photos" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'listing-images');
