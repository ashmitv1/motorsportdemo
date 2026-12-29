import type { Metadata } from "next";
import { ArrowRight, Flag, GraduationCap, Target } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { LinkButton } from "@/components/ui/button";
import { ScrollReveal } from "@/components/animations/scroll-reveal";
import { StaggerText } from "@/components/animations/stagger-text";
import { ImageReveal } from "@/components/animations/image-reveal";
import { getAboutContent, getContactSettings } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "History, mission, vision, racing philosophy, milestones and leadership of the motorsport organisation.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [about, contact] = await Promise.all([getAboutContent(), getContactSettings()]);

  return (
    <div className="bg-[#080808]">
      {/* Editorial Header */}
      <section className="relative overflow-hidden border-b border-[#262626] pt-32 pb-20 sm:pt-40 sm:pb-24">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/about-garage.jpg"
            alt="Motorsport engineering garage"
            className="h-full w-full object-cover opacity-28"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/75 to-[#080808]/85" />
        </div>
        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <Breadcrumbs items={[{ label: "About" }]} />
          <div className="mb-3 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.24em]">
            <span className="h-px w-8 bg-[#E10600]" aria-hidden="true" />
            <span className="text-[#A1A1AA]">{contact.organization_name}</span>
          </div>
          <StaggerText
            as="h1"
            text={about.headline}
            immediate
            className="max-w-4xl font-display text-[clamp(3rem,8vw,6.2rem)] font-extrabold uppercase leading-[0.88] tracking-tight text-[#F5F5F5]"
          />
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#D4D4D8] sm:text-lg">
            {about.intro}
          </p>
        </div>
      </section>

      {/* History & Philosophy */}
      <section className="border-b border-[#262626] py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <ScrollReveal className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
                History & Background
              </p>
              <h2 className="mt-3 font-display text-4xl font-extrabold uppercase text-[#F5F5F5] sm:text-5xl">
                Built On Discipline
              </h2>
              <p className="mt-6 text-base leading-relaxed text-[#A1A1AA]">{about.history}</p>
              <p className="mt-5 border-l-2 border-[#E10600] pl-5 text-base italic leading-relaxed text-[#F5F5F5]">
                {about.philosophy}
              </p>
            </div>

            <div className="grid gap-5 lg:col-span-5">
              <div className="border border-[#262626] bg-[#121212] p-7">
                <Target className="h-5 w-5 text-[#E10600]" aria-hidden="true" />
                <h3 className="mt-4 font-display text-2xl font-bold uppercase text-[#F5F5F5]">
                  Mission
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{about.mission}</p>
              </div>
              <div className="border border-[#262626] bg-[#121212] p-7">
                <Flag className="h-5 w-5 text-[#E10600]" aria-hidden="true" />
                <h3 className="mt-4 font-display text-2xl font-bold uppercase text-[#F5F5F5]">
                  Vision
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{about.vision}</p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Core Values */}
      <section className="border-b border-[#262626] bg-[#121212] py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
            Guiding Standards
          </p>
          <h2 className="mt-3 font-display text-4xl font-extrabold uppercase text-[#F5F5F5] sm:text-5xl">
            Core Values
          </h2>

          <ScrollReveal stagger={0.08} className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {about.values.map((val, idx) => (
              <div
                key={val.title}
                className="border border-[#262626] bg-[#080808] p-7"
              >
                <span className="font-display text-3xl font-extrabold tabular-nums text-[#E10600]">
                  0{idx + 1}
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold uppercase text-[#F5F5F5]">
                  {val.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">{val.description}</p>
              </div>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* Timeline / Milestones */}
      <section className="border-b border-[#262626] py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
            Milestones (Demo)
          </p>
          <h2 className="mt-3 font-display text-4xl font-extrabold uppercase text-[#F5F5F5] sm:text-5xl">
            Programme Timeline
          </h2>

          <div className="mt-12 border-l border-[#262626] pl-8 sm:pl-12">
            {about.milestones.map((ms) => (
              <ScrollReveal key={ms.year} className="relative pb-12 last:pb-0">
                <span
                  className="absolute top-2 -left-[37px] h-2.5 w-2.5 bg-[#E10600] sm:-left-[53px]"
                  aria-hidden="true"
                />
                <span className="font-display text-4xl font-extrabold tabular-nums text-[#E10600]">
                  {ms.year}
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold uppercase text-[#F5F5F5]">
                  {ms.title}
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A1A1AA]">
                  {ms.description}
                </p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Initiatives Split */}
      <section className="border-b border-[#262626] bg-[#121212] py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="overflow-hidden border border-[#262626] bg-[#080808]">
              <ImageReveal direction="left">
                <img
                  src="/images/track-action-2.jpg"
                  alt="Formula cars racing closely at dusk"
                  className="aspect-[16/9] w-full object-cover"
                  loading="lazy"
                />
              </ImageReveal>
              <div className="p-8">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                  <Flag className="h-4 w-4" aria-hidden="true" />
                  Championship Initiatives
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
                  {about.championship_initiatives}
                </p>
                <div className="mt-6">
                  <LinkButton href="/calendar?type=championship" variant="outline" size="sm">
                    View Championships
                  </LinkButton>
                </div>
              </div>
            </div>

            <div className="overflow-hidden border border-[#262626] bg-[#080808]">
              <ImageReveal direction="right">
                <img
                  src="/images/training-session.jpg"
                  alt="Driver coaching session in pit lane at sunrise"
                  className="aspect-[16/9] w-full object-cover"
                  loading="lazy"
                />
              </ImageReveal>
              <div className="p-8">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  Training & Academy
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
                  {about.training_initiatives}
                </p>
                <div className="mt-6">
                  <LinkButton href="/calendar?type=training" variant="outline" size="sm">
                    Training Calendar
                  </LinkButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
            Leadership (Demo)
          </p>
          <h2 className="mt-3 font-display text-4xl font-extrabold uppercase text-[#F5F5F5] sm:text-5xl">
            People Behind The Pace
          </h2>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {about.leadership.map((member) => (
              <div key={member.name} className="border border-[#262626] bg-[#121212] p-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                  {member.role}
                </p>
                <h3 className="mt-2 font-display text-3xl font-extrabold uppercase text-[#F5F5F5]">
                  {member.name}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">{member.bio}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 flex flex-col items-start justify-between gap-6 border border-[#262626] bg-[#121212] p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h3 className="font-display text-3xl font-extrabold uppercase text-[#F5F5F5]">
                Interested in Partnering?
              </h3>
              <p className="mt-2 text-sm text-[#A1A1AA]">
                Explore commercial sponsorships, hospitality and brand activation tracks.
              </p>
            </div>
            <LinkButton href="/b2b">
              Partner With Us
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          </div>
        </div>
      </section>
    </div>
  );
}
