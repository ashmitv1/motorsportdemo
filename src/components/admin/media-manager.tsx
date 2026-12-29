"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Edit3, Play, Plus, Trash2, X } from "lucide-react";
import {
  deleteUnusedMediaAction,
  saveMediaAction,
  setMediaStatusAction,
} from "@/actions/admin-actions";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { MEDIA_CATEGORIES } from "@/config/site";
import { getMediaUrl } from "@/lib/utils/slug";
import type { MediaItem, MediaType, PublicationStatus } from "@/types/database";

const inputCls =
  "w-full border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#E10600] focus:outline-none";
const labelCls =
  "mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#A1A1AA]";

export function MediaManager({ initialMedia }: { initialMedia: MediaItem[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<MediaItem | "new" | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const [mediaType, setMediaType] = useState<MediaType>("image");
  const [title, setTitle] = useState("");
  const [assetPath, setAssetPath] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [thumbnailPath, setThumbnailPath] = useState("");
  const [caption, setCaption] = useState("");
  const [altText, setAltText] = useState("");
  const [category, setCategory] = useState<string>(MEDIA_CATEGORIES[0]);
  const [sortOrder, setSortOrder] = useState("0");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isCover, setIsCover] = useState(false);
  const [pubStatus, setPubStatus] = useState<PublicationStatus>("draft");

  function openNew() {
    setEditing("new");
    setMediaType("image");
    setTitle("");
    setAssetPath("");
    setExternalUrl("");
    setThumbnailPath("");
    setCaption("");
    setAltText("");
    setCategory(MEDIA_CATEGORIES[0]);
    setSortOrder(String(initialMedia.length + 1));
    setIsFeatured(false);
    setIsCover(false);
    setPubStatus("draft");
    setFeedback(null);
  }

  function openEdit(m: MediaItem) {
    setEditing(m);
    setMediaType(m.media_type);
    setTitle(m.title || "");
    setAssetPath(m.asset_path || "");
    setExternalUrl(m.external_url || "");
    setThumbnailPath(m.thumbnail_path || "");
    setCaption(m.caption || "");
    setAltText(m.alt_text);
    setCategory(m.category);
    setSortOrder(String(m.sort_order));
    setIsFeatured(m.is_featured);
    setIsCover(m.is_cover);
    setPubStatus(m.publication_status);
    setFeedback(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      media_type: mediaType,
      title: title || null,
      asset_path: mediaType === "image" ? assetPath || null : null,
      external_url: mediaType === "video" ? externalUrl || null : null,
      thumbnail_path: thumbnailPath || null,
      caption: caption || null,
      alt_text: altText,
      category,
      is_cover: isCover,
      is_featured: isFeatured,
      sort_order: Number(sortOrder) || 0,
      publication_status: pubStatus,
    };

    const res = await saveMediaAction(editing === "new" || !editing ? null : editing.id, payload);
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error || "Unable to save media item." });
      return;
    }
    setFeedback({ type: "ok", text: res.message || "Media saved." });
    setEditing(null);
    router.refresh();
  }

  async function handleDelete(m: MediaItem) {
    if (!window.confirm("Remove this media record? Deletion is blocked automatically if referenced by drivers, events or articles.")) {
      return;
    }
    const res = await deleteUnusedMediaAction(m.id);
    setFeedback(res.ok ? { type: "ok", text: res.message || "Removed." } : { type: "err", text: res.error || "Cannot delete." });
    router.refresh();
  }

  async function togglePublish(m: MediaItem) {
    const next: PublicationStatus = m.publication_status === "published" ? "draft" : "published";
    const res = await setMediaStatusAction(m.id, next);
    setFeedback(res.ok ? { type: "ok", text: res.message || "Updated." } : { type: "err", text: res.error || "Failed." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">CMS</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase text-[#F5F5F5]">
            Media Gallery
          </h1>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Upload JPEG/PNG/WebP images (≤ 5 MB) or link allowlisted YouTube/Vimeo video URLs.
          </p>
        </div>
        <Button onClick={openNew} size="sm">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Media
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {initialMedia.map((m) => (
          <div key={m.id} className="flex flex-col border border-[#262626] bg-[#121212]">
            <div className="relative aspect-[16/10] bg-[#080808]">
              <img
                src={getMediaUrl(m.media_type === "video" ? m.thumbnail_path : m.asset_path)}
                alt={m.alt_text}
                className="h-full w-full object-cover"
              />
              {m.media_type === "video" ? (
                <span className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center bg-[#E10600] text-white">
                  <Play className="h-3.5 w-3.5 fill-current" />
                </span>
              ) : null}
              <div className="absolute top-2.5 left-2.5">
                <StatusBadge status={m.publication_status} />
              </div>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E10600]">
                {m.category}
              </p>
              <h3 className="mt-1 font-display text-xl font-bold uppercase text-[#F5F5F5]">
                {m.title || "Untitled Media"}
              </h3>
              <p className="mt-1 line-clamp-2 flex-1 text-xs text-[#A1A1AA]">
                {m.caption || m.alt_text}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#262626] pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(m)}
                  className="inline-flex cursor-pointer items-center gap-1 border border-[#262626] px-2.5 py-1 text-[10px] font-bold uppercase text-[#F5F5F5]"
                >
                  <Edit3 className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => togglePublish(m)}
                  className="cursor-pointer border border-[#262626] px-2.5 py-1 text-[10px] font-bold uppercase text-[#D4D4D8] hover:border-[#F5F5F5]"
                >
                  {m.publication_status === "published" ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(m)}
                  aria-label="Delete unused media"
                  className="ml-auto inline-flex cursor-pointer items-center border border-[#262626] px-2 py-1 text-[#71717A] hover:border-[#E10600] hover:text-[#FF6B66]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-4 sm:p-8">
          <div className="w-full max-w-xl border border-[#262626] bg-[#121212] p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-[#262626] pb-4">
              <h2 className="font-display text-3xl font-extrabold uppercase text-[#F5F5F5]">
                {editing === "new" ? "Add Media Item" : "Edit Media Item"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer text-[#A1A1AA]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Media Type *</label>
                  <select value={mediaType} onChange={(e) => setMediaType(e.target.value as MediaType)} className={inputCls}>
                    <option value="image">Image Upload / Path</option>
                    <option value="video">External Video URL</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Album Category *</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                    {MEDIA_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Title</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
              </div>

              {mediaType === "image" ? (
                <ImageUploadField label="Image File *" folder="media" value={assetPath} onChange={setAssetPath} />
              ) : (
                <>
                  <div>
                    <label className={labelCls}>YouTube / Vimeo URL *</label>
                    <input
                      required
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={externalUrl}
                      onChange={(e) => setExternalUrl(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <ImageUploadField label="Custom Thumbnail (Optional)" folder="media" value={thumbnailPath} onChange={setThumbnailPath} />
                </>
              )}

              <div>
                <label className={labelCls}>Alt Text (Accessibility) *</label>
                <input required value={altText} onChange={(e) => setAltText(e.target.value)} className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>Caption</label>
                <textarea rows={2} value={caption} onChange={(e) => setCaption(e.target.value)} className={inputCls} />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>Sort Order</label>
                  <input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Status</label>
                  <select value={pubStatus} onChange={(e) => setPubStatus(e.target.value as PublicationStatus)} className={inputCls}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="flex flex-col justify-center gap-2 pt-3">
                  <label className="flex items-center gap-2 text-xs font-bold uppercase text-[#F5F5F5]">
                    <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="h-4 w-4 accent-[#E10600]" />
                    Featured
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold uppercase text-[#F5F5F5]">
                    <input type="checkbox" checked={isCover} onChange={(e) => setIsCover(e.target.checked)} className="h-4 w-4 accent-[#E10600]" />
                    Album Cover
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#262626] pt-5">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving..." : "Save Media"}</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
