import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SafeMarkdown } from "@/components/ui/safe-markdown";
import { ShareButtons } from "@/components/news/share-buttons";
import { JsonLd } from "@/components/seo/json-ld";
import { getPublishedArticleBySlug, getPublishedArticles } from "@/lib/data/repository";
import { ARTICLE_CATEGORIES, getSiteUrl } from "@/config/site";
import { formatEventDate } from "@/lib/utils/dates";
import { getMediaUrl } from "@/lib/utils/slug";

export const dynamic = "force-dynamic";

function labelFor(value: string): string {
  return ARTICLE_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };

  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/news/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.summary,
      publishedTime: article.published_at || undefined,
      images: article.cover_path ? [getMediaUrl(article.cover_path)] : [],
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  if (!article) notFound();

  const relatedRes = await getPublishedArticles({ page: 1, pageSize: 4 });
  const related = relatedRes.items.filter((a) => a.id !== article.id).slice(0, 3);
  const fullUrl = `${getSiteUrl()}/news/${article.slug}`;

  return (
    <article className="min-h-screen bg-[#080808] pt-32 pb-24 sm:pt-36">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: article.title,
          description: article.summary,
          datePublished: article.published_at || article.created_at,
          dateModified: article.updated_at,
          mainEntityOfPage: fullUrl,
        }}
      />
      <div className="mx-auto max-w-[1000px] px-5 sm:px-8">
        <Breadcrumbs
          items={[{ label: "News", href: "/news" }, { label: labelFor(article.category) }]}
        />

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em]">
          <span className="bg-[#E10600] px-2.5 py-1 text-white">
            {labelFor(article.category)}
          </span>
          {article.published_at ? (
            <span className="inline-flex items-center gap-1.5 tabular-nums text-[#A1A1AA]">
              <Calendar className="h-3.5 w-3.5 text-[#E10600]" aria-hidden="true" />
              {formatEventDate(article.published_at)}
            </span>
          ) : null}
          {article.author_name ? (
            <span className="inline-flex items-center gap-1.5 text-[#A1A1AA]">
              <User className="h-3.5 w-3.5 text-[#E10600]" aria-hidden="true" />
              {article.author_name}
            </span>
          ) : null}
        </div>

        <h1 className="mt-5 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold uppercase leading-[0.94] tracking-tight text-[#F5F5F5]">
          {article.title}
        </h1>

        <p className="mt-5 text-lg leading-relaxed text-[#D4D4D8]">{article.summary}</p>

        <div className="mt-6 border-y border-[#262626] py-4">
          <ShareButtons title={article.title} url={fullUrl} />
        </div>

        {article.cover_path ? (
          <figure className="mt-8 overflow-hidden border border-[#262626] bg-[#121212]">
            <img
              src={getMediaUrl(article.cover_path)}
              alt={article.title}
              className="aspect-[16/9] w-full object-cover"
            />
          </figure>
        ) : null}

        <div className="mt-10">
          <SafeMarkdown content={article.body} />
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#262626] pt-8">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A1A1AA] hover:text-[#F5F5F5]"
          >
            <ArrowLeft className="h-4 w-4 text-[#E10600]" aria-hidden="true" />
            Back to News
          </Link>
          <ShareButtons title={article.title} url={fullUrl} />
        </div>
      </div>

      {/* Related Articles */}
      {related.length > 0 ? (
        <div className="mx-auto mt-20 max-w-[1440px] border-t border-[#262626] px-5 pt-16 sm:px-8 lg:px-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E10600]">
            More From The Desk
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/news/${item.slug}`}
                className="group border border-[#262626] bg-[#121212] transition-colors hover:border-[#E10600]"
              >
                <img
                  src={getMediaUrl(item.cover_path)}
                  alt={item.title}
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
                <div className="p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E10600]">
                    {labelFor(item.category)}
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold uppercase leading-tight text-[#F5F5F5] group-hover:text-[#E10600]">
                    {item.title}
                  </h2>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </article>
  );
}
