"use client";

import { useEffect, useState } from "react";

export interface DeviceCapabilities {
  webglSupported: boolean;
  isMobile: boolean;
  isLowEnd: boolean;
  maxDpr: number;
  ready: boolean;
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const [caps, setCaps] = useState<DeviceCapabilities>({
    webglSupported: false,
    isMobile: false,
    isLowEnd: false,
    maxDpr: 1.5,
    ready: false,
  });

  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const cores = navigator.hardwareConcurrency || 4;
    const memory = nav.deviceMemory ?? 4;
    const isLowEnd = cores <= 2 || memory <= 2;
    const webglSupported = detectWebGL();

    setCaps({
      webglSupported,
      isMobile,
      isLowEnd,
      maxDpr: isLowEnd ? 1 : isMobile ? 1.25 : 1.5,
      ready: true,
    });
  }, []);

  return caps;
}
