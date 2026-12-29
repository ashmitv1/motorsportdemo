"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Play, X } from "lucide-react";
import type { MediaItem } from "@/types/database";
import { getMediaUrl } from "@/lib/utils/slug";
import { parseSafeVideoUrl } from "@/lib/utils/video";

export function MediaGalleryClient({ items }: { items: MediaItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(() => {
    setActiveIndex((i) => (i === null ? null : (i - 1 + items.length) % items.length));
  }, [items.length]);
  const next = useCallback(() => {
    setActiveIndex((i) => (i === null ? null : (i + 1) % items.length));
  }, [items.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, close, prev, next]);

  const activeItem = activeIndex !== null ? items[activeIndex] ?? null : null;
  const parsedVideo =
    activeItem && activeItem.media_type === "video" && activeItem.external_url
      ? parseSafeVideoUrl(activeItem.external_url)
      : null;

  return (
    <>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => {
          const thumbSrc =
            item.media_type === "video"
              ? getMediaUrl(item.thumbnail_path || "/images/track-action-2.jpg")
              : getMediaUrl(item.asset_path);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="group relative cursor-pointer overflow-hidden border border-[#262626] bg-[#121212] text-left transition-colors hover:border-[#E10600] focus-visible:outline-none"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#18181B]">
                <img
                  src={thumbSrc}
                  alt={item.alt_text}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-transparent to-transparent" />
                {item.media_type === "video" ? (
                  <span className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-white/40 bg-[#E10600]/90 text-white transition-transform group-hover:scale-110">
                    <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                  </span>
                ) : null}
                <span className="absolute top-3 left-3 border border-white/15 bg-[#080808]/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F5F5F5]">
                  {item.media_type === "video" ? "Video" : item.category}
                </span>
              </div>
              <div className="p-4">
                <h2 className="font-display text-2xl font-bold uppercase leading-tight text-[#F5F5F5] group-hover:text-[#E10600]">
                  {item.title || item.category}
                </h2>
                {item.caption ? (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
                    {item.caption}
                  </p>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>

      {/* Accessible Lightbox Modal */}
      {activeItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title || activeItem.alt_text}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#080808]/95 p-4 backdrop-blur-sm sm:p-8"
          onClick={close}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col border border-[#262626] bg-[#121212]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#262626] px-5 py-3">
              <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em]">
                <span className="text-[#E10600]">{activeItem.category}</span>
                <span className="tabular-nums text-[#71717A]">
                  {(activeIndex ?? 0) + 1} / {items.length}
                </span>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close lightbox"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#262626] text-[#F5F5F5] hover:border-[#E10600] hover:text-[#E10600]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Viewport */}
            <div className="relative flex min-h-[280px] flex-1 items-center justify-center overflow-hidden bg-[#080808]">
              {activeItem.media_type === "video" ? (
                parsedVideo?.embedUrl ? (
                  <iframe
                    src={parsedVideo.embedUrl}
                    title={activeItem.title || "Video highlight"}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="aspect-video w-full max-h-[65vh]"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-10 text-center">
                    <p className="text-sm text-[#A1A1AA]">
                      Direct embed is unavailable for this video provider.
                    </p>
                    {parsedVideo?.safeExternalUrl ? (
                      <a
                        href={parsedVideo.safeExternalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-2 bg-[#E10600] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-white"
                      >
                        Watch Externally
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                )
              ) : (
                <img
                  src={getMediaUrl(activeItem.asset_path)}
                  alt={activeItem.alt_text}
                  className="max-h-[65vh] w-auto object-contain"
                />
              )}

              {items.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous media item"
                    className="absolute top-1/2 left-3 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/20 bg-[#080808]/80 text-white hover:border-[#E10600] hover:bg-[#E10600]"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next media item"
                    className="absolute top-1/2 right-3 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/20 bg-[#080808]/80 text-white hover:border-[#E10600] hover:bg-[#E10600]"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              ) : null}
            </div>

            {/* Caption Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#262626] px-5 py-4">
              <div>
                <h3 className="font-display text-2xl font-bold uppercase text-[#F5F5F5]">
                  {activeItem.title || activeItem.category}
                </h3>
                {activeItem.caption ? (
                  <p className="mt-1 text-sm text-[#A1A1AA]">{activeItem.caption}</p>
                ) : null}
              </div>
              {activeItem.media_type === "video" && parsedVideo?.safeExternalUrl ? (
                <a
                  href={parsedVideo.safeExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-[#262626] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F5F5F5] hover:border-[#E10600]"
                >
                  Open Source
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
