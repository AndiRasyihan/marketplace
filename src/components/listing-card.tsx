import Image from "next/image";
import Link from "next/link";
import { categoryLabel, formatPrice } from "@/lib/listing";
import { imageUrl, type Listing } from "@/lib/supabase";

export default function ListingCard({ listing }: { listing: Listing }) {
  return (
    <li>
      <Link
        href={`/listings/${listing.id}`}
        className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-100">
          <Image
            src={imageUrl(listing.image_path)}
            alt={listing.title}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-opacity duration-200 group-hover:opacity-90"
          />
        </div>
        <p className="mt-2 font-heading text-lg font-semibold text-slate-900">{formatPrice(listing.price)}</p>
        <p className="line-clamp-2 text-[15px] text-slate-800 group-hover:underline">{listing.title}</p>
        <p className="text-sm text-slate-600">{categoryLabel(listing.category)}</p>
      </Link>
    </li>
  );
}
