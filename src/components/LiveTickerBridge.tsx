"use client";

import Link from "next/link";
import { Radio, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LIVE_CHANNEL_NAME, type LiveBusEvent } from "@/lib/live-bus";
import { BreakingTicker } from "./BreakingTicker";
import type { Article } from "@/lib/types";

export function LiveTickerBridge({
  initialItems,
}: {
  initialItems: Article[];
}) {
  const [items, setItems] = useState<Article[]>(initialItems);
  const [notice, setNotice] = useState<{
    message: string;
    href?: string;
  } | null>(null);
  const seenIdsRef = useRef<Set<string>>(new Set(initialItems.map((a) => a.id)));

  useEffect(() => {
    // 1. Lightweight polling (every 20s) for live Cloudflare D1 updates
    const pollBreaking = async () => {
      try {
        const res = await fetch("/api/articles?breaking=1", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          mode?: "cloudflare" | "demo";
          articles?: Article[];
        };
        if (data.mode !== "cloudflare" || !Array.isArray(data.articles)) return;

        const newest = data.articles[0];
        if (newest && !seenIdsRef.current.has(newest.id)) {
          seenIdsRef.current.add(newest.id);
          setNotice({
            message: `Breaking: ${newest.headline}`,
            href: `/article/${newest.slug}`,
          });
        }
        setItems(data.articles);
      } catch {
        // ignore transient network errors
      }
    };

    const interval = setInterval(pollBreaking, 20000);

    // 2. Local preview BroadcastChannel listener (instant cross-tab sync)
    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      bc = new BroadcastChannel(LIVE_CHANNEL_NAME);
      bc.onmessage = (event: MessageEvent<LiveBusEvent>) => {
        const data = event.data;
        if (!data) return;
        if (data.type === "article_upsert") {
          setNotice({
            message: `Live update: ${data.headline}`,
            href: `/article/${data.slug}`,
          });
          if (data.isBreaking) {
            setItems((prev) => {
              if (prev.some((a) => a.slug === data.slug)) return prev;
              const stub: Article = {
                id: `live-${Date.now()}`,
                slug: data.slug,
                headline: data.headline,
                deck: "",
                category: "national",
                tags: [],
                author: { name: "Newsroom", role: "Desk", beat: "Live" },
                publishedAt: new Date().toISOString(),
                readTimeMinutes: 2,
                isBreaking: true,
                location: "Live Desk",
                body: [],
              };
              return [stub, ...prev];
            });
          }
        } else if (data.type === "broadcast_updated") {
          setNotice({
            message: data.isLive
              ? `NOW LIVE: ${data.title}`
              : "Live broadcast has ended. Latest uploads remain available.",
            href: "/videos",
          });
        }
      };
    }

    return () => {
      clearInterval(interval);
      bc?.close();
    };
  }, []);

  return (
    <>
      <BreakingTicker items={items} />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-50 bg-ink text-paper-bright border-l-4 border-accent border border-ink-soft px-4 py-3 shadow-xl font-sans flex items-start gap-3"
        >
          <Radio
            className="w-4 h-4 text-accent mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div className="flex-1 min-w-0">
            <p className="text-[0.82rem] font-semibold leading-snug">
              {notice.message}
            </p>
            {notice.href && (
              <Link
                href={notice.href}
                onClick={() => setNotice(null)}
                className="inline-block mt-1 text-[0.72rem] font-bold uppercase tracking-[0.12em] text-accent hover:underline"
              >
                Open story →
              </Link>
            )}
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss live notification"
            className="text-paper/70 hover:text-paper-bright cursor-pointer p-0.5"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
