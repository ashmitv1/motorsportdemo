"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Driver } from "@/types/database";
import { getMediaUrl } from "@/lib/utils/slug";
import { cn } from "@/lib/utils/cn";

/**
 * Interactive 3D perspective driver carousel inspired by Vengeance UI's
 * Perspective Carousel (MIT), built purely with CSS 3D transforms & keyboard
 * controls — zero Framer Motion dependency.
 */
export function PerspectiveDriverCarousel({ drivers }: { drivers: Driver[] }) {
  const [active, setActive] = useState(0);
  const count = drivers.length;

  if (count === 0) return null;

  const prev = () => setActive((i) => (i - 1 + count) % count);
  const next = () => setActive((i) => (i + 1) % count);

  const activeDriver = drivers[active]!;

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  }

  return (
    <div
      className="mt-12 focus-visible:outline-none"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Featured drivers perspective carousel"
    >
      {/* Desktop Perspective Stage */}
      <div className="hidden items-center gap-6 lg:grid lg:grid-cols-12">
        {/* Stacked / angled cards */}
        <div
          className="relative flex h-[470px] items-center justify-center lg:col-span-7"
          style={{ perspective: "1400px" }}
        >
          {drivers.map((driver, idx) => {
            let offset = idx - active;
            if (offset > count / 2) offset -= count;
            if (offset < -count / 2) offset += count;
            const abs = Math.abs(offset);
            const isCurrent = offset === 0;
            const visible = abs <= 1;

            return (
              <button
                key={driver.id}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`Select driver ${driver.name}`}
                style={{
                  transform: `translateX(${offset * 195}px) translateZ(${-abs * 140}px) rotateY(${-offset * 20}deg) scale(${isCurrent ? 1 : 0.84})`,
                  zIndex: 20 - abs,
                  opacity: visible ? (isCurrent ? 1 : 0.5) : 0,
                  pointerEvents: visible ? "auto" : "none",
                }}
                className={cn(
                  "absolute h-[440px] w-[320px] cursor-pointer overflow-hidden border bg-[#121212] text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isCurrent
                    ? "border-[#E10600] shadow-[0_24px_80px_rgba(225,6,0,0.18)]"
                    : "border-[#262626]"
                )}
              >
                <img
                  src={getMediaUrl(driver.photo_path)}
                  alt={`${driver.name} — ${driver.category}`}
                  className="h-full w-full object-cover object-top"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-transparent" />
                {driver.stats.car_number ? (
                  <span
                    className={cn(
                      "absolute top-4 right-4 font-display text-6xl font-extrabold leading-none tabular-nums transition-colors",
                      isCurrent ? "text-[#E10600]" : "text-white/25"
                    )}
                  >
                    {driver.stats.car_number}
                  </span>
                ) : null}
                <div className="absolute right-0 bottom-0 left-0 p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                    {driver.category}
                  </p>
                  <p className="mt-1 font-display text-3xl font-extrabold uppercase leading-none text-[#F5F5F5]">
                    {driver.name}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Driver Detail Panel */}
        <div className="border border-[#262626] bg-[#121212] p-8 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
              {activeDriver.category}
            </span>
            <span className="font-display text-2xl font-extrabold tabular-nums text-[#71717A]">
              {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
          </div>

          <h3 className="mt-4 font-display text-5xl font-extrabold uppercase leading-[0.88] text-[#F5F5F5]">
            {activeDriver.name}
          </h3>
          {activeDriver.team ? (
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
              {activeDriver.team}
            </p>
          ) : null}

          <p className="mt-5 line-clamp-3 text-sm leading-relaxed text-[#D4D4D8]">
            {activeDriver.career_summary || activeDriver.biography}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3 border-y border-[#262626] py-5">
            <div>
              <p className="font-display text-3xl font-extrabold tabular-nums text-[#F5F5F5]">
                {activeDriver.stats.starts ?? 0}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
                Starts
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-extrabold tabular-nums text-[#E10600]">
                {activeDriver.stats.wins ?? 0}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
                Wins
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-extrabold tabular-nums text-[#F5F5F5]">
                {activeDriver.stats.podiums ?? 0}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
                Podiums
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-4">
            <Link
              href={`/drivers/${activeDriver.slug}`}
              className="group inline-flex items-center gap-2 bg-[#E10600] px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#FF241D]"
            >
              Full Profile
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous driver"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#262626] bg-[#080808] text-[#F5F5F5] transition-colors hover:border-[#E10600]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next driver"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#262626] bg-[#080808] text-[#F5F5F5] transition-colors hover:border-[#E10600]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Grid Fallback */}
      <div className="grid gap-5 sm:grid-cols-2 lg:hidden">
        {drivers.map((driver) => (
          <Link
            key={driver.id}
            href={`/drivers/${driver.slug}`}
            className="group relative overflow-hidden border border-[#262626] bg-[#121212]"
          >
            <div className="relative aspect-[3/4]">
              <img
                src={getMediaUrl(driver.photo_path)}
                alt={`${driver.name} — ${driver.category}`}
                className="h-full w-full object-cover object-top"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/20 to-transparent" />
              <div className="absolute right-0 bottom-0 left-0 p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
                  {driver.category}
                </p>
                <h3 className="mt-1 font-display text-3xl font-extrabold uppercase text-[#F5F5F5]">
                  {driver.name}
                </h3>
                <p className="mt-2 text-xs tabular-nums text-[#A1A1AA]">
                  {driver.stats.wins ?? 0} Wins · {driver.stats.podiums ?? 0} Podiums
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
