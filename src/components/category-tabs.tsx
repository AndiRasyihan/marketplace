import Link from "next/link";
import { ALL_ICON, CATEGORIES } from "@/lib/listing";

function hrefFor(category: string | null, q: string) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  const s = params.toString();
  return s ? `/?${s}` : "/";
}

export default function CategoryTabs({ active, q }: { active: string | null; q: string }) {
  const tabs = [{ id: null, label: "All", icon: ALL_ICON }, ...CATEGORIES];
  return (
    <nav aria-label="Categories" className="-mx-4 overflow-x-auto px-4">
      <ul className="flex gap-2 pb-1">
        {tabs.map(({ id, label, icon: Icon }) => {
          const selected = active === id;
          return (
            <li key={label}>
              <Link
                href={hrefFor(id, q)}
                aria-current={selected ? "page" : undefined}
                className={`inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  selected
                    ? "border-primary bg-primary text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
