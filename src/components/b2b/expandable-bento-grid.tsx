"use client";

import { useState } from "react";
import { Award, Briefcase, Camera, Flag, GraduationCap, Megaphone, Plus } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const TRACKS = [
  {
    id: "brand",
    icon: "award",
    title: "Brand Sponsorship",
    summary: "Primary livery, race-suit and paddock branding built for sustained exposure.",
    detail:
      "Includes race-car decal allocation, driver helmet placement, press-backdrop prominence, media-day photo rights and season-end impact summaries.",
  },
  {
    id: "championship",
    icon: "flag",
    title: "Championship Partnerships",
    summary: "Title or presenting rights linked to marquee sprint and endurance rounds.",
    detail:
      "Full event naming integration, podium presentation access, start-grid brand moments and dedicated editorial coverage inside the website CMS.",
  },
  {
    id: "corporate",
    icon: "briefcase",
    title: "Corporate Collaborations",
    summary: "Executive hospitality suites and track-day client engagement programmes.",
    detail:
      "Curated pit-garage tours, race-engineer briefings, simulator sessions and private viewing lounges for enterprise partners and leadership guests.",
  },
  {
    id: "marketing",
    icon: "megaphone",
    title: "Motorsport Marketing",
    summary: "Performance-driven launch campaigns powered by authentic racing assets.",
    detail:
      "Co-created product launch shoots, social reel campaigns, show-car static appearances and experiential brand activations.",
  },
  {
    id: "media",
    icon: "camera",
    title: "Media Partnerships",
    summary: "Accredited storytelling, documentary access and editorial collaborations.",
    detail:
      "Behind-the-scenes race weekend access, interview windows with drivers/engineers and licensed digital asset distribution.",
  },
  {
    id: "training",
    icon: "graduation",
    title: "Training Partnerships",
    summary: "Sponsor emerging talent scholarships and structured driver academy clinics.",
    detail:
      "Support junior karting evaluations, wet-weather coaching camps and technical engineering internships under a co-branded academy banner.",
  },
] as const;

const iconMap = {
  award: Award,
  flag: Flag,
  briefcase: Briefcase,
  megaphone: Megaphone,
  camera: Camera,
  graduation: GraduationCap,
};

/**
 * Expandable Bento Grid for commercial partnerships (Vengeance UI MIT concept).
 * Click or press Enter/Space to inspect full collaboration scope.
 */
export function ExpandableBentoGrid() {
  const [expandedId, setExpandedId] = useState<string>("brand");

  return (
    <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {TRACKS.map((item) => {
        const Icon = iconMap[item.icon];
        const isOpen = expandedId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setExpandedId(isOpen ? "" : item.id)}
            aria-expanded={isOpen}
            className={cn(
              "group flex cursor-pointer flex-col border p-7 text-left transition-all duration-300",
              isOpen
                ? "border-[#E10600] bg-[#161618]"
                : "border-[#262626] bg-[#080808] hover:border-[#52525B]"
            )}
          >
            <div className="flex w-full items-center justify-between">
              <div
                className={cn(
                  "flex h-11 w-11 items-center justify-center border transition-colors",
                  isOpen
                    ? "border-[#E10600] bg-[#E10600] text-white"
                    : "border-[#262626] bg-[#121212] text-[#E10600]"
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <Plus
                className={cn(
                  "h-4 w-4 text-[#71717A] transition-transform duration-300",
                  isOpen && "rotate-45 text-[#E10600]"
                )}
                aria-hidden="true"
              />
            </div>

            <h3 className="mt-5 font-display text-2xl font-bold uppercase text-[#F5F5F5]">
              {item.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{item.summary}</p>

            {isOpen ? (
              <p className="mt-4 border-t border-[#262626] pt-4 text-xs leading-relaxed text-[#F5F5F5]">
                {item.detail}
              </p>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
