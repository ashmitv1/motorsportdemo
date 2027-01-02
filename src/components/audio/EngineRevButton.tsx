"use client";

import { useEffect, useState } from "react";
import { Gauge } from "lucide-react";

interface EngineRevButtonProps {
  onRevChange: (revving: boolean) => void;
  disabled?: boolean;
}

/**
 * Press-and-hold "REV THE ENGINE" button supporting mouse, touch and keyboard.
 * Includes full cancel/leave/blur cleanup to prevent stuck throttle on mobile.
 */
export function EngineRevButton({
  onRevChange,
  disabled = false,
}: EngineRevButtonProps) {
  const [holding, setHolding] = useState(false);

  const start = () => {
    if (disabled) return;
    setHolding(true);
    onRevChange(true);
  };

  const stop = () => {
    setHolding(false);
    onRevChange(false);
  };

  useEffect(() => {
    const onWindowRelease = () => {
      if (holding) stop();
    };
    window.addEventListener("pointerup", onWindowRelease);
    window.addEventListener("pointercancel", onWindowRelease);
    window.addEventListener("blur", onWindowRelease);
    return () => {
      window.removeEventListener("pointerup", onWindowRelease);
      window.removeEventListener("pointercancel", onWindowRelease);
      window.removeEventListener("blur", onWindowRelease);
    };
  });

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        start();
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          stop();
        }
      }}
      aria-pressed={holding}
      className={`inline-flex cursor-pointer touch-none select-none items-center gap-2 border px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
        holding
          ? "border-[#E10600] bg-[#E10600] text-white shadow-[0_0_24px_rgba(225,6,0,0.45)]"
          : "border-[#3A3A40] bg-[#080808]/90 text-[#F5F5F5] hover:border-[#E10600]"
      }`}
    >
      <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
      {holding ? "Revving..." : "Rev The Engine"}
    </button>
  );
}
