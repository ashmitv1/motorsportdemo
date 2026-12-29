"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motionConfig } from "@/config/motion";
import { cn } from "@/lib/utils/cn";

gsap.registerPlugin(ScrollTrigger);

interface ImageRevealProps {
  children: React.ReactNode;
  direction?: "left" | "right" | "up";
  className?: string;
}

/**
 * Directional clip-path mask reveal for motorsport photography.
 */
export function ImageReveal({
  children,
  direction = "up",
  className,
}: ImageRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fromClip =
      direction === "left"
        ? "inset(0 100% 0 0)"
        : direction === "right"
        ? "inset(0 0 0 100%)"
        : "inset(100% 0 0 0)";

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { clipPath: fromClip, scale: 1.04 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          duration: 0.9,
          ease: motionConfig.ease.dramatic,
          clearProps: "clipPath,transform",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [direction]);

  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      {children}
    </div>
  );
}
