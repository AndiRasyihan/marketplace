import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-heading text-2xl font-semibold text-slate-900">This listing isn&apos;t here</h1>
      <p className="mt-2 text-slate-600">It may have been removed, or the link is wrong.</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-primary underline-offset-2 hover:underline">
        Browse Marketplace
      </Link>
    </main>
  );
}
