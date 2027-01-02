"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { CarSimulationSnapshot } from "@/hooks/useCarSimulation";

interface WheelProps {
  position: [number, number, number];
  radius: number;
  width: number;
  side: 1 | -1;
  wheelAngleRef: React.MutableRefObject<CarSimulationSnapshot>;
  brakeMatRef?: React.RefObject<THREE.MeshStandardMaterial | null>;
}

function FormulaWheel({
  position,
  radius,
  width,
  side,
  wheelAngleRef,
  brakeMatRef,
}: WheelProps) {
  const spinRef = useRef<THREE.Group | null>(null);

  useFrame(() => {
    if (spinRef.current) {
      // Negative rotation around Z rolls car forward along +X
      spinRef.current.rotation.z = -wheelAngleRef.current.wheelAngle;
    }
  });

  return (
    <group position={position}>
      {/* Static carbon brake disc glowing under decel */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -side * (width * 0.25)]}>
        <cylinderGeometry args={[radius * 0.56, radius * 0.56, 0.045, 24]} />
        <meshStandardMaterial
          ref={brakeMatRef}
          color="#2c2422"
          emissive="#ff2a00"
          emissiveIntensity={0.05}
          metalness={0.75}
          roughness={0.4}
        />
      </mesh>

      {/* Rotating rubber tyre + crimson ring + alloy rim + center lock */}
      <group ref={spinRef}>
        {/* Main slick tyre */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[radius, radius, width, 40]} />
          <meshStandardMaterial color="#121214" metalness={0.08} roughness={0.78} />
        </mesh>

        {/* Rounded tyre shoulder rings */}
        {[-1, 1].map((edge) => (
          <mesh
            key={edge}
            position={[0, 0, edge * (width / 2 - 0.025)]}
            rotation={[0, 0, 0]}
          >
            <torusGeometry args={[radius - 0.025, 0.026, 12, 40]} />
            <meshStandardMaterial color="#141417" metalness={0.08} roughness={0.8} />
          </mesh>
        ))}

        {/* Crimson sidewall compound stripe (outer face) */}
        <mesh position={[0, 0, side * (width / 2 + 0.004)]}>
          <torusGeometry args={[radius * 0.72, 0.011, 10, 40]} />
          <meshStandardMaterial
            color="#e10600"
            emissive="#700300"
            emissiveIntensity={0.35}
            roughness={0.35}
          />
        </mesh>

        {/* Alloy rim barrel */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, side * 0.015]}>
          <cylinderGeometry args={[radius * 0.54, radius * 0.54, width * 0.92, 24]} />
          <meshStandardMaterial color="#1e1e23" metalness={0.88} roughness={0.28} />
        </mesh>

        {/* 10 radial brushed alloy wheel spokes */}
        {Array.from({ length: 10 }).map((_, idx) => {
          const a = (idx / 10) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[
                Math.cos(a) * radius * 0.27,
                Math.sin(a) * radius * 0.27,
                side * (width / 2 - 0.012),
              ]}
              rotation={[0, 0, a]}
            >
              <boxGeometry args={[radius * 0.45, 0.032, 0.025]} />
              <meshStandardMaterial color="#71717a" metalness={0.92} roughness={0.18} />
            </mesh>
          );
        })}

        {/* Center-lock nut */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, side * (width / 2 + 0.008)]}>
          <cylinderGeometry args={[0.055, 0.068, 0.04, 6]} />
          <meshStandardMaterial
            color={side === 1 ? "#e10600" : "#d4d4d8"}
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Sculpted procedural Formula-style open-wheel race car (no F1 team logos).
 * Built with matte carbon-fiber PBR bodywork, crimson aero accents, halo,
 * separate rotating wheels, glowing rain light, brake heat glow, and exhaust pop cone.
 *
 * Ready to swap with an approved licensed GLB by setting racingExperienceConfig.model.glbPath.
 */
