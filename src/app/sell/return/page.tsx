import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";
import { admin, refreshSeller } from "@/lib/server";

export const metadata: Metadata = { title: "Stripe setup | Marketplace" };

type Props = { searchParams: Promise<{ account?: string }> };

async function Status({ searchParams }: Props) {
  const { account = "" } = await searchParams;
  const { data: seller } = /^acct_[A-Za-z0-9]+$/.test(account)
    ? await admin.from("sellers").select("email").eq("stripe_account_id", account).maybeSingle()
    : { data: null };

  if (!seller) {
    return (
      <p className="text-slate-700">
        We couldn&apos;t find that Stripe account.{" "}
        <Link href="/sell" className="font-semibold text-primary underline-offset-2 hover:underline">
          Start again
        </Link>
      </p>
    );
  }

  const { enabled } = await refreshSeller(account);

  if (enabled) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-5 text-green-900">
        <p className="flex items-center gap-2 font-heading text-lg font-semibold">
          <CheckCircle2 className="size-6" aria-hidden="true" />
          You&apos;re ready to get paid
        </p>
        <p className="mt-2">
          Listings posted with <strong>{seller.email}</strong> now show a Buy Now button.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 font-semibold text-white hover:bg-primary/90">
            See your listings
          </Link>
          <Link href="/listings/new" className="inline-flex h-11 items-center rounded-lg border border-green-300 bg-white px-4 font-semibold text-green-900 hover:bg-green-100">
            List another item
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
      <p className="flex items-center gap-2 font-heading text-lg font-semibold">
        <Clock className="size-6" aria-hidden="true" />
        Stripe still needs a few details
      </p>
      <p className="mt-2">Your listings can&apos;t be bought yet. Finish the Stripe form to turn on payments.</p>
      <Link
        href={`/sell?email=${encodeURIComponent(seller.email)}`}
        className="mt-4 inline-flex h-11 items-center rounded-lg bg-primary px-4 font-semibold text-white hover:bg-primary/90"
      >
        Continue setup
      </Link>
    </div>
  );
}

export default function ReturnPage(props: Props) {
  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="font-heading text-2xl font-semibold text-slate-900">Stripe setup</h1>
      <div className="mt-4">
        <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-slate-200" aria-hidden="true" />}>
          <Status {...props} />
        </Suspense>
      </div>
    </main>
  );
}
