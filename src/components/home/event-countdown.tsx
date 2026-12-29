"use client";

import { useEffect, useState } from "react";
import { getCountdownParts, type CountdownParts } from "@/lib/utils/dates";

export function EventCountdown({ targetIso }: { targetIso: string }) {
  const [parts, setParts] = useState<CountdownParts | null>(null);

  useEffect(() => {
    const update = () => setParts(getCountdownParts(targetIso));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  if (!parts) {
    return (
      <div className="grid grid-cols-4 gap-3 sm:gap-4" aria-label="Loading countdown">
        {["Days", "Hours", "Mins", "Secs"].map((label) => (
          <div key={label} className="border border-[#262626] bg-[#080808]/80 px-3 py-4 text-center">
            <div className="font-display text-3xl font-extrabold tabular-nums text-[#52525B] sm:text-4xl">
              --
            </div>
            <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#71717A]">
              {label}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (parts.isPast) {
    return (
      <div className="border border-[#E10600]/40 bg-[#E10600]/10 px-5 py-4 text-xs font-bold uppercase tracking-[0.2em] text-[#FF8A86]">
        Event Window Underway or Completed
      </div>
    );
  }

  const units = [
    { value: String(parts.days).padStart(2, "0"), label: "Days" },
    { value: String(parts.hours).padStart(2, "0"), label: "Hours" },
    { value: String(parts.minutes).padStart(2, "0"), label: "Mins" },
    { value: String(parts.seconds).padStart(2, "0"), label: "Secs" },
  ];

  return (
    <div
      className="grid grid-cols-4 gap-2.5 sm:gap-4"
      role="timer"
      aria-live="off"
      aria-label="Countdown to next published event"
    >
      {units.map((u) => (
        <div
          key={u.label}
          className="relative overflow-hidden border border-[#262626] bg-[#080808]/90 px-2 py-4 text-center sm:px-4 sm:py-5"
        >
          <span
            className="absolute top-0 right-0 left-0 h-[2px] bg-[#E10600]/80"
            aria-hidden="true"
          />
          <div className="font-display text-3xl font-extrabold leading-none tabular-nums text-[#F5F5F5] sm:text-5xl">
            {u.value}
          </div>
          <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#A1A1AA]">
            {u.label}
          </div>
        </div>
      ))}
    </div>
  );
}
