"use client";

import { Loader2, Plus, Radio, Trash2, Video } from "lucide-react";
import { useEffect, useState } from "react";
import type {
  BroadcastSettings,
  CategorySlug,
  VideoItem,
} from "@/lib/types";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/site-config";
import { extractYouTubeVideoId, formatShortDate, cn } from "@/lib/format";
import { slugifyHeadline } from "@/lib/validation";
import {
  DEMO_BROADCAST_KEY,
  DEMO_VIDEOS_KEY,
  publishLiveEvent,
} from "@/lib/live-bus";

export function VideosAdminPanel({
  mode,
  isEditor,
  initialBroadcast,
  initialVideos,
  onToast,
}: {
  mode: "cloudflare" | "demo";
  isEditor: boolean;
  initialBroadcast: BroadcastSettings;
  initialVideos: VideoItem[];
  onToast: (msg: string) => void;
}) {
  const [broadcast, setBroadcast] = useState<BroadcastSettings>(initialBroadcast);
  const [videos, setVideos] = useState<VideoItem[]>(initialVideos);
  const [savingBroadcast, setSavingBroadcast] = useState(false);

  // Add video form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CategorySlug>("national");
  const [duration, setDuration] = useState("05:00");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [description, setDescription] = useState("");
  const [addingVideo, setAddingVideo] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== "demo" || typeof window === "undefined") return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const bRaw = window.localStorage.getItem(DEMO_BROADCAST_KEY);
        if (bRaw) setBroadcast(JSON.parse(bRaw) as BroadcastSettings);
        const vRaw = window.localStorage.getItem(DEMO_VIDEOS_KEY);
        if (vRaw) setVideos(JSON.parse(vRaw) as VideoItem[]);
      } catch {
        // ignore storage errors
      }
    });
    return () => {
      active = false;
    };
  }, [mode]);

  if (!isEditor) {
    return (
      <div className="border border-rule bg-paper-bright p-8 text-center">
        <p className="font-masthead text-2xl font-bold text-ink mb-2">
          Editor Access Required
        </p>
        <p className="font-editorial text-ink-soft">
          Live-stream controls and video uploads are restricted to Editors.
        </p>
      </div>
    );
  }

  const liveVideoId = extractYouTubeVideoId(broadcast.liveYoutubeUrl);
  const newVideoId = extractYouTubeVideoId(youtubeUrl);

  const handleSaveBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBroadcast(true);
    const updated: BroadcastSettings = {
      ...broadcast,
      updatedAt: new Date().toISOString(),
    };

    if (mode === "cloudflare") {
      const res = await fetch("/api/broadcast", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      const data = (await res.json()) as {
        broadcast?: BroadcastSettings;
        error?: string;
      };
      setSavingBroadcast(false);
      if (!res.ok || !data.broadcast) {
        onToast(data.error ?? "Could not update broadcast settings.");
        return;
      }
      setBroadcast(data.broadcast);
      onToast(
        data.broadcast.isLive
          ? "Live stream is now ON AIR."
          : "Live stream switched OFF AIR."
      );
      return;
    }

    if (typeof window !== "undefined") {
      window.localStorage.setItem(DEMO_BROADCAST_KEY, JSON.stringify(updated));
    }
    publishLiveEvent({
      type: "broadcast_updated",
      isLive: updated.isLive,
      title: updated.liveTitle,
    });
    setSavingBroadcast(false);
    onToast(
      updated.isLive
        ? "Live stream toggled ON AIR (live-synced across open tabs)."
        : "Live stream switched OFF AIR (live-synced across open tabs)."
    );
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setVideoError(null);
    if (!newVideoId) {
      setVideoError("Please enter a valid YouTube video URL.");
      return;
    }
    setAddingVideo(true);

    if (mode === "cloudflare") {
      const res = await fetch("/api/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          duration,
          youtubeUrl,
          thumbnailUrl: thumbnailUrl.trim(),
          description,
        }),
      });
      const data = (await res.json()) as { video?: VideoItem; error?: string };
      setAddingVideo(false);
      if (!res.ok || !data.video) {
        setVideoError(data.error ?? "Failed to add video.");
        return;
      }
      setVideos((prev) => [data.video!, ...prev]);
      setTitle("");
      setYoutubeUrl("");
      setThumbnailUrl("");
      setDescription("");
      onToast("Video upload published.");
      return;
    }

    const created: VideoItem = {
      id: `demo-vid-${Date.now()}`,
      slug: `${slugifyHeadline(title)}-${Date.now().toString(36)}`,
      title: title.trim(),
      category,
      duration: duration.trim() || "04:00",
      publishedAt: new Date().toISOString(),
      description: description.trim(),
      youtubeUrl: youtubeUrl.trim(),
      thumbnailUrl: thumbnailUrl.trim() || "/images/lead-solar-transit.jpg",
    };

    const next = [created, ...videos];
    setVideos(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(DEMO_VIDEOS_KEY, JSON.stringify(next));
    }
    publishLiveEvent({ type: "videos_updated" });
    setAddingVideo(false);
    setTitle("");
    setYoutubeUrl("");
    setThumbnailUrl("");
    setDescription("");
    onToast("Video added & synced to open tabs.");
  };

  const handleDeleteVideo = async (id: string) => {
    if (mode === "cloudflare") {
      const res = await fetch(`/api/videos/${id}`, { method: "DELETE" });
      if (!res.ok) {
        onToast("Could not delete video.");
        return;
      }
      setVideos((prev) => prev.filter((v) => v.id !== id));
      onToast("Video removed.");
      return;
    }

    const next = videos.filter((v) => v.id !== id);
    setVideos(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(DEMO_VIDEOS_KEY, JSON.stringify(next));
    }
    publishLiveEvent({ type: "videos_updated" });
    onToast("Video removed.");
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Live Stream Controller */}
      <form
        onSubmit={handleSaveBroadcast}
        className="border-t-2 border-t-accent border border-rule bg-paper-bright p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-accent inline-flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5" aria-hidden="true" />
              Live Broadcast Switch
            </p>
            <h2 className="font-masthead text-2xl font-bold text-ink mt-0.5">
              Channel Live-Stream Player
            </h2>
          </div>

          <button
            type="button"
            onClick={() =>
              setBroadcast((prev) => ({ ...prev, isLive: !prev.isLive }))
            }
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 text-[0.76rem] font-bold uppercase tracking-[0.14em] border cursor-pointer transition-colors",
              broadcast.isLive
                ? "bg-accent border-accent text-paper-bright"
                : "bg-paper-fold border-rule text-ink-muted hover:border-ink-soft"
            )}
          >
            <span
              className={cn(
                "w-2 h-2 rounded-full",
                broadcast.isLive ? "bg-paper-bright animate-pulse" : "bg-ink-muted"
              )}
            />
            {broadcast.isLive ? "ON AIR (Live)" : "OFF AIR (Standby)"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="live-title"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1.5"
            >
              Broadcast Headline
            </label>
            <input
              id="live-title"
              type="text"
              required
              value={broadcast.liveTitle}
              onChange={(e) =>
                setBroadcast((prev) => ({ ...prev, liveTitle: e.target.value }))
              }
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem] focus:border-ink-soft focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="live-url"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1.5"
            >
              YouTube Live URL
            </label>
            <input
              id="live-url"
              type="url"
              required
              value={broadcast.liveYoutubeUrl}
              onChange={(e) =>
                setBroadcast((prev) => ({
                  ...prev,
                  liveYoutubeUrl: e.target.value,
                }))
              }
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem] focus:border-ink-soft focus:outline-none"
            />
            <p className="text-[0.72rem] text-ink-muted mt-1">
              {liveVideoId
                ? `Detected YouTube ID: ${liveVideoId}`
                : "Enter a valid YouTube or youtu.be link."}
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="live-desc"
            className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1.5"
          >
            Broadcast Description
          </label>
          <textarea
            id="live-desc"
            rows={2}
            value={broadcast.liveDescription}
            onChange={(e) =>
              setBroadcast((prev) => ({
                ...prev,
                liveDescription: e.target.value,
              }))
            }
            className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem] focus:border-ink-soft focus:outline-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingBroadcast}
            className="inline-flex items-center gap-2 bg-ink hover:bg-accent disabled:opacity-60 text-paper-bright px-5 py-2.5 text-[0.76rem] font-bold uppercase tracking-[0.12em] cursor-pointer transition-colors"
          >
            {savingBroadcast && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            Save Live Broadcast Settings
          </button>
        </div>
      </form>

      {/* Add New Video Upload */}
      <form
        onSubmit={handleAddVideo}
        className="border border-rule bg-paper-bright p-6 space-y-4"
      >
        <h2 className="font-masthead text-2xl font-bold text-ink flex items-center gap-2">
          <Video className="w-5 h-5 text-accent" aria-hidden="true" />
          Add YouTube Video Upload
        </h2>

        {videoError && (
          <div
            role="alert"
            className="border border-accent bg-accent-wash px-3.5 py-2 text-[0.84rem] text-accent-dark font-medium"
          >
            {videoError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label
              htmlFor="vid-title"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              Video Title *
            </label>
            <input
              id="vid-title"
              type="text"
              required
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Headline for the video dispatch"
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem]"
            />
          </div>

          <div>
            <label
              htmlFor="vid-duration"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              Duration
            </label>
            <input
              id="vid-duration"
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="05:24"
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="vid-cat"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              Section
            </label>
            <select
              id="vid-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as CategorySlug)}
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem]"
            >
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="vid-url"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              YouTube Link *
            </label>
            <input
              id="vid-url"
              type="url"
              required
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="vid-thumb"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              Poster Image URL (Optional)
            </label>
            <input
              id="vid-thumb"
              type="text"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="/images/lead-solar-transit.jpg"
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem]"
            />
          </div>

          <div>
            <label
              htmlFor="vid-desc"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              Short Description
            </label>
            <input
              id="vid-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="One-line summary shown beneath the player"
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={addingVideo}
            className="inline-flex items-center gap-1.5 bg-ink hover:bg-accent disabled:opacity-60 text-paper-bright px-5 py-2.5 text-[0.76rem] font-bold uppercase tracking-[0.12em] cursor-pointer transition-colors"
          >
            {addingVideo ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="w-4 h-4" aria-hidden="true" />
            )}
            Publish Video
          </button>
        </div>
      </form>

      {/* Existing Uploads Table */}
      <div className="border border-rule bg-paper-bright overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b-2 border-rule-strong bg-paper-fold/70 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Section</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Published</th>
              <th className="px-4 py-3 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule text-[0.86rem]">
            {videos.map((v) => (
              <tr key={v.id} className="hover:bg-paper transition-colors">
                <td className="px-4 py-3 font-editorial font-bold text-ink">
                  {v.title}
                </td>
                <td className="px-4 py-3 text-[0.78rem] font-semibold text-accent">
                  {CATEGORY_MAP[v.category]?.name}
                </td>
                <td className="px-4 py-3 text-[0.78rem] text-ink-muted">
                  {v.duration}
                </td>
                <td className="px-4 py-3 text-[0.78rem] text-ink-muted whitespace-nowrap">
                  {formatShortDate(v.publishedAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDeleteVideo(v.id)}
                    aria-label={`Delete ${v.title}`}
                    className="border border-rule hover:border-accent hover:text-accent p-1.5 text-ink-muted cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
