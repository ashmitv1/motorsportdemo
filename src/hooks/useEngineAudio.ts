"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { racingExperienceConfig } from "@/config/racingExperience";

interface EngineAudioNodes {
  ctx: AudioContext;
  masterGain: GainNode;
  engineGain: GainNode;
  oscA: OscillatorNode;
  oscB: OscillatorNode;
  subOsc: OscillatorNode;
  turboOsc: OscillatorNode;
  turboGain: GainNode;
  intakeFilter: BiquadFilterNode;
  noiseGain: GainNode;
  noiseFilter: BiquadFilterNode;
  shaper: WaveShaperNode;
}

function makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
  const samples = 256;
  const buffer = new ArrayBuffer(samples * 4);
  const curve = new Float32Array(buffer);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

/**
 * Multi-layer procedural Formula V6/V10 engine synthesizer built on the Web Audio API.
 * - Zero missing MP3 files, zero unlicensed broadcast recordings.
 * - Starts ONLY after explicit user interaction (browser autoplay safe).
 * - Crossfades harmonics, intake resonance, turbo whine, and gear-shift pops directly from RPM.
 */
export function useEngineAudio() {
  const nodesRef = useRef<EngineAudioNodes | null>(null);
  const [muted, setMuted] = useState(true);
  const [volume, setVolumeState] = useState<number>(
    racingExperienceConfig.audio.defaultVolume
  );
  const [active, setActive] = useState(false);
  const volumeRef = useRef<number>(racingExperienceConfig.audio.defaultVolume);
  const mutedRef = useRef<boolean>(true);

  const ensureAudioGraph = useCallback((): EngineAudioNodes | null => {
    if (typeof window === "undefined") return null;
    if (nodesRef.current) return nodesRef.current;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);

    const engineGain = ctx.createGain();
    engineGain.gain.value = 0.0001;

    const shaper = ctx.createWaveShaper();
    shaper.curve = makeDistortionCurve(18);
    shaper.oversample = "2x";

    const intakeFilter = ctx.createBiquadFilter();
    intakeFilter.type = "bandpass";
    intakeFilter.frequency.value = 420;
    intakeFilter.Q.value = 1.6;

    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = "lowshelf";
    lowShelf.frequency.value = 140;
    lowShelf.gain.value = 4.5;

    // Primary cylinder firing-order sawtooth pair
    const oscA = ctx.createOscillator();
    oscA.type = "sawtooth";
    oscA.frequency.value = 140;

    const oscB = ctx.createOscillator();
    oscB.type = "triangle";
    oscB.frequency.value = 280;

    // Combustion sub harmonic
    const subOsc = ctx.createOscillator();
    subOsc.type = "sine";
    subOsc.frequency.value = 70;

    const subGain = ctx.createGain();
    subGain.gain.value = 0.55;

    // Turbo / MGU-H spool whine
    const turboOsc = ctx.createOscillator();
    turboOsc.type = "sine";
    turboOsc.frequency.value = 1100;

    const turboGain = ctx.createGain();
    turboGain.gain.value = 0.0001;

    // Exhaust hiss / turbulent airflow noise buffer
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 900;
    noiseFilter.Q.value = 0.8;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.05;

    oscA.connect(shaper);
    oscB.connect(shaper);
    shaper.connect(intakeFilter);
    intakeFilter.connect(lowShelf);
    lowShelf.connect(engineGain);

    subOsc.connect(subGain);
    subGain.connect(engineGain);

    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(engineGain);

    turboOsc.connect(turboGain);
    turboGain.connect(masterGain);
    engineGain.connect(masterGain);

    oscA.start();
    oscB.start();
    subOsc.start();
    turboOsc.start();
    noiseSrc.start();

    const bundle: EngineAudioNodes = {
      ctx,
      masterGain,
      engineGain,
      oscA,
      oscB,
      subOsc,
      turboOsc,
      turboGain,
      intakeFilter,
      noiseGain,
      noiseFilter,
      shaper,
    };
    nodesRef.current = bundle;
    return bundle;
  }, []);

  const applyMasterGain = useCallback((fadeSec = 0.12) => {
    const n = nodesRef.current;
    if (!n) return;
    const target = mutedRef.current
      ? 0
      : volumeRef.current * racingExperienceConfig.audio.maxSafeGain;
    n.masterGain.gain.cancelScheduledValues(n.ctx.currentTime);
    n.masterGain.gain.setTargetAtTime(target, n.ctx.currentTime, fadeSec);
  }, []);

  const unlockAndStart = useCallback(async () => {
    const n = ensureAudioGraph();
    if (!n) return;
    if (n.ctx.state === "suspended") {
      try {
        await n.ctx.resume();
      } catch {
        return;
      }
    }
    mutedRef.current = false;
    setMuted(false);
    setActive(true);
    applyMasterGain(0.18);
  }, [ensureAudioGraph, applyMasterGain]);

  const stopAudio = useCallback(() => {
    const n = nodesRef.current;
    if (!n) return;
    n.engineGain.gain.setTargetAtTime(0.0001, n.ctx.currentTime, 0.12);
    n.turboGain.gain.setTargetAtTime(0.0001, n.ctx.currentTime, 0.1);
    setActive(false);
  }, []);

  const toggleMute = useCallback(async () => {
    const nextMuted = !mutedRef.current;
    if (!nextMuted) {
      const n = ensureAudioGraph();
      if (n && n.ctx.state === "suspended") {
        try {
          await n.ctx.resume();
        } catch {
          return;
        }
      }
      setActive(true);
    }
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    applyMasterGain(0.1);
  }, [ensureAudioGraph, applyMasterGain]);

  const setVolume = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(1, next));
      volumeRef.current = clamped;
      setVolumeState(clamped);
      if (clamped > 0 && mutedRef.current) {
        mutedRef.current = false;
        setMuted(false);
      }
      applyMasterGain(0.06);
    },
    [applyMasterGain]
  );

  /** Called directly inside useFrame — zero React re-renders */
  const updateFromSimulation = useCallback(
    (rpm: number, throttle: number, isRunning: boolean) => {
      const n = nodesRef.current;
      if (!n || n.ctx.state !== "running") return;

      const t = n.ctx.currentTime;
      if (!isRunning || rpm < 120) {
        n.engineGain.gain.setTargetAtTime(0.0001, t, 0.15);
        n.turboGain.gain.setTargetAtTime(0.0001, t, 0.12);
        return;
      }

      // Formula 6-cyl harmonic firing frequency (~RPM / 20 for rich aggressive pitch)
      const baseHz = Math.max(48, (rpm / 60) * 3.1);
      n.oscA.frequency.setTargetAtTime(baseHz, t, 0.025);
      n.oscB.frequency.setTargetAtTime(baseHz * 2.01, t, 0.025);
      n.subOsc.frequency.setTargetAtTime(baseHz * 0.5, t, 0.03);

      // Intake & exhaust brightness scales with throttle and RPM
      const filterHz = 280 + (rpm / 15000) * 1950 + throttle * 550;
      n.intakeFilter.frequency.setTargetAtTime(filterHz, t, 0.03);
      n.noiseFilter.frequency.setTargetAtTime(600 + (rpm / 15000) * 2600, t, 0.04);
      n.noiseGain.gain.setTargetAtTime(0.04 + throttle * 0.14, t, 0.04);

      const level = 0.24 + (rpm / 15000) * 0.42 + throttle * 0.22;
      n.engineGain.gain.setTargetAtTime(level, t, 0.03);

      // High-frequency turbo spool whine above 5,500 RPM
      const turboNorm = Math.max(0, (rpm - 5500) / 9500);
      n.turboOsc.frequency.setTargetAtTime(1400 + turboNorm * 3200, t, 0.05);
      n.turboGain.gain.setTargetAtTime(
        turboNorm * (0.045 + throttle * 0.05),
        t,
        0.05
      );
    },
    []
  );

  /** Crisp pneumatic paddle-shift cut & exhaust pop burst */
  const triggerShiftPop = useCallback((intensity = 1) => {
    const n = nodesRef.current;
    if (!n || mutedRef.current || n.ctx.state !== "running") return;
    const t = n.ctx.currentTime;

    // Brief ignition cut dip
    const prevGain = n.engineGain.gain.value;
    n.engineGain.gain.setValueAtTime(Math.max(0.05, prevGain * 0.35), t);
    n.engineGain.gain.setTargetAtTime(Math.max(0.25, prevGain), t + 0.06, 0.04);

    // Exhaust bark transient
    const popOsc = n.ctx.createOscillator();
    const popGain = n.ctx.createGain();
    popOsc.type = "triangle";
    popOsc.frequency.setValueAtTime(160 + Math.random() * 60, t);
    popOsc.frequency.exponentialRampToValueAtTime(48, t + 0.11);

    popGain.gain.setValueAtTime(0.32 * intensity, t);
    popGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    popOsc.connect(popGain);
    popGain.connect(n.masterGain);
    popOsc.start(t);
    popOsc.stop(t + 0.13);
  }, []);

  /** Fade safely when hero leaves viewport or tab becomes hidden */
  const setTemporarilyPaused = useCallback(
    (paused: boolean) => {
      const n = nodesRef.current;
      if (!n) return;
      const target =
        paused || mutedRef.current
          ? 0
          : volumeRef.current * racingExperienceConfig.audio.maxSafeGain;
      n.masterGain.gain.setTargetAtTime(target, n.ctx.currentTime, 0.12);
    },
    []
  );

  // Clean up on unmount & tab visibility change
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        setTemporarilyPaused(true);
      } else {
        setTemporarilyPaused(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      const n = nodesRef.current;
      if (n) {
        try {
          n.masterGain.gain.value = 0;
          void n.ctx.close();
        } catch {
          // ignore close errors
        }
        nodesRef.current = null;
      }
    };
  }, [setTemporarilyPaused]);

  return {
    muted,
    volume,
    active,
    unlockAndStart,
    stopAudio,
    toggleMute,
    setVolume,
    updateFromSimulation,
    triggerShiftPop,
    setTemporarilyPaused,
  };
}
