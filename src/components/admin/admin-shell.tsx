"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Settings,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { ADMIN_NAV_LINKS } from "@/config/site";
import { logoutAdminAction } from "@/actions/auth-actions";
import { cn } from "@/lib/utils/cn";

const iconMap = {
  LayoutDashboard,
  Users,
  Calendar,
  Trophy,
  Image: ImageIcon,
  Newspaper,
  Inbox,
  Settings,
};

interface AdminShellProps {
  children: React.ReactNode;
  adminEmail: string;
  displayName: string;
  mode: "demo" | "production";
}

export function AdminShell({
  children,
  adminEmail,
  displayName,
  mode,
}: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-[#262626] px-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="clip-slant-sm flex h-7 w-7 items-center justify-center bg-[#E10600] font-display text-base font-extrabold text-white">
            V
          </span>
          <div className="leading-none">
            <span className="font-display text-lg font-extrabold uppercase tracking-[0.12em] text-[#F5F5F5]">
              Velox CMS
            </span>
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
              Admin Panel
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="text-[#A1A1AA] lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Administrator navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
        {ADMIN_NAV_LINKS.map((item) => {
          const Icon = iconMap[item.icon as keyof typeof iconMap] || LayoutDashboard;
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors",
                isActive
                  ? "border-l-2 border-[#E10600] bg-[#1C1C20] text-[#F5F5F5]"
                  : "border-l-2 border-transparent text-[#A1A1AA] hover:bg-[#161618] hover:text-[#F5F5F5]"
              )}
            >
              <Icon
                className={cn("h-4 w-4", isActive ? "text-[#E10600]" : "text-[#71717A]")}
                aria-hidden="true"
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#262626] p-4">
        <Link
          href="/"
          target="_blank"
          className="mb-3 flex items-center justify-between border border-[#262626] bg-[#080808] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#A1A1AA] hover:border-[#F5F5F5] hover:text-[#F5F5F5]"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <div className="mb-3 px-1">
          <p className="truncate text-xs font-semibold text-[#F5F5F5]">{displayName}</p>
          <p className="truncate text-[11px] text-[#71717A]">{adminEmail}</p>
        </div>
        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center justify-center gap-2 border border-[#262626] bg-[#121212] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#A1A1AA] transition-colors hover:border-[#E10600] hover:text-[#FF6B66]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#080808] text-[#F5F5F5]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#262626] bg-[#121212] lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full w-64 border-r border-[#262626] bg-[#121212]"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </aside>
        </div>
      ) : null}

      {/* Main Panel */}
      <div className="flex min-w-0 flex-1 flex-col">
        {mode === "demo" ? (
          <div className="border-b border-amber-500/30 bg-amber-500/10 px-5 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-200">
            Local Demo Mode — Changes persist in local demo store (.demo-data/store.json), not Supabase
          </div>
        ) : null}

        <header className="flex h-14 items-center justify-between border-b border-[#262626] bg-[#080808] px-5 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#F5F5F5]"
          >
            <Menu className="h-5 w-5" />
            Menu
          </button>
          <span className="font-display text-lg font-extrabold uppercase tracking-wider">
            Velox CMS
          </span>
        </header>

        <main className="mx-auto w-full max-w-[1320px] flex-1 p-5 sm:p-8 lg:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}
