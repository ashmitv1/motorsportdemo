/**
 * Centralized Motorsport Motion Design System
 * Consistent GPU-friendly timings, easings and stagger rhythms across the platform.
 */
export const motionConfig = {
  duration: {
    micro: 0.18, // 180ms hover & focus states
    button: 0.25, // 250ms button & link transitions
    card: 0.42, // 420ms card/panel expansions
    reveal: 0.72, // 720ms editorial section reveals
    hero: 1.05, // ~1s coordinated hero timeline
  },
  ease: {
    snappy: "power3.out",
    dramatic: "expo.out",
    smooth: "power2.inOut",
  },
  stagger: {
    tight: 0.045,
    normal: 0.08,
    relaxed: 0.12,
  },
  scrollStart: "top 88%",
} as const;
