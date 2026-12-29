"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowRight, Calendar } from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { Hero3DLayer } from "@/components/three/hero-3d-layer";

export function CinematicHero({
  organizationName,
  tagline,
}: {
  organizationName: string;
  tagline: string;
}) {
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-stagger",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[100svh] items-end overflow-hidden bg-[#080808] pt-24 pb-14 sm:pb-20 lg:items-center"
    >
      {/* Static cinematic fallback / primary LCP background image */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/hero-car.jpg"
          alt="Matte black prototype race car on wet dark asphalt under dramatic rim lighting"
          className="h-full w-full object-cover object-[70%_center] opacity-85"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/78 to-[#080808]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/60" />
      </div>

      {/* Subtle architectural telemetry lines */}
      <div
        className="bg-telemetry-grid pointer-events-none absolute inset-0 z-[1] opacity-35"
        aria-hidden="true"
      />

      {/* Lazy-loaded R3F 3D interactive layer with automatic fallback */}
      <Hero3DLayer />

      {/* Foreground editorial copy */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl">
          <div className="hero-stagger mb-5 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.26em] text-[#F5F5F5]">
            <span className="h-[2px] w-10 bg-[#E10600]" aria-hidden="true" />
            <span>{organizationName} · 2027 Season Platform</span>
          </div>

          <h1 className="hero-stagger font-display text-[clamp(3.6rem,11vw,8.25rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.02em] text-[#F5F5F5]">
            Built For
            <br />
            The <span className="text-[#E10600]">Limit</span>
          </h1>

          <p className="hero-stagger mt-6 max-w-xl text-base leading-relaxed text-[#D4D4D8] sm:text-lg">
            {tagline} Championship open-wheel racing, GT3 twilight endurance, driver academy
            programmes and commercial motorsport partnerships.
          </p>

          <div className="hero-stagger mt-9 flex flex-wrap items-center gap-4">
            <LinkButton href="/calendar" size="lg">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              2027 Calendar
            </LinkButton>
            <LinkButton href="/drivers" variant="outline" size="lg">
              Meet the Drivers
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          </div>

          {/* Quick telemetry bar */}
          <div className="hero-stagger mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-[#262626]/90 pt-6">
            <div>
              <p className="font-display text-3xl font-extrabold tabular-nums text-[#F5F5F5] sm:text-4xl">
                04
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
                Racing Classes
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-extrabold tabular-nums text-[#F5F5F5] sm:text-4xl">
                IST
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
                Asia/Kolkata Sync
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-extrabold tabular-nums text-[#E10600] sm:text-4xl">
                CMS
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
                Live Managed
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom scroll line indicator */}
      <div
        className="pointer-events-none absolute right-8 bottom-8 z-10 hidden flex-col items-center gap-3 md:flex"
        aria-hidden="true"
      >
        <span className="[writing-mode:vertical-rl] text-[10px] font-bold uppercase tracking-[0.26em] text-[#A1A1AA]">
          Scroll
        </span>
        <span className="h-14 w-px bg-gradient-to-b from-[#E10600] to-transparent" />
      </div>
    </section>
  );
}
