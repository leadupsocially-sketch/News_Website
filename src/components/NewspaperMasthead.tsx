"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { useState } from "react";
import { CATEGORIES, SITE_CONFIG, SOCIAL_LINKS } from "@/lib/site-config";
import { SAMPLE_SPONSORS } from "@/data/sample-content";
import { formatBroadsheetDate, cn } from "@/lib/format";
import { SponsorSlot } from "./SponsorSlot";
import { SocialIcon } from "./SocialIcons";

export function NewspaperMasthead() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const todayFormatted = formatBroadsheetDate(new Date());

  return (
    <header className="bg-paper border-b border-rule">
      {/* Top utility & edition bar */}
      <div className="border-b border-rule">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4 font-sans text-[0.75rem] text-ink-muted">
          <div className="flex items-center gap-3 min-w-0">
            <time suppressHydrationWarning className="font-semibold text-ink">
              {todayFormatted}
            </time>
            <span className="hidden md:inline text-rule" aria-hidden="true">
              |
            </span>
            <span className="hidden md:inline">
              {SITE_CONFIG.editionVolume} · {SITE_CONFIG.cityEdition}
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-2.5">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${SITE_CONFIG.name} on ${social.name} (placeholder link)`}
                  className="text-ink-muted hover:text-accent transition-colors"
                >
                  <SocialIcon name={social.name} className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
            <span className="hidden sm:inline text-rule" aria-hidden="true">
              |
            </span>
            <Link
              href="/advertise"
              className="font-semibold text-ink hover:text-accent transition-colors whitespace-nowrap"
            >
              Advertise
            </Link>
          </div>
        </div>
      </div>

      {/* Main Masthead */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-5 sm:py-7">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center gap-5">
          {/* Left editorial ear */}
          <div className="hidden lg:block max-w-[260px]">
            <p className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.16em] text-accent mb-1">
              Daily Digital Broadsheet
            </p>
            <p className="font-editorial text-[0.875rem] italic text-ink-soft leading-snug">
              {SITE_CONFIG.motto}
            </p>
          </div>

          {/* Center Masthead Title */}
          <div className="text-center">
            <Link
              href="/"
              className="inline-block group focus-visible:outline-offset-4"
            >
              <span className="masthead-title block font-black text-ink tracking-tight group-hover:text-ink-soft transition-colors">
                {SITE_CONFIG.name}
              </span>
            </Link>
            <div className="mt-2.5 flex items-center justify-center gap-3 font-sans text-[0.7rem] uppercase tracking-[0.16em] text-ink-muted">
              <span className="hidden sm:inline-block w-10 h-px bg-rule-strong" aria-hidden="true" />
              <span>Independent Public-Interest Journalism</span>
              <span className="hidden sm:inline-block w-10 h-px bg-rule-strong" aria-hidden="true" />
            </div>
          </div>

          {/* Right Header Sponsor Slot */}
          <div className="hidden lg:flex justify-end">
            <SponsorSlot sponsor={SAMPLE_SPONSORS.header} />
          </div>
        </div>
      </div>

      {/* Sticky Section Navigation */}
      <nav
        aria-label="Primary sections"
        className="sticky top-0 z-40 bg-paper/95 backdrop-blur-xs double-rule-top double-rule-bottom"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-2 min-h-11">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Close section menu" : "Open section menu"}
            className="lg:hidden inline-flex items-center gap-1.5 font-sans text-[0.78rem] font-bold uppercase tracking-[0.1em] text-ink hover:text-accent py-2 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
            Sections
          </button>

          {/* Desktop nav links */}
          <ul className="hidden lg:flex items-center justify-center gap-1 xl:gap-2 flex-1 font-sans">
            <li>
              <Link
                href="/"
                className={cn(
                  "px-2.5 py-2.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.09em] border-b-2 transition-colors",
                  pathname === "/"
                    ? "border-accent text-accent"
                    : "border-transparent text-ink hover:text-accent"
                )}
              >
                Front Page
              </Link>
            </li>
            {CATEGORIES.map((category) => {
              const href = `/category/${category.slug}`;
              const active = pathname === href;
              return (
                <li key={category.slug}>
                  <Link
                    href={href}
                    className={cn(
                      "px-2.5 py-2.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.09em] border-b-2 transition-colors whitespace-nowrap",
                      active
                        ? "border-accent text-accent"
                        : "border-transparent text-ink hover:text-accent"
                    )}
                  >
                    {category.name}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/videos"
                className={cn(
                  "px-2.5 py-2.5 inline-flex items-center gap-1.5 text-[0.76rem] font-bold uppercase tracking-[0.09em] border-b-2 transition-colors",
                  pathname === "/videos"
                    ? "border-accent text-accent"
                    : "border-transparent text-ink hover:text-accent"
                )}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full bg-accent"
                  aria-hidden="true"
                />
                Videos
              </Link>
            </li>
          </ul>

          {/* Search trigger */}
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 font-sans text-[0.76rem] font-bold uppercase tracking-[0.09em] text-ink hover:text-accent px-2.5 py-2 transition-colors shrink-0"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </Link>
        </div>

        {/* Mobile expandable section drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="lg:hidden border-t border-rule bg-paper-bright px-4 sm:px-6 py-4"
          >
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1 font-sans mb-4">
              <li>
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "block py-2 border-b border-rule/60 text-[0.85rem] font-semibold",
                    pathname === "/" ? "text-accent" : "text-ink"
                  )}
                >
                  Front Page
                </Link>
              </li>
              {CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/category/${category.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "block py-2 border-b border-rule/60 text-[0.85rem] font-semibold",
                      pathname === `/category/${category.slug}`
                        ? "text-accent"
                        : "text-ink"
                    )}
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/videos"
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "block py-2 border-b border-rule/60 text-[0.85rem] font-semibold",
                    pathname === "/videos" ? "text-accent" : "text-ink"
                  )}
                >
                  Videos & Live
                </Link>
              </li>
              <li>
                <Link
                  href="/advertise"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 border-b border-rule/60 text-[0.85rem] font-semibold text-ink"
                >
                  Advertise
                </Link>
              </li>
            </ul>

            <SponsorSlot sponsor={SAMPLE_SPONSORS.header} className="max-w-none" />
          </div>
        )}
      </nav>
    </header>
  );
}
