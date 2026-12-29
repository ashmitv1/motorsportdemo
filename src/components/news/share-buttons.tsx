"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function ShareButtons({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
        <Share2 className="h-3.5 w-3.5 text-[#E10600]" aria-hidden="true" />
        Share
      </span>
      <a
        href={`https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="border border-[#262626] bg-[#121212] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F5F5F5] hover:border-[#E10600]"
      >
        X
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="border border-[#262626] bg-[#121212] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F5F5F5] hover:border-[#E10600]"
      >
        LinkedIn
      </a>
      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="border border-[#262626] bg-[#121212] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F5F5F5] hover:border-[#E10600]"
      >
        WhatsApp
      </a>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex cursor-pointer items-center gap-1.5 border border-[#262626] bg-[#121212] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F5F5F5] hover:border-[#E10600]"
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
            Copied
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" aria-hidden="true" />
            Copy Link
          </>
        )}
      </button>
    </div>
  );
}
