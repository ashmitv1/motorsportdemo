"use client";

import React, { Component, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const HeroSceneCanvas = dynamic(() => import("./hero-scene-canvas"), {
  ssr: false,
  loading: () => null,
});

class SceneErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function Hero3DLayer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [supported, setSupported] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !canUseWebGL()) {
      setSupported(false);
      return;
    }
    // Slight defer so static hero image & LCP text paint first
    const timer = window.setTimeout(() => setSupported(true), 220);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-[2] hidden opacity-70 mix-blend-screen md:block"
      aria-hidden="true"
    >
      {supported ? (
        <SceneErrorBoundary>
          <HeroSceneCanvas active={inView} />
        </SceneErrorBoundary>
      ) : null}
    </div>
  );
}
