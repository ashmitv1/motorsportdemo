"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Edit3, Plus, X } from "lucide-react";
import { saveResultAction, setResultStatusAction } from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { RACING_CATEGORIES } from "@/config/site";
import type {
  Driver,
  MotorsportEvent,
  PublicationStatus,
  RaceResultWithEvent,
} from "@/types/database";

const inputCls =
  "w-full border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#E10600] focus:outline-none";
const labelCls =
  "mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#A1A1AA]";

export function ResultsManager({
  initialResults,
  events,
  drivers,
}: {
  initialResults: RaceResultWithEvent[];
  events: MotorsportEvent[];
  drivers: Driver[];
}) {
  const router = useRouter();
  const [eventFilter, setEventFilter] = useState("all");
  const [editing, setEditing] = useState<RaceResultWithEvent | "new" | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const [eventId, setEventId] = useState(events[0]?.id || "");
  const [driverId, setDriverId] = useState("");
  const [driverName, setDriverName] = useState("");
  const [category, setCategory] = useState<string>(RACING_CATEGORIES[0]);
  const [position, setPosition] = useState("");
  const [resultCode, setResultCode] = useState("");
  const [team, setTeam] = useState("");
  const [timingText, setTimingText] = useState("");
  const [points, setPoints] = useState("");
  const [pubStatus, setPubStatus] = useState<PublicationStatus>("draft");

  function openNew() {
    setEditing("new");
    setEventId(eventFilter !== "all" ? eventFilter : events[0]?.id || "");
    setDriverId("");
    setDriverName("");
    setCategory(RACING_CATEGORIES[0]);
    setPosition("");
    setResultCode("");
    setTeam("");
    setTimingText("");
    setPoints("");
    setPubStatus("published");
    setFeedback(null);
  }

  function openEdit(r: RaceResultWithEvent) {
    setEditing(r);
    setEventId(r.event_id);
    setDriverId(r.driver_id || "");
    setDriverName(r.driver_name);
    setCategory(r.category);
    setPosition(r.position !== null ? String(r.position) : "");
    setResultCode(r.result_code || "");
    setTeam(r.team || "");
    setTimingText(r.timing_text || "");
    setPoints(r.points !== null ? String(r.points) : "");
    setPubStatus(r.publication_status);
    setFeedback(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      event_id: eventId,
      driver_id: driverId || null,
      driver_name: driverName,
      category,
      position: position !== "" ? Number(position) : null,
      result_code: resultCode || null,
      team: team || null,
      timing_text: timingText || null,
      points: points !== "" ? Number(points) : null,
      publication_status: pubStatus,
    };

    const res = await saveResultAction(editing === "new" || !editing ? null : editing.id, payload);
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error || "Unable to save result." });
      return;
    }
    setFeedback({ type: "ok", text: res.message || "Result saved." });
    setEditing(null);
    router.refresh();
  }

  async function quickStatus(id: string, status: PublicationStatus) {
    const res = await setResultStatusAction(id, status);
    setFeedback(res.ok ? { type: "ok", text: res.message || "Updated." } : { type: "err", text: res.error || "Failed." });
    router.refresh();
  }

  const filtered =
    eventFilter === "all"
      ? initialResults
      : initialResults.filter((r) => r.event_id === eventFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">CMS</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase text-[#F5F5F5]">
            Race Results
          </h1>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Duplicate positions per event/category are rejected automatically. Results are public only when parent event is published.
          </p>
        </div>
        <Button onClick={openNew} size="sm" disabled={events.length === 0}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Result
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

      <div className="flex items-center gap-3">
        <select
          value={eventFilter}
          onChange={(e) => setEventFilter(e.target.value)}
          className="border border-[#262626] bg-[#121212] px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F5F5F5]"
        >
          <option value="all">All Events ({initialResults.length})</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.title}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto border border-[#262626] bg-[#121212]">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#262626] bg-[#080808] text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
              <th className="px-4 py-3">Pos</th>
              <th className="px-4 py-3">Driver</th>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Time</th>
              <th className="px-4 py-3 text-right">Pts</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E1E22]">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-[#18181C]">
                <td className="px-4 py-3 font-display text-xl font-bold tabular-nums text-[#F5F5F5]">
                  {r.position ? `P${r.position}` : r.result_code || "NC"}
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#F5F5F5]">{r.driver_name}</p>
                  <p className="text-xs text-[#71717A]">{r.team || "—"}</p>
                </td>
                <td className="px-4 py-3 text-xs text-[#A1A1AA]">{r.event_title}</td>
                <td className="px-4 py-3 text-xs text-[#A1A1AA]">{r.category}</td>
                <td className="px-4 py-3 text-right font-mono text-xs text-[#F5F5F5]">
                  {r.timing_text || "—"}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-[#F5F5F5]">
                  {r.points ?? "—"}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={r.publication_status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(r)}
                      className="inline-flex cursor-pointer items-center gap-1 border border-[#262626] px-2 py-1 text-[10px] font-bold uppercase text-[#F5F5F5]"
                    >
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                    {r.publication_status !== "archived" ? (
                      <button
                        type="button"
                        onClick={() => quickStatus(r.id, "archived")}
                        className="cursor-pointer border border-[#262626] px-2 py-1 text-[10px] font-bold uppercase text-[#71717A] hover:text-[#FF6B66]"
                      >
                        Archive
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => quickStatus(r.id, "published")}
                        className="cursor-pointer border border-emerald-500/40 px-2 py-1 text-[10px] font-bold uppercase text-emerald-300"
                      >
                        Restore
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
          <div className="w-full max-w-xl border border-[#262626] bg-[#121212] p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-[#262626] pb-4">
              <h2 className="font-display text-3xl font-extrabold uppercase text-[#F5F5F5]">
                {editing === "new" ? "Add Race Result" : "Edit Race Result"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer text-[#A1A1AA]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className={labelCls}>Event *</label>
                <select required value={eventId} onChange={(e) => setEventId(e.target.value)} className={inputCls}>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} ({ev.publication_status})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Link Driver Profile (Optional)</label>
                  <select
                    value={driverId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDriverId(val);
                      const found = drivers.find((d) => d.id === val);
                      if (found) {
                        setDriverName(found.name);
                        if (found.team) setTeam(found.team);
                        setCategory(found.category);
                      }
                    }}
                    className={inputCls}
                  >
                    <option value="">Guest / Unlinked Driver</option>
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Driver Name *</label>
                  <input required value={driverName} onChange={(e) => setDriverName(e.target.value)} className={inputCls} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Category *</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                    {RACING_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Team</label>
                  <input value={team} onChange={(e) => setTeam(e.target.value)} className={inputCls} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Position</label>
                  <input type="number" min={1} value={position} onChange={(e) => setPosition(e.target.value)} placeholder="1" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Code (if NC)</label>
                  <select value={resultCode} onChange={(e) => setResultCode(e.target.value)} className={inputCls}>
                    <option value="">Classified</option>
                    <option value="DNF">DNF</option>
                    <option value="DNS">DNS</option>
                    <option value="DSQ">DSQ</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Points</label>
                  <input type="number" step="0.5" min={0} value={points} onChange={(e) => setPoints(e.target.value)} className={inputCls} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Timing / Gap</label>
                  <input value={timingText} onChange={(e) => setTimingText(e.target.value)} placeholder="32:14.281 or +2.419" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Status</label>
                  <select value={pubStatus} onChange={(e) => setPubStatus(e.target.value as PublicationStatus)} className={inputCls}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#262626] pt-5">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving..." : "Save Result"}</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
