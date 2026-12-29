"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Calendar, Pause, Play, Sparkles } from "lucide-react";
import { Hero3DLayer } from "@/components/three/hero-3d-layer";
import { StaggerText } from "@/components/animations/stagger-text";
import { SpeedLines } from "@/components/animations/speed-lines";
import { CornerButton } from "@/components/vengeance/corner-button";
import { LinkButton } from "@/components/ui/button";
import { motionConfig } from "@/config/motion";

const REEL_FRAMES = [
  "/images/track-action-1.jpg",
  "/images/track-action-2.jpg",
  "/images/pit-stop.jpg",
];

export function CinematicHero({
  organizationName,
  tagline,
}: {
  organizationName: string;
  tagline: string;
}) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [heroMode, setHeroMode] = useState<"3d" | "reel">("3d");
  const [reelPlaying, setReelPlaying] = useState(true);
  const [reelIdx, setReelIdx] = useState(0);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-stagger",
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: motionConfig.duration.reveal,
          delay: 0.16,
          stagger: motionConfig.stagger.normal,
          ease: motionConfig.ease.snappy,
          clearProps: "transform,opacity",
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (heroMode !== "reel" || !reelPlaying) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setReelIdx((i) => (i + 1) % REEL_FRAMES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [heroMode, reelPlaying]);

  const bgImage =
    heroMode === "reel" ? REEL_FRAMES[reelIdx] || "/images/hero-car.jpg" : "/images/hero-car.jpg";

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[100svh] items-end overflow-hidden bg-[#080808] pt-24 pb-14 sm:pb-20 lg:items-center"
    >
      {/* Primary Background: NEVER runs WebGL and Motion Reel simultaneously */}
      <div className="absolute inset-0 z-0">
        <img
          key={bgImage}
          src={bgImage}
          alt="Matte black prototype race car on wet dark asphalt under dramatic rim lighting"
          className={`h-full w-full object-cover object-[70%_center] transition-all duration-[1800ms] ease-out ${
            heroMode === "reel" && reelPlaying
              ? "scale-105 opacity-70"
              : "scale-100 opacity-85"
          }`}
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/78 to-[#080808]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/60" />
      </div>

      {/* Subtle architectural telemetry lines + CSS speed streaks */}
      <div
        className="bg-telemetry-grid pointer-events-none absolute inset-0 z-[1] opacity-30"
        aria-hidden="true"
      />
      <SpeedLines className="z-[1] opacity-70" />

      {/* 3D R3F layer active ONLY in "3d" mode */}
      {heroMode === "3d" ? <Hero3DLayer /> : null}

      {/* Foreground editorial copy */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl">
          <div className="hero-stagger mb-5 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.26em] text-[#F5F5F5]">
            <span className="h-[2px] w-10 bg-[#E10600]" aria-hidden="true" />
            <span>{organizationName} · 2027 Season Platform</span>
          </div>

          <StaggerText
            as="h1"
            text="Built For The Limit"
            highlightLastWord
            immediate
            className="font-display text-[clamp(3.6rem,11vw,8.5rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.02em] text-[#F5F5F5]"
          />

          <p className="hero-stagger mt-6 max-w-xl text-base leading-relaxed text-[#D4D4D8] sm:text-lg">
            {tagline} Championship open-wheel racing, GT3 twilight endurance, driver academy
            programmes and commercial motorsport partnerships.
          </p>

          <div className="hero-stagger mt-9 flex flex-wrap items-center gap-4">
            <CornerButton href="/calendar">
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                2027 Calendar
              </span>
            </CornerButton>
            <LinkButton href="/drivers" variant="outline" size="lg">
              Meet the Drivers
            </LinkButton>
          </div>

          {/* F1-inspired user-controlled visual mode switcher (no autoplay audio, single active engine) */}
          <div className="hero-stagger mt-9 flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Hero visual mode"
              className="inline-flex border border-[#262626] bg-[#080808]/85 p-1 backdrop-blur-sm"
            >
              <button
                type="button"
                onClick={() => setHeroMode("3d")}
                aria-pressed={heroMode === "3d"}
                className={`inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors ${
                  heroMode === "3d"
                    ? "bg-[#E10600] text-white"
                    : "text-[#A1A1AA] hover:text-[#F5F5F5]"
                }`}
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                3D Telemetry
              </button>
              <button
                type="button"
                onClick={() => {
                  setHeroMode("reel");
                  setReelPlaying(true);
                }}
                aria-pressed={heroMode === "reel"}
                className={`inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors ${
                  heroMode === "reel"
                    ? "bg-[#E10600] text-white"
                    : "text-[#A1A1AA] hover:text-[#F5F5F5]"
                }`}
              >
                <Play className="h-3 w-3" aria-hidden="true" />
                Cinema Reel
              </button>
            </div>

            {heroMode === "reel" ? (
              <button
                type="button"
                onClick={() => setReelPlaying((p) => !p)}
                aria-label={reelPlaying ? "Pause cinema reel" : "Play cinema reel"}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#262626] bg-[#080808]/85 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5F5F5] hover:border-[#E10600]"
              >
                {reelPlaying ? (
                  <>
                    <Pause className="h-3 w-3 text-[#E10600]" aria-hidden="true" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 text-[#E10600]" aria-hidden="true" />
                    Play
                  </>
                )}
              </button>
            ) : null}
          </div>

          {/* Quick telemetry bar */}
          <div className="hero-stagger mt-10 grid max-w-xl grid-cols-3 gap-6 border-t border-[#262626]/90 pt-6">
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
