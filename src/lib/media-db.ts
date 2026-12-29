import type { BroadcastSettings, CategorySlug, VideoItem } from "./types";

export interface VideoRow {
  id: string;
  slug: string;
  title: string;
  category: CategorySlug;
  duration: string;
  description: string;
  youtube_url: string;
  thumbnail_url: string | null;
  published_at: string;
}

export interface BroadcastSettingsRow {
  id: number;
  is_live: boolean;
  live_title: string;
  live_description: string;
  live_youtube_url: string;
  updated_at: string;
}

export const DEFAULT_BROADCAST_SETTINGS: BroadcastSettings = {
  isLive: true,
  liveTitle: "Evening Newsroom Desk: Daily Policy & Civic Briefing (Live Stream Slot)",
  liveDescription:
    "Tune in for our daily desk briefing covering municipal infrastructure, parliamentary highlights, and correspondent dispatches.",
  liveYoutubeUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
  updatedAt: "2026-12-28T18:00:00+05:30",
};

export function mapVideoRow(row: VideoRow): VideoItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    duration: row.duration,
    description: row.description,
    youtubeUrl: row.youtube_url,
    thumbnailUrl: row.thumbnail_url ?? undefined,
    publishedAt: row.published_at,
  };
}

export function mapBroadcastRow(row: BroadcastSettingsRow): BroadcastSettings {
  return {
    isLive: row.is_live,
    liveTitle: row.live_title,
    liveDescription: row.live_description,
    liveYoutubeUrl: row.live_youtube_url,
    updatedAt: row.updated_at,
  };
}
