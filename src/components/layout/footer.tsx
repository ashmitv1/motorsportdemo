"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { PUBLIC_NAV_LINKS } from "@/config/site";
import type { ContactSettings } from "@/types/database";

gsap.registerPlugin(ScrollTrigger);

/**
 * Animated motorsport footer inspired by Vengeance UI's Animated Footer (MIT).
 * Uses GSAP scroll reveal, oversized brand wordmark and subtle pointer spotlight.
 */
export function Footer({
  contact,
  isDemo = true,
}: {
  contact: ContactSettings;
  isDemo?: boolean;
}) {
  const footerRef = useRef<HTMLElement | null>(null);
  const [spot, setSpot] = useState({ x: 50, y: 80 });
  const year = new Date().getFullYear();

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".footer-wordmark",
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: "expo.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  function handlePointerMove(e: React.MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y });
  }

  return (
    <footer
      ref={footerRef}
      onMouseMove={handlePointerMove}
      className="relative overflow-hidden border-t border-[#262626] bg-[#080808]"
    >
      {/* Subtle racing-red spotlight aura */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30 transition-opacity duration-500"
        style={{
          background: `radial-gradient(600px circle at ${spot.x}% ${spot.y}%, rgba(225,6,0,0.12), transparent 65%)`,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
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
                    className="group relative inline-block text-sm text-[#A1A1AA] transition-colors hover:text-[#F5F5F5]"
                  >
                    {link.label}
                    <span className="absolute right-0 -bottom-0.5 left-0 h-px origin-left scale-x-0 bg-[#E10600] transition-transform duration-200 group-hover:scale-x-100" />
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
              {[
                { label: "Instagram", href: contact.socials.instagram },
                { label: "YouTube", href: contact.socials.youtube },
                { label: "LinkedIn", href: contact.socials.linkedin },
              ]
                .filter((s) => Boolean(s.href))
                .map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-[#A1A1AA] transition-colors hover:text-[#F5F5F5]"
                    >
                      {s.label} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </li>
                ))}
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

        {/* Oversized animated editorial wordmark */}
        <div
          className="footer-wordmark mt-14 overflow-hidden border-t border-[#1C1C20] pt-8 select-none"
          aria-hidden="true"
        >
          <p className="font-display text-[clamp(3.6rem,15vw,13rem)] font-extrabold uppercase leading-[0.82] tracking-[-0.03em] text-white/[0.045]">
            {contact.organization_name}
          </p>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[#262626] pt-6 text-xs text-[#71717A] sm:flex-row sm:items-center">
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
