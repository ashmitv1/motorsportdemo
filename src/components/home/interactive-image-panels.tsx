"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface PanelItem {
  index: string;
  label: string;
  shortTitle: string;
  title: string;
  description: string;
  href: string;
  image: string;
  alt: string;
}

const PANELS: PanelItem[] = [
  {
    index: "01",
    label: "Competition",
    shortTitle: "Championships",
    title: "Championships",
    description:
      "Multi-class open-wheel sprint weekends and floodlit GT3 endurance rounds across India.",
    href: "/calendar?type=championship",
    image: "/images/track-action-2.jpg",
    alt: "Two dark carbon formula cars battling through an apex at twilight",
  },
  {
    index: "02",
    label: "The Grid",
    shortTitle: "Drivers",
    title: "Driver Profiles",
    description:
      "Explore career statistics, biographies, podium histories and race classifications.",
    href: "/drivers",
    image: "/images/driver-1.jpg",
    alt: "Studio portrait of lead racing driver holding matte black helmet",
  },
  {
    index: "03",
    label: "Academy",
    shortTitle: "Training",
    title: "Training Programmes",
    description:
      "Wet-weather coaching camps, telemetry debriefs and junior karting talent evaluations.",
    href: "/calendar?type=training",
    image: "/images/training-session.jpg",
    alt: "Driver receiving pit lane coaching notes at dawn",
  },
  {
    index: "04",
    label: "Archive",
    shortTitle: "Media",
    title: "Motorsport Media",
    description:
      "Categorised paddock photography, night pit stops and curated video highlights.",
    href: "/media",
    image: "/images/pit-stop.jpg",
    alt: "Crew servicing a carbon GT3 race car during a night pit stop",
  },
];

/**
 * Independently recreated F1-inspired expandable image panels.
 * Desktop: hover/focus smoothly expands active panel & compresses siblings.
 * Mobile: vertically stacked tappable cards with all labels visible.
 */
export function InteractiveImagePanels() {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  return (
    <section
      aria-label="Explore motorsport pillars"
      className="border-t border-[#262626] bg-[#080808] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#262626] pb-5">
          <div>
            <div className="mb-2 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.24em]">
              <span className="tabular-nums text-[#E10600]">01</span>
              <span className="h-px w-8 bg-[#E10600]" aria-hidden="true" />
              <span className="text-[#A1A1AA]">Interactive Showcase</span>
            </div>
            <h2 className="font-display text-[clamp(2.2rem,4.6vw,3.75rem)] font-extrabold uppercase leading-[0.92] text-[#F5F5F5]">
              Four Pillars Of Racing
            </h2>
          </div>
          <p className="hidden text-xs uppercase tracking-[0.18em] text-[#71717A] lg:block">
            Hover or focus a panel to expand
          </p>
        </div>

        {/* Desktop Flex Accordion Panels */}
        <div className="hidden h-[480px] gap-2.5 lg:flex">
          {PANELS.map((panel, idx) => {
            const isActive = activeIndex === idx;
            return (
              <Link
                key={panel.title}
                href={panel.href}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                className={cn(
                  "group relative flex min-w-0 flex-col justify-between overflow-hidden border bg-[#121212] transition-[flex-grow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none",
                  isActive
                    ? "flex-[3.4] border-[#E10600]"
                    : "flex-[1] border-[#262626] hover:border-[#52525B]"
                )}
              >
                <img
                  src={panel.image}
                  alt={panel.alt}
                  className={cn(
                    "absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out",
                    panel.index === "02" ? "object-top" : "object-center",
                    isActive ? "scale-105 opacity-75" : "scale-100 opacity-38 grayscale-[35%]"
                  )}
                  loading="lazy"
                />
                <div
                  className={cn(
                    "absolute inset-0 transition-opacity duration-500",
                    isActive
                      ? "bg-gradient-to-t from-[#080808] via-[#080808]/40 to-[#080808]/40"
                      : "bg-[#080808]/60"
                  )}
                />

                {/* Top red active bar */}
                <span
                  className={cn(
                    "absolute top-0 right-0 left-0 h-[3px] origin-left bg-[#E10600] transition-transform duration-500",
                    isActive ? "scale-x-100" : "scale-x-0"
                  )}
                  aria-hidden="true"
                />

                {/* Header */}
                <div className="relative z-10 flex items-center justify-between p-6">
                  <span className="font-display text-3xl font-extrabold tabular-nums text-[#E10600]">
                    {panel.index}
                  </span>
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center border border-white/20 bg-[#080808]/70 text-[#F5F5F5] transition-all duration-300",
                      isActive
                        ? "translate-x-0 translate-y-0 border-[#E10600] bg-[#E10600] opacity-100"
                        : "-translate-x-1 translate-y-1 opacity-0"
                    )}
                  >
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                {/* Bottom content */}
                <div className="relative z-10 p-6">
                  {isActive ? (
                    <div className="max-w-md transition-opacity duration-300">
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
                        {panel.label}
                      </p>
                      <h3 className="mt-1.5 font-display text-5xl font-extrabold uppercase leading-[0.9] text-[#F5F5F5]">
                        {panel.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">
                        {panel.description}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F5F5F5]">
                        Explore Section
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#E10600]" aria-hidden="true" />
                      </span>
                    </div>
                  ) : (
                    <div className="flex h-full items-end">
                      <h3 className="truncate font-display text-2xl font-extrabold uppercase tracking-wider text-[#F5F5F5]">
                        {panel.shortTitle}
                      </h3>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Mobile & Tablet Stacked Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
          {PANELS.map((panel) => (
            <Link
              key={panel.title}
              href={panel.href}
              className="group relative flex min-h-[220px] flex-col justify-between overflow-hidden border border-[#262626] bg-[#121212] p-5 active:border-[#E10600]"
            >
              <img
                src={panel.image}
                alt={panel.alt}
                className={cn(
                  "absolute inset-0 h-full w-full object-cover opacity-55",
                  panel.index === "02" ? "object-top" : "object-center"
                )}
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/55 to-[#080808]/35" />
              <div className="relative z-10 flex items-center justify-between">
                <span className="font-display text-2xl font-extrabold tabular-nums text-[#E10600]">
                  {panel.index}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#F5F5F5]" aria-hidden="true" />
              </div>
              <div className="relative z-10">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                  {panel.label}
                </p>
                <h3 className="mt-1 font-display text-3xl font-extrabold uppercase text-[#F5F5F5]">
                  {panel.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#D4D4D8]">
                  {panel.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
