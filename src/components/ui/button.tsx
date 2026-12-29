import Link from "next/link";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const variantStyles: Record<Variant, string> = {
  primary:
    "clip-slant-btn bg-[#E10600] text-white hover:bg-[#FF241D] active:bg-[#B80500]",
  outline:
    "border border-[#3A3A40] bg-transparent text-[#F5F5F5] hover:border-[#F5F5F5] hover:bg-white/5",
  ghost: "bg-transparent text-[#A1A1AA] hover:text-[#F5F5F5]",
  danger: "border border-[#E10600]/50 bg-[#E10600]/15 text-[#FF6B66] hover:bg-[#E10600] hover:text-white",
};

const sizeStyles: Record<Size, string> = {
  sm: "px-4 py-2 text-[11px] tracking-[0.16em]",
  md: "px-6 py-3 text-xs tracking-[0.18em]",
  lg: "px-8 py-4 text-xs tracking-[0.2em]",
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 font-bold uppercase transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

interface LinkButtonProps {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
  target?: string;
  rel?: string;
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  target,
  rel,
}: LinkButtonProps) {
  return (
    <Link
      href={href}
      target={target}
      rel={rel}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-bold uppercase transition-all duration-200",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
    >
      {children}
    </Link>
  );
}
