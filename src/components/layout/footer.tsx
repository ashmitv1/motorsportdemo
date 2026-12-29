import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { PUBLIC_NAV_LINKS } from "@/config/site";
import type { ContactSettings } from "@/types/database";

export function Footer({
  contact,
  isDemo = true,
}: {
  contact: ContactSettings;
  isDemo?: boolean;
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#262626] bg-[#080808]">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <span
                className="clip-slant-sm flex h-9 w-9 items-center justify-center bg-[#E10600] font-display text-xl font-extrabold text-white"
                aria-hidden="true"
              >
                {contact.organization_name.charAt(0)}
              </span>
              <span className="font-display text-3xl font-extrabold uppercase tracking-[0.12em] text-[#F5F5F5]">
                {contact.organization_name}
              </span>
            </Link>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
              {contact.tagline} Official digital platform showcasing championship operations,
              driver development, race results, media and commercial partnerships.
            </p>
            {isDemo ? (
              <div className="mt-6 inline-block border border-[#E10600]/40 bg-[#E10600]/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FF8A86]">
                Client Demo Mode · Fictional Placeholder Content
              </div>
            ) : null}
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
              Explore
            </h3>
            <ul className="mt-5 space-y-3">
              {PUBLIC_NAV_LINKS.slice(0, 6).map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#A1A1AA] transition-colors hover:text-[#F5F5F5]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Engagement */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
              Connect
            </h3>
            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/interaction"
                  className="text-sm text-[#A1A1AA] transition-colors hover:text-[#F5F5F5]"
                >
                  General Enquiry
                </Link>
              </li>
              <li>
                <Link
                  href="/b2b"
                  className="text-sm text-[#A1A1AA] transition-colors hover:text-[#F5F5F5]"
                >
                  B2B Partnerships
                </Link>
              </li>
              {contact.socials.instagram ? (
                <li>
                  <a
                    href={contact.socials.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-[#A1A1AA] transition-colors hover:text-[#F5F5F5]"
                  >
                    Instagram <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ) : null}
              {contact.socials.youtube ? (
                <li>
                  <a
                    href={contact.socials.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-[#A1A1AA] transition-colors hover:text-[#F5F5F5]"
                  >
                    YouTube <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ) : null}
              {contact.socials.linkedin ? (
                <li>
                  <a
                    href={contact.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-[#A1A1AA] transition-colors hover:text-[#F5F5F5]"
                  >
                    LinkedIn <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          {/* Contact details */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
              Headquarters
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-[#A1A1AA]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E10600]" aria-hidden="true" />
                <span>{contact.location}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#E10600]" aria-hidden="true" />
                <a
                  href={`mailto:${contact.email}`}
                  className="transition-colors hover:text-[#F5F5F5]"
                >
                  {contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#E10600]" aria-hidden="true" />
                <a
                  href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                  className="tabular-nums transition-colors hover:text-[#F5F5F5]"
                >
                  {contact.phone}
                </a>
              </li>
            </ul>
            <div className="mt-6">
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 border border-[#262626] bg-[#121212] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A1A1AA] transition-colors hover:border-[#F5F5F5] hover:text-[#F5F5F5]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#E10600]" aria-hidden="true" />
                CMS Portal
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#262626] pt-8 text-xs text-[#71717A] sm:flex-row sm:items-center">
          <p>
            © {year} {contact.organization_name}. Provisional branding prepared by{" "}
            <span className="font-semibold text-[#A1A1AA]">{brandConfig.agencyCredit}</span>.
          </p>
          <p className="uppercase tracking-[0.16em]">All times displayed in IST (Asia/Kolkata)</p>
        </div>
      </div>
    </footer>
  );
}
