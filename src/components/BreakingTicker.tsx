"use client";

import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { useState } from "react";
import type { Article } from "@/lib/types";
import { CATEGORY_MAP } from "@/lib/site-config";
import { cn } from "@/lib/format";

export function BreakingTicker({ items }: { items: Article[] }) {
  const [paused, setPaused] = useState(false);

  if (!items.length) return null;

  const renderLinks = (duplicate = false) =>
    items.map((item) => {
      const category = CATEGORY_MAP[item.category];
      return (
        <span
          key={duplicate ? `dup-${item.id}` : item.id}
          className="inline-flex items-center gap-2.5 whitespace-nowrap"
          aria-hidden={duplicate || undefined}
        >
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
          <span className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.12em] text-accent">
            {category?.name ?? "Desk"}
          </span>
          <Link
            href={`/article/${item.slug}`}
            tabIndex={duplicate ? -1 : undefined}
            className="font-sans text-[0.8125rem] font-medium text-paper-bright hover:underline underline-offset-4"
          >
            {item.headline}
          </Link>
        </span>
      );
    });

  return (
    <div
      role="region"
      aria-label="Breaking news ticker"
      className="bg-ink text-paper-bright border-b border-ink-soft"
    >
      <div className="max-w-[1320px] mx-auto flex items-center gap-3 px-4 sm:px-6 min-h-9">
        <span className="inline-flex items-center gap-1.5 bg-accent text-paper-bright font-sans text-[0.6875rem] font-bold uppercase tracking-[0.14em] px-2.5 py-1 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-paper-bright" />
          Breaking
        </span>

        <div className="ticker-viewport flex-1 min-w-0 py-1.5">
          <div className={cn("ticker-track", paused && "is-paused")}>
            {renderLinks(false)}
            {renderLinks(true)}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-label={
            paused
              ? "Play breaking news ticker"
              : "Pause breaking news ticker"
          }
          className="inline-flex items-center gap-1 font-sans text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-paper/90 hover:text-paper-bright border border-paper/30 hover:border-paper/70 px-2 py-0.5 shrink-0 cursor-pointer transition-colors"
        >
          {paused ? (
            <>
              <Play className="w-3 h-3" aria-hidden="true" />
              <span className="hidden sm:inline">Play</span>
            </>
          ) : (
            <>
              <Pause className="w-3 h-3" aria-hidden="true" />
              <span className="hidden sm:inline">Pause</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
