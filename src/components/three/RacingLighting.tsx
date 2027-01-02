"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { CarSimulationSnapshot } from "@/hooks/useCarSimulation";

/**
 * High-contrast dark studio & night-circuit lighting rig engineered to sculpt
 * carbon-fiber contours, aero wings, alloy wheel spokes, and crimson accents.
 */
export function RacingLighting({
  simRef,
  isLowEnd,
}: {
  simRef: React.MutableRefObject<CarSimulationSnapshot>;
  isLowEnd: boolean;
}) {
  const redRimRef = useRef<THREE.DirectionalLight | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);

  useFrame(() => {
    const s = simRef.current;
    const boost = s.engineState === "off" ? 0 : (s.rpm / 15000) * 1.4;
    if (redRimRef.current) {
      redRimRef.current.intensity = 3.2 + boost + s.shiftFlash * 2.4;
    }
    if (keyLightRef.current) {
      keyLightRef.current.intensity = 3.8 + (s.engineState === "starting" ? 1.2 : 0);
    }
  });

  return (
    <>
      <color attach="background" args={["#0a0a0d"]} />
      <fog attach="fog" args={["#0a0a0d", 14, 40]} />

      <ambientLight intensity={0.85} color="#e4e4e7" />
      <hemisphereLight args={["#f4f4f5", "#1c1c24", 1.15]} />

      {/* Strong overhead studio softbox */}
      <directionalLight
        ref={keyLightRef}
        position={[3, 10, 6]}
        intensity={3.8}
        color="#ffffff"
        castShadow={!isLowEnd}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />

      {/* Bright cool side key to carve out monocoque & sidepod bevels */}
      <directionalLight position={[6, 3.2, 6]} intensity={2.6} color="#e2e8f0" />

      {/* Back-right silhouette rim */}
      <directionalLight position={[-6, 4.5, -5]} intensity={2.4} color="#cbd5e1" />

      {/* Dramatic racing-red rear/lower rim glow */}
      <directionalLight
        ref={redRimRef}
        position={[-7, 2.0, 2.5]}
        intensity={3.2}
        color="#e10600"
      />

      {/* Front crimson accent bounce illuminating front wing & tyre face */}
      <pointLight position={[3.8, 0.9, 2.8]} intensity={5.5} distance={12} color="#ff2a1f" />
      <pointLight position={[0.4, 2.6, 3.4]} intensity={4.5} distance={12} color="#f8fafc" />

      {/* Crisp overhead studio strip reflections */}
      <mesh position={[0.4, 4.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.2, 0.24]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.28} />
      </mesh>
      <mesh position={[0.4, 4.2, 2.2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.4, 0.1]} />
        <meshBasicMaterial color="#e10600" transparent opacity={0.28} />
      </mesh>
    </>
  );
}
