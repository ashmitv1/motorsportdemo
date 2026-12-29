import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Calendar,
  Image as ImageIcon,
  Inbox,
  Newspaper,
  Trophy,
  Users,
} from "lucide-react";
import { getAdminDashboardMetrics } from "@/lib/data/repository";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatEventDate } from "@/lib/utils/dates";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const metrics = await getAdminDashboardMetrics();

  const cards = [
    {
      label: "Active Drivers",
      value: metrics.totalDrivers,
      sub: `${metrics.publishedDrivers} published`,
      href: "/admin/drivers",
      icon: Users,
    },
    {
      label: "Upcoming Events",
      value: metrics.upcomingEvents,
      sub: "Championship & training",
      href: "/admin/events",
      icon: Calendar,
    },
    {
      label: "Published Results",
      value: metrics.publishedResults,
      sub: "Linked to published events",
      href: "/admin/results",
      icon: Trophy,
    },
    {
      label: "Published Articles",
      value: metrics.publishedArticles,
      sub: "News & race reports",
      href: "/admin/articles",
      icon: Newspaper,
    },
    {
      label: "Media Records",
      value: metrics.totalMedia,
      sub: "Images & video links",
      href: "/admin/media",
      icon: ImageIcon,
    },
    {
      label: "New Enquiries",
      value: metrics.newEnquiries,
      sub: `${metrics.totalEnquiries} total records`,
      href: "/admin/enquiries",
      icon: Inbox,
      accent: metrics.newEnquiries > 0,
    },
    {
      label: "New B2B Leads",
      value: metrics.newB2BEnquiries,
      sub: "Commercial partnerships",
      href: "/admin/enquiries?type=b2b",
      icon: Briefcase,
      accent: metrics.newB2BEnquiries > 0,
    },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">
            Operations Overview
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold uppercase text-[#F5F5F5] sm:text-5xl">
            CMS Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Live metrics calculated directly from the active data source.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/drivers"
            className="clip-slant-btn bg-[#E10600] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white hover:bg-[#FF241D]"
          >
            Manage Drivers
          </Link>
          <Link
            href="/admin/articles"
            className="border border-[#262626] bg-[#121212] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F5F5F5] hover:border-[#F5F5F5]"
          >
            Manage News
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className="group border border-[#262626] bg-[#121212] p-6 transition-colors hover:border-[#E10600]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
                  {c.label}
                </span>
                <Icon
                  className={`h-4 w-4 ${c.accent ? "text-[#E10600]" : "text-[#71717A]"}`}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-4 font-display text-5xl font-extrabold tabular-nums text-[#F5F5F5]">
                {c.value}
              </p>
              <p className="mt-1 text-xs text-[#71717A]">{c.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Recent Enquiries */}
      <section className="border border-[#262626] bg-[#121212]">
        <div className="flex items-center justify-between border-b border-[#262626] px-6 py-4">
          <h2 className="font-display text-2xl font-bold uppercase text-[#F5F5F5]">
            Recent Enquiries
          </h2>
          <Link
            href="/admin/enquiries"
            className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#E10600] hover:text-[#FF4742]"
          >
            Open Inbox
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#262626] bg-[#080808] text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Contact</th>
                <th className="px-6 py-3">Subject / Interest</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E1E22]">
              {metrics.recentEnquiries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-[#71717A]">
                    No enquiries received yet.
                  </td>
                </tr>
              ) : (
                metrics.recentEnquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-[#18181C]">
                    <td className="px-6 py-4 tabular-nums text-[#A1A1AA]">
                      {formatEventDate(enq.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={enq.type} />
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#F5F5F5]">{enq.name}</p>
                      {enq.company ? (
                        <p className="text-xs text-[#A1A1AA]">{enq.company}</p>
                      ) : null}
                    </td>
                    <td className="px-6 py-4 text-[#D4D4D8]">
                      {enq.interest || enq.subject || "General enquiry"}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={enq.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
