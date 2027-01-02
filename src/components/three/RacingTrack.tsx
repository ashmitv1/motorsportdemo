"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { CarSimulationSnapshot } from "@/hooks/useCarSimulation";

/**
 * Moving wet-asphalt track strip with dashed centerline, crimson/white apex kerbs,
 * and passing overhead light gantries synchronized to simulated vehicle speed.
 */
export function RacingTrack({
  simRef,
}: {
  simRef: React.MutableRefObject<CarSimulationSnapshot>;
}) {
  const dashesRef = useRef<THREE.Group | null>(null);
  const kerbsRef = useRef<THREE.Group | null>(null);
  const gantriesRef = useRef<THREE.Group | null>(null);

  const dashCount = 16;
  const dashSpacing = 4;
  const kerbCount = 26;
  const kerbSpacing = 2.4;
  const gantryCount = 4;
  const gantrySpacing = 18;

  useFrame(() => {
    const offset = simRef.current.trackOffset;

    if (dashesRef.current) {
      const total = dashCount * dashSpacing;
      dashesRef.current.children.forEach((child, idx) => {
        const raw = idx * dashSpacing - offset;
        const wrapped = (((raw % total) + total) % total) - total / 2;
        child.position.x = wrapped;
      });
    }

    if (kerbsRef.current) {
      const total = kerbCount * kerbSpacing;
      kerbsRef.current.children.forEach((child, idx) => {
        const raw = Math.floor(idx / 2) * kerbSpacing - offset;
        const wrapped = (((raw % total) + total) % total) - total / 2;
        child.position.x = wrapped;
      });
    }

    if (gantriesRef.current) {
      const total = gantryCount * gantrySpacing;
      gantriesRef.current.children.forEach((child, idx) => {
        const raw = idx * gantrySpacing - offset;
        const wrapped = (((raw % total) + total) % total) - total / 2;
        child.position.x = wrapped;
      });
    }
  });

  return (
    <group>
      {/* Main wet dark asphalt surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]} receiveShadow>
        <planeGeometry args={[120, 48]} />
        <meshStandardMaterial color="#0b0b0e" metalness={0.35} roughness={0.55} />
      </mesh>

      {/* Track edge white lines */}
      {[-3.2, 3.2].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, z]}>
          <planeGeometry args={[90, 0.1]} />
          <meshBasicMaterial color="#d4d4d8" transparent opacity={0.4} />
        </mesh>
      ))}

      {/* Moving dashed centerline */}
      <group ref={dashesRef}>
        {Array.from({ length: dashCount }).map((_, idx) => (
          <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
            <planeGeometry args={[1.6, 0.07]} />
            <meshBasicMaterial color="#f5f5f5" transparent opacity={0.2} />
          </mesh>
        ))}
      </group>

      {/* Moving alternating crimson / off-white racing kerbs */}
      <group ref={kerbsRef}>
        {Array.from({ length: kerbCount * 2 }).map((_, idx) => {
          const isLeft = idx % 2 === 0;
          const isRed = Math.floor(idx / 2) % 2 === 0;
          return (
            <mesh
              key={idx}
              position={[0, 0.015, isLeft ? -3.55 : 3.55]}
              receiveShadow
            >
              <boxGeometry args={[2.3, 0.03, 0.55]} />
              <meshStandardMaterial
                color={isRed ? "#c80500" : "#e4e4e7"}
                emissive={isRed ? "#3a0200" : "#000000"}
                emissiveIntensity={isRed ? 0.3 : 0}
                roughness={0.6}
              />
            </mesh>
          );
        })}
      </group>

      {/* Distant minimalist overhead light gantry frames rushing past */}
      <group ref={gantriesRef}>
        {Array.from({ length: gantryCount }).map((_, idx) => (
          <group key={idx} position={[0, 0, 0]}>
            <mesh position={[0, 3.8, 0]}>
              <boxGeometry args={[0.14, 0.05, 8.2]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.14} />
            </mesh>
            {[-4.4, 4.4].map((z) => (
              <mesh key={z} position={[0, 2.0, z]}>
                <boxGeometry args={[0.14, 4.0, 0.14]} />
                <meshStandardMaterial color="#18181b" metalness={0.8} roughness={0.4} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}
