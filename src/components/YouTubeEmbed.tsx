"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { useState } from "react";
import { extractYouTubeVideoId } from "@/lib/format";

export function YouTubeEmbed({
  youtubeUrl,
  title,
  posterUrl,
  isLive = false,
}: {
  youtubeUrl: string;
  title: string;
  posterUrl?: string;
  isLive?: boolean;
}) {
  const [activated, setActivated] = useState(false);
  const videoId = extractYouTubeVideoId(youtubeUrl);

  if (!videoId) return null;

  return (
    <div className="relative aspect-video w-full bg-ink border border-rule-strong overflow-clip">
      {activated ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setActivated(true)}
          aria-label={`Play video: ${title}`}
          className="group absolute inset-0 w-full h-full flex items-center justify-center cursor-pointer text-left"
        >
          {posterUrl && (
            <Image
              src={posterUrl}
              alt={title}
              fill
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover opacity-70 group-hover:opacity-55 group-hover:scale-[1.02] transition-all duration-500"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />

          <span className="relative z-10 flex items-center justify-center w-16 h-16 rounded-full bg-accent text-paper-bright border-2 border-paper-bright/90 shadow-lg group-hover:scale-105 transition-transform">
            <Play className="w-7 h-7 fill-current ml-0.5" aria-hidden="true" />
          </span>

          <div className="absolute bottom-4 left-4 right-4 z-10 flex items-end justify-between gap-4">
            <p className="font-editorial text-paper-bright text-base sm:text-lg font-bold leading-snug max-w-xl">
              {title}
            </p>
            {isLive && (
              <span className="inline-flex items-center gap-1.5 bg-accent text-paper-bright font-sans text-[0.7rem] font-bold uppercase tracking-[0.15em] px-2.5 py-1 shrink-0">
                <span className="w-2 h-2 rounded-full bg-paper-bright" />
                Live Preview
              </span>
            )}
          </div>
        </button>
      )}
    </div>
  );
}
