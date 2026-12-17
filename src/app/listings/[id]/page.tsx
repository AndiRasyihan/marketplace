import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Lock, Tag } from "lucide-react";
import { buyListing } from "@/app/actions";
import MessageSellerForm from "@/components/message-seller-form";
import SubmitButton from "@/components/submit-button";
import { categoryLabel, formatPrice } from "@/lib/listing";
import { admin, MIN_CHARGE_CENTS, sellerByEmail } from "@/lib/server";
import { LISTING_COLUMNS, imageUrl, supabase, type Listing } from "@/lib/supabase";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Runs on the server so the seller's email never reaches the browser.
async function PurchaseBox({ listing }: { listing: Listing }) {
  if (listing.sold_at) {
    return (
      <p className="flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-100 p-4 font-semibold text-slate-800">
        <Lock className="size-5" aria-hidden="true" />
        Sold. This item is no longer available.
      </p>
    );
  }

  const { data } = await admin.from("listings").select("seller_email").eq("id", listing.id).maybeSingle();
  const seller = data ? await sellerByEmail(data.seller_email) : null;
  const cents = Math.round(Number(listing.price) * 100);

  if (!seller?.charges_enabled || cents < MIN_CHARGE_CENTS) {
    return (
      <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
        {cents < MIN_CHARGE_CENTS
          ? "This item is free or too cheap to pay for online. Message the seller to arrange pickup."
          : "This seller hasn't set up online payments yet, so the item can't be bought here. Message them instead."}
      </p>
    );
  }

  return (
    <form action={buyListing} className="space-y-2">
      <input type="hidden" name="listing_id" value={listing.id} />
      <SubmitButton pendingText="Opening checkout...">Buy Now</SubmitButton>
      <p className="text-center text-xs text-slate-600">Secure checkout by Stripe. Test mode, no real charge.</p>
    </form>
  );
}

async function ListingDetail({ params, searchParams }: Props) {
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  if (!UUID.test(id)) notFound();

  const { data } = await supabase.from("listings").select(LISTING_COLUMNS).eq("id", id).maybeSingle();
  if (!data) notFound();
  const listing = data as Listing;

  const listed = new Date(listing.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <>
      {created && (
        <p role="status" className="mb-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-green-900">
          <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
          Your listing is live.
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-900 lg:aspect-[4/3]">
          <Image src={imageUrl(listing.image_path)} alt={listing.title} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-contain" />
        </div>
        <div className="space-y-5">
          <div>
            <h1 className="font-heading text-2xl font-semibold text-slate-900">{listing.title}</h1>
            <p className="mt-1 flex items-center gap-2 font-heading text-2xl font-semibold text-slate-900">
              {formatPrice(listing.price)}
              {listing.sold_at && (
                <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold tracking-wide text-white uppercase">Sold</span>
              )}
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
              <Tag className="size-4" aria-hidden="true" />
              <Link href={`/?category=${listing.category}`} className="underline-offset-2 hover:underline">
                {categoryLabel(listing.category)}
              </Link>
              <span aria-hidden="true">·</span>
              Listed {listed}
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-slate-900">Details</h2>
            <p className="mt-1 whitespace-pre-wrap break-words text-slate-800">
              {listing.description || "The seller didn't add a description."}
            </p>
          </div>
          <PurchaseBox listing={listing} />
          <MessageSellerForm listingId={listing.id} />
        </div>
      </div>
    </>
  );
}

function DetailSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="aspect-square animate-pulse rounded-2xl bg-slate-200 lg:aspect-[4/3]" />
      <div className="space-y-3">
        <div className="h-8 w-3/4 animate-pulse rounded bg-slate-200" />
        <div className="h-8 w-1/3 animate-pulse rounded bg-slate-200" />
        <div className="h-40 animate-pulse rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}

export default function ListingPage(props: Props) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <Link href="/" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Marketplace
      </Link>
      <Suspense fallback={<DetailSkeleton />}>
        <ListingDetail {...props} />
      </Suspense>
    </main>
  );
}
