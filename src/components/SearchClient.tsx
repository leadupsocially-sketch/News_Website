"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { Article, CategorySlug } from "@/lib/types";
import { CATEGORIES } from "@/lib/site-config";
import { cn } from "@/lib/format";
import { ArticleCard } from "./ArticleCard";

export function SearchClient({
  articles,
  initialQuery = "",
  initialCategory = "all",
}: {
  articles: Article[];
  initialQuery?: string;
  initialCategory?: CategorySlug | "all";
}) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | "all">(
    initialCategory
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCat =
        selectedCategory === "all" || article.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        article.headline.toLowerCase().includes(q) ||
        article.deck.toLowerCase().includes(q) ||
        article.location.toLowerCase().includes(q) ||
        article.author.name.toLowerCase().includes(q) ||
        article.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [articles, query, selectedCategory]);

  return (
    <div>
      {/* Search Bar */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="border-t-2 border-t-rule-strong border-b border-b-rule py-6 mb-6"
        role="search"
        aria-label="Search news stories"
      >
        <label
          htmlFor="news-search-input"
          className="block font-sans text-[0.72rem] font-bold uppercase tracking-[0.15em] text-accent mb-2"
        >
          Search Archive &amp; Live Dispatches
        </label>

        <div className="flex items-center border border-ink-soft bg-paper-bright">
          <Search
            className="w-5 h-5 text-ink-muted ml-3.5 shrink-0"
            aria-hidden="true"
          />
          <input
            id="news-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search headlines, topics, cities, or reporters..."
            className="w-full px-3.5 py-3 bg-transparent font-editorial text-[1.05rem] text-ink placeholder:text-ink-muted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="p-3 text-ink-muted hover:text-accent cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div
          className="flex flex-wrap gap-2 mt-4 font-sans"
          role="group"
          aria-label="Filter by category"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "px-3 py-1 text-[0.74rem] font-bold uppercase tracking-[0.1em] border cursor-pointer transition-colors",
              selectedCategory === "all"
                ? "bg-ink text-paper-bright border-ink"
                : "bg-paper-bright text-ink border-rule hover:border-ink-soft"
            )}
          >
            All Sections ({articles.length})
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category.slug}
              type="button"
              onClick={() => setSelectedCategory(category.slug)}
              className={cn(
                "px-3 py-1 text-[0.74rem] font-bold uppercase tracking-[0.1em] border cursor-pointer transition-colors",
                selectedCategory === category.slug
                  ? "bg-ink text-paper-bright border-ink"
                  : "bg-paper-bright text-ink border-rule hover:border-ink-soft"
              )}
            >
              {category.name}
            </button>
          ))}
        </div>
      </form>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6 font-sans text-[0.8rem] text-ink-muted">
        <p aria-live="polite">
          Showing <strong className="text-ink">{filtered.length}</strong>{" "}
          {filtered.length === 1 ? "report" : "reports"}
          {query.trim() ? ` matching “${query.trim()}”` : ""}
        </p>
        {(query || selectedCategory !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
            }}
            className="text-accent font-semibold hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Results Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((article) => (
            <ArticleCard key={article.id} article={article} variant="grid" />
          ))}
        </div>
      ) : (
        <div className="border border-rule bg-paper-bright p-10 text-center">
          <p className="font-masthead text-2xl font-bold text-ink mb-2">
            No matching stories found
          </p>
          <p className="font-editorial text-ink-soft mb-4">
            Try a broader keyword or switch back to all newspaper sections.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
            }}
            className="font-sans text-[0.76rem] font-bold uppercase tracking-[0.12em] bg-ink text-paper-bright px-4 py-2 cursor-pointer hover:bg-accent transition-colors"
          >
            Show All Reports
          </button>
        </div>
      )}
    </div>
  );
}
