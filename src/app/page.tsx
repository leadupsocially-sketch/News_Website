import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  SAMPLE_ARTICLES,
  SAMPLE_SPONSORS,
  SAMPLE_VIDEOS,
  getBriefArticles,
  getLeadArticle,
  getSecondaryArticles,
} from "@/data/sample-content";
import { formatShortDate } from "@/lib/format";
import { ArticleCard } from "@/components/ArticleCard";
import { NewspaperFoldSection } from "@/components/NewspaperFoldSection";
import { SponsorSlot } from "@/components/SponsorSlot";
import { DEFAULT_BROADCAST_SETTINGS } from "@/lib/media-db";
import { HomeVideoDesk } from "@/components/HomeVideoDesk";

export default function HomePage() {
  const lead = getLeadArticle();
  const secondary = getSecondaryArticles();
  const briefs = getBriefArticles();

  const nationalPolitics = SAMPLE_ARTICLES.filter(
    (a) =>
      !a.isBrief &&
      a.id !== lead.id &&
      (a.category === "national" || a.category === "politics")
  );
  const localSocial = SAMPLE_ARTICLES.filter(
    (a) =>
      !a.isBrief &&
      (a.category === "local" || a.category === "social-issues")
  );
  const worldArticles = SAMPLE_ARTICLES.filter(
    (a) => !a.isBrief && a.category === "world"
  );
  const sportsEntertainment = SAMPLE_ARTICLES.filter(
    (a) =>
      !a.isBrief &&
      (a.category === "sports" || a.category === "entertainment")
  );

  const latestUploads = SAMPLE_VIDEOS.filter((v) => !v.isLive);

  return (
    <>
      {/* Front Page — opens flat & immediately legible above the fold */}
      <section
        aria-label="Front page edition"
        className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-8 border-b border-rule"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0">
          {/* Lead Story Column */}
          <div className="lg:col-span-8 lg:pr-8 lg:border-r lg:border-rule">
            <ArticleCard article={lead} variant="lead" priorityImage />
          </div>

          {/* Secondary Headlines Rail */}
          <aside
            aria-label="Secondary headlines"
            className="lg:col-span-4 lg:pl-8 flex flex-col"
          >
            <div className="flex items-center justify-between pb-2 mb-4 border-t-2 lg:border-t-0 border-t-rule-strong pt-3 lg:pt-0 border-b border-rule-strong font-sans">
              <h2 className="text-[0.74rem] font-bold uppercase tracking-[0.16em] text-accent">
                Top Dispatches
              </h2>
              <span className="text-[0.7rem] text-ink-muted uppercase tracking-[0.1em]">
                Front Page
              </span>
            </div>

            <div className="divide-y divide-rule flex-1">
              {secondary.map((story) => (
                <ArticleCard
                  key={story.id}
                  article={story}
                  variant="secondary"
                />
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-rule bg-paper-bright p-4 border">
              <p className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.15em] text-ink-muted mb-1">
                From the Scroll Below
              </p>
              <p className="font-editorial text-[0.9rem] text-ink-soft leading-snug">
                Scroll down to unfold today&apos;s edition section by section — from parliamentary affairs to local civic life and evening video briefings.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* Unfolding Section 1: National & Politics */}
      <NewspaperFoldSection
        id="national-politics"
        sectionCode="A1 · A4"
        kicker="National & Politics"
        title="Parliament, Policy & Public Accountability"
        viewAllHref="/category/politics"
        viewAllLabel="All politics"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0">
          <div className="lg:col-span-7 lg:pr-8 lg:border-r lg:border-rule">
            {nationalPolitics[0] && (
              <ArticleCard article={nationalPolitics[0]} variant="grid" />
            )}
          </div>
          <div className="lg:col-span-5 lg:pl-8 divide-y divide-rule">
            {nationalPolitics.slice(1).map((story) => (
              <ArticleCard key={story.id} article={story} variant="compact" />
            ))}
            <ArticleCard article={lead} variant="compact" />
          </div>
        </div>
      </NewspaperFoldSection>

      {/* Unfolding Section 2: Local & Social Issues */}
      <NewspaperFoldSection
        id="local-social"
        sectionCode="A2 · B3"
        kicker="Local & Social Issues"
        title="Civic Life, Libraries & Community Focus"
        viewAllHref="/category/social-issues"
        viewAllLabel="All social issues"
        tone="bright"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-0 lg:divide-x lg:divide-rule">
          {localSocial.slice(0, 3).map((story, idx) => (
            <div
              key={story.id}
              className={
                idx === 0
                  ? "lg:pr-6"
                  : idx === 1
                    ? "lg:px-6"
                    : "lg:pl-6"
              }
            >
              <ArticleCard article={story} variant="grid" />
            </div>
          ))}
        </div>
      </NewspaperFoldSection>

      {/* Between-sections Sponsored Slot */}
      <SponsorSlot sponsor={SAMPLE_SPONSORS["between-sections"]} />

      {/* Unfolding Section 3: World & Diplomacy */}
      <NewspaperFoldSection
        id="world"
        sectionCode="B1"
        kicker="International Desk"
        title="World Trade, Climate & Diplomacy"
        viewAllHref="/category/world"
        viewAllLabel="All world news"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {worldArticles[0] && (
            <div className="lg:col-span-7 relative aspect-[16/10] w-full overflow-clip border border-rule bg-paper-fold">
              <Image
                src={worldArticles[0].imageUrl ?? "/images/world-shipping.jpg"}
                alt={worldArticles[0].imageCaption ?? worldArticles[0].headline}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
          )}

          {worldArticles[0] && (
            <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
              <div>
                <p className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.15em] text-accent mb-2">
                  World · {worldArticles[0].location}
                </p>
                <h3 className="font-masthead text-[clamp(1.45rem,1.1rem+1.2vw,2.1rem)] font-bold leading-tight text-ink">
                  <Link
                    href={`/article/${worldArticles[0].slug}`}
                    className="hover:text-accent transition-colors"
                  >
                    {worldArticles[0].headline}
                  </Link>
                </h3>
                <p className="font-editorial text-[1rem] text-ink-soft leading-relaxed mt-3">
                  {worldArticles[0].deck}
                </p>
                <p className="font-editorial text-[0.94rem] text-ink-muted leading-relaxed mt-3">
                  {worldArticles[0].body[0]}
                </p>
              </div>
              <div className="pt-3 border-t border-rule flex items-center justify-between font-sans text-[0.78rem]">
                <span className="text-ink-muted">
                  By {worldArticles[0].author.name} ·{" "}
                  {formatShortDate(worldArticles[0].publishedAt)}
                </span>
                <Link
                  href={`/article/${worldArticles[0].slug}`}
                  className="font-bold text-accent hover:text-ink inline-flex items-center gap-1"
                >
                  Read dispatch
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </NewspaperFoldSection>

      {/* Unfolding Section 4: Sports & Entertainment */}
      <NewspaperFoldSection
        id="sports-culture"
        sectionCode="C1 · C4"
        kicker="Sports & Culture"
        title="Evening Floodlights & Restored Cinema"
        viewAllHref="/category/sports"
        viewAllLabel="All sports"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-0 md:divide-x md:divide-rule">
          {sportsEntertainment.slice(0, 2).map((story, idx) => (
            <div key={story.id} className={idx === 0 ? "md:pr-8" : "md:pl-8"}>
              <ArticleCard article={story} variant="grid" />
            </div>
          ))}
        </div>
      </NewspaperFoldSection>

      {/* Unfolding Section 5: Video Desk Preview */}
      <NewspaperFoldSection
        id="video-desk"
        sectionCode="TV"
        kicker="Broadcast & Live Stream Desk"
        title="Watch Our Latest Reports"
        viewAllHref="/videos"
        viewAllLabel="Open Video Desk"
        tone="ink"
      >
        <HomeVideoDesk
          initialBroadcast={DEFAULT_BROADCAST_SETTINGS}
          initialVideos={latestUploads}
        />
      </NewspaperFoldSection>

      {/* Post-Unfold Section: Grid of Short News Briefs (flat, crisp Subgrid matrix) */}
      <section
        id="news-briefs"
        aria-label="Short news briefs"
        className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-10 pb-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 mb-6 border-t-2 border-t-rule-strong pt-3">
          <div>
            <p className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent mb-1">
              Final Page · Quick Dispatches
            </p>
            <h2 className="font-masthead text-[clamp(1.65rem,1.25rem+1.6vw,2.5rem)] font-extrabold leading-tight tracking-tight text-ink">
              In Brief
            </h2>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 font-sans text-[0.75rem] font-bold uppercase tracking-[0.12em] text-accent hover:text-ink transition-colors"
          >
            Browse full archive
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="briefs-grid">
          {briefs.map((brief) => (
            <ArticleCard key={brief.id} article={brief} variant="brief" />
          ))}
        </div>
      </section>
    </>
  );
}
