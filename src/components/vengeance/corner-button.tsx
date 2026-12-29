import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface CornerButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "outline";
  className?: string;
}

/**
 * Vengeance UI Corner Button (MIT) — adapted for motorsport angular geometry.
 * Pure CSS, zero extra dependencies. Animated corner bracket markers expand on hover.
 */
export function CornerButton({
  href,
  children,
  variant = "primary",
  className,
}: CornerButtonProps) {
  const isPrimary = variant === "primary";

  return (
    <Link
      href={href}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2.5 overflow-hidden px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] transition-colors duration-200",
        isPrimary
          ? "bg-[#E10600] text-white hover:bg-[#FF241D]"
          : "border border-[#3A3A40] bg-[#080808]/60 text-[#F5F5F5] hover:border-[#E10600]",
        className
      )}
    >
      {/* Animated corner brackets */}
      <span
        className="pointer-events-none absolute top-1 left-1 h-2 w-2 border-t-2 border-l-2 border-white/80 transition-all duration-200 group-hover:top-0.5 group-hover:left-0.5 group-hover:h-3 group-hover:w-3"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute right-1 bottom-1 h-2 w-2 border-r-2 border-b-2 border-white/80 transition-all duration-200 group-hover:right-0.5 group-hover:bottom-0.5 group-hover:h-3 group-hover:w-3"
        aria-hidden="true"
      />
      <span>{children}</span>
      <ArrowRight
        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
        aria-hidden="true"
      />
    </Link>
  );
}
