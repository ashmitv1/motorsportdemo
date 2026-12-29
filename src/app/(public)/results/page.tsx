import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SectionHeading } from "@/components/ui/section-heading";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { getPublishedEvents, getPublishedResults } from "@/lib/data/repository";
import { RACING_CATEGORIES } from "@/config/site";
import { formatEventDate } from "@/lib/utils/dates";
import { cn } from "@/lib/utils/cn";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Race Results",
  description:
    "Published championship race classifications, positions, timing records and points filtered by event and racing category.",
  alternates: { canonical: "/results" },
};

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const activeEventId = sp.event || "all";
  const activeCategory = sp.category || "all";

  const [eventsRes, resultsRes] = await Promise.all([
    getPublishedEvents({ page: 1, pageSize: 100 }),
    getPublishedResults({
      eventId: activeEventId,
      category: activeCategory,
      page: 1,
      pageSize: 100,
    }),
  ]);

  // Group results by event_id
  const grouped = new Map<
    string,
    {
      title: string;
      slug: string;
      date: string;
      rows: typeof resultsRes.items;
    }
  >();

  resultsRes.items.forEach((row) => {
    const key = row.event_id;
    const existing = grouped.get(key);
    if (existing) {
      existing.rows.push(row);
    } else {
      grouped.set(key, {
        title: row.event_title || "Event",
        slug: row.event_slug || "",
        date: row.event_start_at ? formatEventDate(row.event_start_at) : "",
        rows: [row],
      });
    }
  });

  function buildUrl(overrides: Record<string, string>) {
    const params = new URLSearchParams();
    const merged = { event: activeEventId, category: activeCategory, ...overrides };
    Object.entries(merged).forEach(([k, v]) => {
      if (v && v !== "all") params.set(k, v);
    });
    const qs = params.toString();
    return qs ? `/results?${qs}` : "/results";
  }

  return (
    <div className="min-h-screen bg-[#080808] pt-32 pb-24 sm:pt-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: "Results" }]} />
        <SectionHeading
          as="h1"
          eyebrow="Published Classifications (Demo)"
          title="Race Results"
          description="Manually managed official classifications linked to published events. No live telemetry or timing feeds are included in this release."
        />

        {/* Filters */}
        <div className="mt-8 space-y-4 border border-[#262626] bg-[#121212] p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#71717A]">
              Category
            </span>
            {["all", ...RACING_CATEGORIES].map((cat) => (
              <Link
                key={cat}
                href={buildUrl({ category: cat })}
                className={cn(
                  "border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] transition-colors",
                  activeCategory === cat
                    ? "border-[#E10600] bg-[#E10600] text-white"
                    : "border-[#262626] bg-[#080808] text-[#A1A1AA] hover:border-[#F5F5F5] hover:text-[#F5F5F5]"
                )}
              >
                {cat === "all" ? "All Classes" : cat}
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[#262626] pt-4">
            <span className="mr-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#71717A]">
              Event
            </span>
            <Link
              href={buildUrl({ event: "all" })}
              className={cn(
                "border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] transition-colors",
                activeEventId === "all"
                  ? "border-[#F5F5F5] bg-[#F5F5F5] text-[#080808]"
                  : "border-[#262626] bg-[#080808] text-[#A1A1AA] hover:border-[#52525B]"
              )}
            >
              All Events
            </Link>
            {eventsRes.items
              .filter((e) => e.status === "completed")
              .map((evt) => (
                <Link
                  key={evt.id}
                  href={buildUrl({ event: evt.id })}
                  className={cn(
                    "border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] transition-colors",
                    activeEventId === evt.id
                      ? "border-[#F5F5F5] bg-[#F5F5F5] text-[#080808]"
                      : "border-[#262626] bg-[#080808] text-[#A1A1AA] hover:border-[#52525B]"
                  )}
                >
                  {evt.title}
                </Link>
              ))}
          </div>
        </div>

        {/* Grouped Tables */}
        {grouped.size === 0 ? (
          <div className="mt-12">
            <EmptyState
              title="No Published Results Found"
              description="Try clearing the event or racing category filter to view available published race classifications."
              actionHref="/results"
              actionLabel="Reset Filters"
            />
          </div>
        ) : (
          <div className="mt-12 space-y-12">
            {Array.from(grouped.entries()).map(([eventId, group]) => (
              <section key={eventId}>
                <div className="mb-4 flex flex-wrap items-end justify-between gap-4 border-l-2 border-[#E10600] pl-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A1A1AA]">
                      {group.date}
                    </p>
                    <h2 className="font-display text-3xl font-extrabold uppercase text-[#F5F5F5]">
                      {group.slug ? (
                        <Link
                          href={`/calendar/${group.slug}`}
                          className="hover:text-[#E10600]"
                        >
                          {group.title}
                        </Link>
                      ) : (
                        group.title
                      )}
                    </h2>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#71717A]">
                    {group.rows.length} Classified / Entered
                  </span>
                </div>

                <div className="overflow-x-auto border border-[#262626] bg-[#121212]">
                  <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#262626] bg-[#080808] text-[10px] font-bold uppercase tracking-[0.22em] text-[#A1A1AA]">
                        <th className="px-5 py-3.5">Pos</th>
                        <th className="px-5 py-3.5">Driver</th>
                        <th className="px-5 py-3.5">Team</th>
                        <th className="px-5 py-3.5">Class</th>
                        <th className="px-5 py-3.5 text-right">Time / Gap</th>
                        <th className="px-5 py-3.5 text-right">Points</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E1E22]">
                      {group.rows.map((row) => (
                        <tr
                          key={row.id}
                          className="transition-colors hover:bg-[#19191D]"
                        >
                          <td className="px-5 py-4">
                            {row.position ? (
                              <span
                                className={`font-display text-2xl font-extrabold tabular-nums ${
                                  row.position === 1
                                    ? "text-[#E10600]"
                                    : row.position <= 3
                                    ? "text-[#F5F5F5]"
                                    : "text-[#A1A1AA]"
                                }`}
                              >
                                {String(row.position).padStart(2, "0")}
                              </span>
                            ) : (
                              <StatusBadge
                                status="archived"
                                label={row.result_code || "NC"}
                              />
                            )}
                          </td>
                          <td className="px-5 py-4 font-semibold text-[#F5F5F5]">
                            {row.driver_slug ? (
                              <Link
                                href={`/drivers/${row.driver_slug}`}
                                className="hover:text-[#E10600]"
                              >
                                {row.driver_name}
                              </Link>
                            ) : (
                              row.driver_name
                            )}
                          </td>
                          <td className="px-5 py-4 text-[#A1A1AA]">
                            {row.team || "—"}
                          </td>
                          <td className="px-5 py-4 text-xs uppercase tracking-wider text-[#A1A1AA]">
                            {row.category}
                          </td>
                          <td className="px-5 py-4 text-right font-mono text-xs tabular-nums text-[#F5F5F5]">
                            {row.timing_text || "—"}
                          </td>
                          <td className="px-5 py-4 text-right font-display text-xl font-bold tabular-nums text-[#F5F5F5]">
                            {row.points ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
