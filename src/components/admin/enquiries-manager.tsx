"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, Mail, Phone, X } from "lucide-react";
import { updateEnquiryStatusAction } from "@/actions/admin-actions";
import { StatusBadge } from "@/components/ui/status-badge";
import { ENQUIRY_STATUSES } from "@/config/site";
import { formatEventDateTime } from "@/lib/utils/dates";
import type { Enquiry, EnquiryStatus } from "@/types/database";

export function EnquiriesManager({
  initialEnquiries,
  initialType = "all",
}: {
  initialEnquiries: Enquiry[];
  initialType?: string;
}) {
  const router = useRouter();
  const [typeFilter, setTypeFilter] = useState(initialType);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = initialEnquiries.filter((e) => {
    const matchType = typeFilter === "all" || e.type === typeFilter;
    const matchStatus = statusFilter === "all" || e.status === statusFilter;
    return matchType && matchStatus;
  });

  async function changeStatus(id: string, status: EnquiryStatus) {
    const res = await updateEnquiryStatusAction(id, status);
    if (res.ok) {
      setFeedback(res.message || "Status updated.");
      if (selected && selected.id === id) {
        setSelected({ ...selected, status });
      }
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
            Private Inbox
          </p>
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase text-[#F5F5F5]">
            Enquiries & B2B Leads
          </h1>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Strictly inaccessible to anonymous users. Protected by RLS in Supabase mode.
          </p>
        </div>
      </div>

      {feedback ? (
        <div className="flex items-center gap-2 border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-sm text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="border border-[#262626] bg-[#121212] px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F5F5F5]"
        >
          <option value="all">All Types ({initialEnquiries.length})</option>
          <option value="general">General Enquiries</option>
          <option value="b2b">B2B Partnerships</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-[#262626] bg-[#121212] px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F5F5F5]"
        >
          <option value="all">All Statuses</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto border border-[#262626] bg-[#121212]">
        <table className="w-full min-w-[740px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#262626] bg-[#080808] text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
              <th className="px-4 py-3">Received (IST)</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Sender</th>
              <th className="px-4 py-3">Subject / Interest</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E1E22]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-[#71717A]">
                  No enquiries match the selected filters.
                </td>
              </tr>
            ) : (
              filtered.map((enq) => (
                <tr key={enq.id} className="hover:bg-[#18181C]">
                  <td className="px-4 py-3.5 tabular-nums text-xs text-[#A1A1AA]">
                    {formatEventDateTime(enq.created_at)}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={enq.type} />
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#F5F5F5]">{enq.name}</p>
                    {enq.company ? (
                      <p className="text-xs text-[#A1A1AA]">{enq.company}</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3.5 text-[#D4D4D8]">
                    {enq.interest || enq.subject || "General enquiry"}
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      aria-label={`Update status for ${enq.name}`}
                      value={enq.status}
                      onChange={(e) => changeStatus(enq.id, e.target.value as EnquiryStatus)}
                      className="border border-[#262626] bg-[#080808] px-2.5 py-1 text-[11px] font-bold uppercase text-[#F5F5F5]"
                    >
                      {ENQUIRY_STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(enq)}
                      className="inline-flex cursor-pointer items-center gap-1 border border-[#262626] px-2.5 py-1.5 text-[10px] font-bold uppercase text-[#F5F5F5] hover:border-[#E10600]"
                    >
                      <Eye className="h-3 w-3" /> View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {selected ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-xl border border-[#262626] bg-[#121212] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#262626] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={selected.type} />
                  <StatusBadge status={selected.status} />
                </div>
                <h2 className="mt-3 font-display text-3xl font-extrabold uppercase text-[#F5F5F5]">
                  {selected.name}
                </h2>
                {selected.company ? (
                  <p className="text-sm text-[#A1A1AA]">{selected.company}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="cursor-pointer text-[#A1A1AA]"
                aria-label="Close details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                {selected.email ? (
                  <div className="flex items-center gap-2 border border-[#262626] bg-[#080808] p-3">
                    <Mail className="h-4 w-4 text-[#E10600]" />
                    <a href={`mailto:${selected.email}`} className="truncate text-[#F5F5F5] hover:underline">
                      {selected.email}
                    </a>
                  </div>
                ) : null}
                {selected.phone ? (
                  <div className="flex items-center gap-2 border border-[#262626] bg-[#080808] p-3">
                    <Phone className="h-4 w-4 text-[#E10600]" />
                    <span className="tabular-nums text-[#F5F5F5]">{selected.phone}</span>
                  </div>
                ) : null}
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#71717A]">
                  {selected.type === "b2b" ? "Partnership Interest" : "Subject"}
                </p>
                <p className="mt-1 font-medium text-[#F5F5F5]">
                  {selected.interest || selected.subject || "—"}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#71717A]">
                  Message
                </p>
                <div className="mt-1.5 whitespace-pre-wrap border border-[#262626] bg-[#080808] p-4 leading-relaxed text-[#D4D4D8]">
                  {selected.message}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#262626] pt-4">
                <span className="text-xs text-[#71717A]">
                  Received {formatEventDateTime(selected.created_at)}
                </span>
                <div className="flex gap-2">
                  {ENQUIRY_STATUSES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => changeStatus(selected.id, s.value)}
                      className={`cursor-pointer border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
                        selected.status === s.value
                          ? "border-[#E10600] bg-[#E10600] text-white"
                          : "border-[#262626] bg-[#080808] text-[#A1A1AA] hover:border-[#F5F5F5]"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
