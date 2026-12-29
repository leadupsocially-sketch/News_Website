import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Clock, MapPin } from "lucide-react";
import {
  SAMPLE_ARTICLES,
  SAMPLE_SPONSORS,
  getArticleBySlug,
  getRelatedArticles,
} from "@/data/sample-content";
import { CATEGORY_MAP, SITE_CONFIG } from "@/lib/site-config";
import { formatArticleTimestamp } from "@/lib/format";
import { ArticleCard } from "@/components/ArticleCard";
import { EditorialGraphic } from "@/components/EditorialGraphic";
import { ShareButtons } from "@/components/ShareButtons";
import { SponsorSlot } from "@/components/SponsorSlot";
import { YouTubeEmbed } from "@/components/YouTubeEmbed";

export async function generateStaticParams() {
  return SAMPLE_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };

  return {
    title: article.headline,
    description: article.deck,
    alternates: {
      canonical: `/article/${article.slug}`,
    },
    openGraph: {
      title: article.headline,
      description: article.deck,
      url: `${SITE_CONFIG.url}/article/${article.slug}`,
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt ?? article.publishedAt,
      authors: [article.author.name],
      images: article.imageUrl ? [article.imageUrl] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.headline,
      description: article.deck,
      images: article.imageUrl ? [article.imageUrl] : undefined,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const category = CATEGORY_MAP[article.category];
  const related = getRelatedArticles(article, 3);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.headline,
    description: article.deck,
    image: article.imageUrl ? [`${SITE_CONFIG.url}${article.imageUrl}`] : undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    author: [
      {
        "@type": "Person",
        name: article.author.name,
        jobTitle: article.author.role,
      },
    ],
    publisher: {
      "@type": "NewsMediaOrganization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_CONFIG.url}/article/${article.slug}`,
    },
  };

  return (
    <article className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {/* Breadcrumb & kicker */}
      <div className="max-w-[820px] mx-auto mb-4 flex flex-wrap items-center gap-2 font-sans text-[0.74rem] font-bold uppercase tracking-[0.14em]">
        <Link href="/" className="text-ink-muted hover:text-ink">
          Front Page
        </Link>
        <span className="text-rule" aria-hidden="true">
          /
        </span>
        <Link
          href={`/category/${article.category}`}
          className="text-accent hover:underline underline-offset-4"
        >
          {category?.name}
        </Link>
        {article.isBreaking && (
          <span className="ml-2 bg-accent text-paper-bright px-2 py-0.5 text-[0.65rem] tracking-[0.15em]">
            Breaking
          </span>
        )}
      </div>

      {/* Headline Block */}
      <header className="max-w-[820px] mx-auto border-b border-rule pb-6 mb-7">
        <h1 className="font-masthead text-[clamp(2rem,1.35rem+2.5vw,3.35rem)] font-black leading-[1.06] tracking-[-0.02em] text-ink">
          {article.headline}
        </h1>

        <p className="font-editorial text-[1.18rem] sm:text-[1.28rem] text-ink-soft leading-relaxed mt-4">
          {article.deck}
        </p>

        {/* Author & Timestamp meta */}
        <div className="mt-6 pt-4 border-t border-rule flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="font-sans text-[0.84rem] min-w-0">
            <p className="text-ink font-bold">
              By {article.author.name}
            </p>
            <p className="text-[0.76rem] text-ink-muted">
              {article.author.role} · {article.author.beat}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.74rem] text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                {article.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Published{" "}
                <time dateTime={article.publishedAt}>
                  {formatArticleTimestamp(article.publishedAt)}
                </time>
              </span>
              {article.updatedAt && (
                <span>
                  · Updated{" "}
                  <time dateTime={article.updatedAt}>
                    {formatArticleTimestamp(article.updatedAt)}
                  </time>
                </span>
              )}
            </div>
          </div>

          <ShareButtons title={article.headline} slug={article.slug} />
        </div>
      </header>

      {/* Hero Photo */}
      <figure className="max-w-[960px] mx-auto mb-8">
        <div className="relative aspect-[16/10] w-full overflow-clip border border-rule bg-paper-fold">
          {article.imageUrl ? (
            <Image
              src={article.imageUrl}
              alt={article.imageCaption ?? article.headline}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 960px"
              className="object-cover"
            />
          ) : (
            <EditorialGraphic
              category={article.category}
              location={article.location}
              variant="lead"
            />
          )}
        </div>
        {article.imageCaption && (
          <figcaption className="mt-2.5 font-sans text-[0.8rem] text-ink-muted leading-snug border-b border-rule pb-3">
            {article.imageCaption}{" "}
            {article.imageCredit && (
              <span className="italic">{article.imageCredit}</span>
            )}
          </figcaption>
        )}
      </figure>

      {/* Article Body + Optional Video + In-Article Sponsor */}
      <div className="max-w-[720px] mx-auto space-y-6">
        <div className="article-prose space-y-5 font-editorial text-[1.125rem] leading-[1.72] text-ink">
          {article.body.slice(0, 2).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        {article.pullQuote && (
          <blockquote className="my-8 border-l-4 border-accent pl-5 py-2 bg-paper-bright">
            <p className="font-masthead text-[1.4rem] sm:text-[1.6rem] italic font-semibold leading-snug text-ink">
              &ldquo;{article.pullQuote}&rdquo;
            </p>
          </blockquote>
        )}

        {/* Attached YouTube Report (optional) */}
        {article.youtubeUrl && (
          <div className="my-8">
            <p className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent mb-2">
              Watch Accompanying Video Report
            </p>
            <YouTubeEmbed
              youtubeUrl={article.youtubeUrl}
              title={`Video Report: ${article.headline}`}
              posterUrl={article.imageUrl}
            />
          </div>
        )}

        {/* In-Article Sponsored Slot */}
        <div className="my-8">
          <SponsorSlot sponsor={SAMPLE_SPONSORS["in-article"]} />
        </div>

        <div className="font-editorial text-[1.125rem] leading-[1.72] text-ink space-y-5 max-w-[65ch]">
          {article.body.slice(2).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        {/* Tags */}
        <div className="pt-6 border-t border-rule flex flex-wrap items-center gap-2 font-sans">
          <span className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink-muted mr-1">
            Filed Under
          </span>
          {article.tags.map((tag) => (
            <Link
              key={tag}
              href={`/search?q=${encodeURIComponent(tag)}`}
              className="px-2.5 py-1 text-[0.74rem] border border-rule bg-paper-bright hover:border-ink-soft text-ink-soft transition-colors"
            >
              {tag}
            </Link>
          ))}
        </div>

        {/* Bottom Share Strip */}
        <div className="pt-5 pb-2 border-t border-b border-rule flex flex-wrap items-center justify-between gap-4">
          <p className="font-sans text-[0.78rem] text-ink-muted">
            Spot an error in this report?{" "}
            <Link
              href="/corrections-and-grievances"
              className="text-accent font-semibold hover:underline"
            >
              Submit a correction note
            </Link>
            .
          </p>
          <ShareButtons title={article.headline} slug={article.slug} />
        </div>
      </div>

      {/* Related Stories */}
      <section
        aria-label="Related stories"
        className="mt-14 pt-6 border-t-2 border-t-rule-strong"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-masthead text-2xl sm:text-3xl font-bold text-ink">
            Related Dispatches
          </h2>
          <Link
            href={`/category/${article.category}`}
            className="font-sans text-[0.75rem] font-bold uppercase tracking-[0.12em] text-accent hover:text-ink"
          >
            More {category?.name} →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {related.map((item) => (
            <ArticleCard key={item.id} article={item} variant="grid" />
          ))}
        </div>
      </section>
    </article>
  );
}
