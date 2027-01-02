"use client";

import { Camera, Compass, Pause, Play, Power, Zap } from "lucide-react";
import {
  CAMERA_PRESETS,
  type CameraPresetId,
} from "@/config/racingExperience";
import { EngineRevButton } from "@/components/audio/EngineRevButton";
import { EngineSoundControls } from "@/components/audio/EngineSoundControls";
import type { EngineState } from "@/hooks/useCarSimulation";

interface HeroExperienceControlsProps {
  engineState: EngineState;
  isAccelerating: boolean;
  cameraPreset: CameraPresetId;
  exploreMode: boolean;
  heroMode: "3d" | "reel";
  reelPlaying: boolean;
  audioMuted: boolean;
  audioVolume: number;
  onStartStopEngine: () => void;
  onToggleAccelerate: () => void;
  onRevChange: (revving: boolean) => void;
  onSelectCamera: (id: CameraPresetId) => void;
  onToggleExplore: () => void;
  onSelectHeroMode: (mode: "3d" | "reel") => void;
  onToggleReelPlay: () => void;
  onToggleMute: () => void;
  onVolumeChange: (val: number) => void;
}

export function HeroExperienceControls({
  engineState,
  isAccelerating,
  cameraPreset,
  exploreMode,
  heroMode,
  reelPlaying,
  audioMuted,
  audioVolume,
  onStartStopEngine,
  onToggleAccelerate,
  onRevChange,
  onSelectCamera,
  onToggleExplore,
  onSelectHeroMode,
  onToggleReelPlay,
  onToggleMute,
  onVolumeChange,
}: HeroExperienceControlsProps) {
  const isRunning = engineState !== "off";

  return (
    <div className="space-y-3">
      {/* Row 1: Engine Ignition, Acceleration, Rev & Sound */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onStartStopEngine}
          aria-pressed={isRunning}
          className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors ${
            isRunning
              ? "border-[#E10600] bg-[#E10600]/20 text-[#FF8A86] hover:bg-[#E10600] hover:text-white"
              : "border-[#E10600] bg-[#E10600] text-white hover:bg-[#FF241D]"
          }`}
        >
          <Power className="h-3.5 w-3.5" aria-hidden="true" />
          {isRunning ? "Stop Engine" : "Start Engine"}
        </button>

        <button
          type="button"
          onClick={onToggleAccelerate}
          aria-pressed={isAccelerating}
          className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors ${
            isAccelerating
              ? "border-amber-400 bg-amber-400/20 text-amber-200"
              : "border-[#3A3A40] bg-[#080808]/90 text-[#F5F5F5] hover:border-[#F5F5F5]"
          }`}
        >
          <Zap className="h-3.5 w-3.5 text-[#E10600]" aria-hidden="true" />
          {isAccelerating ? "Coast Down" : "Accelerate"}
        </button>

        <EngineRevButton onRevChange={onRevChange} />

        <EngineSoundControls
          muted={audioMuted}
          volume={audioVolume}
          onToggleMute={onToggleMute}
          onVolumeChange={onVolumeChange}
        />
      </div>

      {/* Row 2: View Mode + Camera Presets + Explore Car */}
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="Hero display mode"
          className="inline-flex border border-[#262626] bg-[#080808]/85 p-0.5"
        >
          <button
            type="button"
            onClick={() => onSelectHeroMode("3d")}
            className={`cursor-pointer px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] ${
              heroMode === "3d"
                ? "bg-[#F5F5F5] text-[#080808]"
                : "text-[#A1A1AA] hover:text-[#F5F5F5]"
            }`}
          >
            3D Car
          </button>
          <button
            type="button"
            onClick={() => onSelectHeroMode("reel")}
            className={`cursor-pointer px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] ${
              heroMode === "reel"
                ? "bg-[#F5F5F5] text-[#080808]"
                : "text-[#A1A1AA] hover:text-[#F5F5F5]"
            }`}
          >
            Cinema Reel
          </button>
        </div>

        {heroMode === "reel" ? (
          <button
            type="button"
            onClick={onToggleReelPlay}
            aria-label={reelPlaying ? "Pause cinema reel" : "Play cinema reel"}
            className="inline-flex cursor-pointer items-center gap-1 border border-[#262626] bg-[#080808]/85 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5F5F5] hover:border-[#E10600]"
          >
            {reelPlaying ? <Pause className="h-3 w-3 text-[#E10600]" /> : <Play className="h-3 w-3 text-[#E10600]" />}
            {reelPlaying ? "Pause" : "Play"}
          </button>
        ) : (
          <>
            <div
              role="group"
              aria-label="Camera angle presets"
              className="hidden flex-wrap items-center gap-1 border border-[#262626] bg-[#080808]/85 p-0.5 sm:inline-flex"
            >
              <Camera className="mx-1.5 h-3 w-3 text-[#71717A]" aria-hidden="true" />
              {CAMERA_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectCamera(preset.id)}
                  aria-pressed={!exploreMode && cameraPreset === preset.id}
                  className={`cursor-pointer px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
                    !exploreMode && cameraPreset === preset.id
                      ? "bg-[#E10600] text-white"
                      : "text-[#A1A1AA] hover:text-[#F5F5F5]"
                  }`}
                >
                  {preset.shortLabel}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleExplore}
              aria-pressed={exploreMode}
              className={`inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] transition-colors ${
                exploreMode
                  ? "border-[#E10600] bg-[#E10600] text-white"
                  : "border-[#262626] bg-[#080808]/85 text-[#A1A1AA] hover:border-[#F5F5F5] hover:text-[#F5F5F5]"
              }`}
            >
              <Compass className="h-3 w-3" aria-hidden="true" />
              {exploreMode ? "Exit Explore" : "Explore Car"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
