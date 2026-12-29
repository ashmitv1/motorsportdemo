import Link from "next/link";
import { ArrowRight, ArrowUpRight, Calendar, MapPin, Play, Trophy } from "lucide-react";
import { CinematicHero } from "@/components/home/cinematic-hero";
import { EventCountdown } from "@/components/home/event-countdown";
import { ScrollReveal } from "@/components/animations/scroll-reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { LinkButton } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { JsonLd } from "@/components/seo/json-ld";
import {
  getAboutContent,
  getContactSettings,
  getNextUpcomingEvent,
  getPublishedArticles,
  getPublishedDrivers,
  getPublishedMedia,
  getPublishedResults,
} from "@/lib/data/repository";
import { formatDateRange, formatEventDate } from "@/lib/utils/dates";
import { getMediaUrl } from "@/lib/utils/slug";
import { ARTICLE_CATEGORIES, getSiteUrl } from "@/config/site";

export const dynamic = "force-dynamic";

function getArticleCategoryLabel(value: string): string {
  return ARTICLE_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

export default async function HomePage() {
  const [contact, about, driversRes, nextEvent, resultsRes, mediaRes, articlesRes] =
    await Promise.all([
      getContactSettings(),
      getAboutContent(),
      getPublishedDrivers({ featuredOnly: true, page: 1, pageSize: 4 }),
      getNextUpcomingEvent(),
      getPublishedResults({ page: 1, pageSize: 5 }),
      getPublishedMedia({ featuredOnly: true, page: 1, pageSize: 6 }),
      getPublishedArticles({ page: 1, pageSize: 3 }),
    ]);

  const featuredDrivers = driversRes.items;
  const latestResults = resultsRes.items;
  const featuredMedia = mediaRes.items;
  const latestArticles = articlesRes.items;

  const siteUrl = getSiteUrl();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SportsOrganization",
          name: contact.organization_name,
          url: siteUrl,
          description: contact.tagline,
          email: contact.email,
          telephone: contact.phone,
        }}
      />
      {/* 1. Cinematic 3D Hero */}
      <CinematicHero
        organizationName={contact.organization_name}
        tagline={contact.tagline}
      />

      {/* 2. Organization Introduction (Editorial Asymmetry) */}
      <section className="border-t border-[#262626] bg-[#080808] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <ScrollReveal className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="mb-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.24em]">
                <span className="tabular-nums text-[#E10600]">01</span>
                <span className="h-px w-8 bg-[#E10600]" aria-hidden="true" />
                <span className="text-[#A1A1AA]">The Organisation</span>
              </div>
              <h2 className="font-display text-[clamp(2.5rem,5.5vw,4.75rem)] font-extrabold uppercase leading-[0.9] tracking-tight text-[#F5F5F5]">
                {about.headline}
              </h2>
              <p className="mt-6 text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
                {about.intro}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#71717A] sm:text-base">
                {about.philosophy}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <LinkButton href="/about" variant="outline">
                  Our Story & Leadership
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </LinkButton>
              </div>
            </div>

            <div className="relative lg:col-span-6">
              <div className="relative overflow-hidden border border-[#262626] bg-[#121212]">
                <img
                  src="/images/about-garage.jpg"
                  alt="Engineering garage preparing matte black carbon race car on setup pads"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-[#080808]/95 via-[#080808]/40 to-transparent p-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                    Garage 01 · Engineering First
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold uppercase text-[#F5F5F5]">
                    Precision Built Before Green Flag
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Next Upcoming Event & Live Countdown */}
      <section className="border-y border-[#262626] bg-[#121212] py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <ScrollReveal>
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="mb-3 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.24em]">
                  <span className="tabular-nums text-[#E10600]">02</span>
                  <span className="h-px w-8 bg-[#E10600]" aria-hidden="true" />
                  <span className="text-[#A1A1AA]">Next Published Event</span>
                </div>

                {nextEvent ? (
                  <>
                    <div className="mb-4 flex flex-wrap items-center gap-2.5">
                      <StatusBadge status={nextEvent.type} />
                      <StatusBadge status={nextEvent.status} />
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
                        {nextEvent.category}
                      </span>
                    </div>
                    <h2 className="font-display text-[clamp(2.25rem,5vw,4rem)] font-extrabold uppercase leading-[0.92] tracking-tight text-[#F5F5F5]">
                      {nextEvent.title}
                    </h2>
                    <div className="mt-5 flex flex-wrap items-center gap-6 text-sm text-[#A1A1AA]">
                      <span className="inline-flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-[#E10600]" aria-hidden="true" />
                        {formatDateRange(nextEvent.start_at, nextEvent.end_at)}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-[#E10600]" aria-hidden="true" />
                        {nextEvent.venue}
                        {nextEvent.location ? `, ${nextEvent.location}` : ""}
                      </span>
                    </div>
                    <div className="mt-8 flex flex-wrap gap-4">
                      <LinkButton href={`/calendar/${nextEvent.slug}`}>
                        Event Briefing
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </LinkButton>
                      <LinkButton href="/calendar" variant="outline">
                        Full Calendar
                      </LinkButton>
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className="font-display text-4xl font-extrabold uppercase text-[#F5F5F5]">
                      Season Schedule Updating
                    </h2>
                    <p className="mt-4 max-w-lg text-sm text-[#A1A1AA]">
                      No upcoming published events are currently listed. Check the calendar for
                      completed rounds and archived training camps.
                    </p>
                    <div className="mt-6">
                      <LinkButton href="/calendar" variant="outline">
                        View Past Events
                      </LinkButton>
                    </div>
                  </>
                )}
              </div>

              <div className="lg:col-span-5">
                {nextEvent ? (
                  <div className="border border-[#262626] bg-[#080808] p-5 sm:p-6">
                    <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.24em] text-[#A1A1AA]">
                      Lights Out Countdown · IST (Asia/Kolkata)
                    </p>
                    <EventCountdown targetIso={nextEvent.start_at} />
                  </div>
                ) : null}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Featured Drivers */}
      <section className="bg-[#080808] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <SectionHeading
            index="03"
            eyebrow="Driver Roster"
            title="Meet The Grid"
            description="Fictional demonstration profiles showcasing how the CMS powers driver cards, statistics and individual career pages."
            actionHref="/drivers"
            actionLabel="All Drivers"
          />

          <ScrollReveal
            stagger={0.08}
            className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {featuredDrivers.map((driver) => (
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
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/20 to-transparent" />
                  {driver.stats.car_number ? (
                    <span className="absolute top-4 right-4 font-display text-5xl font-extrabold leading-none tabular-nums text-white/20 transition-colors group-hover:text-[#E10600]">
                      {driver.stats.car_number}
                    </span>
                  ) : null}
                  <div className="absolute right-0 bottom-0 left-0 p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                      {driver.category}
                    </p>
                    <h3 className="mt-1 font-display text-3xl font-extrabold uppercase leading-none text-[#F5F5F5]">
                      {driver.name}
                    </h3>
                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-[#A1A1AA]">
                      <span className="tabular-nums">
                        {driver.stats.wins ?? 0} Wins · {driver.stats.podiums ?? 0} Podiums
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-[#F5F5F5] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E10600]"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* 5. Latest Published Race Results */}
      <section className="border-t border-[#262626] bg-[#121212] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <SectionHeading
            index="04"
            eyebrow="Classification"
            title="Latest Results"
            description="Verified sample classifications linked directly to published events. Draft or unpublished parent events never appear publicly."
            actionHref="/results"
            actionLabel="Full Results Archive"
          />

          <ScrollReveal className="mt-10 overflow-x-auto border border-[#262626] bg-[#080808]">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#262626] text-[10px] font-bold uppercase tracking-[0.22em] text-[#A1A1AA]">
                  <th className="px-5 py-4">Pos</th>
                  <th className="px-5 py-4">Driver</th>
                  <th className="px-5 py-4">Team</th>
                  <th className="px-5 py-4">Event</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4 text-right">Time / Gap</th>
                  <th className="px-5 py-4 text-right">Pts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1C1C20]">
                {latestResults.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-[#141418]"
                  >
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
                          className="transition-colors hover:text-[#E10600]"
                        >
                          {row.driver_name}
                        </Link>
                      ) : (
                        row.driver_name
                      )}
                    </td>
                    <td className="px-5 py-4 text-[#A1A1AA]">{row.team || "—"}</td>
                    <td className="px-5 py-4 text-[#A1A1AA]">
                      {row.event_slug ? (
                        <Link
                          href={`/calendar/${row.event_slug}`}
                          className="transition-colors hover:text-[#F5F5F5]"
                        >
                          {row.event_title}
                        </Link>
                      ) : (
                        row.event_title
                      )}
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
          </ScrollReveal>

          <div className="mt-6 flex items-center gap-2 text-xs text-[#71717A]">
            <Trophy className="h-4 w-4 text-[#E10600]" aria-hidden="true" />
            <span>Demo data — manual race result management via the Administrator CMS.</span>
          </div>
        </div>
      </section>

      {/* 6. Featured Media Strip */}
      <section className="border-t border-[#262626] bg-[#080808] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <SectionHeading
            index="05"
            eyebrow="Media Vault"
            title="Trackside Frames"
            actionHref="/media"
            actionLabel="Open Full Gallery"
          />

          <ScrollReveal
            stagger={0.07}
            className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {featuredMedia.map((item, idx) => (
              <Link
                key={item.id}
                href="/media"
                className={`group relative overflow-hidden border border-[#262626] bg-[#121212] ${
                  idx === 0 ? "sm:col-span-2 lg:col-span-2" : ""
                }`}
              >
                <img
                  src={getMediaUrl(
                    item.media_type === "video" ? item.thumbnail_path : item.asset_path
                  )}
                  alt={item.alt_text}
                  className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                    idx === 0 ? "aspect-[16/9] lg:aspect-[21/10]" : "aspect-[16/10]"
                  }`}
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-transparent to-transparent" />
                {item.media_type === "video" ? (
                  <span className="absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-white/40 bg-[#E10600]/90 text-white transition-transform group-hover:scale-110">
                    <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                  </span>
                ) : null}
                <div className="absolute right-0 bottom-0 left-0 p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                    {item.category}
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold uppercase text-[#F5F5F5]">
                    {item.title || item.caption}
                  </p>
                </div>
              </Link>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* 7. Latest News & Race Reports */}
      <section className="border-t border-[#262626] bg-[#121212] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <SectionHeading
            index="06"
            eyebrow="Editorial"
            title="News & Reports"
            actionHref="/news"
            actionLabel="All Articles"
          />

          <ScrollReveal
            stagger={0.08}
            className="mt-12 grid gap-6 lg:grid-cols-3"
          >
            {latestArticles.map((article) => (
              <Link
                key={article.id}
                href={`/news/${article.slug}`}
                className="group flex flex-col border border-[#262626] bg-[#080808] transition-colors hover:border-[#E10600]"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={getMediaUrl(article.cover_path)}
                    alt={article.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.2em]">
                    <span className="text-[#E10600]">
                      {getArticleCategoryLabel(article.category)}
                    </span>
                    <span className="tabular-nums text-[#71717A]">
                      {article.published_at ? formatEventDate(article.published_at) : "Draft"}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-extrabold uppercase leading-[1.05] text-[#F5F5F5] transition-colors group-hover:text-[#E10600]">
                    {article.title}
                  </h3>
                  <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-[#A1A1AA]">
                    {article.summary}
                  </p>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F5F5F5]">
                    Read Report
                    <ArrowRight className="h-3.5 w-3.5 text-[#E10600]" aria-hidden="true" />
                  </div>
                </div>
              </Link>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* 8. B2B Sponsorship Banner */}
      <section className="relative overflow-hidden border-t border-[#262626] bg-[#080808] py-24 sm:py-32">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/b2b-hospitality.jpg"
            alt="Luxury dark motorsport VIP paddock lounge overlooking floodlit race circuit"
            className="h-full w-full object-cover opacity-35"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/85 to-[#080808]/60" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <ScrollReveal className="max-w-3xl">
            <div className="mb-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.24em]">
              <span className="tabular-nums text-[#E10600]">07</span>
              <span className="h-px w-8 bg-[#E10600]" aria-hidden="true" />
              <span className="text-[#A1A1AA]">Commercial Partnerships</span>
            </div>
            <h2 className="font-display text-[clamp(2.8rem,6.5vw,5.5rem)] font-extrabold uppercase leading-[0.88] text-[#F5F5F5]">
              Put Your Brand
              <br />
              On The <span className="text-[#E10600]">Grid</span>
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#D4D4D8]">
              Partner across livery rights, championship hospitality, co-branded storytelling and
              academy programmes. Built to convert executive visitors into qualified B2B leads.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <LinkButton href="/b2b" size="lg">
                Explore Partnerships
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/interaction" variant="outline" size="lg">
                General Enquiry
              </LinkButton>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
