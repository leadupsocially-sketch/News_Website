import type { CategorySlug } from "@/lib/types";
import { CATEGORY_MAP } from "@/lib/site-config";

/**
 * Newsprint editorial plate graphic used for stories without a supplied
 * photograph so every card retains authentic broadsheet visual craft.
 */
export function EditorialGraphic({
  category,
  location,
  variant = "grid",
}: {
  category: CategorySlug;
  location: string;
  variant?: "grid" | "lead";
}) {
  const meta = CATEGORY_MAP[category];

  return (
    <div
      className="relative aspect-[16/10] w-full bg-paper-fold border border-rule flex flex-col justify-between p-4 sm:p-5 overflow-clip"
      aria-hidden="true"
    >
      {/* Subtle diagonal press engraving lines */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.09] pointer-events-none"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id={`hatch-${category}`}
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <line x1="0" y1="0" x2="0" y2="10" stroke="#141311" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#hatch-${category})`} />
      </svg>

      <div className="relative flex items-center justify-between border-b border-ink-soft/30 pb-2 font-sans text-[0.68rem] font-bold uppercase tracking-[0.16em]">
        <span className="text-accent">{meta?.name ?? "Report"}</span>
        <span className="text-ink-muted">{meta?.sectionCode}</span>
      </div>

      <div className="relative my-auto py-3">
        <span
          className={
            variant === "lead"
              ? "font-masthead text-5xl sm:text-6xl font-black text-ink/15 tracking-tighter block leading-none"
              : "font-masthead text-4xl font-black text-ink/18 tracking-tighter block leading-none"
          }
        >
          {meta?.name}
        </span>
        <span className="font-editorial italic text-sm text-ink-soft block mt-1">
          Field Dispatch · {location}
        </span>
      </div>

      <div className="relative flex items-center justify-between pt-2 border-t border-ink-soft/30 font-sans text-[0.66rem] uppercase tracking-[0.14em] text-ink-muted">
        <span>Lead Up Socially Focus</span>
        <span>Press File</span>
      </div>
    </div>
  );
}
