"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Edit3, Plus, Search, X } from "lucide-react";
import { saveDriverAction, setDriverStatusAction } from "@/actions/admin-actions";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { RACING_CATEGORIES } from "@/config/site";
import { getMediaUrl, slugify } from "@/lib/utils/slug";
import type { Driver, PublicationStatus } from "@/types/database";

const inputCls =
  "w-full border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#E10600] focus:outline-none";
const labelCls =
  "mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#A1A1AA]";

export function DriversManager({ initialDrivers }: { initialDrivers: Driver[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState<Driver | "new" | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<string>(RACING_CATEGORIES[0]);
  const [team, setTeam] = useState("");
  const [photoPath, setPhotoPath] = useState("");
  const [careerSummary, setCareerSummary] = useState("");
  const [biography, setBiography] = useState("");
  const [achievementsText, setAchievementsText] = useState("");
  const [carNumber, setCarNumber] = useState("");
  const [nationality, setNationality] = useState("");
  const [starts, setStarts] = useState("");
  const [wins, setWins] = useState("");
  const [podiums, setPodiums] = useState("");
  const [poles, setPoles] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isFeatured, setIsFeatured] = useState(false);
  const [pubStatus, setPubStatus] = useState<PublicationStatus>("draft");

  function openNew() {
    setEditing("new");
    setName("");
    setSlug("");
    setCategory(RACING_CATEGORIES[0]);
    setTeam("");
    setPhotoPath("");
    setCareerSummary("");
    setBiography("");
    setAchievementsText("");
    setCarNumber("");
    setNationality("");
    setStarts("0");
    setWins("0");
    setPodiums("0");
    setPoles("0");
    setSortOrder(String(initialDrivers.length + 1));
    setIsFeatured(false);
    setPubStatus("draft");
    setFeedback(null);
  }

  function openEdit(d: Driver) {
    setEditing(d);
    setName(d.name);
    setSlug(d.slug);
    setCategory(d.category);
    setTeam(d.team || "");
    setPhotoPath(d.photo_path || "");
    setCareerSummary(d.career_summary || "");
    setBiography(d.biography);
    setAchievementsText(d.achievements.join("\n"));
    setCarNumber(d.stats.car_number || "");
    setNationality(d.stats.nationality || "");
    setStarts(d.stats.starts !== undefined ? String(d.stats.starts) : "");
    setWins(d.stats.wins !== undefined ? String(d.stats.wins) : "");
    setPodiums(d.stats.podiums !== undefined ? String(d.stats.podiums) : "");
    setPoles(d.stats.poles !== undefined ? String(d.stats.poles) : "");
    setSortOrder(String(d.sort_order));
    setIsFeatured(d.is_featured);
    setPubStatus(d.publication_status);
    setFeedback(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      name,
      slug: slug || slugify(name),
      photo_path: photoPath || null,
      biography,
      career_summary: careerSummary || null,
      category,
      team: team || null,
      achievements: achievementsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      stats: {
        car_number: carNumber || undefined,
        nationality: nationality || undefined,
        starts: starts !== "" ? Number(starts) : undefined,
        wins: wins !== "" ? Number(wins) : undefined,
        podiums: podiums !== "" ? Number(podiums) : undefined,
        poles: poles !== "" ? Number(poles) : undefined,
      },
      sort_order: Number(sortOrder) || 0,
      is_featured: isFeatured,
      publication_status: pubStatus,
    };

    const res = await saveDriverAction(editing === "new" || !editing ? null : editing.id, payload);
    setSaving(false);

    if (!res.ok) {
      setFeedback({ type: "err", text: res.error || "Unable to save driver." });
      return;
    }

    setFeedback({ type: "ok", text: res.message || "Driver saved." });
    setEditing(null);
    router.refresh();
  }

  async function quickStatus(id: string, status: PublicationStatus) {
    if (status === "archived" && !window.confirm("Archive this driver profile? It will be hidden from the public site.")) {
      return;
    }
    const res = await setDriverStatusAction(id, status);
    setFeedback(res.ok ? { type: "ok", text: res.message || "Updated." } : { type: "err", text: res.error || "Failed." });
    router.refresh();
  }

  const filtered = initialDrivers.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.category.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || d.publication_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">CMS</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase text-[#F5F5F5]">
            Drivers Management
          </h1>
        </div>
        <Button onClick={openNew} size="sm">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Driver
        </Button>
      </div>

      {feedback ? (
        <div
          role={feedback.type === "err" ? "alert" : "status"}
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

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
          <input
            type="text"
            placeholder="Search drivers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${inputCls} pl-9`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-[#262626] bg-[#121212] px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F5F5F5]"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-[#262626] bg-[#121212]">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#262626] bg-[#080808] text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
              <th className="px-4 py-3">Driver</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Stats</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E1E22]">
            {filtered.map((d) => (
              <tr key={d.id} className="hover:bg-[#18181C]">
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={getMediaUrl(d.photo_path)}
                      alt={d.name}
                      className="h-11 w-9 border border-[#262626] object-cover object-top"
                    />
                    <div>
                      <p className="font-semibold text-[#F5F5F5]">
                        {d.name}{" "}
                        {d.is_featured ? (
                          <span className="ml-1 text-[10px] font-bold uppercase text-[#E10600]">
                            ★ Featured
                          </span>
                        ) : null}
                      </p>
                      <p className="text-xs text-[#71717A]">/{d.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-[#D4D4D8]">{d.category}</td>
                <td className="px-4 py-3.5 tabular-nums text-xs text-[#A1A1AA]">
                  {d.stats.wins ?? 0}W · {d.stats.podiums ?? 0}P
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={d.publication_status} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(d)}
                      className="inline-flex cursor-pointer items-center gap-1 border border-[#262626] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#F5F5F5] hover:border-[#F5F5F5]"
                    >
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                    {d.publication_status !== "published" ? (
                      <button
                        type="button"
                        onClick={() => quickStatus(d.id, "published")}
                        className="cursor-pointer border border-emerald-500/40 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300 hover:bg-emerald-500/15"
                      >
                        Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => quickStatus(d.id, "draft")}
                        className="cursor-pointer border border-amber-500/40 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300 hover:bg-amber-500/15"
                      >
                        Unpublish
                      </button>
                    )}
                    {d.publication_status !== "archived" ? (
                      <button
                        type="button"
                        onClick={() => quickStatus(d.id, "archived")}
                        className="cursor-pointer border border-[#262626] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#71717A] hover:border-[#E10600] hover:text-[#FF6B66]"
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

      {/* Edit/Create Modal */}
      {editing ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-4 sm:p-8">
          <div className="w-full max-w-2xl border border-[#262626] bg-[#121212] p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-[#262626] pb-4">
              <h2 className="font-display text-3xl font-extrabold uppercase text-[#F5F5F5]">
                {editing === "new" ? "Add Driver Profile" : `Edit: ${editing.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer text-[#A1A1AA] hover:text-[#F5F5F5]"
                aria-label="Close form"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Full Name *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (editing === "new") setSlug(slugify(e.target.value));
                    }}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>URL Slug *</label>
                  <input
                    required
                    value={slug}
                    onChange={(e) => setSlug(slugify(e.target.value))}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={inputCls}
                  >
                    {RACING_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Team</label>
                  <input
                    value={team}
                    onChange={(e) => setTeam(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <ImageUploadField
                label="Driver Photograph"
                folder="drivers"
                value={photoPath}
                onChange={setPhotoPath}
              />

              <div>
                <label className={labelCls}>Career Summary</label>
                <input
                  value={careerSummary}
                  onChange={(e) => setCareerSummary(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Biography (Markdown supported) *</label>
                <textarea
                  required
                  rows={4}
                  value={biography}
                  onChange={(e) => setBiography(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Achievements (one per line)</label>
                <textarea
                  rows={3}
                  value={achievementsText}
                  onChange={(e) => setAchievementsText(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>Car #</label>
                  <input value={carNumber} onChange={(e) => setCarNumber(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Nationality</label>
                  <input value={nationality} onChange={(e) => setNationality(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Sort Order</label>
                  <input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Starts</label>
                  <input type="number" min={0} value={starts} onChange={(e) => setStarts(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Wins</label>
                  <input type="number" min={0} value={wins} onChange={(e) => setWins(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Podiums</label>
                  <input type="number" min={0} value={podiums} onChange={(e) => setPodiums(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Poles</label>
                  <input type="number" min={0} value={poles} onChange={(e) => setPoles(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Publication Status</label>
                  <select
                    value={pubStatus}
                    onChange={(e) => setPubStatus(e.target.value as PublicationStatus)}
                    className={inputCls}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <label className="flex cursor-pointer items-center gap-2 pt-5 text-xs font-bold uppercase tracking-wider text-[#F5F5F5]">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#E10600]"
                  />
                  Featured on Home
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#262626] pt-5">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={saving}>
                  {saving ? "Saving..." : "Save Driver"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
