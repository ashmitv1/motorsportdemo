import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
        <li>
          <Link href="/" className="transition-colors hover:text-[#F5F5F5]">
            Home
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-2">
            <ChevronRight className="h-3 w-3 text-[#52525B]" aria-hidden="true" />
            {item.href ? (
              <Link href={item.href} className="transition-colors hover:text-[#F5F5F5]">
                {item.label}
              </Link>
            ) : (
              <span className="text-[#F5F5F5]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
