import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { formatPrice } from "@/lib/listing";
import { recordOrder, stripe } from "@/lib/server";

export const metadata: Metadata = { title: "Order confirmed | Marketplace" };

type Props = { searchParams: Promise<{ session_id?: string; account?: string }> };

async function Receipt({ searchParams }: Props) {
  const { session_id = "", account = "" } = await searchParams;
  const valid = /^cs_(test|live)_[A-Za-z0-9]+$/.test(session_id) && /^acct_[A-Za-z0-9]+$/.test(account);

  const session = valid
    ? await stripe.checkout.sessions.retrieve(session_id, { expand: ["line_items"] }, { stripeAccount: account }).catch(() => null)
    : null;

  if (!session || session.payment_status !== "paid") {
    return (
      <p className="text-slate-700">
        We couldn&apos;t confirm this payment. If you were charged, the seller will still see the order.{" "}
        <Link href="/" className="font-semibold text-primary underline-offset-2 hover:underline">
          Back to Marketplace
        </Link>
      </p>
    );
  }

  await recordOrder(session, account);
  const item = session.line_items?.data[0]?.description ?? "your item";
  const listingId = session.metadata?.listing_id;

  return (
    <div className="rounded-xl border border-green-200 bg-white p-6">
      <CheckCircle2 className="size-10 text-green-600" aria-hidden="true" />
      <h1 className="mt-3 font-heading text-2xl font-semibold text-slate-900">Payment received</h1>
      <p className="mt-1 text-slate-700">
        You bought <strong>{item}</strong> for {formatPrice((session.amount_total ?? 0) / 100)}.
      </p>
      {session.customer_details?.email && (
        <p className="mt-1 text-sm text-slate-600">Stripe sent a receipt to {session.customer_details.email}.</p>
      )}
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-slate-600">Order reference</dt>
        <dd className="break-all font-mono text-slate-900">{session.id.slice(-12)}</dd>
      </dl>
      <div className="mt-6 flex flex-wrap gap-3">
        {listingId && (
          <Link href={`/listings/${listingId}`} className="inline-flex h-11 items-center rounded-lg border border-slate-300 px-4 font-semibold text-slate-800 hover:bg-slate-100">
            View listing
          </Link>
        )}
        <Link href="/" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 font-semibold text-white hover:bg-primary/90">
          Keep browsing
        </Link>
      </div>
    </div>
  );
}

export default function SuccessPage(props: Props) {
  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-slate-200" aria-hidden="true" />}>
        <Receipt {...props} />
      </Suspense>
    </main>
  );
}
