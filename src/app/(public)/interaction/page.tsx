import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SectionHeading } from "@/components/ui/section-heading";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { getContactSettings } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Interaction",
  description:
    "Send a general, motorsport or driver training enquiry and connect through official social and WhatsApp channels.",
  alternates: { canonical: "/interaction" },
};

export default async function InteractionPage() {
  const contact = await getContactSettings();
  const whatsappClean = contact.whatsapp_number.replace(/\D/g, "");

  return (
    <div className="min-h-screen bg-[#080808] pt-32 pb-24 sm:pt-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: "Contact" }]} />
        <SectionHeading
          as="h1"
          eyebrow="Visitor Interaction (Demo)"
          title="Get In Touch"
          description="Reach the desk for training programmes, championship schedules, media requests or general motorsport enquiries."
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Contact Details */}
          <div className="space-y-6 lg:col-span-5">
            <div className="border border-[#262626] bg-[#121212] p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                Direct Channels
              </p>
              <ul className="mt-6 space-y-5 text-sm text-[#D4D4D8]">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E10600]" aria-hidden="true" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
                      Base
                    </p>
                    <p className="mt-0.5">{contact.location}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#E10600]" aria-hidden="true" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
                      General Desk
                    </p>
                    <a href={`mailto:${contact.email}`} className="hover:text-[#E10600]">
                      {contact.email}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#E10600]" aria-hidden="true" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
                      Telephone
                    </p>
                    <a
                      href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                      className="tabular-nums hover:text-[#E10600]"
                    >
                      {contact.phone}
                    </a>
                  </div>
                </li>
              </ul>

              {whatsappClean ? (
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 border border-emerald-500/40 bg-emerald-500/10 px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-emerald-300 transition-colors hover:bg-emerald-500 hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp Enquiry (Demo)
                </a>
              ) : null}
            </div>

            <div className="border border-[#262626] bg-[#121212] p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                Social Channels
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  { label: "Instagram", href: contact.socials.instagram },
                  { label: "YouTube", href: contact.socials.youtube },
                  { label: "X / Twitter", href: contact.socials.x },
                  { label: "LinkedIn", href: contact.socials.linkedin },
                ]
                  .filter((s) => Boolean(s.href))
                  .map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between border border-[#262626] bg-[#080808] px-4 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#F5F5F5] hover:border-[#E10600]"
                    >
                      <span>{s.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#E10600]" aria-hidden="true" />
                    </a>
                  ))}
              </div>
            </div>
          </div>

          {/* General Enquiry Form */}
          <div className="border border-[#262626] bg-[#121212] p-8 sm:p-10 lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
              General & Training Enquiry
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-[#F5F5F5] sm:text-4xl">
              Send A Message
            </h2>
            <p className="mt-2 mb-8 text-sm text-[#A1A1AA]">
              Validated server-side via <code className="text-xs text-[#F5F5F5]">POST /api/enquiries</code>{" "}
              with honeypot spam protection and rate limiting.
            </p>
            <EnquiryForm type="general" privacyNotice={contact.privacy_notice} />
          </div>
        </div>
      </div>
    </div>
  );
}
