import Link from "next/link";
import { cn } from "@/lib/utils/cn";

interface LineHoverLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  active?: boolean;
}

/**
 * Vengeance UI Line Hover Link (MIT) — adapted with racing-red sliding underline.
 * Pure CSS, zero extra dependencies.
 */
export function LineHoverLink({
  href,
  children,
  className,
  active = false,
}: LineHoverLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] transition-colors duration-200",
        active ? "text-[#F5F5F5]" : "text-[#A1A1AA] hover:text-[#F5F5F5]",
        className
      )}
    >
      <span>{children}</span>
      <span
        className={cn(
          "absolute right-0 -bottom-1 left-0 h-[2px] origin-left bg-[#E10600] transition-transform duration-300 ease-out",
          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
        )}
        aria-hidden="true"
      />
    </Link>
  );
}
