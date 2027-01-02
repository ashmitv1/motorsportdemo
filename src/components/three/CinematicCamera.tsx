"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { CAMERA_PRESETS } from "@/config/racingExperience";
import type { CarSimulationSnapshot } from "@/hooks/useCarSimulation";

/**
 * Smooth cinematic camera controller:
 * - Supports 5 named camera presets
 * - Scroll-driven orbital transition (Front 3/4 -> Side -> Rear Aero) when on default preset
 * - Controlled gear-shift micro-shake
 * - Optional OrbitControls in "Explore Car" mode (disabled during normal scrolling!)
 */
export function CinematicCamera({
  simRef,
  exploreMode,
}: {
  simRef: React.MutableRefObject<CarSimulationSnapshot>;
  exploreMode: boolean;
}) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(4.2, 1.55, 4.9));
  const desiredTarget = useRef(new THREE.Vector3(0.35, 0.45, 0.15));
  const currentTarget = useRef(new THREE.Vector3(0.35, 0.45, 0.15));

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const s = simRef.current;

    if (s.exploreMode) return;

    const preset =
      CAMERA_PRESETS.find((p) => p.id === s.cameraPreset) || CAMERA_PRESETS[0]!;

    let [px, py, pz] = preset.position;
    let [tx, ty, tz] = preset.target;

    // Scroll-driven orbit on default front-three-quarter preset
    if (preset.id === "front-three-quarter" && s.scrollProgress > 0.02) {
      const p = s.scrollProgress;
      const angle = 0.78 - p * 2.45; // Front 3/4 -> Side -> Rear Aero reveal!
      const radius = 6.2 + p * 0.4;
      px = Math.sin(angle) * radius;
      pz = Math.cos(angle) * radius;
      py = 1.48 - Math.sin(p * Math.PI) * 0.36;
      tx = -0.35;
      ty = 0.45;
      tz = 0;
    }

    // Subtle acceleration pull-back & trackside sense of speed
    if (s.speedKmh > 10) {
      const spdNorm = s.speedKmh / 332;
      px += preset.id === "cockpit" ? 0 : spdNorm * -0.45;
      py -= spdNorm * 0.08;
    }

    // Controlled gear-shift micro-shake
    const shake = s.cameraShake * 0.065;
    const t = state.clock.elapsedTime;
    const sx = Math.sin(t * 95) * shake;
    const sy = Math.cos(t * 112) * shake;

    desiredPos.current.set(px + sx, py + sy, pz);
    desiredTarget.current.set(tx, ty, tz);

    camera.position.lerp(desiredPos.current, 1 - Math.exp(-dt * 4.5));
    currentTarget.current.lerp(desiredTarget.current, 1 - Math.exp(-dt * 5.2));
    camera.lookAt(currentTarget.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = preset.fov + (s.speedKmh / 332) * 5.5;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, dt * 4);
        camera.updateProjectionMatrix();
      }
    }
  });

  if (exploreMode) {
    return (
      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={3.2}
        maxDistance={9.5}
        maxPolarAngle={Math.PI / 2 - 0.04}
        minPolarAngle={0.2}
        target={[0, 0.45, 0]}
      />
    );
  }

  return null;
}
