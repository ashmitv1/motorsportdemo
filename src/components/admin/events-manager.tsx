"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Edit3, Plus, X } from "lucide-react";
import { saveEventAction, setEventStatusAction } from "@/actions/admin-actions";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { EVENT_STATUSES, RACING_CATEGORIES } from "@/config/site";
import {
  formatDateRange,
  fromIstDatetimeLocalToUtc,
  toIstDatetimeLocal,
} from "@/lib/utils/dates";
import { slugify } from "@/lib/utils/slug";
import type { EventStatus, EventType, MotorsportEvent, PublicationStatus } from "@/types/database";

const inputCls =
  "w-full border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#E10600] focus:outline-none";
const labelCls =
  "mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#A1A1AA]";

export function EventsManager({ initialEvents }: { initialEvents: MotorsportEvent[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<MotorsportEvent | "new" | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [type, setType] = useState<EventType>("championship");
  const [category, setCategory] = useState<string>(RACING_CATEGORIES[0]);
  const [startLocal, setStartLocal] = useState("");
  const [endLocal, setEndLocal] = useState("");
  const [venue, setVenue] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [coverPath, setCoverPath] = useState("");
  const [status, setStatus] = useState<EventStatus>("scheduled");
  const [pubStatus, setPubStatus] = useState<PublicationStatus>("draft");
  const [isFeatured, setIsFeatured] = useState(false);

  function openNew() {
    setEditing("new");
    setTitle("");
    setSlug("");
    setType("championship");
    setCategory(RACING_CATEGORIES[0]);
    setStartLocal("2027-03-20T09:00");
    setEndLocal("2027-03-20T17:00");
    setVenue("");
    setLocation("");
    setDescription("");
    setCoverPath("/images/track-action-2.jpg");
    setStatus("scheduled");
    setPubStatus("draft");
    setIsFeatured(false);
    setFeedback(null);
  }

  function openEdit(ev: MotorsportEvent) {
    setEditing(ev);
    setTitle(ev.title);
    setSlug(ev.slug);
    setType(ev.type);
    setCategory(ev.category);
    setStartLocal(toIstDatetimeLocal(ev.start_at));
    setEndLocal(toIstDatetimeLocal(ev.end_at));
    setVenue(ev.venue);
    setLocation(ev.location || "");
    setDescription(ev.description);
    setCoverPath(ev.cover_path || "");
    setStatus(ev.status);
    setPubStatus(ev.publication_status);
    setIsFeatured(ev.is_featured);
    setFeedback(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      title,
      slug: slug || slugify(title),
      type,
      category,
      start_at: fromIstDatetimeLocalToUtc(startLocal),
      end_at: endLocal ? fromIstDatetimeLocalToUtc(endLocal) : null,
      venue,
      location: location || null,
      description,
      cover_path: coverPath || null,
      status,
      is_featured: isFeatured,
      publication_status: pubStatus,
    };

    const res = await saveEventAction(editing === "new" || !editing ? null : editing.id, payload);
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error || "Unable to save event." });
      return;
    }
    setFeedback({ type: "ok", text: res.message || "Event saved." });
    setEditing(null);
    router.refresh();
  }

  async function quickStatus(id: string, pub: PublicationStatus) {
    if (pub === "archived" && !window.confirm("Archive this event? Linked results will also be hidden from public views.")) {
      return;
    }
    const res = await setEventStatusAction(id, pub);
    setFeedback(res.ok ? { type: "ok", text: res.message || "Updated." } : { type: "err", text: res.error || "Failed." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">CMS</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase text-[#F5F5F5]">
            Calendar & Events
          </h1>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Times entered in IST (Asia/Kolkata) are converted and stored in UTC.
          </p>
        </div>
        <Button onClick={openNew} size="sm">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Event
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
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#262626] bg-[#080808] text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Dates (IST)</th>
              <th className="px-4 py-3">Event Status</th>
              <th className="px-4 py-3">Published</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E1E22]">
            {initialEvents.map((ev) => (
              <tr key={ev.id} className="hover:bg-[#18181C]">
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-[#F5F5F5]">{ev.title}</p>
                  <p className="text-xs text-[#71717A]">
                    {ev.venue} · {ev.category}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={ev.type} />
                </td>
                <td className="px-4 py-3.5 tabular-nums text-xs text-[#D4D4D8]">
                  {formatDateRange(ev.start_at, ev.end_at)}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={ev.status} />
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={ev.publication_status} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(ev)}
                      className="inline-flex cursor-pointer items-center gap-1 border border-[#262626] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#F5F5F5] hover:border-[#F5F5F5]"
                    >
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                    {ev.publication_status !== "published" ? (
                      <button
                        type="button"
                        onClick={() => quickStatus(ev.id, "published")}
                        className="cursor-pointer border border-emerald-500/40 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300"
                      >
                        Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => quickStatus(ev.id, "archived")}
                        className="cursor-pointer border border-[#262626] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#71717A] hover:border-[#E10600] hover:text-[#FF6B66]"
                      >
                        Archive
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-4 sm:p-8">
          <div className="w-full max-w-2xl border border-[#262626] bg-[#121212] p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-[#262626] pb-4">
              <h2 className="font-display text-3xl font-extrabold uppercase text-[#F5F5F5]">
                {editing === "new" ? "Create Event" : "Edit Event"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer text-[#A1A1AA]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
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
                <div>
                  <label className={labelCls}>Slug *</label>
                  <input required value={slug} onChange={(e) => setSlug(slugify(e.target.value))} className={inputCls} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Event Type *</label>
                  <select value={type} onChange={(e) => setType(e.target.value as EventType)} className={inputCls}>
                    <option value="championship">Championship</option>
                    <option value="training">Training Programme</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Racing Category *</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                    {RACING_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Start Date/Time (IST) *</label>
                  <input type="datetime-local" required value={startLocal} onChange={(e) => setStartLocal(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>End Date/Time (IST)</label>
                  <input type="datetime-local" value={endLocal} onChange={(e) => setEndLocal(e.target.value)} className={inputCls} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Venue *</label>
                  <input required value={venue} onChange={(e) => setVenue(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Location / City</label>
                  <input value={location} onChange={(e) => setLocation(e.target.value)} className={inputCls} />
                </div>
              </div>

              <ImageUploadField label="Cover Image" folder="events" value={coverPath} onChange={setCoverPath} />

              <div>
                <label className={labelCls}>Description *</label>
                <textarea required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>Operational Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value as EventStatus)} className={inputCls}>
                    {EVENT_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Publication Status</label>
                  <select value={pubStatus} onChange={(e) => setPubStatus(e.target.value as PublicationStatus)} className={inputCls}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <label className="flex cursor-pointer items-center gap-2 pt-5 text-xs font-bold uppercase text-[#F5F5F5]">
                  <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="h-4 w-4 accent-[#E10600]" />
                  Featured
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#262626] pt-5">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving..." : "Save Event"}</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
