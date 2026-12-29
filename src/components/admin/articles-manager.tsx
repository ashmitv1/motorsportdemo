"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Edit3, Eye, Plus, X } from "lucide-react";
import { saveArticleAction, setArticleStatusAction } from "@/actions/admin-actions";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { SafeMarkdown } from "@/components/ui/safe-markdown";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { ARTICLE_CATEGORIES } from "@/config/site";
import { formatEventDate } from "@/lib/utils/dates";
import { slugify } from "@/lib/utils/slug";
import type { Article, ArticleCategory, PublicationStatus } from "@/types/database";

const inputCls =
  "w-full border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#E10600] focus:outline-none";
const labelCls =
  "mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#A1A1AA]";

export function ArticlesManager({ initialArticles }: { initialArticles: Article[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Article | "new" | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<ArticleCategory>("news");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [coverPath, setCoverPath] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [pubStatus, setPubStatus] = useState<PublicationStatus>("draft");

  function openNew() {
    setEditing("new");
    setPreviewMode(false);
    setTitle("");
    setSlug("");
    setCategory("news");
    setSummary("");
    setBody("## Headline Section\n\nWrite your race report or announcement in safe Markdown...");
    setCoverPath("/images/track-action-1.jpg");
    setAuthorName("Editorial Desk");
    setIsFeatured(false);
    setPubStatus("draft");
    setFeedback(null);
  }

  function openEdit(a: Article) {
    setEditing(a);
    setPreviewMode(false);
    setTitle(a.title);
    setSlug(a.slug);
    setCategory(a.category);
    setSummary(a.summary);
    setBody(a.body);
    setCoverPath(a.cover_path || "");
    setAuthorName(a.author_name || "");
    setIsFeatured(a.is_featured);
    setPubStatus(a.publication_status);
    setFeedback(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      title,
      slug: slug || slugify(title),
      category,
      summary,
      body,
      cover_path: coverPath || null,
      author_name: authorName || null,
      is_featured: isFeatured,
      publication_status: pubStatus,
      published_at:
        editing && editing !== "new"
          ? editing.published_at || (pubStatus === "published" ? new Date().toISOString() : null)
          : pubStatus === "published"
          ? new Date().toISOString()
          : null,
    };

    const res = await saveArticleAction(editing === "new" || !editing ? null : editing.id, payload);
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error || "Unable to save article." });
      return;
    }
    setFeedback({ type: "ok", text: res.message || "Article saved." });
    setEditing(null);
    router.refresh();
  }

  async function quickStatus(id: string, status: PublicationStatus) {
    if (status === "archived" && !window.confirm("Archive this article? It will be removed from public listings and sitemap.")) {
      return;
    }
    const res = await setArticleStatusAction(id, status);
    setFeedback(res.ok ? { type: "ok", text: res.message || "Updated." } : { type: "err", text: res.error || "Failed." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">CMS</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase text-[#F5F5F5]">
            News & Race Reports
          </h1>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Uses sanitized Markdown (raw HTML stripped) to prevent stored XSS.
          </p>
        </div>
        <Button onClick={openNew} size="sm">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Article
        </Button>
      </div>

      {feedback ? (
        <div
          className={`flex items-center gap-2 border p-3.5 text-sm ${
            feedback.type === "ok"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-[#E10600]/50 bg-[#E10600]/10 text-[#FFB3B0]"
          }`}
        >
          {feedback.type === "ok" ? <CheckCircle2 className="h-4 w-4" /> : null}
          <span>{feedback.text}</span>
        </div>
      ) : null}

      <div className="overflow-x-auto border border-[#262626] bg-[#121212]">
        <table className="w-full min-w-[740px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#262626] bg-[#080808] text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Published Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E1E22]">
            {initialArticles.map((a) => (
              <tr key={a.id} className="hover:bg-[#18181C]">
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-[#F5F5F5]">{a.title}</p>
                  <p className="text-xs text-[#71717A]">/news/{a.slug}</p>
                </td>
                <td className="px-4 py-3.5 text-xs uppercase text-[#A1A1AA]">
                  {ARTICLE_CATEGORIES.find((c) => c.value === a.category)?.label || a.category}
                </td>
                <td className="px-4 py-3.5 tabular-nums text-xs text-[#A1A1AA]">
                  {a.published_at ? formatEventDate(a.published_at) : "Unpublished"}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={a.publication_status} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(a)}
                      className="inline-flex cursor-pointer items-center gap-1 border border-[#262626] px-2.5 py-1.5 text-[10px] font-bold uppercase text-[#F5F5F5]"
                    >
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                    {a.publication_status !== "published" ? (
                      <button
                        type="button"
                        onClick={() => quickStatus(a.id, "published")}
                        className="cursor-pointer border border-emerald-500/40 px-2.5 py-1.5 text-[10px] font-bold uppercase text-emerald-300"
                      >
                        Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => quickStatus(a.id, "draft")}
                        className="cursor-pointer border border-amber-500/40 px-2.5 py-1.5 text-[10px] font-bold uppercase text-amber-300"
                      >
                        Unpublish
                      </button>
                    )}
                    {a.publication_status !== "archived" ? (
                      <button
                        type="button"
                        onClick={() => quickStatus(a.id, "archived")}
                        className="cursor-pointer border border-[#262626] px-2.5 py-1.5 text-[10px] font-bold uppercase text-[#71717A] hover:text-[#FF6B66]"
                      >
                        Archive
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-4 sm:p-8">
          <div className="w-full max-w-3xl border border-[#262626] bg-[#121212] p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-[#262626] pb-4">
              <h2 className="font-display text-3xl font-extrabold uppercase text-[#F5F5F5]">
                {editing === "new" ? "Create Article" : "Edit Article"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer text-[#A1A1AA]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className={labelCls}>Title *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (editing === "new") setSlug(slugify(e.target.value));
                  }}
                  className={inputCls}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className={labelCls}>URL Slug *</label>
                  <input required value={slug} onChange={(e) => setSlug(slugify(e.target.value))} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Category *</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as ArticleCategory)} className={inputCls}>
                    {ARTICLE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Summary *</label>
                <textarea required rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} className={inputCls} />
              </div>

              <ImageUploadField label="Cover Image" folder="articles" value={coverPath} onChange={setCoverPath} />

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className={labelCls}>Article Body (Safe Markdown) *</label>
                  <button
                    type="button"
                    onClick={() => setPreviewMode((p) => !p)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#E10600]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {previewMode ? "Edit Markdown" : "Live Preview"}
                  </button>
                </div>
                {previewMode ? (
                  <div className="min-h-[220px] border border-[#262626] bg-[#080808] p-5">
                    <SafeMarkdown content={body} />
                  </div>
                ) : (
                  <textarea required rows={10} value={body} onChange={(e) => setBody(e.target.value)} className={`${inputCls} font-mono text-xs`} />
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>Author Name</label>
                  <input value={authorName} onChange={(e) => setAuthorName(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Status</label>
                  <select value={pubStatus} onChange={(e) => setPubStatus(e.target.value as PublicationStatus)} className={inputCls}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <label className="flex cursor-pointer items-center gap-2 pt-5 text-xs font-bold uppercase text-[#F5F5F5]">
                  <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="h-4 w-4 accent-[#E10600]" />
                  Featured Story
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#262626] pt-5">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving..." : "Save Article"}</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
