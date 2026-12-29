import type { Metadata } from "next";
import { Radio } from "lucide-react";
import { SAMPLE_VIDEOS } from "@/data/sample-content";
import { SOCIAL_LINKS } from "@/lib/site-config";
import { DEFAULT_BROADCAST_SETTINGS } from "@/lib/media-db";
import { SocialIcon } from "@/components/SocialIcons";
import { VideosPageClient } from "@/components/VideosPageClient";

export const metadata: Metadata = {
  title: "Videos & Live Desk",
  description:
    "Watch video reports, explainers, and live-stream broadcasts from Lead Up Socially Focus.",
};

export default function VideosPage() {
  const uploads = SAMPLE_VIDEOS.filter((v) => !v.isLive);
  const youtubeChannel = SOCIAL_LINKS.find((s) => s.name === "YouTube");

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <header className="border-t-2 border-t-rule-strong border-b border-b-rule pt-4 pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent mb-1 inline-flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5" aria-hidden="true" />
            Broadcast &amp; Live Stream Desk
          </p>
          <h1 className="font-masthead text-[clamp(2rem,1.4rem+2.4vw,3.3rem)] font-black text-ink leading-tight">
            Videos &amp; Live Coverage
          </h1>
          <p className="font-editorial text-[1.05rem] text-ink-soft mt-2 max-w-[65ch]">
            Official YouTube embedded dispatches, visual explainers, and our live broadcast desk — updates live whenever the newsroom toggles on air.
          </p>
        </div>

        {youtubeChannel && (
          <a
            href={youtubeChannel.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-accent hover:bg-accent-dark text-paper-bright font-sans text-[0.76rem] font-bold uppercase tracking-[0.12em] px-4 py-2.5 shrink-0 transition-colors"
          >
            <SocialIcon name="YouTube" className="w-4 h-4" />
            Subscribe on YouTube
          </a>
        )}
      </header>

      <VideosPageClient
        initialBroadcast={DEFAULT_BROADCAST_SETTINGS}
        initialVideos={uploads}
      />
    </div>
  );
}
