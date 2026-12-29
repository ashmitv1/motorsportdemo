import { cn } from "@/lib/utils/cn";

const badgeMap: Record<string, string> = {
  published: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  draft: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  archived: "border-zinc-600/60 bg-zinc-800/60 text-zinc-400",
  scheduled: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  ongoing: "border-[#E10600]/60 bg-[#E10600]/15 text-[#FF6B66]",
  completed: "border-zinc-600/70 bg-zinc-800/60 text-zinc-200",
  postponed: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  cancelled: "border-red-500/40 bg-red-500/10 text-red-300",
  new: "border-[#E10600]/60 bg-[#E10600]/15 text-[#FF6B66]",
  contacted: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  closed: "border-zinc-600/70 bg-zinc-800/60 text-zinc-400",
  championship: "border-[#E10600]/60 bg-[#E10600]/15 text-[#FF6B66]",
  training: "border-zinc-600/70 bg-zinc-900 text-zinc-200",
  b2b: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  general: "border-zinc-600/70 bg-zinc-800/60 text-zinc-300",
};

interface StatusBadgeProps {
  status: string;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const key = status.toLowerCase();
  const styles = badgeMap[key] ?? "border-[#3A3A40] bg-[#161618] text-[#A1A1AA]";
  return (
    <span
      className={cn(
        "inline-flex items-center border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em]",
        styles,
        className
      )}
    >
      {label ?? status.replace(/_/g, " ")}
    </span>
  );
}
