import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { PartnerLogoMarquee } from "@/components/b2b/partner-logo-marquee";
import { ExpandableBentoGrid } from "@/components/b2b/expandable-bento-grid";
import { StaggerText } from "@/components/animations/stagger-text";
import { getContactSettings } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "B2B & Commercial Partnerships",
  description:
    "Partner across brand sponsorships, championship activations, corporate hospitality, media partnerships and training programmes.",
  alternates: { canonical: "/b2b" },
};

export default async function B2BPage() {
  const contact = await getContactSettings();

  return (
    <div className="bg-[#080808]">
      {/* Commercial Hero */}
      <section className="relative overflow-hidden border-b border-[#262626] pt-32 pb-20 sm:pt-40 sm:pb-24">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/b2b-hospitality.jpg"
            alt="Motorsport VIP paddock hospitality suite overlooking a floodlit circuit"
            className="h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/85 to-[#080808]/50" />
        </div>
        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <Breadcrumbs items={[{ label: "Partnerships" }]} />
          <div className="mb-3 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.24em]">
            <span className="h-px w-8 bg-[#E10600]" aria-hidden="true" />
            <span className="text-[#E10600]">B2B & Sponsorships (Demo)</span>
          </div>
          <StaggerText
            as="h1"
            text="Accelerate Your Brand"
            highlightLastWord
            immediate
            className="max-w-4xl font-display text-[clamp(3rem,8vw,6.25rem)] font-extrabold uppercase leading-[0.88] tracking-tight text-[#F5F5F5]"
          />
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#D4D4D8] sm:text-lg">
            Connect corporate objectives with high-precision racing culture, hospitality access
            and year-round editorial reach. Submit a partnership brief directly to the private
            commercial desk.
          </p>
        </div>
      </section>

      {/* Infinite Logo Marquee (Fictional Demo Partner Placeholders) */}
      <PartnerLogoMarquee />

      {/* Expandable Bento Grid — Partnership Categories */}
      <section className="border-b border-[#262626] bg-[#121212] py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
            Collaboration Tracks
          </p>
          <h2 className="mt-3 font-display text-4xl font-extrabold uppercase text-[#F5F5F5] sm:text-5xl">
            Commercial Opportunities
          </h2>
          <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[#71717A]">
            Select a track below to expand package scope
          </p>

          <ExpandableBentoGrid />
        </div>
      </section>

      {/* B2B Enquiry Form */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
                Start The Conversation
              </p>
              <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.95] text-[#F5F5F5] sm:text-5xl">
                Request A Commercial Deck
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
                Every business enquiry is stored privately inside the administrator CMS inbox
                with dedicated B2B tagging and follow-up status tracking (New, Contacted,
                Closed).
              </p>
              <div className="mt-8 border border-[#262626] bg-[#121212] p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#71717A]">
                  Direct Partnerships Email
                </p>
                <a
                  href={`mailto:${contact.b2b_email}`}
                  className="mt-2 block text-base font-semibold text-[#F5F5F5] hover:text-[#E10600]"
                >
                  {contact.b2b_email}
                </a>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.22em] text-[#71717A]">
                  Telephone
                </p>
                <p className="mt-1 tabular-nums text-sm text-[#D4D4D8]">{contact.phone}</p>
              </div>
            </div>

            <div className="border border-[#262626] bg-[#121212] p-8 sm:p-10 lg:col-span-7">
              <EnquiryForm type="b2b" privacyNotice={contact.privacy_notice} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
