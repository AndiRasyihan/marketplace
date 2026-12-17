import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Tag } from "lucide-react";
import MessageSellerForm from "@/components/message-seller-form";
import { categoryLabel, formatPrice } from "@/lib/listing";
import { LISTING_COLUMNS, imageUrl, supabase, type Listing } from "@/lib/supabase";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
            <p className="mt-1 font-heading text-2xl font-semibold text-slate-900">{formatPrice(listing.price)}</p>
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
