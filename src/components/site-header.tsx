import Link from "next/link";
import { Plus, Store } from "lucide-react";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 rounded-md font-heading text-xl font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <Store className="size-6 text-primary" aria-hidden="true" />
          Marketplace
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/sell"
            className="hidden h-10 items-center rounded-lg px-3 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:inline-flex"
          >
            Get paid
          </Link>
          <Link
            href="/listings/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Plus className="size-4" aria-hidden="true" />
            Sell something
          </Link>
        </div>
      </div>
    </header>
  );
}