export function FormulaCarModel({
  simRef,
}: {
  simRef: React.MutableRefObject<CarSimulationSnapshot>;
}) {
  const chassisRef = useRef<THREE.Group | null>(null);
  const rainLightMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const exhaustConeRef = useRef<THREE.Mesh | null>(null);
  const ledStripRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const brakeFL = useRef<THREE.MeshStandardMaterial | null>(null);
  const brakeFR = useRef<THREE.MeshStandardMaterial | null>(null);
  const brakeRL = useRef<THREE.MeshStandardMaterial | null>(null);
  const brakeRR = useRef<THREE.MeshStandardMaterial | null>(null);

  const carbonMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2c2f36",
        metalness: 0.62,
        roughness: 0.28,
      }),
    []
  );

  const matteBlackMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#1b1d22",
        metalness: 0.35,
        roughness: 0.48,
      }),
    []
  );

  const crimsonMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#e10600",
        metalness: 0.45,
        roughness: 0.24,
        emissive: "#6b0300",
        emissiveIntensity: 0.42,
      }),
    []
  );

  const metalMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#8b8f99",
        metalness: 0.92,
        roughness: 0.2,
      }),
    []
  );

  useFrame((state) => {
    const s = simRef.current;
    const t = state.clock.elapsedTime;

    if (chassisRef.current) {
      // Micro engine vibration scaled by RPM & throttle
      const vib = s.vibrationAmount * 0.0045;
      chassisRef.current.position.y =
        Math.sin(t * 78) * vib + Math.cos(t * 43) * (vib * 0.6);
      chassisRef.current.rotation.z = s.suspensionOffset;
      chassisRef.current.rotation.x = Math.sin(t * 62) * vib * 0.4;
    }

    // Pulsing FIA-style rain light when running or scrolling
    if (rainLightMatRef.current) {
      const active = s.engineState !== "off" || s.scrollProgress > 0.05;
      const pulse = active ? (Math.sin(t * 16) > 0 ? 4.2 : 0.4) : 1.1;
      rainLightMatRef.current.emissiveIntensity = pulse;
    }

    // Steering wheel shift LED glow
    if (ledStripRef.current) {
      const rpmNorm = s.rpm / 15000;
      ledStripRef.current.color.set(
        s.shiftFlash > 0.2 || rpmNorm > 0.88
          ? "#ff1e1e"
          : rpmNorm > 0.62
          ? "#f59e0b"
          : "#22c55e"
      );
      ledStripRef.current.emissive.set(ledStripRef.current.color);
      ledStripRef.current.emissiveIntensity = s.engineState === "off" ? 0.1 : 2.8;
    }

    // Exhaust flame flash on ignition flare, upshift & lift-off pop
    if (exhaustConeRef.current) {
      const show = s.exhaustPop > 0.08;
      exhaustConeRef.current.visible = show;
      const scale = 0.4 + s.exhaustPop * 1.15;
      exhaustConeRef.current.scale.set(scale, 0.55 + s.exhaustPop * 0.45, 0.55 + s.exhaustPop * 0.45);
    }

    // Glowing carbon brake rotors
    const glow = 0.04 + s.brakeGlow * 3.4 + (s.speedKmh > 180 ? 0.5 : 0);
    [brakeFL, brakeFR, brakeRL, brakeRR].forEach((b) => {
      if (b.current) b.current.emissiveIntensity = glow;
    });
  });

  return (
    <group name="formula_car_root">
      {/* Sprung chassis group (receives vibration & squat/dive pitch) */}
      <group ref={chassisRef}>
        {/* Floor plank & undertray */}
        <mesh position={[-0.08, 0.11, 0]} castShadow receiveShadow material={matteBlackMat}>
          <boxGeometry args={[3.25, 0.045, 1.48]} />
        </mesh>

        {/* Main carbon monocoque tub */}
        <mesh position={[0.18, 0.34, 0]} castShadow receiveShadow material={carbonMat}>
          <boxGeometry args={[2.15, 0.42, 0.54]} />
        </mesh>

        {/* Tapered nosecone */}
        <mesh
          position={[1.65, 0.28, 0]}
          rotation={[0, 0, -Math.PI / 2 - 0.085]}
          castShadow
          receiveShadow
          material={carbonMat}
        >
          <cylinderGeometry args={[0.085, 0.22, 1.55, 8]} />
        </mesh>

        {/* Crimson nosecone racing tip */}
        <mesh
          position={[2.32, 0.215, 0]}
          rotation={[0, 0, -Math.PI / 2 - 0.085]}
          material={crimsonMat}
        >
          <cylinderGeometry args={[0.055, 0.088, 0.3, 8]} />
        </mesh>

        {/* Crimson dorsal center line stripe */}
        <mesh position={[1.25, 0.46, 0]} rotation={[0, 0, -0.09]} material={crimsonMat}>
          <boxGeometry args={[1.65, 0.014, 0.055]} />
        </mesh>

        {/* Front Wing assembly */}
        <group position={[2.22, 0.14, 0]}>
          {/* Main plane */}
          <mesh castShadow receiveShadow material={carbonMat}>
            <boxGeometry args={[0.38, 0.032, 1.98]} />
          </mesh>
          {/* Upper aero flap */}
          <mesh position={[-0.09, 0.07, 0]} rotation={[0, 0, 0.2]} castShadow material={matteBlackMat}>
            <boxGeometry args={[0.24, 0.022, 1.92]} />
          </mesh>
          {/* Wing edge crimson trim */}
          <mesh position={[-0.14, 0.092, 0]} rotation={[0, 0, 0.2]} material={crimsonMat}>
            <boxGeometry args={[0.04, 0.018, 1.92]} />
          </mesh>
          {/* Wing pillars */}
          {[-0.1, 0.1].map((z) => (
            <mesh key={z} position={[0, 0.08, z]} material={metalMat}>
              <boxGeometry args={[0.16, 0.16, 0.02]} />
            </mesh>
          ))}
          {/* Curved-style endplates */}
          {[-0.99, 0.99].map((z) => (
            <mesh key={z} position={[-0.02, 0.11, z]} castShadow material={crimsonMat}>
              <boxGeometry args={[0.48, 0.22, 0.026]} />
            </mesh>
          ))}
        </group>

        {/* Sculpted sidepods & radiator inlets */}
        {[-1, 1].map((side) => (
          <group key={side}>
            {/* Main sidepod body */}
            <mesh
              position={[-0.35, 0.34, side * 0.56]}
              castShadow
              receiveShadow
              material={carbonMat}
            >
              <boxGeometry args={[1.95, 0.33, 0.52]} />
            </mesh>
            {/* Sidepod tapered rear ramp */}
            <mesh
              position={[-1.32, 0.28, side * 0.42]}
              rotation={[0, -side * 0.28, 0.18]}
              material={carbonMat}
            >
              <boxGeometry args={[0.85, 0.24, 0.34]} />
            </mesh>
            {/* Dark radiator inlet */}
            <mesh position={[0.63, 0.36, side * 0.56]} material={matteBlackMat}>
              <boxGeometry args={[0.08, 0.21, 0.42]} />
            </mesh>
            {/* Crimson sidepod accent blade */}
            <mesh position={[0.25, 0.49, side * 0.72]} material={crimsonMat}>
              <boxGeometry args={[1.38, 0.026, 0.12]} />
            </mesh>
            {/* Side aero bargeboard vane */}
            <mesh position={[0.88, 0.24, side * 0.74]} rotation={[0, side * 0.22, 0]} material={matteBlackMat}>
              <boxGeometry args={[0.42, 0.24, 0.024]} />
            </mesh>
            {/* Wing mirrors */}
            <mesh position={[0.56, 0.58, side * 0.46]} material={carbonMat}>
              <boxGeometry args={[0.16, 0.06, 0.14]} />
            </mesh>
            <mesh position={[0.56, 0.52, side * 0.36]} material={metalMat}>
              <boxGeometry args={[0.04, 0.12, 0.025]} />
            </mesh>
          </group>
        ))}

        {/* Engine cover & airbox intake */}
        <mesh position={[-0.78, 0.62, 0]} castShadow receiveShadow material={carbonMat}>
          <boxGeometry args={[1.55, 0.34, 0.44]} />
        </mesh>
        {/* Airbox T-cam housing */}
        <mesh position={[-0.12, 0.88, 0]} castShadow material={carbonMat}>
          <boxGeometry args={[0.38, 0.24, 0.26]} />
        </mesh>
        <mesh position={[-0.1, 1.02, 0]} material={crimsonMat}>
          <boxGeometry args={[0.24, 0.035, 0.32]} />
        </mesh>
        {/* Sharkfin dorsal blade */}
        <mesh position={[-1.08, 0.84, 0]} rotation={[0, 0, -0.14]} castShadow material={crimsonMat}>
          <boxGeometry args={[1.15, 0.28, 0.025]} />
        </mesh>

        {/* Cockpit tub, driver helmet & steering wheel */}
        <mesh position={[0.2, 0.54, 0]} material={matteBlackMat}>
          <boxGeometry args={[0.72, 0.12, 0.42]} />
        </mesh>
        {/* Driver helmet (unbranded obsidian + crimson visor strip) */}
        <mesh position={[0.02, 0.69, 0]} castShadow>
          <sphereGeometry args={[0.145, 24, 18]} />
          <meshStandardMaterial color="#0d0d10" metalness={0.78} roughness={0.18} />
        </mesh>
        <mesh position={[0.135, 0.71, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.18, 0.055, 0.05]} />
          <meshStandardMaterial
            color="#e10600"
            metalness={0.95}
            roughness={0.12}
            emissive="#4a0200"
            emissiveIntensity={0.4}
          />
        </mesh>

        {/* Steering wheel + live RPM shift LED strip */}
        <mesh position={[0.52, 0.59, 0]} rotation={[0, 0, 0.22]} material={matteBlackMat}>
          <boxGeometry args={[0.04, 0.16, 0.22]} />
        </mesh>
        <mesh position={[0.495, 0.65, 0]}>
          <boxGeometry args={[0.015, 0.016, 0.16]} />
          <meshStandardMaterial
            ref={ledStripRef}
            color="#22c55e"
            emissive="#22c55e"
            emissiveIntensity={0.1}
          />
        </mesh>

        {/* Titanium Halo cockpit protection */}
        <group position={[0.26, 0.67, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow material={metalMat}>
            <torusGeometry args={[0.28, 0.028, 12, 28, Math.PI]} />
          </mesh>
          <mesh position={[0.28, -0.05, 0]} rotation={[0, 0, -0.52]} material={metalMat}>
            <cylinderGeometry args={[0.024, 0.03, 0.28, 10]} />
          </mesh>
          <mesh position={[0.0, 0.02, 0.28]} rotation={[0, 0, 0]} material={metalMat}>
            <boxGeometry args={[0.46, 0.042, 0.035]} />
          </mesh>
          <mesh position={[0.0, 0.02, -0.28]} rotation={[0, 0, 0]} material={metalMat}>
            <boxGeometry args={[0.46, 0.042, 0.035]} />
          </mesh>
        </group>

        {/* Rear Wing Assembly + DRS + Rain Light */}
        <group position={[-2.18, 0.78, 0]}>
          {/* Main lower wing */}
          <mesh position={[0, -0.08, 0]} rotation={[0, 0, -0.18]} castShadow material={carbonMat}>
            <boxGeometry args={[0.38, 0.04, 1.06]} />
          </mesh>
          {/* Upper DRS flap */}
          <mesh position={[-0.08, 0.12, 0]} rotation={[0, 0, -0.26]} castShadow material={crimsonMat}>
            <boxGeometry args={[0.24, 0.03, 1.06]} />
          </mesh>
          {/* Swan-neck central pylon */}
          <mesh position={[0.16, -0.34, 0]} material={metalMat}>
            <boxGeometry args={[0.22, 0.56, 0.04]} />
          </mesh>
          {/* Endplates */}
          {[-0.53, 0.53].map((z) => (
            <mesh key={z} position={[-0.02, -0.08, z]} castShadow material={carbonMat}>
              <boxGeometry args={[0.5, 0.62, 0.028]} />
            </mesh>
          ))}
        </group>

        {/* Rear diffuser & pulsing rain light */}
        <mesh position={[-2.02, 0.2, 0]} rotation={[0, 0, 0.26]} material={matteBlackMat}>
          <boxGeometry args={[0.52, 0.22, 1.12]} />
        </mesh>
        <mesh position={[-2.32, 0.29, 0]}>
          <boxGeometry args={[0.04, 0.13, 0.06]} />
          <meshStandardMaterial
            ref={rainLightMatRef}
            color="#ff1a1a"
            emissive="#ff0000"
            emissiveIntensity={1.2}
          />
        </mesh>

        {/* Exhaust pipe & dynamic afterglow cone */}
        <mesh position={[-1.92, 0.44, 0]} rotation={[0, 0, Math.PI / 2]} material={metalMat}>
          <cylinderGeometry args={[0.055, 0.065, 0.34, 16]} />
        </mesh>
        <mesh
          ref={exhaustConeRef}
          position={[-2.24, 0.44, 0]}
          rotation={[0, 0, Math.PI / 2]}
          visible={false}
        >
          <coneGeometry args={[0.085, 0.55, 12]} />
          <meshBasicMaterial color="#ff5a1f" transparent opacity={0.82} />
        </mesh>

        {/* Front & Rear Suspension Wishbones */}
        {[-1, 1].map((side) => (
          <group key={side}>
            {/* Front upper & lower */}
            <mesh position={[1.52, 0.41, side * 0.56]} rotation={[side * 0.06, 0, 0]} material={metalMat}>
              <boxGeometry args={[0.065, 0.026, 0.68]} />
            </mesh>
            <mesh position={[1.55, 0.26, side * 0.56]} rotation={[-side * 0.04, 0, 0]} material={metalMat}>
              <boxGeometry args={[0.075, 0.026, 0.68]} />
            </mesh>
            {/* Rear upper & lower */}
            <mesh position={[-1.62, 0.42, side * 0.58]} material={metalMat}>
              <boxGeometry args={[0.07, 0.028, 0.68]} />
            </mesh>
            <mesh position={[-1.65, 0.25, side * 0.58]} material={metalMat}>
              <boxGeometry args={[0.08, 0.028, 0.68]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Four separate rotating slick wheels (unsprung, grounded on y = 0) */}
      <FormulaWheel
        position={[1.55, 0.34, 0.88]}
        radius={0.34}
        width={0.32}
        side={1}
        wheelAngleRef={simRef}
        brakeMatRef={brakeFR}
      />
      <FormulaWheel
        position={[1.55, 0.34, -0.88]}
        radius={0.34}
        width={0.32}
        side={-1}
        wheelAngleRef={simRef}
        brakeMatRef={brakeFL}
      />
      <FormulaWheel
        position={[-1.65, 0.37, 0.92]}
        radius={0.37}
        width={0.4}
        side={1}
        wheelAngleRef={simRef}
        brakeMatRef={brakeRR}
      />
      <FormulaWheel
        position={[-1.65, 0.37, -0.92]}
        radius={0.37}
        width={0.4}
        side={-1}
        wheelAngleRef={simRef}
        brakeMatRef={brakeRL}
      />
    </group>
  );
}
