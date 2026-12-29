import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, Trophy } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { StatusBadge } from "@/components/ui/status-badge";
import { SafeMarkdown } from "@/components/ui/safe-markdown";
import { AnimatedCounter } from "@/components/animations/animated-counter";
import {
  getPublishedDriverBySlug,
  getPublishedMedia,
  getPublishedResults,
} from "@/lib/data/repository";
import { getMediaUrl } from "@/lib/utils/slug";
import { formatEventDate } from "@/lib/utils/dates";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const driver = await getPublishedDriverBySlug(slug);
  if (!driver) return { title: "Driver Not Found" };

  return {
    title: `${driver.name} — ${driver.category}`,
    description: driver.biography.slice(0, 155),
    alternates: { canonical: `/drivers/${driver.slug}` },
    openGraph: {
      title: driver.name,
      description: driver.biography.slice(0, 155),
      images: driver.photo_path ? [getMediaUrl(driver.photo_path)] : [],
    },
  };
}

export default async function DriverDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const driver = await getPublishedDriverBySlug(slug);
  if (!driver) notFound();

  const [resultsRes, mediaRes] = await Promise.all([
    getPublishedResults({ driverId: driver.id, page: 1, pageSize: 20 }),
    getPublishedMedia({ category: "Drivers", page: 1, pageSize: 4 }),
  ]);

  const statItems = [
    { label: "Race Starts", value: driver.stats.starts },
    { label: "Wins", value: driver.stats.wins },
    { label: "Podiums", value: driver.stats.podiums },
    { label: "Pole Positions", value: driver.stats.poles },
    { label: "Fastest Laps", value: driver.stats.fastest_laps },
    { label: "Championships", value: driver.stats.championships },
  ].filter((s) => s.value !== undefined && s.value !== null);

  return (
    <div className="bg-[#080808]">
      {/* Profile Hero */}
      <section className="relative border-b border-[#262626] bg-[#121212] pt-32 pb-16 sm:pt-36">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <Breadcrumbs
            items={[{ label: "Drivers", href: "/drivers" }, { label: driver.name }]}
          />

          <div className="mt-6 grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden border border-[#262626] bg-[#080808]">
                <img
                  src={getMediaUrl(driver.photo_path)}
                  alt={`${driver.name} — ${driver.category}`}
                  className="aspect-[3/4] w-full object-cover object-top"
                />
                {driver.stats.car_number ? (
                  <span className="absolute right-5 bottom-3 font-display text-7xl font-extrabold leading-none tabular-nums text-white/25">
                    #{driver.stats.car_number}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="bg-[#E10600] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-white">
                  {driver.category}
                </span>
                {driver.team ? (
                  <span className="border border-[#262626] bg-[#080808] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
                    {driver.team}
                  </span>
                ) : null}
                {driver.stats.nationality ? (
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
                    {driver.stats.nationality}
                  </span>
                ) : null}
              </div>

              <h1 className="mt-5 font-display text-[clamp(3.2rem,8vw,6.25rem)] font-extrabold uppercase leading-[0.86] tracking-tight text-[#F5F5F5]">
                {driver.name}
              </h1>

              {driver.career_summary ? (
                <p className="mt-5 text-base font-medium leading-relaxed text-[#D4D4D8]">
                  {driver.career_summary}
                </p>
              ) : null}

              {statItems.length > 0 ? (
                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {statItems.map((st) => (
                    <div
                      key={st.label}
                      className="border border-[#262626] bg-[#080808] p-5"
                    >
                      <p className="font-display text-4xl font-extrabold tabular-nums text-[#F5F5F5]">
                        <AnimatedCounter value={Number(st.value)} />
                      </p>
                      <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
                        {st.label}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="mt-8">
                <Link
                  href="/drivers"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A1A1AA] transition-colors hover:text-[#F5F5F5]"
                >
                  <ArrowLeft className="h-4 w-4 text-[#E10600]" aria-hidden="true" />
                  Back to Roster
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Biography & Achievements */}
      <section className="border-b border-[#262626] py-16 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
                Biography
              </p>
              <div className="mt-5">
                <SafeMarkdown content={driver.biography} />
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-[#262626] bg-[#121212] p-8">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  Selected Achievements
                </div>
                {driver.achievements.length > 0 ? (
                  <ul className="mt-5 space-y-4">
                    {driver.achievements.map((ach, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 border-b border-[#262626] pb-4 text-sm text-[#D4D4D8] last:border-b-0 last:pb-0"
                      >
                        <span className="mt-0.5 font-display text-lg font-extrabold tabular-nums text-[#E10600]">
                          0{idx + 1}
                        </span>
                        <span>{ach}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-[#A1A1AA]">
                    Achievements will be added by the team administrator.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Published Race Results for this Driver */}
      {resultsRes.items.length > 0 ? (
        <section className="border-b border-[#262626] bg-[#121212] py-16 sm:py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
              <Trophy className="h-4 w-4" aria-hidden="true" />
              Published Race Results
            </div>
            <div className="mt-6 overflow-x-auto border border-[#262626] bg-[#080808]">
              <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#262626] text-[10px] font-bold uppercase tracking-[0.22em] text-[#A1A1AA]">
                    <th className="px-5 py-4">Pos</th>
                    <th className="px-5 py-4">Event</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4 text-right">Time</th>
                    <th className="px-5 py-4 text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C1C20]">
                  {resultsRes.items.map((r) => (
                    <tr key={r.id}>
                      <td className="px-5 py-4">
                        {r.position ? (
                          <span className="font-display text-2xl font-extrabold tabular-nums text-[#F5F5F5]">
                            P{r.position}
                          </span>
                        ) : (
                          <StatusBadge status="archived" label={r.result_code || "NC"} />
                        )}
                      </td>
                      <td className="px-5 py-4 font-medium text-[#F5F5F5]">
                        {r.event_slug ? (
                          <Link
                            href={`/calendar/${r.event_slug}`}
                            className="hover:text-[#E10600]"
                          >
                            {r.event_title}
                          </Link>
                        ) : (
                          r.event_title
                        )}
                      </td>
                      <td className="px-5 py-4 tabular-nums text-[#A1A1AA]">
                        {r.event_start_at ? formatEventDate(r.event_start_at) : "—"}
                      </td>
                      <td className="px-5 py-4 text-xs uppercase text-[#A1A1AA]">
                        {r.category}
                      </td>
                      <td className="px-5 py-4 text-right font-mono text-xs text-[#F5F5F5]">
                        {r.timing_text || "—"}
                      </td>
                      <td className="px-5 py-4 text-right font-display text-xl font-bold tabular-nums text-[#F5F5F5]">
                        {r.points ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : null}

      {/* Related Driver Media */}
      {mediaRes.items.length > 0 ? (
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
              Related Media
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {mediaRes.items.map((item) => (
                <Link
                  key={item.id}
                  href="/media?category=Drivers"
                  className="overflow-hidden border border-[#262626] bg-[#121212]"
                >
                  <img
                    src={getMediaUrl(item.asset_path)}
                    alt={item.alt_text}
                    className="aspect-[3/4] w-full object-cover object-top transition-transform duration-500 hover:scale-105"
                    loading="lazy"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
