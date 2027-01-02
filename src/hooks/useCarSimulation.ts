"use client";

import { useCallback, useRef } from "react";
import {
  racingExperienceConfig,
  type CameraPresetId,
} from "@/config/racingExperience";

export type EngineState = "off" | "starting" | "idle" | "active";

export interface CarSimulationSnapshot {
  engineState: EngineState;
  rpm: number;
  speedKmh: number;
  gear: number; // 0 = Neutral
  throttle: number;
  isRevving: boolean;
  isAccelerating: boolean;
  wheelAngle: number;
  trackOffset: number;
  suspensionOffset: number;
  vibrationAmount: number;
  brakeGlow: number;
  exhaustPop: number;
  shiftFlash: number;
  scrollProgress: number; // 0..1 across hero
  cameraShake: number;
  cameraPreset: CameraPresetId;
  exploreMode: boolean;
}

export interface CarSimulationController {
  ref: React.MutableRefObject<CarSimulationSnapshot>;
  startEngine: () => void;
  stopEngine: () => void;
  startAccelerate: () => void;
  stopAccelerate: () => void;
  setRevving: (revving: boolean) => void;
  setCameraPreset: (preset: CameraPresetId) => void;
  setExploreMode: (enabled: boolean) => void;
  setScrollProgress: (progress: number) => void;
  step: (deltaSeconds: number) => {
    didShiftUp: boolean;
    didShiftDown: boolean;
    didLiftPop: boolean;
    didFinishStart: boolean;
  };
}

function createInitialSnapshot(): CarSimulationSnapshot {
  return {
    engineState: "off",
    rpm: 0,
    speedKmh: 0,
    gear: 0,
    throttle: 0,
    isRevving: false,
    isAccelerating: false,
    wheelAngle: 0,
    trackOffset: 0,
    suspensionOffset: 0,
    vibrationAmount: 0,
    brakeGlow: 0,
    exhaustPop: 0,
    shiftFlash: 0,
    scrollProgress: 0,
    cameraShake: 0,
    cameraPreset: "front-three-quarter",
    exploreMode: false,
  };
}

/**
 * High-frequency ref-based simulation engine.
 * Runs inside R3F useFrame with ZERO per-frame React state updates.
 */
