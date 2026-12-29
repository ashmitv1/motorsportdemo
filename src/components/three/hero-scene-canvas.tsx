"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

function AerodynamicSculpture() {
  const groupRef = useRef<THREE.Group | null>(null);
  const ringARef = useRef<THREE.Mesh | null>(null);
  const ringBRef = useRef<THREE.Mesh | null>(null);
  const streakGroupRef = useRef<THREE.Group | null>(null);
  const { pointer } = useThree();

  const streakData = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const y = -1.9 + (i % 8) * 0.56;
      const z = -2.8 + (i % 4) * 0.9;
      const length = 1.2 + (i % 4) * 0.9;
      const isCrimson = i % 4 === 0;
      const startX = -6 + ((i * 2.1) % 14);
      return { y, z, length, isCrimson, startX, speed: 0.45 + (i % 5) * 0.22 };
    });
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      const targetRotY = -0.28 + pointer.x * 0.14 + Math.sin(t * 0.22) * 0.05;
      const targetRotX = 0.05 - pointer.y * 0.08;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        dt * 2.5
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        dt * 2.5
      );
    }

    if (ringARef.current) {
      ringARef.current.rotation.z += dt * 0.12;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z -= dt * 0.08;
    }

    if (streakGroupRef.current) {
      streakGroupRef.current.children.forEach((child, idx) => {
        const meta = streakData[idx];
        if (!meta) return;
        child.position.x -= dt * meta.speed * 3.4;
        if (child.position.x < -7.5) {
          child.position.x = 7.5;
        }
      });
    }
  });

  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[6, 5, 4]} intensity={1.8} color="#ffffff" />
      <directionalLight position={[-4, 1, -3]} intensity={1.1} color="#e10600" />

      {/* Subtle architectural telemetry arc behind the car */}
      <group ref={groupRef} position={[1.95, 0.05, -0.8]} scale={1.08}>
        <mesh ref={ringARef} rotation={[0, Math.PI * 0.16, 0]}>
          <torusGeometry args={[2.55, 0.012, 16, 128]} />
          <meshStandardMaterial
            color="#52525b"
            metalness={0.95}
            roughness={0.2}
            transparent
            opacity={0.48}
          />
        </mesh>

        <mesh ref={ringBRef} rotation={[0.08, Math.PI * 0.16, 0.3]}>
          <torusGeometry args={[2.18, 0.01, 16, 128, Math.PI * 0.72]} />
          <meshStandardMaterial
            color="#e10600"
            emissive="#e10600"
            emissiveIntensity={1.15}
            transparent
            opacity={0.65}
          />
        </mesh>

        {/* Precision tick marks around outer halo */}
        {Array.from({ length: 24 }).map((_, idx) => {
          const a = (idx / 24) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[Math.cos(a) * 2.55, Math.sin(a) * 2.55, 0]}
              rotation={[0, 0, a]}
            >
              <boxGeometry args={[idx % 6 === 0 ? 0.16 : 0.07, 0.012, 0.012]} />
              <meshBasicMaterial
                color={idx % 6 === 0 ? "#e10600" : "#a1a1aa"}
                transparent
                opacity={idx % 6 === 0 ? 0.7 : 0.28}
              />
            </mesh>
          );
        })}
      </group>

      {/* Subtle horizontal wind-tunnel airflow streamlines */}
      <group ref={streakGroupRef}>
        {streakData.map((item, idx) => (
          <mesh key={idx} position={[item.startX, item.y, item.z - 1.4]}>
            <boxGeometry args={[item.length, 0.008, 0.008]} />
            <meshBasicMaterial
              color={item.isCrimson ? "#e10600" : "#ffffff"}
              transparent
              opacity={item.isCrimson ? 0.32 : 0.09}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

export default function HeroSceneCanvas({ active }: { active: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.2, 6.2], fov: 42 }}
      frameloop={active ? "always" : "never"}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      }}
      style={{ pointerEvents: "none" }}
      aria-hidden="true"
    >
      <AerodynamicSculpture />
    </Canvas>
  );
}
