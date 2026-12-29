import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { MediaGalleryClient } from "@/components/media/media-gallery-client";
import { getPublishedMedia } from "@/lib/data/repository";
import { ITEMS_PER_PAGE, MEDIA_CATEGORIES } from "@/config/site";
import { cn } from "@/lib/utils/cn";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Media Gallery",
  description:
    "Categorised motorsport photography, behind-the-scenes frames, training sessions and allowlisted video highlights.",
  alternates: { canonical: "/media" },
};

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const activeCategory = sp.category || "all";
  const page = Math.max(1, Number(sp.page) || 1);

  const result = await getPublishedMedia({
    category: activeCategory,
    page,
    pageSize: ITEMS_PER_PAGE,
  });

  const filters = ["all", ...MEDIA_CATEGORIES];

  return (
    <div className="min-h-screen bg-[#080808] pt-32 pb-24 sm:pt-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: "Media" }]} />
        <SectionHeading
          as="h1"
          eyebrow="Photography & Video (Demo)"
          title="Media Vault"
          description="Browse categorised albums with keyboard-accessible lightbox viewing. Videos embed exclusively via allowlisted YouTube and Vimeo links."
        />

        <div
          role="navigation"
          aria-label="Filter media albums"
          className="mt-8 flex flex-wrap gap-2"
        >
          {filters.map((cat) => {
            const isSelected = activeCategory === cat;
            const href =
              cat === "all" ? "/media" : `/media?category=${encodeURIComponent(cat)}`;
            return (
              <Link
                key={cat}
                href={href}
                className={cn(
                  "border px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] transition-colors",
                  isSelected
                    ? "border-[#E10600] bg-[#E10600] text-white"
                    : "border-[#262626] bg-[#121212] text-[#A1A1AA] hover:border-[#F5F5F5] hover:text-[#F5F5F5]"
                )}
              >
                {cat === "all" ? "All Albums" : cat}
              </Link>
            );
          })}
        </div>

        {result.items.length === 0 ? (
          <div className="mt-12">
            <EmptyState
              title="No Media Records Found"
              description="No published images or video highlights match the selected album category."
              actionHref="/media"
              actionLabel="View All Media"
            />
          </div>
        ) : (
          <>
            <MediaGalleryClient items={result.items} />
            <Pagination
              basePath="/media"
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
