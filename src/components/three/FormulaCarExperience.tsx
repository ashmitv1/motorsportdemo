"use client";

import React, { Component, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { FormulaCarModel } from "@/components/three/FormulaCarModel";
import { RacingTrack } from "@/components/three/RacingTrack";
import { RacingLighting } from "@/components/three/RacingLighting";
import { CinematicCamera } from "@/components/three/CinematicCamera";
import type { CarSimulationController } from "@/hooks/useCarSimulation";

interface ExperienceAudioHooks {
  updateFromSimulation: (rpm: number, throttle: number, isRunning: boolean) => void;
  triggerShiftPop: (intensity?: number) => void;
}

function SimulationDriver({
  simulation,
  audio,
}: {
  simulation: CarSimulationController;
  audio: ExperienceAudioHooks;
}) {
  useFrame((_, delta) => {
    const events = simulation.step(delta);
    const s = simulation.ref.current;
    audio.updateFromSimulation(
      s.rpm,
      s.throttle,
      s.engineState !== "off"
    );
    if (events.didShiftUp) audio.triggerShiftPop(1.0);
    if (events.didShiftDown) audio.triggerShiftPop(0.65);
    if (events.didLiftPop) audio.triggerShiftPop(0.8);
  });
  return null;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onError?: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  override componentDidCatch() {
    this.props.onError?.();
  }

  override render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export default function FormulaCarExperience({
  simulation,
  audio,
  active,
  maxDpr,
  isLowEnd,
  exploreMode,
}: {
  simulation: CarSimulationController;
  audio: ExperienceAudioHooks;
  active: boolean;
  maxDpr: number;
  isLowEnd: boolean;
  exploreMode: boolean;
}) {
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    return () => {
      setContextLost(false);
    };
  }, []);

  if (contextLost) return null;

  return (
    <WebGLErrorBoundary onError={() => setContextLost(true)}>
      <Canvas
        shadows={!isLowEnd}
        dpr={[1, maxDpr]}
        camera={{ position: [4.2, 1.55, 4.9], fov: 38, near: 0.1, far: 80 }}
        frameloop={active ? "always" : "never"}
        gl={{
          antialias: !isLowEnd,
          powerPreference: "high-performance",
          alpha: false,
          preserveDrawingBuffer: false,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
        style={{ pointerEvents: exploreMode ? "auto" : "none" }}
        aria-label="Interactive 3D Formula racing car scene"
      >
        <SimulationDriver simulation={simulation} audio={audio} />
        <RacingLighting simRef={simulation.ref} isLowEnd={isLowEnd} />
        {/* Slight car shift to right side on desktop so left headline breathes cleanly */}
        <group position={[0.25, 0, -0.1]}>
          <FormulaCarModel simRef={simulation.ref} />
        </group>
        <RacingTrack simRef={simulation.ref} />
        <CinematicCamera simRef={simulation.ref} exploreMode={exploreMode} />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
