import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import type { Article } from "@/lib/types";
import { CATEGORY_MAP } from "@/lib/site-config";
import { formatShortDate, cn } from "@/lib/format";
import { EditorialGraphic } from "./EditorialGraphic";

export function ArticleCard({
  article,
  variant = "grid",
  priorityImage = false,
  className,
}: {
  article: Article;
  variant?: "lead" | "secondary" | "grid" | "compact" | "brief";
  priorityImage?: boolean;
  className?: string;
}) {
  const category = CATEGORY_MAP[article.category];
  const href = `/article/${article.slug}`;

  if (variant === "lead") {
    return (
      <article className={cn("group flex flex-col", className)}>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans text-[0.72rem] font-bold uppercase tracking-[0.14em] mb-2">
          <Link
            href={`/category/${article.category}`}
            className="text-accent hover:underline underline-offset-4"
          >
            {category?.name}
          </Link>
          <span className="text-rule-strong" aria-hidden="true">
            ·
          </span>
          <span className="text-ink-muted">{article.location}</span>
          {article.isBreaking && (
            <span className="bg-accent text-paper-bright px-1.5 py-0.5 text-[0.62rem] tracking-[0.15em]">
              Lead Story
            </span>
          )}
        </div>

        <h1 className="font-masthead text-[clamp(1.85rem,1.2rem+2.3vw,3.15rem)] font-black leading-[1.06] tracking-[-0.02em] text-ink">
          <Link href={href} className="hover:text-accent transition-colors">
            {article.headline}
          </Link>
        </h1>

        <p className="font-editorial text-[1.08rem] sm:text-[1.15rem] text-ink-soft leading-relaxed mt-3 max-w-[65ch]">
          {article.deck}
        </p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[0.78rem] text-ink-muted mt-3.5 mb-4">
          <span>
            By <strong className="text-ink font-semibold">{article.author.name}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <time dateTime={article.publishedAt}>
            {formatShortDate(article.publishedAt)}
          </time>
          <span aria-hidden="true">·</span>
          <span>{article.readTimeMinutes} min read</span>
        </div>

        <figure>
          <Link href={href} className="block relative aspect-[16/10] w-full bg-paper-fold overflow-clip border border-rule">
            {article.imageUrl ? (
              <Image
                src={article.imageUrl}
                alt={article.imageCaption ?? article.headline}
                fill
                priority={priorityImage}
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
            ) : (
              <EditorialGraphic
                category={article.category}
                location={article.location}
                variant="lead"
              />
            )}
            {article.youtubeUrl && (
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 bg-ink/85 text-paper-bright font-sans text-[0.7rem] font-bold uppercase tracking-[0.12em] px-2.5 py-1">
                <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                Video Report
              </span>
            )}
          </Link>

          {article.imageCaption && (
            <figcaption className="mt-2 font-sans text-[0.76rem] text-ink-muted leading-snug">
              {article.imageCaption}{" "}
              {article.imageCredit && (
                <span className="italic">{article.imageCredit}</span>
              )}
            </figcaption>
          )}
        </figure>
      </article>
    );
  }

  if (variant === "secondary") {
    return (
      <article className={cn("group py-4 first:pt-0 last:pb-0", className)}>
        <div className="flex items-center gap-2 font-sans text-[0.68rem] font-bold uppercase tracking-[0.14em] mb-1.5">
          <Link
            href={`/category/${article.category}`}
            className="text-accent hover:underline underline-offset-4"
          >
            {category?.name}
          </Link>
          <span className="text-rule-strong" aria-hidden="true">
            ·
          </span>
          <span className="text-ink-muted">{article.location}</span>
        </div>

        <div className="grid grid-cols-[1fr_auto] gap-3.5 items-start">
          <div className="min-w-0">
            <h2 className="font-editorial text-[1.18rem] sm:text-[1.24rem] font-bold leading-snug text-ink">
              <Link href={href} className="hover:text-accent transition-colors">
                {article.headline}
              </Link>
            </h2>
            <p className="font-editorial text-[0.9rem] text-ink-soft leading-snug mt-1.5 clamp-3">
              {article.deck}
            </p>
            <div className="mt-2 flex items-center gap-2 font-sans text-[0.72rem] text-ink-muted">
              <span>{article.author.name}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={article.publishedAt}>
                {formatShortDate(article.publishedAt)}
              </time>
            </div>
          </div>

          {article.imageUrl && (
            <Link
              href={href}
              className="relative w-24 sm:w-28 aspect-[4/3] shrink-0 overflow-clip border border-rule bg-paper-fold block"
              aria-hidden="true"
              tabIndex={-1}
            >
              <Image
                src={article.imageUrl}
                alt=""
                fill
                sizes="120px"
                className="object-cover group-hover:scale-[1.04] transition-transform duration-300"
              />
            </Link>
          )}
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className={cn("group py-3.5 first:pt-0 last:pb-0", className)}>
        <div className="flex items-center gap-2 font-sans text-[0.68rem] font-bold uppercase tracking-[0.14em] mb-1">
          <span className="text-accent">{category?.name}</span>
          <span className="text-ink-muted font-normal">
            {formatShortDate(article.publishedAt)}
          </span>
        </div>
        <h3 className="font-editorial text-[1.05rem] font-bold leading-snug text-ink">
          <Link href={href} className="hover:text-accent transition-colors">
            {article.headline}
          </Link>
        </h3>
        <p className="font-sans text-[0.78rem] text-ink-muted mt-1">
          By {article.author.name} · {article.location}
        </p>
      </article>
    );
  }

  if (variant === "brief") {
    return (
      <article className={cn("brief-card group p-5 bg-paper-bright hover:bg-paper transition-colors", className)}>
        <div className="flex items-center justify-between gap-2 font-sans text-[0.68rem] font-bold uppercase tracking-[0.14em] mb-2">
          <Link
            href={`/category/${article.category}`}
            className="text-accent hover:underline underline-offset-4"
          >
            {category?.name}
          </Link>
          <span className="text-ink-muted">{article.location}</span>
        </div>

        <h3 className="font-editorial text-[1.08rem] font-bold leading-snug text-ink mb-2">
          <Link href={href} className="hover:text-accent transition-colors">
            {article.headline}
          </Link>
        </h3>

        <p className="font-editorial text-[0.88rem] text-ink-soft leading-relaxed mb-3">
          {article.deck}
        </p>

        <div className="flex items-center justify-between pt-2.5 border-t border-rule/70 font-sans text-[0.72rem] text-ink-muted">
          <time dateTime={article.publishedAt}>
            {formatShortDate(article.publishedAt)}
          </time>
          <span>{article.readTimeMinutes} min read</span>
        </div>
      </article>
    );
  }

  // Default "grid" variant
  return (
    <article className={cn("group flex flex-col h-full", className)}>
      <Link href={href} className="block relative aspect-[16/10] w-full overflow-clip border border-rule bg-paper-fold mb-3">
        {article.imageUrl ? (
          <Image
            src={article.imageUrl}
            alt={article.imageCaption ?? article.headline}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <EditorialGraphic
            category={article.category}
            location={article.location}
          />
        )}
      </Link>

      <div className="flex items-center gap-2 font-sans text-[0.68rem] font-bold uppercase tracking-[0.14em] mb-1.5">
        <Link
          href={`/category/${article.category}`}
          className="text-accent hover:underline underline-offset-4"
        >
          {category?.name}
        </Link>
        <span className="text-rule-strong" aria-hidden="true">
          ·
        </span>
        <span className="text-ink-muted">{article.location}</span>
      </div>

      <h3 className="font-editorial text-[1.22rem] font-bold leading-snug text-ink mb-2">
        <Link href={href} className="hover:text-accent transition-colors">
          {article.headline}
        </Link>
      </h3>

      <p className="font-editorial text-[0.94rem] text-ink-soft leading-relaxed mb-3 flex-1">
        {article.deck}
      </p>

      <div className="flex items-center justify-between pt-2.5 border-t border-rule/80 font-sans text-[0.74rem] text-ink-muted">
        <span>{article.author.name}</span>
        <time dateTime={article.publishedAt}>
          {formatShortDate(article.publishedAt)}
        </time>
      </div>
    </article>
  );
}
