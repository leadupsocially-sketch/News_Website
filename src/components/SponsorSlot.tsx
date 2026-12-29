import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { SponsorSlotData } from "@/lib/types";
import { cn } from "@/lib/format";

export function SponsorSlot({
  sponsor,
  className,
}: {
  sponsor: SponsorSlotData;
  className?: string;
}) {
  if (!sponsor.active) return null;

  const isHeader = sponsor.position === "header";
  const isFooter = sponsor.position === "footer";
  const isMid = sponsor.position === "between-sections";
  const isExternal = sponsor.href.startsWith("http");

  return (
    <aside
      aria-label={`Sponsored content from ${sponsor.name}`}
      className={cn(
        "font-sans",
        isHeader && "max-w-xs w-full",
        isMid && "max-w-[1320px] mx-auto px-4 sm:px-6 my-8",
        isFooter && "mb-8",
        className
      )}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ink-muted">
          Sponsored
        </span>
        <span className="flex-1 h-px bg-rule" aria-hidden="true" />
      </div>

      <Link
        href={sponsor.href}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer sponsored" : "sponsored"}
        className={cn(
          "group flex items-center gap-3.5 border border-rule bg-paper-bright hover:border-ink-soft transition-colors",
          isHeader ? "px-3 py-2" : "px-4 py-3.5 sm:px-6 sm:py-4 flex-wrap sm:flex-nowrap"
        )}
      >
        <div
          className={cn(
            "relative shrink-0 flex items-center justify-center border border-ink-soft bg-paper font-masthead font-bold text-ink tracking-tight overflow-clip",
            isHeader ? "w-9 h-9 text-sm" : "w-11 h-11 text-base"
          )}
          aria-hidden={!sponsor.logoUrl}
        >
          {sponsor.logoUrl ? (
            <Image
              src={sponsor.logoUrl}
              alt={`${sponsor.name} logo`}
              fill
              unoptimized
              className="object-contain p-1"
            />
          ) : (
            sponsor.monogram
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p
            className={cn(
              "font-editorial font-bold text-ink leading-tight group-hover:text-accent transition-colors",
              isHeader ? "text-[0.875rem]" : "text-base"
            )}
          >
            {sponsor.name}
          </p>
          <p
            className={cn(
              "text-ink-muted leading-snug mt-0.5",
              isHeader ? "text-[0.72rem] line-clamp-1" : "text-[0.8125rem]"
            )}
          >
            {sponsor.tagline}
          </p>
        </div>

        {!isHeader && (
          <span className="inline-flex items-center gap-1 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-accent border border-accent/40 group-hover:bg-accent group-hover:text-paper-bright px-3 py-1.5 transition-colors shrink-0">
            {sponsor.ctaLabel}
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        )}
      </Link>
    </aside>
  );
}
