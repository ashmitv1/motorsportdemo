"use client";

import { useEffect, useState } from "react";
import type { CarSimulationSnapshot } from "@/hooks/useCarSimulation";

interface HudReadout {
  rpm: number;
  speed: number;
  gear: number;
  engineState: CarSimulationSnapshot["engineState"];
  shiftFlash: number;
}

const TOTAL_LEDS = 12;

/**
 * Minimal motorsport-inspired simulated telemetry overlay.
 * Polls simulation ref at ~12 fps so the 3D scene stays locked at 60 fps.
 */
export function RacingHUD({
  simRef,
  audioMuted,
}: {
  simRef: React.MutableRefObject<CarSimulationSnapshot>;
  audioMuted: boolean;
}) {
  const [readout, setReadout] = useState<HudReadout>({
    rpm: 0,
    speed: 0,
    gear: 0,
    engineState: "off",
    shiftFlash: 0,
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      const s = simRef.current;
      setReadout({
        rpm: Math.round(s.rpm),
        speed: Math.round(s.speedKmh),
        gear: s.gear,
        engineState: s.engineState,
        shiftFlash: s.shiftFlash,
      });
    }, 80);
    return () => window.clearInterval(id);
  }, [simRef]);

  const rpmRatio = Math.min(1, readout.rpm / 15000);
  const litLeds = Math.round(rpmRatio * TOTAL_LEDS);
  const statusLabel =
    readout.engineState === "off"
      ? "STANDBY"
      : readout.engineState === "starting"
      ? "IGNITION"
      : readout.engineState === "idle"
      ? "IDLE"
      : "ACTIVE";

  return (
    <div
      className="w-full max-w-[280px] border border-[#262626]/90 bg-[#080808]/82 p-4 backdrop-blur-md"
      aria-label="Simulated racing telemetry readout"
    >
      <div className="mb-3 flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.22em]">
        <span className="text-[#A1A1AA]">Simulated Telemetry</span>
        <span
          className={
            readout.engineState === "off"
              ? "text-[#71717A]"
              : readout.engineState === "starting"
              ? "text-amber-400"
              : "text-[#E10600]"
          }
        >
          ● {statusLabel}
        </span>
      </div>

      {/* Animated F1 Shift Lights */}
      <div className="mb-4 grid grid-cols-12 gap-1" aria-hidden="true">
        {Array.from({ length: TOTAL_LEDS }).map((_, idx) => {
          const isLit = idx < litLeds || readout.shiftFlash > 0.35;
          const colorClass =
            idx < 4
              ? "bg-emerald-400"
              : idx < 8
              ? "bg-amber-400"
              : "bg-[#E10600]";
          return (
            <span
              key={idx}
              className={`h-1.5 w-full transition-opacity duration-75 ${
                isLit ? `${colorClass} opacity-100` : "bg-[#262626] opacity-70"
              }`}
            />
          );
        })}
      </div>

      {/* Numeric Readouts */}
      <div className="grid grid-cols-3 gap-3 text-left">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
            RPM
          </p>
          <p className="mt-0.5 font-display text-xl font-extrabold tabular-nums leading-none text-[#F5F5F5]">
            {readout.rpm.toLocaleString("en-IN")}
          </p>
        </div>
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
            KM/H
          </p>
          <p className="mt-0.5 font-display text-xl font-extrabold tabular-nums leading-none text-[#F5F5F5]">
            {String(readout.speed).padStart(3, "0")}
          </p>
        </div>
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
            GEAR
          </p>
          <p className="mt-0.5 font-display text-xl font-extrabold tabular-nums leading-none text-[#E10600]">
            {readout.gear === 0 ? "N" : String(readout.gear).padStart(2, "0")}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-[#1E1E22] pt-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#71717A]">
        <span>Sound</span>
        <span className={audioMuted ? "text-[#71717A]" : "text-emerald-400"}>
          {audioMuted ? "Muted" : "Live Synth"}
        </span>
      </div>
    </div>
  );
}
