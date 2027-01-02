"use client";

import { Volume2, VolumeX } from "lucide-react";

interface EngineSoundControlsProps {
  muted: boolean;
  volume: number;
  onToggleMute: () => void;
  onVolumeChange: (val: number) => void;
}

export function EngineSoundControls({
  muted,
  volume,
  onToggleMute,
  onVolumeChange,
}: EngineSoundControlsProps) {
  return (
    <div className="inline-flex items-center gap-2 border border-[#262626] bg-[#080808]/90 px-3 py-1.5 backdrop-blur-sm">
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? "Unmute engine sound" : "Mute engine sound"}
        aria-pressed={!muted}
        className="inline-flex cursor-pointer items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5F5F5] transition-colors hover:text-[#E10600]"
      >
        {muted ? (
          <>
            <VolumeX className="h-3.5 w-3.5 text-[#71717A]" aria-hidden="true" />
            <span className="hidden sm:inline">Muted</span>
          </>
        ) : (
          <>
            <Volume2 className="h-3.5 w-3.5 text-[#E10600]" aria-hidden="true" />
            <span className="hidden sm:inline">Audio</span>
          </>
        )}
      </button>

      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={muted ? 0 : volume}
        onChange={(e) => onVolumeChange(Number(e.target.value))}
        aria-label="Engine audio volume"
        className="h-1 w-16 cursor-pointer appearance-none bg-[#262626] accent-[#E10600] sm:w-20"
      />
    </div>
  );
}
