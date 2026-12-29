"use client";

import Image from "next/image";
import Link from "next/link";
import { Play, Radio } from "lucide-react";
import { useEffect, useState } from "react";
import type { BroadcastSettings, VideoItem } from "@/lib/types";
import { CATEGORY_MAP } from "@/lib/site-config";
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

export function HomeVideoDesk({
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
          .channel("lusf-home-video-desk")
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

    // Local preview sync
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

  const featuredVideo = broadcast.isLive
    ? {
        title: broadcast.liveTitle,
        youtubeUrl: broadcast.liveYoutubeUrl,
        thumbnailUrl: videos[0]?.thumbnailUrl ?? "/images/national-parliament.jpg",
        isLive: true,
      }
    : {
        title: videos[0]?.title ?? broadcast.liveTitle,
        youtubeUrl: videos[0]?.youtubeUrl ?? broadcast.liveYoutubeUrl,
        thumbnailUrl: videos[0]?.thumbnailUrl ?? "/images/lead-solar-transit.jpg",
        isLive: false,
      };

  const listVideos = videos.slice(0, 3);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 space-y-3">
        <YouTubeEmbed
          youtubeUrl={featuredVideo.youtubeUrl}
          title={featuredVideo.title}
          posterUrl={featuredVideo.thumbnailUrl}
          isLive={featuredVideo.isLive}
        />
        <div className="flex flex-wrap items-center gap-2.5 font-sans text-[0.74rem] text-paper/80 pt-1">
          <span className="inline-flex items-center gap-1.5 text-paper-bright font-bold uppercase tracking-[0.12em]">
            <Radio className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            {broadcast.isLive ? "Live Broadcast Active" : "Latest Video Report"}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {broadcast.isLive
              ? "Streaming live from the newsroom desk."
              : "Live desk is currently off air — watching the latest upload."}
          </span>
        </div>
      </div>

      <div className="lg:col-span-5 divide-y divide-paper/20">
        {listVideos.map((video) => {
          const cat = CATEGORY_MAP[video.category];
          return (
            <Link
              key={video.id}
              href="/videos"
              className="group flex gap-3.5 py-4 first:pt-0 last:pb-0 items-start"
            >
              <div className="relative w-28 aspect-video shrink-0 border border-paper/25 bg-ink-soft overflow-clip">
                {video.thumbnailUrl && (
                  <Image
                    src={video.thumbnailUrl}
                    alt=""
                    fill
                    sizes="112px"
                    className="object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                )}
                <span className="absolute bottom-1 right-1 bg-ink/85 text-paper-bright font-sans text-[0.62rem] font-bold px-1.5 py-0.5 inline-flex items-center gap-0.5">
                  <Play className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                  {video.duration}
                </span>
              </div>
              <div className="min-w-0">
                <p className="font-sans text-[0.66rem] font-bold uppercase tracking-[0.14em] text-accent mb-1">
                  {cat?.name}
                </p>
                <h3 className="font-editorial text-[0.98rem] font-bold leading-snug text-paper-bright group-hover:underline underline-offset-4">
                  {video.title}
                </h3>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
