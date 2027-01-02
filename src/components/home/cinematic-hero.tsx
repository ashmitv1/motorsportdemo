"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Calendar } from "lucide-react";
import { StaggerText } from "@/components/animations/stagger-text";
import { SpeedLines } from "@/components/animations/speed-lines";
import { CornerButton } from "@/components/vengeance/corner-button";
import { LinkButton } from "@/components/ui/button";
import { RacingHUD } from "@/components/home/RacingHUD";
import { HeroExperienceControls } from "@/components/home/HeroExperienceControls";
import { useCarSimulation, type EngineState } from "@/hooks/useCarSimulation";
import { useEngineAudio } from "@/hooks/useEngineAudio";
import { useDeviceCapabilities } from "@/hooks/useDeviceCapabilities";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { CameraPresetId } from "@/config/racingExperience";
import { motionConfig } from "@/config/motion";

gsap.registerPlugin(ScrollTrigger);

const FormulaCarExperience = dynamic(
  () => import("@/components/three/FormulaCarExperience"),
  {
    ssr: false,
    loading: () => null,
  }
);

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
  const simulation = useCarSimulation();
  const audio = useEngineAudio();
  const caps = useDeviceCapabilities();
  const reducedMotion = useReducedMotion();

  const [heroMode, setHeroMode] = useState<"3d" | "reel">("3d");
  const [reelPlaying, setReelPlaying] = useState(true);
  const [reelIdx, setReelIdx] = useState(0);
  const [inView, setInView] = useState(true);
  const [mount3D, setMount3D] = useState(false);

  // Mirror discrete UI control states (not continuous RPM!)
  const [engineUiState, setEngineUiState] = useState<EngineState>("off");
  const [isAccelerating, setIsAccelerating] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>("front-three-quarter");
  const [exploreMode, setExploreMode] = useState(false);

  // Defer 3D canvas slightly so hero headline & fallback paint instantly for LCP
  useEffect(() => {
    if (!caps.ready) return;
    if (!caps.webglSupported || reducedMotion) {
      setMount3D(false);
      return;
    }
    const timer = window.setTimeout(() => setMount3D(true), 120);
    return () => window.clearTimeout(timer);
  }, [caps.ready, caps.webglSupported, reducedMotion]);

  // Entrance timeline
  useEffect(() => {
    const el = heroRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-stagger",
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: motionConfig.duration.reveal,
          delay: 0.14,
          stagger: motionConfig.stagger.tight,
          ease: motionConfig.ease.snappy,
          clearProps: "transform,opacity",
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Scroll-driven camera & wheel motion across the hero (never hijacks scroll)
  useEffect(() => {
    const el = heroRef.current;
    if (!el || reducedMotion) return;

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        simulation.setScrollProgress(self.progress);
      },
    });

    return () => st.kill();
  }, [reducedMotion, simulation]);

  // Pause rendering & fade audio when hero leaves viewport
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        setInView(visible);
        audio.setTemporarilyPaused(!visible);
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [audio]);

  // Sync Cinema Reel frames
  useEffect(() => {
    if (heroMode !== "reel" || !reelPlaying || reducedMotion) return;
    const timer = window.setInterval(() => {
      setReelIdx((i) => (i + 1) % REEL_FRAMES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [heroMode, reelPlaying, reducedMotion]);

  // Also step simulation gently when WebGL is disabled so audio/HUD still respond!
  useEffect(() => {
    if (mount3D && heroMode === "3d") return;
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const ev = simulation.step(dt);
      const s = simulation.ref.current;
      audio.updateFromSimulation(s.rpm, s.throttle, s.engineState !== "off");
      if (ev.didShiftUp) audio.triggerShiftPop(1.0);
      if (ev.didShiftDown) audio.triggerShiftPop(0.65);
      if (ev.didLiftPop) audio.triggerShiftPop(0.8);
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [mount3D, heroMode, simulation, audio]);

  const handleStartStopEngine = useCallback(async () => {
    if (simulation.ref.current.engineState === "off") {
      simulation.startEngine();
      setEngineUiState("active");
      await audio.unlockAndStart();
      audio.triggerShiftPop(0.75);
    } else {
      simulation.stopEngine();
      setEngineUiState("off");
      setIsAccelerating(false);
      audio.stopAudio();
    }
  }, [simulation, audio]);

  const handleToggleAccelerate = useCallback(async () => {
    if (!isAccelerating) {
      if (simulation.ref.current.engineState === "off") {
        await audio.unlockAndStart();
        setEngineUiState("active");
      }
      simulation.startAccelerate();
      setIsAccelerating(true);
    } else {
      simulation.stopAccelerate();
      setIsAccelerating(false);
    }
  }, [isAccelerating, simulation, audio]);

  const handleRevChange = useCallback(
    async (revving: boolean) => {
      if (revving && simulation.ref.current.engineState === "off") {
        await audio.unlockAndStart();
        setEngineUiState("active");
      }
      simulation.setRevving(revving);
    },
    [simulation, audio]
  );

  const handleSelectCamera = useCallback(
    (id: CameraPresetId) => {
      simulation.setCameraPreset(id);
      setCameraPreset(id);
      setExploreMode(false);
    },
    [simulation]
  );

  const handleToggleExplore = useCallback(() => {
    setExploreMode((prev) => {
      const next = !prev;
      simulation.setExploreMode(next);
      return next;
    });
  }, [simulation]);

  const show3DCanvas = heroMode === "3d" && mount3D;
  const bgImage =
    heroMode === "reel" ? REEL_FRAMES[reelIdx] || "/images/hero-car.jpg" : "/images/hero-car.jpg";

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[100svh] items-end overflow-hidden bg-[#080808] pt-24 pb-12 sm:pb-16 lg:items-center"
    >
      {/* Static hero fallback (always paints first for LCP & WebGL failure fallback) */}
      <div className="absolute inset-0 z-0">
        <img
          key={bgImage}
          src={bgImage}
          alt="Matte black Formula-style prototype race car on dark wet asphalt"
          className={`h-full w-full object-cover object-[70%_center] transition-all duration-[1600ms] ease-out ${
            heroMode === "reel" && reelPlaying
              ? "scale-105 opacity-72"
              : show3DCanvas
              ? "opacity-0"
              : "scale-100 opacity-85"
          }`}
          fetchPriority="high"
        />
      </div>

      {/* Interactive 3D Formula Racing Car Canvas */}
      {show3DCanvas ? (
        <div className="absolute inset-0 z-[1]">
          <FormulaCarExperience
            simulation={simulation}
            audio={audio}
            active={inView}
            maxDpr={caps.maxDpr}
            isLowEnd={caps.isLowEnd}
            exploreMode={exploreMode}
          />
        </div>
      ) : null}

      {/* Editorial dark readability gradient on left (never blocks Explore Car dragging!) */}
      <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-[#080808]/95 via-[#080808]/68 to-transparent lg:via-[#080808]/45" />
      <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/65" />
      <SpeedLines className="z-[2] opacity-40" />

      {/* Foreground Copy & Interactive Racing Controls */}
      <div className="pointer-events-none relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="pointer-events-auto lg:col-span-8">
            <div className="hero-stagger mb-4 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.26em] text-[#F5F5F5]">
              <span className="h-[2px] w-10 bg-[#E10600]" aria-hidden="true" />
              <span>{organizationName} · Interactive 3D Experience</span>
            </div>

            <StaggerText
              as="h1"
              text="Built For The Limit"
              highlightLastWord
              immediate
              className="font-display text-[clamp(3.3rem,10vw,7.6rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.02em] text-[#F5F5F5]"
            />

            <p className="hero-stagger mt-5 max-w-lg text-sm leading-relaxed text-[#D4D4D8] sm:text-base">
              {tagline} Start the engine, rev to redline, or explore camera angles around our
              interactive Formula racing platform.
            </p>

            {/* Primary CTAs */}
            <div className="hero-stagger mt-7 flex flex-wrap items-center gap-3.5">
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

            {/* Interactive Engine, Audio & Camera Controls */}
            <div className="hero-stagger mt-7">
              <HeroExperienceControls
                engineState={engineUiState}
                isAccelerating={isAccelerating}
                cameraPreset={cameraPreset}
                exploreMode={exploreMode}
                heroMode={heroMode}
                reelPlaying={reelPlaying}
                audioMuted={audio.muted}
                audioVolume={audio.volume}
                onStartStopEngine={handleStartStopEngine}
                onToggleAccelerate={handleToggleAccelerate}
                onRevChange={handleRevChange}
                onSelectCamera={handleSelectCamera}
                onToggleExplore={handleToggleExplore}
                onSelectHeroMode={(mode) => {
                  setHeroMode(mode);
                  if (mode === "reel") {
                    setExploreMode(false);
                    simulation.setExploreMode(false);
                    setReelPlaying(true);
                  }
                }}
                onToggleReelPlay={() => setReelPlaying((p) => !p)}
                onToggleMute={() => void audio.toggleMute()}
                onVolumeChange={audio.setVolume}
              />
            </div>

            {exploreMode ? (
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF8A86]">
                Drag on the 3D scene to orbit · Scroll wheel to zoom · Click Exit Explore to return
              </p>
            ) : null}
          </div>

          {/* Minimal Simulated Telemetry HUD */}
          <div className="hero-stagger pointer-events-auto lg:col-span-4 lg:flex lg:justify-end">
            <RacingHUD simRef={simulation.ref} audioMuted={audio.muted} />
          </div>
        </div>
      </div>

      {/* Bottom scroll line indicator */}
      <div
        className="pointer-events-none absolute right-6 bottom-8 z-10 hidden flex-col items-center gap-3 md:flex"
        aria-hidden="true"
      >
        <span className="[writing-mode:vertical-rl] text-[10px] font-bold uppercase tracking-[0.26em] text-[#A1A1AA]">
          Scroll
        </span>
        <span className="h-12 w-px bg-gradient-to-b from-[#E10600] to-transparent" />
      </div>
    </section>
  );
}
