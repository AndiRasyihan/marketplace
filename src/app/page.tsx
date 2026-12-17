import { Suspense } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import CategoryTabs from "@/components/category-tabs";
import ListingCard from "@/components/listing-card";
import { CATEGORIES, categoryLabel } from "@/lib/listing";
import { LISTING_COLUMNS, supabase, type Listing } from "@/lib/supabase";

type Params = { category?: string | string[]; q?: string | string[] };

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

// PostgREST treats commas and parentheses in an or() filter as syntax.
function cleanQuery(q: string) {
  return q.replace(/[,()*%\\]/g, " ").trim().slice(0, 80);
}

async function Browse({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const rawCategory = first(params.category);
  const category = CATEGORIES.some((c) => c.id === rawCategory) ? rawCategory : null;
  const q = cleanQuery(first(params.q));

  let query = supabase.from("listings").select(LISTING_COLUMNS).order("created_at", { ascending: false }).limit(60);
  if (category) query = query.eq("category", category);
  if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
  const { data, error } = await query;
  const listings = (data ?? []) as Listing[];

  const heading = q
    ? `Results for "${q}"${category ? ` in ${categoryLabel(category)}` : ""}`
    : category
      ? categoryLabel(category)
      : "Today's picks";

  return (
    <>
      <form action="/" role="search" className="relative">
        {category && <input type="hidden" name="category" value={category} />}
        <label htmlFor="q" className="sr-only">
          Search listings
        </label>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search Marketplace"
          className="h-12 w-full rounded-full border border-slate-300 bg-white pr-4 pl-12 text-base text-slate-900 placeholder:text-slate-500 focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-primary/30"
        />
      </form>

      <div className="mt-4">
        <CategoryTabs active={category} q={q} />
      </div>

      <h1 className="mt-6 font-heading text-2xl font-semibold text-slate-900">{heading}</h1>

      {error ? (
        <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          Listings couldn&apos;t load. Refresh the page to try again.
        </p>
      ) : listings.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-700">{q || category ? "Nothing matches yet." : "No listings yet."}</p>
          <Link href="/listings/new" className="mt-3 inline-block font-semibold text-primary underline-offset-2 hover:underline">
            Be the first to sell something
          </Link>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </ul>
      )}
    </>
  );
}

function BrowseSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="h-12 animate-pulse rounded-full bg-slate-200" />
      <div className="mt-4 flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-10 w-28 animate-pulse rounded-full bg-slate-200" />
        ))}
      </div>
      <div className="mt-6 h-8 w-48 animate-pulse rounded bg-slate-200" />
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-square animate-pulse rounded-xl bg-slate-200" />
        ))}
      </div>
    </div>
  );
}

export default function Home({ searchParams }: { searchParams: Promise<Params> }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <Suspense fallback={<BrowseSkeleton />}>
        <Browse searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
