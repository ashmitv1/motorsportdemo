"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary triggered:", error.digest || "no-digest");
  }, [error]);

  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-[#080808] px-6 py-24 text-center"
    >
      <div className="max-w-lg border border-[#262626] bg-[#121212] p-10">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#E10600]">
          System Notice
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[#F5F5F5]">
          Red Flag — Temporary Error
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
          We encountered an unexpected interruption while loading this page. Please retry or
          return to the homepage.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={reset}
            className="clip-slant-btn inline-flex items-center gap-2 bg-[#E10600] px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#FF241D]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </button>
          <Link
            href="/"
            className="border border-[#262626] px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#F5F5F5] transition-colors hover:border-[#F5F5F5]"
          >
            Homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
