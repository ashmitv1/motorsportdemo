import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  index?: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  className?: string;
  as?: "h1" | "h2";
}

export function SectionHeading({
  eyebrow,
  title,
  index,
  description,
  actionHref,
  actionLabel,
  className,
  as = "h2",
}: SectionHeadingProps) {
  const Tag = as;

  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-6 border-b border-[#262626] pb-6 md:flex-row md:items-end",
        className
      )}
    >
      <div className="max-w-3xl">
        <div className="mb-3 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.24em]">
          {index ? <span className="tabular-nums text-[#E10600]">{index}</span> : null}
          <span className="h-px w-8 bg-[#E10600]" aria-hidden="true" />
          <span className="text-[#A1A1AA]">{eyebrow}</span>
        </div>
        <Tag
          className={cn(
            "font-display font-extrabold uppercase leading-[0.92] tracking-tight text-[#F5F5F5]",
            as === "h1"
              ? "text-[clamp(3rem,8vw,6.25rem)]"
              : "text-[clamp(2.4rem,5.2vw,4.25rem)]"
          )}
        >
          {title}
        </Tag>
        {description ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            {description}
          </p>
        ) : null}
      </div>

      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="group inline-flex shrink-0 items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F5F5F5] transition-colors hover:text-[#E10600]"
        >
          <span>{actionLabel}</span>
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </Link>
      ) : null}
    </div>
  );
}
