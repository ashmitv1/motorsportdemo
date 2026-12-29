import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { getPublishedArticles } from "@/lib/data/repository";
import { ARTICLE_CATEGORIES, ITEMS_PER_PAGE } from "@/config/site";
import { formatEventDate } from "@/lib/utils/dates";
import { getMediaUrl } from "@/lib/utils/slug";
import { cn } from "@/lib/utils/cn";
import type { ArticleCategory } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "News & Race Reports",
  description:
    "Latest motorsport news, race reports, championship announcements, driver updates and training briefings.",
  alternates: { canonical: "/news" },
};

function labelFor(value: string): string {
  return ARTICLE_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const activeCategory = (sp.category || "all") as ArticleCategory | "all";
  const page = Math.max(1, Number(sp.page) || 1);

  const result = await getPublishedArticles({
    category: activeCategory,
    page,
    pageSize: ITEMS_PER_PAGE,
  });

  const featuredLead = page === 1 && activeCategory === "all" ? result.items[0] : null;
  const gridItems = featuredLead ? result.items.slice(1) : result.items;

  return (
    <div className="min-h-screen bg-[#080808] pt-32 pb-24 sm:pt-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: "News" }]} />
        <SectionHeading
          as="h1"
          eyebrow="Editorial & Dispatches (Demo)"
          title="News & Race Reports"
          description="Published editorial coverage managed inside the CMS. Draft articles remain strictly private until approved."
        />

        {/* Category Filters */}
        <div className="mt-8 flex flex-wrap gap-2">
          {[{ value: "all", label: "All Stories" }, ...ARTICLE_CATEGORIES].map((cat) => {
            const isSelected = activeCategory === cat.value;
            const href =
              cat.value === "all" ? "/news" : `/news?category=${encodeURIComponent(cat.value)}`;
            return (
              <Link
                key={cat.value}
                href={href}
                className={cn(
                  "border px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] transition-colors",
                  isSelected
                    ? "border-[#E10600] bg-[#E10600] text-white"
                    : "border-[#262626] bg-[#121212] text-[#A1A1AA] hover:border-[#F5F5F5] hover:text-[#F5F5F5]"
                )}
              >
                {cat.label}
              </Link>
            );
          })}
        </div>

        {result.items.length === 0 ? (
          <div className="mt-12">
            <EmptyState
              title="No Published Articles"
              description="No published news or race reports match this category filter."
              actionHref="/news"
              actionLabel="Show All News"
            />
          </div>
        ) : (
          <>
            {/* Featured Lead Story */}
            {featuredLead ? (
              <Link
                href={`/news/${featuredLead.slug}`}
                className="group mt-10 grid overflow-hidden border border-[#262626] bg-[#121212] transition-colors hover:border-[#E10600] lg:grid-cols-12"
              >
                <div className="relative lg:col-span-7">
                  <img
                    src={getMediaUrl(featuredLead.cover_path)}
                    alt={featuredLead.title}
                    className="aspect-[16/10] h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-5">
                  <div>
                    <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em]">
                      <span className="bg-[#E10600] px-2.5 py-0.5 text-white">Featured</span>
                      <span className="text-[#E10600]">{labelFor(featuredLead.category)}</span>
                    </div>
                    <h2 className="mt-5 font-display text-4xl font-extrabold uppercase leading-[0.94] text-[#F5F5F5] transition-colors group-hover:text-[#E10600] sm:text-5xl">
                      {featuredLead.title}
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
                      {featuredLead.summary}
                    </p>
                  </div>
                  <div className="mt-8 flex items-center justify-between border-t border-[#262626] pt-4 text-xs">
                    <span className="tabular-nums text-[#71717A]">
                      {featuredLead.published_at ? formatEventDate(featuredLead.published_at) : ""}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.18em] text-[#F5F5F5] group-hover:text-[#E10600]">
                      Read Feature
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            ) : null}

            {/* Grid */}
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {gridItems.map((article) => (
                <Link
                  key={article.id}
                  href={`/news/${article.slug}`}
                  className="group flex flex-col border border-[#262626] bg-[#121212] transition-colors hover:border-[#E10600]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#18181B]">
                    <img
                      src={getMediaUrl(article.cover_path)}
                      alt={article.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.2em]">
                      <span className="text-[#E10600]">{labelFor(article.category)}</span>
                      <span className="tabular-nums text-[#71717A]">
                        {article.published_at ? formatEventDate(article.published_at) : ""}
                      </span>
                    </div>
                    <h2 className="mt-3 font-display text-2xl font-extrabold uppercase leading-[1.04] text-[#F5F5F5] group-hover:text-[#E10600]">
                      {article.title}
                    </h2>
                    <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-[#A1A1AA]">
                      {article.summary}
                    </p>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F5F5F5]">
                      Read Report
                      <ArrowRight className="h-3.5 w-3.5 text-[#E10600]" aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <Pagination
              basePath="/news"
              page={result.page}
              totalPages={result.totalPages}
              searchParams={{ category: activeCategory }}
            />
          </>
        )}
      </div>
    </div>
  );
}
