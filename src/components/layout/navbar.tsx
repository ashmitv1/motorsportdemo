"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShieldCheck, X } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { PUBLIC_NAV_LINKS } from "@/config/site";
import { ScrollProgressBar } from "@/components/animations/scroll-progress-bar";
import { cn } from "@/lib/utils/cn";

export function Navbar({
  organizationName = brandConfig.name,
  isDemo = true,
}: {
  organizationName?: string;
  isDemo?: boolean;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const shortWord = organizationName.split(" ")[0] || brandConfig.shortName;
  const restWord = organizationName.split(" ").slice(1).join(" ") || brandConfig.wordmarkSuffix;

  return (
    <>
      <ScrollProgressBar />
      <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled || mobileOpen
          ? "border-b border-[#262626] bg-[#080808]/95 backdrop-blur-md"
          : "border-b border-transparent bg-gradient-to-b from-[#080808]/90 via-[#080808]/45 to-transparent"
      )}
    >
      <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Wordmark */}
        <Link
          href="/"
          className="group flex items-center gap-3 focus-visible:outline-none"
          aria-label={`${organizationName} homepage`}
        >
          <span
            className="clip-slant-sm flex h-8 w-8 items-center justify-center bg-[#E10600] font-display text-lg font-extrabold text-white transition-transform duration-200 group-hover:scale-105"
            aria-hidden="true"
          >
            {shortWord.charAt(0)}
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-xl font-extrabold uppercase tracking-[0.14em] text-[#F5F5F5]">
              {shortWord}
              <span className="text-[#E10600]">.</span>
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#A1A1AA]">
              {restWord}
            </span>
          </div>
          {isDemo ? (
            <span className="ml-1 hidden border border-[#E10600]/40 bg-[#E10600]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.18em] text-[#FF6B66] sm:inline-block">
              Demo
            </span>
          ) : null}
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {PUBLIC_NAV_LINKS.map((link) => {
            const isActive = pathname.startsWith(link.href);
            const isHighlight = "highlight" in link && link.highlight;

            if (isHighlight) {
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "clip-slant-btn ml-3 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] transition-colors",
                    isActive
                      ? "bg-white text-[#080808]"
                      : "bg-[#E10600] text-white hover:bg-[#FF241D]"
                  )}
                >
                  {link.label}
                </Link>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "group relative px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.18em] transition-colors",
                  isActive ? "text-[#F5F5F5]" : "text-[#A1A1AA] hover:text-[#F5F5F5]"
                )}
              >
                {link.label}
                <span
                  className={cn(
                    "absolute right-3.5 bottom-0 left-3.5 h-[2px] origin-left bg-[#E10600] transition-transform duration-300 ease-out",
                    isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  )}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
          <Link
            href="/admin"
            title="Administrator CMS"
            aria-label="Open Administrator CMS"
            className="ml-2 inline-flex h-9 w-9 items-center justify-center border border-[#262626] bg-[#121212] text-[#A1A1AA] transition-colors hover:border-[#F5F5F5] hover:text-[#F5F5F5]"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </Link>
        </nav>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-10 w-10 items-center justify-center border border-[#262626] bg-[#121212] text-[#F5F5F5] lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-[#262626] bg-[#080808] px-6 py-6 lg:hidden"
        >
          <div className="flex flex-col divide-y divide-[#1F1F23]">
            {PUBLIC_NAV_LINKS.map((link) => {
              const isActive = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center justify-between py-4 font-display text-2xl font-bold uppercase tracking-wider transition-colors",
                    isActive ? "text-[#E10600]" : "text-[#F5F5F5]"
                  )}
                >
                  <span>{link.label}</span>
                  <span className="h-1.5 w-1.5 bg-[#E10600]" aria-hidden="true" />
                </Link>
              );
            })}
            <Link
              href="/admin"
              className="flex items-center gap-2 pt-5 text-xs font-bold uppercase tracking-[0.2em] text-[#A1A1AA] hover:text-[#F5F5F5]"
            >
              <ShieldCheck className="h-4 w-4 text-[#E10600]" aria-hidden="true" />
              Administrator CMS
            </Link>
          </div>
        </nav>
      ) : null}
      </header>
    </>
  );
}
