"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motionConfig } from "@/config/motion";
import { cn } from "@/lib/utils/cn";

gsap.registerPlugin(ScrollTrigger);

interface StaggerTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  wordClassName?: string;
  highlightLastWord?: boolean;
  delay?: number;
  immediate?: boolean;
}

/**
 * GSAP word-by-word staggered reveal inspired by Vengeance UI's Stagger Text (MIT).
 * Zero Framer Motion dependency; fully respects prefers-reduced-motion.
 */
export function StaggerText({
  text,
  as = "h2",
  className,
  wordClassName,
  highlightLastWord = false,
  delay = 0,
  immediate = false,
}: StaggerTextProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const words = text.trim().split(/\s+/);
  const Tag = as;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const spans = el.querySelectorAll(".stagger-word-inner");
      gsap.fromTo(
        spans,
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: motionConfig.duration.reveal,
          delay,
          stagger: motionConfig.stagger.tight,
          ease: motionConfig.ease.dramatic,
          clearProps: "transform,opacity",
          ...(immediate
            ? {}
            : {
                scrollTrigger: {
                  trigger: el,
                  start: motionConfig.scrollStart,
                  once: true,
                },
              }),
        }
      );
    }, el);

    return () => ctx.revert();
  }, [delay, immediate]);

  return (
    <div ref={ref}>
      <Tag className={cn(className)}>
        {words.map((word, idx) => {
          const isHighlight = highlightLastWord && idx === words.length - 1;
          return (
            <span
              key={`${word}-${idx}`}
              className="mr-[0.24em] inline-block overflow-hidden align-bottom pb-[0.06em]"
            >
              <span
                className={cn(
                  "stagger-word-inner inline-block",
                  isHighlight && "text-[#E10600]",
                  wordClassName
                )}
              >
                {word}
              </span>
            </span>
          );
        })}
      </Tag>
    </div>
  );
}
