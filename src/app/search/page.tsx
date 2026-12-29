import type { Metadata } from "next";
import { SAMPLE_ARTICLES } from "@/data/sample-content";
import { SearchClient } from "@/components/SearchClient";

export const metadata: Metadata = {
  title: "Search",
  description:
    "Search news stories, civic reports, and section archives on Lead Up Socially Focus.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <header className="mb-4">
        <p className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent mb-1">
          Newsroom Index
        </p>
        <h1 className="font-masthead text-[clamp(2rem,1.4rem+2.2vw,3.1rem)] font-black text-ink leading-tight">
          Search &amp; Filter Editions
        </h1>
      </header>

      <SearchClient articles={SAMPLE_ARTICLES} initialQuery={q ?? ""} />
    </div>
  );
}
