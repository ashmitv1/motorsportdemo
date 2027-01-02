export type CameraPresetId =
  | "front-three-quarter"
  | "side-profile"
  | "rear-aero"
  | "cockpit"
  | "trackside-low";

export interface CameraPresetConfig {
  id: CameraPresetId;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export const CAMERA_PRESETS: CameraPresetConfig[] = [
  {
    id: "front-three-quarter",
    label: "Front 3/4",
    shortLabel: "3/4",
    position: [4.6, 1.48, 4.6],
    target: [-0.95, 0.42, 0.0],
    fov: 37,
  },
  {
    id: "side-profile",
    label: "Side Profile",
    shortLabel: "Side",
    position: [0.25, 1.05, 6.4],
    target: [0.05, 0.45, 0.0],
    fov: 34,
  },
  {
    id: "rear-aero",
    label: "Rear Aero",
    shortLabel: "Rear",
    position: [-4.8, 1.38, 3.8],
    target: [0.0, 0.48, 0.0],
    fov: 38,
  },
  {
    id: "cockpit",
    label: "Cockpit",
    shortLabel: "Cockpit",
    position: [-0.28, 1.22, 0.0],
    target: [3.2, 0.6, 0.0],
    fov: 52,
  },
  {
    id: "trackside-low",
    label: "Low Trackside",
    shortLabel: "Low",
    position: [4.6, 0.42, 3.2],
    target: [-0.2, 0.4, 0.0],
    fov: 35,
  },
];

export const racingExperienceConfig = {
  /**
   * Drop an approved, commercially licensed GLB (<= 5 MB) at
   * public/models/formula-car.glb and set glbPath: "/models/formula-car.glb"
   * to swap out the built-in sculpted procedural Formula model.
   */
  model: {
    glbPath: "" as string,
    maxSizeMb: 5,
    isProceduralFallback: true,
  },
  audio: {
    /**
     * Synthesizes a multi-harmonic Formula-style engine using Web Audio API by default
     * (zero missing MP3s, zero unlicensed broadcast recordings).
     * Drop verified CC0/licensed recordings in public/audio/ to extend later.
     */
    defaultVolume: 0.45,
    maxSafeGain: 0.55,
  },
  engine: {
    idleRpm: 4200,
    maxRpm: 15000,
    shiftUpRpm: 13800,
    shiftDownRpm: 7200,
    maxSpeedKmh: 332,
    wheelRadiusMeters: 0.36,
  },
  /** Gear speed ceilings (KM/H) for realistic 8-speed Formula sequential box */
  gearMaxSpeeds: [0, 92, 134, 174, 212, 248, 282, 310, 332] as const,
} as const;
