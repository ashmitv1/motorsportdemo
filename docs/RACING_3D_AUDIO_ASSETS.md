# 3D Formula Car Model & Engine Audio — Asset & License Report

## 1. Current Active Assets (100% Original, Commercial-Use Safe)

| Asset / System | Implementation | License | Size / Network Cost |
|---|---|---|---|
| **3D Formula Open-Wheel Car** | Sculpted procedural Three.js / React Three Fiber PBR model (`src/components/three/FormulaCarModel.tsx`) with matte carbon monocoque, front/rear wings, DRS flap, halo, driver helmet, steering wheel shift LEDs, double-wishbone suspension, glowing brake discs, pulsing rain light, exhaust pop cone, and 4 separate rotating slick wheels. | Original code (project-owned, zero third-party copyright) | **0 KB external download** (instant render, zero missing GLB) |
| **Engine Audio System** | Multi-layer Web Audio API procedural Formula V6/V10 synthesizer (`src/hooks/useEngineAudio.ts`): dual firing-order harmonic oscillators, sub-bass combustion thump, waveshaped distortion, dynamic intake bandpass filter, turbo/MGU-H spool whine, exhaust airflow noise, and pneumatic gear-shift cut + pop transients synced to real-time simulated RPM. | Original code (project-owned, zero copyrighted broadcast audio) | **0 KB external download** (zero missing MP3s) |
| **Moving Wet-Asphalt Track** | Procedural track surface, lane markings, alternating crimson/white apex kerbs, and passing overhead light gantries (`src/components/three/RacingTrack.tsx`). | Original code | **0 KB external download** |
| **Static Hero Fallback** | `public/images/hero-car.jpg` (existing bespoke generated motorsport image). | Project asset (no team logos) | Loaded locally |

### Why No Third-Party GLB / MP3 Was Silently Bundled
- **Sketchfab / Poly Pizza:** Require account login and per-asset license verification (many Formula 1 models carry team trademarks or NC licenses).
- **Freesound / Pixabay:** Require individual file license verification and login downloads; Formula 1 broadcast/YouTube audio is strictly prohibited.
- No unlicensed assets were used, and no paid models or audio libraries were purchased.

## 2. Optional Upgrade Path — Licensed GLB Model

When the client approves and supplies a commercially licensed Formula-style GLB (≤ 5 MB, no unauthorized team trademarks):
1. Optimize geometry/textures (e.g., Draco / Meshopt via `gltf-transform`).
2. Save to `public/models/formula-car.glb`.
3. Update `src/config/racingExperience.ts` → set `model.glbPath = "/models/formula-car.glb"` and wire `useGLTF` inside `FormulaCarModel.tsx` (attaching wheel rotation refs to the model's front/rear wheel meshes).

## 3. Optional Upgrade Path — Licensed Audio Recordings

If the client supplies verified CC0/Pixabay/commercial recordings:
- Place approved files under `public/audio/`:
  - `engine-start.mp3`
  - `engine-idle.mp3`
  - `engine-acceleration.mp3`
  - `engine-high-rpm.mp3`
  - `gear-shift.mp3`
  - `engine-deceleration.mp3`
- Record each file's author, source URL, and license certificate in this document before deployment.

## 4. Safety, Autoplay & Performance Defaults
- **Audio starts muted / silent** on page load and unlocks strictly after explicit visitor interaction (`START ENGINE`, `ACCELERATE`, `REV THE ENGINE`, or unmute toggle).
- Audio fades out automatically when the hero leaves the viewport, when the browser tab becomes hidden (`visibilitychange`), or when navigating to another page (closes `AudioContext`).
- **Adaptive quality:** Uses `useDeviceCapabilities()` to scale DPR (`1.0` low-end, `1.25` mobile, `1.5` desktop) and disable shadows/antialiasing on low-end hardware.
- **Reduced motion & WebGL fallback:** Automatically falls back to the static hero photograph (`public/images/hero-car.jpg`) while keeping all hero copy, CTAs, and optional audio controls functional.
- **Simulated telemetry:** HUD displays `RPM`, `KM/H`, `GEAR`, `ENGINE`, and animated shift lights computed locally from `useCarSimulation.ts`, explicitly labelled **`SIMULATED TELEMETRY`**.
