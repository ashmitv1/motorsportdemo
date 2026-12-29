import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { getPublishedDrivers } from "@/lib/data/repository";
import { ITEMS_PER_PAGE, RACING_CATEGORIES } from "@/config/site";
import { getMediaUrl } from "@/lib/utils/slug";
import { cn } from "@/lib/utils/cn";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Drivers",
  description:
    "Explore published racing driver profiles across open-wheel, GT3 endurance, touring and junior academy classes.",
  alternates: { canonical: "/drivers" },
};

export default async function DriversPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const activeCategory = sp.category || "all";
  const page = Math.max(1, Number(sp.page) || 1);

  const result = await getPublishedDrivers({
    category: activeCategory,
    page,
    pageSize: ITEMS_PER_PAGE,
  });

  const filters = ["all", ...RACING_CATEGORIES];

  return (
    <div className="min-h-screen bg-[#080808] pt-32 pb-24 sm:pt-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: "Drivers" }]} />
        <SectionHeading
          as="h1"
          eyebrow="Official Roster (Demo)"
          title="The Drivers"
          description="Published profiles managed from the CMS. Draft and archived drivers remain private and inaccessible on public URLs."
        />

        {/* Category Filters */}
        <div
          role="navigation"
          aria-label="Filter drivers by category"
          className="mt-8 flex flex-wrap gap-2"
        >
          {filters.map((cat) => {
            const isSelected = activeCategory === cat;
            const href =
              cat === "all"
                ? "/drivers"
                : `/drivers?category=${encodeURIComponent(cat)}`;
            return (
              <Link
                key={cat}
                href={href}
                className={cn(
                  "border px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] transition-colors",
                  isSelected
                    ? "border-[#E10600] bg-[#E10600] text-white"
                    : "border-[#262626] bg-[#121212] text-[#A1A1AA] hover:border-[#F5F5F5] hover:text-[#F5F5F5]"
                )}
              >
                {cat === "all" ? "All Categories" : cat}
              </Link>
            );
          })}
        </div>

        {/* Grid */}
        {result.items.length === 0 ? (
          <div className="mt-12">
            <EmptyState
              title="No Drivers Found"
              description="No published driver profiles match the selected racing category."
              actionHref="/drivers"
              actionLabel="Show All Drivers"
            />
          </div>
        ) : (
          <>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {result.items.map((driver) => (
                <Link
                  key={driver.id}
                  href={`/drivers/${driver.slug}`}
                  className="group relative flex flex-col overflow-hidden border border-[#262626] bg-[#121212] transition-colors hover:border-[#E10600]"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#161618]">
                    <img
                      src={getMediaUrl(driver.photo_path)}
                      alt={`${driver.name} — ${driver.category}`}
                      className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/15 to-transparent" />
                    {driver.stats.car_number ? (
                      <span className="absolute top-4 right-4 font-display text-5xl font-extrabold leading-none tabular-nums text-white/20 transition-colors group-hover:text-[#E10600]">
                        {driver.stats.car_number}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                      {driver.category}
                    </p>
                    <h2 className="mt-1 font-display text-3xl font-extrabold uppercase leading-none text-[#F5F5F5]">
                      {driver.name}
                    </h2>
                    {driver.team ? (
                      <p className="mt-1.5 text-xs text-[#A1A1AA]">{driver.team}</p>
                    ) : null}
                    {driver.achievements[0] ? (
                      <p className="mt-3 line-clamp-2 flex-1 border-t border-[#262626] pt-3 text-xs leading-relaxed text-[#D4D4D8]">
                        {driver.achievements[0]}
                      </p>
                    ) : null}
                    <div className="mt-4 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.18em] text-[#F5F5F5]">
                      <span className="tabular-nums text-[#A1A1AA]">
                        {driver.stats.wins ?? 0}W · {driver.stats.podiums ?? 0}P
                      </span>
                      <span className="inline-flex items-center gap-1 group-hover:text-[#E10600]">
                        Profile
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <Pagination
              basePath="/drivers"
              page={result.page}
              totalPages={result.totalPages}
              searchParams={{ category: activeCategory }}
            />
          </>
        )}
      </div>
    </div>
  );
}
