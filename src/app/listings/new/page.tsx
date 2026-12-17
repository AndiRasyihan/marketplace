import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CreateListingForm from "@/components/create-listing-form";

export const metadata: Metadata = { title: "Sell something | Marketplace" };

export default function NewListingPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <Link href="/" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Marketplace
      </Link>
      <h1 className="mt-3 font-heading text-2xl font-semibold text-slate-900">Sell something</h1>
      <p className="mt-1 text-slate-600">No account needed. Your listing goes live as soon as you publish it.</p>
      <div className="mt-6">
        <CreateListingForm />
      </div>
    </main>
  );
}
