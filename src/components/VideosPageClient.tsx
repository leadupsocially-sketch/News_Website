"use client";

import { Radio, Tv } from "lucide-react";
import { useEffect, useState } from "react";
import type { BroadcastSettings, VideoItem } from "@/lib/types";
import { CATEGORY_MAP } from "@/lib/site-config";
import { formatShortDate } from "@/lib/format";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  mapBroadcastRow,
  mapVideoRow,
  type BroadcastSettingsRow,
  type VideoRow,
} from "@/lib/media-db";
import {
  DEMO_BROADCAST_KEY,
  DEMO_VIDEOS_KEY,
  LIVE_CHANNEL_NAME,
  type LiveBusEvent,
} from "@/lib/live-bus";
import { YouTubeEmbed } from "./YouTubeEmbed";

export function VideosPageClient({
  initialBroadcast,
  initialVideos,
}: {
  initialBroadcast: BroadcastSettings;
  initialVideos: VideoItem[];
}) {
  const [broadcast, setBroadcast] = useState<BroadcastSettings>(initialBroadcast);
  const [videos, setVideos] = useState<VideoItem[]>(initialVideos);

  useEffect(() => {
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        const channel = supabase
          .channel("lusf-videos-page")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "broadcast_settings" },
            (payload) => {
              const row = payload.new as BroadcastSettingsRow | undefined;
              if (row?.id === 1) {
                setBroadcast(mapBroadcastRow(row));
              }
            }
          )
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "videos" },
            (payload) => {
              if (payload.eventType === "DELETE") {
                const deletedId = (payload.old as { id?: string })?.id;
                if (deletedId) {
                  setVideos((prev) => prev.filter((v) => v.id !== deletedId));
                }
                return;
              }
              const row = payload.new as VideoRow | undefined;
              if (row?.id) {
                const mapped = mapVideoRow(row);
                setVideos((prev) => [
                  mapped,
                  ...prev.filter((v) => v.id !== mapped.id),
                ]);
              }
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
        };
      }
    }

    const loadLocal = () => {
      try {
        const bRaw = window.localStorage.getItem(DEMO_BROADCAST_KEY);
        if (bRaw) setBroadcast(JSON.parse(bRaw) as BroadcastSettings);
        const vRaw = window.localStorage.getItem(DEMO_VIDEOS_KEY);
        if (vRaw) setVideos(JSON.parse(vRaw) as VideoItem[]);
      } catch {
        // ignore storage errors
      }
    };

    Promise.resolve().then(loadLocal);

    if (typeof BroadcastChannel !== "undefined") {
      const bc = new BroadcastChannel(LIVE_CHANNEL_NAME);
      bc.onmessage = (e: MessageEvent<LiveBusEvent>) => {
        if (e.data?.type === "broadcast_updated" || e.data?.type === "videos_updated") {
          loadLocal();
        }
      };
      return () => bc.close();
    }
  }, []);

  return (
    <>
      {/* Featured Live Player or Off-Air Notice */}
      <section aria-label="Featured live broadcast" className="mb-12">
        {broadcast.isLive ? (
          <div className="bg-ink text-paper-bright p-5 sm:p-8 border border-rule-strong">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 font-sans text-[0.74rem]">
              <span className="inline-flex items-center gap-2 uppercase tracking-[0.14em] font-bold text-paper-bright">
                <span className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse" />
                Live Broadcast · On Air
              </span>
              <span className="text-paper/70">Click to load YouTube player</span>
            </div>

            <YouTubeEmbed
              youtubeUrl={broadcast.liveYoutubeUrl}
              title={broadcast.liveTitle}
              posterUrl={videos[0]?.thumbnailUrl ?? "/images/national-parliament.jpg"}
              isLive
            />

            <div className="mt-5 max-w-[68ch]">
              <h2 className="font-masthead text-2xl sm:text-3xl font-bold leading-snug text-paper-bright">
                {broadcast.liveTitle}
              </h2>
              <p className="font-editorial text-paper/80 mt-2 leading-relaxed">
                {broadcast.liveDescription}
              </p>
            </div>
          </div>
        ) : (
          <div className="border-t-2 border-t-rule-strong border border-rule bg-paper-bright p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.16em] text-ink-muted inline-flex items-center gap-1.5">
                <Tv className="w-4 h-4" aria-hidden="true" />
                Broadcast Desk · Currently Off Air
              </p>
              <h2 className="font-masthead text-2xl font-bold text-ink">
                Next live briefing will appear here automatically
              </h2>
              <p className="font-editorial text-ink-soft">
                Watch our latest recorded dispatches below while the live desk is offline.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 border border-rule px-3.5 py-2 font-sans text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink-muted shrink-0">
              <Radio className="w-3.5 h-3.5" aria-hidden="true" />
              Standby
            </span>
          </div>
        )}
      </section>

      {/* Latest Uploads Grid */}
      <section aria-label="Latest video uploads">
        <div className="border-t-2 border-t-rule-strong pt-3 mb-6">
          <h2 className="font-masthead text-2xl sm:text-3xl font-bold text-ink">
            Latest Video Uploads
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {videos.map((video) => {
            const category = CATEGORY_MAP[video.category];
            return (
              <article
                key={video.id}
                className="flex flex-col border-b border-rule pb-6"
              >
                <YouTubeEmbed
                  youtubeUrl={video.youtubeUrl}
                  title={video.title}
                  posterUrl={video.thumbnailUrl}
                />
                <div className="flex items-center justify-between mt-3 font-sans text-[0.72rem] uppercase tracking-[0.14em]">
                  <span className="font-bold text-accent">{category?.name}</span>
                  <span className="text-ink-muted">
                    {video.duration} · {formatShortDate(video.publishedAt)}
                  </span>
                </div>
                <h3 className="font-editorial text-[1.25rem] font-bold leading-snug text-ink mt-1.5">
                  {video.title}
                </h3>
                <p className="font-editorial text-[0.95rem] text-ink-soft leading-relaxed mt-1.5">
                  {video.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
