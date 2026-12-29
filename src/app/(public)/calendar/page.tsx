import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SectionHeading } from "@/components/ui/section-heading";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { getPublishedEvents } from "@/lib/data/repository";
import { ITEMS_PER_PAGE, RACING_CATEGORIES } from "@/config/site";
import { formatDateRange, formatEventDateTime } from "@/lib/utils/dates";
import { getMediaUrl } from "@/lib/utils/slug";
import { cn } from "@/lib/utils/cn";
import type { EventType } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Calendar",
  description:
    "Championship schedule and driver training calendar with filters for upcoming/past events, types and racing categories.",
  alternates: { canonical: "/calendar" },
};

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    timeframe?: string;
    category?: string;
    year?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const activeType = (sp.type === "championship" || sp.type === "training" ? sp.type : "all") as
    | EventType
    | "all";
  const activeTimeframe = (
    sp.timeframe === "upcoming" || sp.timeframe === "past" ? sp.timeframe : "all"
  ) as "upcoming" | "past" | "all";
  const activeCategory = sp.category || "all";
  const activeYear = sp.year || "all";
  const page = Math.max(1, Number(sp.page) || 1);

  const result = await getPublishedEvents({
    type: activeType,
    timeframe: activeTimeframe,
    category: activeCategory,
    year: activeYear,
    page,
    pageSize: ITEMS_PER_PAGE,
  });

  function buildFilterUrl(overrides: Record<string, string>) {
    const params = new URLSearchParams();
    const merged = {
      type: activeType,
      timeframe: activeTimeframe,
      category: activeCategory,
      year: activeYear,
      ...overrides,
    };
    Object.entries(merged).forEach(([k, v]) => {
      if (v && v !== "all") params.set(k, v);
    });
    const qs = params.toString();
    return qs ? `/calendar?${qs}` : "/calendar";
  }

  return (
    <div className="min-h-screen bg-[#080808] pt-32 pb-24 sm:pt-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: "Calendar" }]} />
        <SectionHeading
          as="h1"
          eyebrow="Schedule & Sessions (Demo)"
          title="Race Calendar"
          description="Championship rounds and driver development training camps. Timestamps are stored in UTC and displayed in Asia/Kolkata (IST)."
        />

        {/* Filter Bar */}
        <div className="mt-8 space-y-4 border border-[#262626] bg-[#121212] p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#71717A]">
              Type
            </span>
            {[
              { value: "all", label: "All" },
              { value: "championship", label: "Championships" },
              { value: "training", label: "Training" },
            ].map((item) => (
              <Link
                key={item.value}
                href={buildFilterUrl({ type: item.value })}
                className={cn(
                  "border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] transition-colors",
                  activeType === item.value
                    ? "border-[#E10600] bg-[#E10600] text-white"
                    : "border-[#262626] bg-[#080808] text-[#A1A1AA] hover:border-[#F5F5F5] hover:text-[#F5F5F5]"
                )}
              >
                {item.label}
              </Link>
            ))}

            <span className="mr-2 ml-0 text-[10px] font-bold uppercase tracking-[0.2em] text-[#71717A] sm:ml-4">
              When
            </span>
            {[
              { value: "all", label: "All Dates" },
              { value: "upcoming", label: "Upcoming" },
              { value: "past", label: "Completed / Past" },
            ].map((item) => (
              <Link
                key={item.value}
                href={buildFilterUrl({ timeframe: item.value })}
                className={cn(
                  "border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] transition-colors",
                  activeTimeframe === item.value
                    ? "border-[#F5F5F5] bg-[#F5F5F5] text-[#080808]"
                    : "border-[#262626] bg-[#080808] text-[#A1A1AA] hover:border-[#F5F5F5] hover:text-[#F5F5F5]"
                )}
              >
                {item.label}
              </Link>
            ))}

            <span className="mr-2 ml-0 text-[10px] font-bold uppercase tracking-[0.2em] text-[#71717A] sm:ml-4">
              Year
            </span>
            {["all", "2027", "2026"].map((yr) => (
              <Link
                key={yr}
                href={buildFilterUrl({ year: yr })}
                className={cn(
                  "border px-3 py-1.5 text-[11px] font-bold uppercase tabular-nums tracking-[0.14em] transition-colors",
                  activeYear === yr
                    ? "border-[#F5F5F5] bg-[#F5F5F5] text-[#080808]"
                    : "border-[#262626] bg-[#080808] text-[#A1A1AA] hover:border-[#F5F5F5] hover:text-[#F5F5F5]"
                )}
              >
                {yr === "all" ? "All" : yr}
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[#262626] pt-4">
            <span className="mr-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#71717A]">
              Category
            </span>
            {["all", ...RACING_CATEGORIES].map((cat) => (
              <Link
                key={cat}
                href={buildFilterUrl({ category: cat })}
                className={cn(
                  "border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] transition-colors",
                  activeCategory === cat
                    ? "border-[#E10600] bg-[#E10600]/15 text-[#FF6B66]"
                    : "border-[#262626] bg-[#080808] text-[#A1A1AA] hover:border-[#52525B]"
                )}
              >
                {cat === "all" ? "All Classes" : cat}
              </Link>
            ))}
          </div>
        </div>

        {/* Event List */}
        {result.items.length === 0 ? (
          <div className="mt-12">
            <EmptyState
              title="No Events Match Your Filters"
              description="Adjust the event type, year or racing category filters to explore more scheduled rounds."
              actionHref="/calendar"
              actionLabel="Reset Filters"
            />
          </div>
        ) : (
          <>
            <div className="mt-10 space-y-5">
              {result.items.map((evt) => (
                <Link
                  key={evt.id}
                  href={`/calendar/${evt.slug}`}
                  className="group grid overflow-hidden border border-[#262626] bg-[#121212] transition-colors hover:border-[#E10600] md:grid-cols-12"
                >
                  <div className="relative md:col-span-4">
                    <img
                      src={getMediaUrl(evt.cover_path)}
                      alt={evt.title}
                      className="aspect-[16/10] h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-8">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <StatusBadge status={evt.type} />
                        <StatusBadge status={evt.status} />
                        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
                          {evt.category}
                        </span>
                      </div>
                      <h2 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.98] text-[#F5F5F5] transition-colors group-hover:text-[#E10600] sm:text-4xl">
                        {evt.title}
                      </h2>
                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#A1A1AA]">
                        {evt.description}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#262626] pt-4 text-xs text-[#D4D4D8]">
                      <div className="flex flex-wrap items-center gap-5">
                        <span className="inline-flex items-center gap-2 tabular-nums">
                          <Calendar className="h-4 w-4 text-[#E10600]" aria-hidden="true" />
                          {formatDateRange(evt.start_at, evt.end_at)}
                        </span>
                        <span className="inline-flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-[#E10600]" aria-hidden="true" />
                          {evt.venue}
                        </span>
                        <span className="hidden text-[#71717A] lg:inline">
                          Starts {formatEventDateTime(evt.start_at)}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.18em] text-[#F5F5F5] group-hover:text-[#E10600]">
                        Details
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <Pagination
              basePath="/calendar"
              page={result.page}
              totalPages={result.totalPages}
              searchParams={{
                type: activeType,
                timeframe: activeTimeframe,
                category: activeCategory,
                year: activeYear,
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
