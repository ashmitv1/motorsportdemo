import { Inbox } from "lucide-react";
import { LinkButton } from "@/components/ui/button";

interface EmptyStateProps {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}

export function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-[#262626] bg-[#121212]/60 px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center border border-[#262626] bg-[#080808] text-[#E10600]">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-[#F5F5F5]">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm text-[#A1A1AA]">{description}</p>
      {actionHref && actionLabel ? (
        <div className="mt-6">
          <LinkButton href={actionHref} variant="outline" size="sm">
            {actionLabel}
          </LinkButton>
        </div>
      ) : null}
    </div>
  );
}
