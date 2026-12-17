import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, CreditCard, Percent } from "lucide-react";
import { connectSeller } from "@/app/actions";
import SubmitButton from "@/components/submit-button";

export const metadata: Metadata = { title: "Get paid with Stripe | Marketplace" };

type Props = { searchParams: Promise<{ email?: string; error?: string; expired?: string }> };

async function ConnectForm({ searchParams }: Props) {
  const { email = "", error, expired } = await searchParams;
  return (
    <form action={connectSeller} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      {expired && (
        <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          That setup link expired. Enter your email again to pick up where you left off.
        </p>
      )}
      <div>
        <label htmlFor="email" className="text-sm font-semibold text-slate-900">
          The email on your listings
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={email}
          aria-invalid={error === "email"}
          aria-describedby={error === "email" ? "email-error" : "email-hint"}
          placeholder="you@example.com"
          className="mt-1.5 h-11 w-full rounded-lg border border-input bg-white px-3 text-base focus-visible:border-primary focus-visible:outline-3 focus-visible:outline-primary/30 aria-invalid:border-destructive"
        />
        {error === "email" ? (
          <p id="email-error" className="mt-1.5 text-sm text-red-700">
            Enter a valid email address.
          </p>
        ) : (
          <p id="email-hint" className="mt-1.5 text-sm text-slate-600">
            Every listing with this email gets a Buy Now button once Stripe approves your account.
          </p>
        )}
      </div>
      <SubmitButton pendingText="Opening Stripe...">Connect with Stripe</SubmitButton>
    </form>
  );
}

export default function SellPage(props: Props) {
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <Link href="/" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Marketplace
      </Link>
      <h1 className="mt-3 font-heading text-2xl font-semibold text-slate-900">Get paid for your listings</h1>
      <p className="mt-1 text-slate-600">
        Connect a Stripe account so buyers can pay by card. Stripe handles the payment and sends the money to you.
      </p>

      <ul className="mt-5 space-y-3 text-sm text-slate-700">
        <li className="flex gap-3">
          <CreditCard className="size-5 shrink-0 text-primary" aria-hidden="true" />
          Buyers pay with Stripe Checkout. You never handle card details.
        </li>
        <li className="flex gap-3">
          <Percent className="size-5 shrink-0 text-primary" aria-hidden="true" />
          Marketplace keeps a 10% fee. The rest goes to your Stripe account.
        </li>
        <li className="flex gap-3">
          <BadgeCheck className="size-5 shrink-0 text-primary" aria-hidden="true" />
          This site runs in Stripe test mode, so no real money moves.
        </li>
      </ul>

      <div className="mt-6">
        <Suspense fallback={<div className="h-48 animate-pulse rounded-xl bg-slate-200" aria-hidden="true" />}>
          <ConnectForm {...props} />
        </Suspense>
      </div>
    </main>
  );
}
