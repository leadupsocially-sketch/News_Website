export const LIVE_CHANNEL_NAME = "lusf_live_updates_v1";

export const DEMO_ARTICLES_KEY = "lusf_demo_articles_v1";
export const DEMO_VIDEOS_KEY = "lusf_demo_videos_v1";
export const DEMO_BROADCAST_KEY = "lusf_demo_broadcast_v1";
export const DEMO_SPONSORS_KEY = "lusf_demo_sponsors_v1";

export type LiveBusEvent =
  | { type: "article_upsert"; headline: string; slug: string; isBreaking?: boolean }
  | { type: "article_delete"; id: string }
  | { type: "videos_updated" }
  | { type: "broadcast_updated"; isLive: boolean; title: string }
  | { type: "sponsors_updated" };

export function publishLiveEvent(event: LiveBusEvent) {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return;
  }
  try {
    const channel = new BroadcastChannel(LIVE_CHANNEL_NAME);
    channel.postMessage(event);
    channel.close();
  } catch {
    // ignore environments blocking BroadcastChannel
  }
}
