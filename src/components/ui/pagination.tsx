import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface PaginationProps {
  basePath: string;
  page: number;
  totalPages: number;
  searchParams?: Record<string, string | undefined>;
}

export function Pagination({
  basePath,
  page,
  totalPages,
  searchParams = {},
}: PaginationProps) {
  if (totalPages <= 1) return null;

  function buildHref(targetPage: number): string {
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([k, v]) => {
      if (v && v !== "all" && k !== "page") params.set(k, v);
    });
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 flex items-center justify-center gap-2 border-t border-[#262626] pt-8"
    >
      <Link
        href={buildHref(Math.max(1, page - 1))}
        aria-disabled={page <= 1}
        className={cn(
          "inline-flex h-10 items-center gap-1 border border-[#262626] px-3 text-xs font-bold uppercase tracking-[0.14em] transition-colors",
          page <= 1
            ? "pointer-events-none text-[#52525B]"
            : "text-[#F5F5F5] hover:border-[#F5F5F5]"
        )}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        Prev
      </Link>

      {pages.map((p) => (
        <Link
          key={p}
          href={buildHref(p)}
          aria-current={p === page ? "page" : undefined}
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center border text-xs font-bold tabular-nums transition-colors",
            p === page
              ? "border-[#E10600] bg-[#E10600] text-white"
              : "border-[#262626] bg-[#121212] text-[#A1A1AA] hover:border-[#F5F5F5] hover:text-[#F5F5F5]"
          )}
        >
          {p}
        </Link>
      ))}

      <Link
        href={buildHref(Math.min(totalPages, page + 1))}
        aria-disabled={page >= totalPages}
        className={cn(
          "inline-flex h-10 items-center gap-1 border border-[#262626] px-3 text-xs font-bold uppercase tracking-[0.14em] transition-colors",
          page >= totalPages
            ? "pointer-events-none text-[#52525B]"
            : "text-[#F5F5F5] hover:border-[#F5F5F5]"
        )}
      >
        Next
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </nav>
  );
}
