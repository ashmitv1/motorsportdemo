/**
 * Pure CSS infinite marquee inspired by Vengeance UI's Logo Slider (MIT).
 * Displays clearly labelled fictional demonstration partner placeholders.
 */
const DEMO_PARTNERS = [
  "KRONOS LUBRICANTS (DEMO)",
  "MERIDIAN AUDIO (DEMO)",
  "TITAN AERO LABS (DEMO)",
  "STRATOS TELEMETRY (DEMO)",
  "VELOCE APPAREL (DEMO)",
  "BLACKSTONE COMPOSITES (DEMO)",
];

export function PartnerLogoMarquee() {
  const track = [...DEMO_PARTNERS, ...DEMO_PARTNERS];

  return (
    <div
      className="relative overflow-hidden border-y border-[#262626] bg-[#080808] py-7"
      aria-label="Demonstration partner placeholder showcase"
    >
      <div className="marquee-track flex w-max items-center gap-12 px-6 hover:[animation-play-state:paused]">
        {track.map((name, idx) => (
          <div
            key={`${name}-${idx}`}
            className="flex shrink-0 items-center gap-3 font-display text-2xl font-bold uppercase tracking-[0.16em] text-[#71717A] transition-colors hover:text-[#F5F5F5]"
          >
            <span className="h-1.5 w-1.5 bg-[#E10600]" aria-hidden="true" />
            <span>{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
