import { cn } from "@/lib/utils/cn";

/**
 * Brief architectural diagonal racing-stripe separator between major sections.
 */
export function RacingStripe({ className }: { className?: string }) {
  return (
    <div
      className={cn("relative h-3 w-full overflow-hidden bg-[#080808]", className)}
      aria-hidden="true"
    >
      <div
        className="h-full w-full opacity-55"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-55deg, transparent 0 18px, #262626 18px 20px, transparent 20px 36px, rgba(225,6,0,0.65) 36px 39px)",
        }}
      />
    </div>
  );
}
