"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Article } from "@/types/database";
import { ARTICLE_CATEGORIES } from "@/config/site";
import { formatEventDate } from "@/lib/utils/dates";
import { getMediaUrl } from "@/lib/utils/slug";
import { cn } from "@/lib/utils/cn";

function categoryLabel(value: string): string {
  return ARTICLE_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

/**
 * Editorial list inspired by Vengeance UI's Image Reveal List (MIT).
 * Zero dependencies. Desktop reveals a live preview panel on hover/focus;
 * mobile displays thumbnails inline cleanly.
 */
export function NewsImageRevealList({ articles }: { articles: Article[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number>(0);
  const preview = articles[hoveredIdx] ?? articles[0];

  if (!preview) return null;

  return (
    <div className="mt-12 grid gap-8 lg:grid-cols-12">
      {/* Interactive Article Rows */}
      <div className="divide-y divide-[#262626] border-y border-[#262626] lg:col-span-7">
        {articles.map((article, idx) => {
          const isActive = idx === hoveredIdx;
          return (
            <Link
              key={article.id}
              href={`/news/${article.slug}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
              className="group flex flex-col gap-4 py-6 transition-colors sm:flex-row sm:items-center sm:justify-between"
            >
              {/* Mobile thumbnail */}
              <img
                src={getMediaUrl(article.cover_path)}
                alt={article.title}
                className="aspect-[16/9] w-full border border-[#262626] object-cover sm:hidden"
                loading="lazy"
              />

              <div className="min-w-0 flex-1 pr-4">
                <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em]">
                  <span className="tabular-nums text-[#E10600]">0{idx + 1}</span>
                  <span className="text-[#E10600]">{categoryLabel(article.category)}</span>
                  <span className="tabular-nums text-[#71717A]">
                    {article.published_at ? formatEventDate(article.published_at) : ""}
                  </span>
                </div>
                <h3
                  className={cn(
                    "mt-2 font-display text-2xl font-extrabold uppercase leading-[1.02] transition-all duration-200 sm:text-3xl",
                    isActive
                      ? "translate-x-1.5 text-[#F5F5F5]"
                      : "text-[#D4D4D8] group-hover:text-[#F5F5F5]"
                  )}
                >
                  {article.title}
                </h3>
              </div>

              <span
                className={cn(
                  "inline-flex h-10 w-10 shrink-0 items-center justify-center border transition-all duration-200",
                  isActive
                    ? "border-[#E10600] bg-[#E10600] text-white"
                    : "border-[#262626] text-[#A1A1AA]"
                )}
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* Desktop Hover Preview Frame */}
      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-28 overflow-hidden border border-[#262626] bg-[#080808]">
          <div className="relative aspect-[16/11] overflow-hidden">
            <img
              key={preview.id}
              src={getMediaUrl(preview.cover_path)}
              alt={preview.title}
              className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-transparent" />
          </div>
          <div className="p-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
              {categoryLabel(preview.category)}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">{preview.summary}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
