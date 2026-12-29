"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";
import { SITE_CONFIG } from "@/lib/site-config";
import { SocialIcon } from "./SocialIcons";

export function ShareButtons({
  title,
  slug,
}: {
  title: string;
  slug: string;
}) {
  const [copied, setCopied] = useState(false);

  const getShareUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/article/${slug}`;
    }
    return `${SITE_CONFIG.url}/article/${slug}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const encodedTitle = encodeURIComponent(title);
  const encodedPlaceholderUrl = encodeURIComponent(
    `${SITE_CONFIG.url}/article/${slug}`
  );

  return (
    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 font-sans shrink-0">
      <span className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink-muted mr-1 whitespace-nowrap">
        Share
      </span>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 border border-rule bg-paper-bright hover:border-ink-soft px-2.5 py-1.5 text-[0.75rem] font-semibold text-ink cursor-pointer transition-colors whitespace-nowrap"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            Copied
          </>
        ) : (
          <>
            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            Copy Link
          </>
        )}
      </button>

      <a
        href={`https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedPlaceholderUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
        className="inline-flex items-center gap-1.5 border border-rule bg-paper-bright hover:border-ink-soft px-2.5 py-1.5 text-[0.75rem] font-semibold text-ink transition-colors whitespace-nowrap"
      >
        <SocialIcon name="X" className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">X</span>
      </a>

      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedPlaceholderUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
        className="inline-flex items-center gap-1.5 border border-rule bg-paper-bright hover:border-ink-soft px-2.5 py-1.5 text-[0.75rem] font-semibold text-ink transition-colors whitespace-nowrap"
      >
        <SocialIcon name="Facebook" className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Facebook</span>
      </a>

      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedPlaceholderUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className="inline-flex items-center gap-1.5 border border-rule bg-paper-bright hover:border-ink-soft px-2.5 py-1.5 text-[0.75rem] font-semibold text-ink transition-colors whitespace-nowrap"
      >
        <SocialIcon name="WhatsApp Channel" className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}
