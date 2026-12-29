import { z } from "zod";

export const CATEGORY_VALUES = [
  "local",
  "national",
  "world",
  "politics",
  "social-issues",
  "sports",
  "entertainment",
] as const;

export const ARTICLE_STATUS_VALUES = ["draft", "scheduled", "published"] as const;

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http(s) URL or local path" }
  )
  .optional()
  .or(z.literal(""));

export const articleInputSchema = z.object({
  headline: z.string().trim().min(5, "Headline must be at least 5 characters").max(200),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .optional(),
  deck: z.string().trim().min(10, "Summary deck must be at least 10 characters").max(400),
  category: z.enum(CATEGORY_VALUES),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  location: z.string().trim().min(2).max(80),
  body: z.array(z.string().trim().min(1)).min(1, "Article body requires at least one paragraph"),
  pullQuote: z.string().trim().max(320).optional().or(z.literal("")),
  imageUrl: optionalUrl,
  imageCaption: z.string().trim().max(260).optional().or(z.literal("")),
  imageCredit: z.string().trim().max(120).optional().or(z.literal("")),
  youtubeUrl: optionalUrl,
  status: z.enum(ARTICLE_STATUS_VALUES).default("draft"),
  scheduledAt: z.string().datetime({ offset: true }).nullable().optional(),
  isBreaking: z.boolean().default(false),
  isLead: z.boolean().default(false),
  isSecondary: z.boolean().default(false),
  isBrief: z.boolean().default(false),
  authorName: z.string().trim().min(2).max(100).optional(),
  authorRole: z.string().trim().max(100).optional(),
  authorBeat: z.string().trim().max(100).optional(),
});

export const enquiryInputSchema = z.object({
  type: z.enum(["contact", "advertise", "correction"]),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  organization: z.string().trim().max(160).optional().or(z.literal("")),
  subject: z.string().trim().min(2).max(120),
  message: z.string().trim().min(8).max(4000),
});

export const videoInputSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(180),
  slug: z.string().trim().min(3).max(160).optional(),
  category: z.enum(CATEGORY_VALUES),
  duration: z.string().trim().min(1).max(20).default("04:00"),
  description: z.string().trim().max(600).default(""),
  youtubeUrl: z
    .string()
    .trim()
    .url("Enter a valid YouTube URL")
    .refine(
      (val) => val.includes("youtube.com") || val.includes("youtu.be"),
      "URL must be a YouTube link"
    ),
  thumbnailUrl: optionalUrl,
});

export const broadcastSettingsSchema = z.object({
  isLive: z.boolean(),
  liveTitle: z.string().trim().min(5).max(180),
  liveDescription: z.string().trim().max(600).default(""),
  liveYoutubeUrl: z
    .string()
    .trim()
    .url("Enter a valid YouTube URL")
    .refine(
      (val) => val.includes("youtube.com") || val.includes("youtu.be"),
      "URL must be a YouTube link"
    ),
});

export const SPONSOR_POSITIONS = [
  "header",
  "between-sections",
  "in-article",
  "footer",
] as const;

export const sponsorInputSchema = z.object({
  name: z.string().trim().min(2, "Sponsor name is required").max(120),
  tagline: z.string().trim().max(220).default(""),
  ctaLabel: z.string().trim().min(1).max(40).default("Learn More"),
  href: z
    .string()
    .trim()
    .min(1)
    .refine(
      (val) => {
        if (val.startsWith("/")) return true;
        try {
          const u = new URL(val);
          return u.protocol === "https:" || u.protocol === "http:";
        } catch {
          return false;
        }
      },
      { message: "Must be a valid http(s) URL or local path" }
    ),
  position: z.enum(SPONSOR_POSITIONS),
  logoUrl: optionalUrl,
  monogram: z.string().trim().min(1).max(3).default("SP"),
  active: z.boolean().default(true),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .nullable()
    .optional()
    .or(z.literal("")),
});

export function slugifyHeadline(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 110);
}

export function calculateReadTime(paragraphs: string[]): number {
  const words = paragraphs.join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
