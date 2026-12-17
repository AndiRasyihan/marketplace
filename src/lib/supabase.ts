import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY");
}

export const supabase = createClient(url, anonKey, { auth: { persistSession: false } });

export const BUCKET = "listing-images";

// seller_email is deliberately left out: the public role cannot read it.
export const LISTING_COLUMNS = "id, title, description, price, category, image_path, created_at, sold_at";

export type Listing = {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  image_path: string;
  created_at: string;
  sold_at: string | null;
};

export function imageUrl(path: string) {
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