export function useCarSimulation(): CarSimulationController {
  const ref = useRef<CarSimulationSnapshot>(createInitialSnapshot());
  const startTimerRef = useRef(0);
  const wasRevvingRef = useRef(false);
  const prevSpeedRef = useRef(0);
  const shiftCooldownRef = useRef(0);

  const startEngine = useCallback(() => {
    const s = ref.current;
    if (s.engineState === "off") {
      s.engineState = "starting";
      startTimerRef.current = 0;
    }
  }, []);

  const stopEngine = useCallback(() => {
    const s = ref.current;
    s.engineState = "off";
    s.isRevving = false;
    s.isAccelerating = false;
    s.throttle = 0;
    s.gear = 0;
    startTimerRef.current = 0;
  }, []);

  const startAccelerate = useCallback(() => {
    const s = ref.current;
    if (s.engineState === "off") {
      s.engineState = "starting";
      startTimerRef.current = 0;
    }
    s.isAccelerating = true;
  }, []);

  const stopAccelerate = useCallback(() => {
    ref.current.isAccelerating = false;
  }, []);

  const setRevving = useCallback((revving: boolean) => {
    const s = ref.current;
    if (revving && s.engineState === "off") {
      s.engineState = "starting";
      startTimerRef.current = 0;
    }
    s.isRevving = revving;
  }, []);

  const setCameraPreset = useCallback((preset: CameraPresetId) => {
    ref.current.cameraPreset = preset;
    ref.current.exploreMode = false;
  }, []);

  const setExploreMode = useCallback((enabled: boolean) => {
    ref.current.exploreMode = enabled;
  }, []);

  const setScrollProgress = useCallback((progress: number) => {
    ref.current.scrollProgress = Math.max(0, Math.min(1, progress));
  }, []);

  const step = useCallback((rawDelta: number) => {
    const dt = Math.min(rawDelta, 0.05);
    const s = ref.current;
    const { idleRpm, maxRpm, maxSpeedKmh, wheelRadiusMeters } =
      racingExperienceConfig.engine;
    const gearMax = racingExperienceConfig.gearMaxSpeeds;

    let didShiftUp = false;
    let didShiftDown = false;
    let didLiftPop = false;
    let didFinishStart = false;

    shiftCooldownRef.current = Math.max(0, shiftCooldownRef.current - dt);
    s.shiftFlash = Math.max(0, s.shiftFlash - dt * 2.8);
    s.exhaustPop = Math.max(0, s.exhaustPop - dt * 4.5);
    s.cameraShake = Math.max(0, s.cameraShake - dt * 3.6);

    // 1. Engine Ignition sequence (~1.35s crank + bark -> idle)
    if (s.engineState === "starting") {
      startTimerRef.current += dt;
      const p = startTimerRef.current;
      if (p < 0.45) {
        s.rpm = 600 + p * 3800;
      } else if (p < 0.78) {
        // Initial V6/V10 startup flare!
        s.rpm = 2400 + ((p - 0.45) / 0.33) * 8600;
        s.exhaustPop = 0.7;
        s.cameraShake = 0.25;
      } else if (p < 1.35) {
        const settle = (p - 0.78) / 0.57;
        s.rpm = 11000 - settle * (11000 - idleRpm);
      } else {
        s.engineState = "idle";
        s.rpm = idleRpm;
        didFinishStart = true;
      }
      s.vibrationAmount = Math.min(1, s.rpm / 12000) * 0.65;
    } else if (s.engineState === "off") {
      s.rpm = Math.max(0, s.rpm - dt * 6500);
      s.speedKmh = Math.max(0, s.speedKmh - dt * 55);
      s.gear = 0;
      s.throttle = 0;
      s.vibrationAmount = 0;
    } else {
      // Engine running ("idle" or "active")
      if (s.isAccelerating) {
        s.engineState = "active";
        s.throttle += (1 - s.throttle) * Math.min(1, dt * 6);
        const targetSpeed = maxSpeedKmh;
        // Realistic non-linear F1-like acceleration curve
        const accelRate = s.speedKmh < 140 ? 64 : s.speedKmh < 240 ? 46 : 26;
        s.speedKmh = Math.min(targetSpeed, s.speedKmh + accelRate * dt);

        if (s.gear === 0) s.gear = 1;
        const cap = gearMax[s.gear] ?? maxSpeedKmh;
        const floor = s.gear > 1 ? gearMax[s.gear - 1] ?? 0 : 0;
        const gearSpan = Math.max(1, cap - floor);
        const ratio = Math.max(0, Math.min(1, (s.speedKmh - floor) / gearSpan));

        s.rpm = idleRpm + 2600 + ratio * (maxRpm - (idleRpm + 2600));

        if (s.speedKmh >= cap - 1 && s.gear < 8 && shiftCooldownRef.current <= 0) {
          s.gear += 1;
          s.rpm = maxRpm * 0.71;
          s.shiftFlash = 1;
          s.exhaustPop = 1;
          s.cameraShake = 0.42;
          shiftCooldownRef.current = 0.25;
          didShiftUp = true;
        }
      } else if (s.isRevving) {
        s.engineState = "active";
        s.throttle += (1 - s.throttle) * Math.min(1, dt * 8);
        s.speedKmh = Math.max(0, s.speedKmh - dt * 42);
        if (s.speedKmh < 2) s.gear = 0;
        const jitter = (Math.sin(performance.now() * 0.045) * 140);
        const targetRpm = maxRpm - 350 + jitter;
        s.rpm += (targetRpm - s.rpm) * Math.min(1, dt * 4.2);
        if (s.rpm > 13400) {
          s.shiftFlash = 0.85;
        }
      } else {
        // Decelerating or idling (plus gentle scroll-linked rolling feel)
        s.throttle = Math.max(0, s.throttle - dt * 5);
        const scrollCruiseSpeed = s.scrollProgress * 65;
        const targetSpeed = scrollCruiseSpeed;

        if (s.speedKmh > targetSpeed + 2) {
          s.speedKmh = Math.max(targetSpeed, s.speedKmh - dt * 58);
          if (s.gear > 1) {
            const downFloor = gearMax[s.gear - 1] ?? 0;
            if (s.speedKmh < downFloor - 8 && shiftCooldownRef.current <= 0) {
              s.gear -= 1;
              s.rpm = Math.min(maxRpm * 0.78, s.rpm + 2400);
              s.exhaustPop = 0.8;
              s.cameraShake = 0.2;
              shiftCooldownRef.current = 0.28;
              didShiftDown = true;
            }
          }
          s.brakeGlow = Math.min(1, s.brakeGlow + dt * 3.5);
        } else {
          s.speedKmh += (targetSpeed - s.speedKmh) * Math.min(1, dt * 2.5);
          s.brakeGlow = Math.max(0, s.brakeGlow - dt * 2.5);
          if (s.speedKmh < 3) s.gear = 0;
        }

        const idleTarget =
          idleRpm +
          (s.speedKmh > 5 ? (s.speedKmh / maxSpeedKmh) * 5200 : 0) +
          Math.sin(performance.now() * 0.014) * 95;
        s.rpm += (idleTarget - s.rpm) * Math.min(1, dt * 5.2);
        s.engineState = s.speedKmh < 4 ? "idle" : "active";
      }

      if (wasRevvingRef.current && !s.isRevving && s.rpm > 8500) {
        s.exhaustPop = 0.9;
        didLiftPop = true;
      }
      wasRevvingRef.current = s.isRevving;

      s.vibrationAmount = Math.min(1, (s.rpm / maxRpm) * (0.28 + s.throttle * 0.72));
    }

    // Track & wheel rotation derived strictly from speed (m/s) + gentle scroll motion
    const speedMs = s.speedKmh / 3.6;
    const scrollMotion = s.engineState === "off" ? s.scrollProgress * 2.2 : 0;
    const effectiveSpeedMs = speedMs + scrollMotion;
    s.wheelAngle += (effectiveSpeedMs / wheelRadiusMeters) * dt;
    s.trackOffset = (s.trackOffset + effectiveSpeedMs * dt) % 120;

    // Subtle suspension squat under acceleration / dive under braking
    const accel = (s.speedKmh - prevSpeedRef.current) / Math.max(dt, 0.001);
    prevSpeedRef.current = s.speedKmh;
    const targetPitch = Math.max(-0.018, Math.min(0.018, -accel * 0.00018));
    s.suspensionOffset += (targetPitch - s.suspensionOffset) * Math.min(1, dt * 7);

    // Subtle brake fade even during off state
    if (s.engineState === "off") {
      s.brakeGlow = Math.max(0, s.brakeGlow - dt * 2);
    }

    return { didShiftUp, didShiftDown, didLiftPop, didFinishStart };
  }, []);

  return {
    ref,
    startEngine,
    stopEngine,
    startAccelerate,
    stopAccelerate,
    setRevving,
    setCameraPreset,
    setExploreMode,
    setScrollProgress,
    step,
  };
}
