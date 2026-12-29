"use client";

import Link from "next/link";
import { Radio, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  LIVE_CHANNEL_NAME,
  type LiveBusEvent,
} from "@/lib/live-bus";
import { BreakingTicker } from "./BreakingTicker";
import type { Article } from "@/lib/types";
import { mapArticleRow, type ArticleRow } from "@/lib/articles-db";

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

  useEffect(() => {
    const applyArticleUpsert = (incoming: Article) => {
      const isPublished = (incoming.status ?? "published") === "published";
      setItems((prev) => {
        const without = prev.filter((a) => a.id !== incoming.id);
        if (isPublished && incoming.isBreaking) {
          return [incoming, ...without];
        }
        return without;
      });
      if (isPublished) {
        setNotice({
          message: `Live update: ${incoming.headline}`,
          href: `/article/${incoming.slug}`,
        });
      }
    };

    // 1. Supabase Realtime listener (when configured)
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        const channel = supabase
          .channel("lusf-articles-live")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "articles" },
            (payload) => {
              if (payload.eventType === "DELETE") {
                const deletedId = (payload.old as { id?: string })?.id;
                if (deletedId) {
                  setItems((prev) => prev.filter((a) => a.id !== deletedId));
                }
                return;
              }
              const row = payload.new as ArticleRow | undefined;
              if (row?.id) {
                applyArticleUpsert(mapArticleRow(row));
              }
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
        };
      }
    }

    // 2. Local preview BroadcastChannel listener (zero-config cross-tab sync)
    if (typeof BroadcastChannel !== "undefined") {
      const bc = new BroadcastChannel(LIVE_CHANNEL_NAME);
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

      return () => {
        bc.close();
      };
    }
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
