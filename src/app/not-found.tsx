import Link from "next/link";
import { ArrowLeft, Flag } from "lucide-react";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#080808] px-6 py-24 text-center"
    >
      <div className="bg-telemetry-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative z-10 max-w-xl">
        <div className="mb-6 inline-flex items-center gap-2 border border-[#262626] bg-[#121212] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#E10600]">
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          Off Track · 404
        </div>
        <h1 className="font-display text-[clamp(5.5rem,18vw,11rem)] font-extrabold leading-[0.85] tracking-tight text-[#F5F5F5]">
          404
        </h1>
        <p className="mt-4 font-display text-2xl font-bold uppercase tracking-wider text-[#F5F5F5] sm:text-3xl">
          Sector Not Found
        </p>
        <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
          The page you are looking for may have been archived, unpublished, or moved off the
          racing line. Return to the paddock to continue exploring.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="clip-slant-btn inline-flex items-center gap-2 bg-[#E10600] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#FF241D]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            href="/calendar"
            className="inline-flex items-center gap-2 border border-[#262626] bg-[#121212] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#F5F5F5] transition-colors hover:border-[#F5F5F5]"
          >
            Race Calendar
          </Link>
        </div>
      </div>
    </main>
  );
}
