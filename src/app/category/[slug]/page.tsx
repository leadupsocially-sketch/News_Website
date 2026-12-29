import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/site-config";
import { getArticlesByCategory } from "@/data/sample-content";
import { ArticleCard } from "@/components/ArticleCard";
import { cn } from "@/lib/format";

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = CATEGORY_MAP[slug as keyof typeof CATEGORY_MAP];
  if (!category) return { title: "Section Not Found" };

  return {
    title: category.name,
    description: category.shortDescription,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = CATEGORY_MAP[slug as keyof typeof CATEGORY_MAP];
  if (!category) notFound();

  const articles = getArticlesByCategory(slug);
  const [lead, ...rest] = articles;

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Category Header */}
      <header className="border-t-2 border-t-rule-strong border-b border-b-rule pt-4 pb-6 mb-8">
        <div className="flex flex-wrap items-center gap-2 font-sans text-[0.72rem] font-bold uppercase tracking-[0.16em] mb-2">
          <span className="bg-ink text-paper-bright px-2 py-0.5">
            {category.sectionCode}
          </span>
          <span className="text-accent">Section Desk</span>
        </div>

        <h1 className="font-masthead text-[clamp(2rem,1.4rem+2.5vw,3.4rem)] font-black text-ink leading-tight tracking-tight">
          {category.name}
        </h1>
        <p className="font-editorial text-[1.08rem] text-ink-soft max-w-[65ch] mt-2">
          {category.shortDescription}
        </p>

        {/* Section switcher pills */}
        <div className="flex flex-wrap gap-2 mt-5 font-sans">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className={cn(
                "px-3 py-1 text-[0.74rem] font-bold uppercase tracking-[0.1em] border transition-colors",
                c.slug === category.slug
                  ? "bg-ink text-paper-bright border-ink"
                  : "bg-paper-bright text-ink border-rule hover:border-ink-soft"
              )}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </header>

      {lead ? (
        <div className="space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 pb-10 border-b border-rule">
            <div className="lg:col-span-8 lg:pr-8 lg:border-r lg:border-rule">
              <ArticleCard article={lead} variant="lead" priorityImage />
            </div>
            <aside className="lg:col-span-4 lg:pl-8">
              <h2 className="font-sans text-[0.74rem] font-bold uppercase tracking-[0.16em] text-accent border-b border-rule-strong pb-2 mb-4">
                More from {category.name}
              </h2>
              {rest.length > 0 ? (
                <div className="divide-y divide-rule">
                  {rest.map((item) => (
                    <ArticleCard key={item.id} article={item} variant="compact" />
                  ))}
                </div>
              ) : (
                <p className="font-editorial text-[0.95rem] text-ink-muted">
                  Additional dispatches from the {category.name} desk will publish here live once connected to Supabase in Stage 2 &amp; Stage 3.
                </p>
              )}
              <div className="mt-6 pt-4 border-t border-rule font-sans text-[0.78rem] text-ink-muted">
                <p className="font-bold uppercase tracking-[0.12em] text-ink mb-1">
                  Contact this desk
                </p>
                <a
                  href={`mailto:${category.deskEmail}`}
                  className="text-accent hover:underline"
                >
                  {category.deskEmail}
                </a>
              </div>
            </aside>
          </div>

          {rest.length > 0 && (
            <section aria-label={`${category.name} stories`}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {rest.map((story) => (
                  <ArticleCard key={story.id} article={story} variant="grid" />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <p className="font-editorial text-lg text-ink-muted py-12">
          No stories filed under this section yet.
        </p>
      )}
    </div>
  );
}
