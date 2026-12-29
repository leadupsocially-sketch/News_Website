import type { MetadataRoute } from "next";
import { CATEGORIES, SITE_CONFIG } from "@/lib/site-config";
import { SAMPLE_ARTICLES } from "@/data/sample-content";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/videos",
    "/search",
    "/about",
    "/contact",
    "/advertise",
    "/privacy-policy",
    "/corrections-and-grievances",
  ].map((route) => ({
    url: `${SITE_CONFIG.url}${route}`,
    changeFrequency: "daily" as const,
    priority: route === "" ? 1 : 0.7,
  }));

  const categoryRoutes = CATEGORIES.map((c) => ({
    url: `${SITE_CONFIG.url}/category/${c.slug}`,
    changeFrequency: "hourly" as const,
    priority: 0.85,
  }));

  const articleRoutes = SAMPLE_ARTICLES.map((a) => ({
    url: `${SITE_CONFIG.url}/article/${a.slug}`,
    lastModified: a.updatedAt ?? a.publishedAt,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...articleRoutes];
}
