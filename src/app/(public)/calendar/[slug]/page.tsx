import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, Trophy } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { StatusBadge } from "@/components/ui/status-badge";
import { LinkButton } from "@/components/ui/button";
import { EventCountdown } from "@/components/home/event-countdown";
import { JsonLd } from "@/components/seo/json-ld";
import {
  getPublishedEventBySlug,
  getPublishedMedia,
  getPublishedResults,
} from "@/lib/data/repository";
import { formatDateRange, formatEventDateTime } from "@/lib/utils/dates";
import { getMediaUrl } from "@/lib/utils/slug";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const evt = await getPublishedEventBySlug(slug);
  if (!evt) return { title: "Event Not Found" };

  return {
    title: evt.title,
    description: evt.description.slice(0, 155),
    alternates: { canonical: `/calendar/${evt.slug}` },
    openGraph: {
      title: evt.title,
      description: evt.description.slice(0, 155),
      images: evt.cover_path ? [getMediaUrl(evt.cover_path)] : [],
    },
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const evt = await getPublishedEventBySlug(slug);
  if (!evt) notFound();

  const [resultsRes, mediaRes] = await Promise.all([
    getPublishedResults({ eventId: evt.id, page: 1, pageSize: 50 }),
    getPublishedMedia({
      category: evt.type === "training" ? "Training" : "Championships",
      page: 1,
      pageSize: 3,
    }),
  ]);

  const isUpcoming = new Date(evt.start_at).getTime() > Date.now();

  return (
    <div className="bg-[#080808]">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SportsEvent",
          name: evt.title,
          startDate: evt.start_at,
          endDate: evt.end_at || undefined,
          description: evt.description,
          location: {
            "@type": "Place",
            name: evt.venue,
            address: evt.location || evt.venue,
          },
        }}
      />
      {/* Event Hero */}
      <section className="relative overflow-hidden border-b border-[#262626] pt-32 pb-16 sm:pt-40 sm:pb-20">
        <div className="absolute inset-0 z-0">
          <img
            src={getMediaUrl(evt.cover_path)}
            alt={evt.title}
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/75 to-[#080808]/80" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <Breadcrumbs
            items={[{ label: "Calendar", href: "/calendar" }, { label: evt.title }]}
          />
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge status={evt.type} />
            <StatusBadge status={evt.status} />
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4D4D8]">
              {evt.category}
            </span>
          </div>

          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.8rem,7vw,5.5rem)] font-extrabold uppercase leading-[0.88] tracking-tight text-[#F5F5F5]">
            {evt.title}
          </h1>

          <div className="mt-6 flex flex-wrap gap-6 text-sm text-[#D4D4D8]">
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#E10600]" aria-hidden="true" />
              {formatDateRange(evt.start_at, evt.end_at)}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#E10600]" aria-hidden="true" />
              {evt.venue}
              {evt.location ? ` · ${evt.location}` : ""}
            </span>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
                Event Overview
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#D4D4D8] sm:text-lg">
                {evt.description}
              </p>

              <div className="mt-10 grid gap-4 border-t border-[#262626] pt-8 sm:grid-cols-2">
                <div className="border border-[#262626] bg-[#121212] p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
                    Session Start (IST)
                  </p>
                  <p className="mt-2 font-medium tabular-nums text-[#F5F5F5]">
                    {formatEventDateTime(evt.start_at)}
                  </p>
                </div>
                {evt.end_at ? (
                  <div className="border border-[#262626] bg-[#121212] p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
                      Session End (IST)
                    </p>
                    <p className="mt-2 font-medium tabular-nums text-[#F5F5F5]">
                      {formatEventDateTime(evt.end_at)}
                    </p>
                  </div>
                ) : null}
              </div>

              <div className="mt-8">
                <Link
                  href="/calendar"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A1A1AA] hover:text-[#F5F5F5]"
                >
                  <ArrowLeft className="h-4 w-4 text-[#E10600]" aria-hidden="true" />
                  Back to Calendar
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              {isUpcoming ? (
                <div className="border border-[#262626] bg-[#121212] p-6">
                  <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.24em] text-[#A1A1AA]">
                    Countdown to Event Start
                  </p>
                  <EventCountdown targetIso={evt.start_at} />
                  <div className="mt-6 flex flex-col gap-3">
                    <LinkButton href="/interaction">
                      {evt.type === "training"
                        ? "Enquire About Training"
                        : "Event Enquiry"}
                    </LinkButton>
                    <LinkButton href="/b2b" variant="outline">
                      Sponsor This Round
                    </LinkButton>
                  </div>
                </div>
              ) : (
                <div className="border border-[#262626] bg-[#121212] p-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
                    Event Status
                  </p>
                  <p className="mt-2 font-display text-3xl font-extrabold uppercase text-[#F5F5F5]">
                    {evt.status}
                  </p>
                  <p className="mt-3 text-sm text-[#A1A1AA]">
                    Review published race classifications below or browse archived season
                    media.
                  </p>
                  <div className="mt-6">
                    <LinkButton href="/results" variant="outline" size="sm">
                      Full Results Archive
                    </LinkButton>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Published Event Results */}
          {resultsRes.items.length > 0 ? (
            <div className="mt-16 border-t border-[#262626] pt-14">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                <Trophy className="h-4 w-4" aria-hidden="true" />
                Published Event Classification
              </div>
              <div className="mt-6 overflow-x-auto border border-[#262626] bg-[#121212]">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#262626] text-[10px] font-bold uppercase tracking-[0.22em] text-[#A1A1AA]">
                      <th className="px-5 py-4">Pos</th>
                      <th className="px-5 py-4">Driver</th>
                      <th className="px-5 py-4">Team</th>
                      <th className="px-5 py-4">Category</th>
                      <th className="px-5 py-4 text-right">Time / Gap</th>
                      <th className="px-5 py-4 text-right">Pts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F1F24]">
                    {resultsRes.items.map((row) => (
                      <tr key={row.id} className="hover:bg-[#18181C]">
                        <td className="px-5 py-4">
                          {row.position ? (
                            <span
                              className={`font-display text-2xl font-extrabold tabular-nums ${
                                row.position === 1 ? "text-[#E10600]" : "text-[#F5F5F5]"
                              }`}
                            >
                              {String(row.position).padStart(2, "0")}
                            </span>
                          ) : (
                            <StatusBadge status="archived" label={row.result_code || "NC"} />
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
                        <td className="px-5 py-4 text-[#A1A1AA]">{row.team || "—"}</td>
                        <td className="px-5 py-4 text-xs uppercase text-[#A1A1AA]">
                          {row.category}
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-xs text-[#F5F5F5]">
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
            </div>
          ) : null}

          {/* Related Media */}
          {mediaRes.items.length > 0 ? (
            <div className="mt-16 border-t border-[#262626] pt-14">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
                Related Gallery
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {mediaRes.items.map((item) => (
                  <Link
                    key={item.id}
                    href="/media"
                    className="overflow-hidden border border-[#262626] bg-[#121212]"
                  >
                    <img
                      src={getMediaUrl(item.thumbnail_path || item.asset_path)}
                      alt={item.alt_text}
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-105"
                      loading="lazy"
                    />
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
