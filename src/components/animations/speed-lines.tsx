import { cn } from "@/lib/utils/cn";

/**
 * Lightweight CSS/SVG directional speed-lines layer behind editorial headlines.
 */
export function SpeedLines({ className }: { className?: string }) {
  return (
    <div
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-hidden="true"
    >
      <span className="speed-line top-[18%] left-[-15%] w-[42%] opacity-40" />
      <span
        className="speed-line speed-line-crimson top-[42%] left-[-25%] w-[36%] opacity-50"
        style={{ animationDelay: "1.1s" }}
      />
      <span
        className="speed-line top-[74%] left-[-20%] w-[52%] opacity-25"
        style={{ animationDelay: "2.3s" }}
      />
    </div>
  );
}
