import type {
  Article,
  ArticleStatus,
  BroadcastSettings,
  CategorySlug,
  EnquiryItem,
  EnquiryType,
  SponsorPosition,
  SponsorSlotData,
  VideoItem,
} from "@/lib/types";

function parseJsonArray(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export interface D1ArticleRow {
  id: string;
  slug: string;
  headline: string;
  deck: string;
  category: CategorySlug;
  tags_json: string;
  author_id: string | null;
  author_name: string;
  author_role: string;
  author_beat: string;
  location: string;
  body_json: string;
  pull_quote: string | null;
  image_url: string | null;
  image_caption: string | null;
  image_credit: string | null;
  youtube_url: string | null;
  status: ArticleStatus;
  scheduled_at: string | null;
  published_at: string;
  updated_at: string;
  read_time_minutes: number;
  is_breaking: number;
  is_lead: number;
  is_secondary: number;
  is_brief: number;
}

export function mapD1Article(row: D1ArticleRow): Article {
  return {
    id: row.id,
    slug: row.slug,
    headline: row.headline,
    deck: row.deck,
    category: row.category,
    tags: parseJsonArray(row.tags_json),
    authorId: row.author_id ?? undefined,
    author: {
      name: row.author_name,
      role: row.author_role,
      beat: row.author_beat,
    },
    status: row.status,
    scheduledAt: row.scheduled_at,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    readTimeMinutes: row.read_time_minutes,
    imageUrl: row.image_url ?? undefined,
    imageCaption: row.image_caption ?? undefined,
    imageCredit: row.image_credit ?? undefined,
    youtubeUrl: row.youtube_url ?? undefined,
    isBreaking: Boolean(row.is_breaking),
    isLead: Boolean(row.is_lead),
    isSecondary: Boolean(row.is_secondary),
    isBrief: Boolean(row.is_brief),
    location: row.location,
    body: parseJsonArray(row.body_json),
    pullQuote: row.pull_quote ?? undefined,
  };
}

export interface D1VideoRow {
  id: string;
  slug: string;
  title: string;
  category: CategorySlug;
  duration: string;
  description: string;
  youtube_url: string;
  thumbnail_url: string | null;
  published_at: string;
}

export function mapD1Video(row: D1VideoRow): VideoItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    duration: row.duration,
    description: row.description,
    youtubeUrl: row.youtube_url,
    thumbnailUrl: row.thumbnail_url ?? undefined,
    publishedAt: row.published_at,
  };
}

export interface D1BroadcastRow {
  id: number;
  is_live: number;
  live_title: string;
  live_description: string;
  live_youtube_url: string;
  updated_at: string;
}

export function mapD1Broadcast(row: D1BroadcastRow): BroadcastSettings {
  return {
    isLive: Boolean(row.is_live),
    liveTitle: row.live_title,
    liveDescription: row.live_description,
    liveYoutubeUrl: row.live_youtube_url,
    updatedAt: row.updated_at,
  };
}

export interface D1SponsorRow {
  id: string;
  name: string;
  tagline: string;
  cta_label: string;
  href: string;
  position: SponsorPosition;
  logo_url: string | null;
  monogram: string;
  active: number;
  start_date: string;
  end_date: string | null;
}

export function mapD1Sponsor(row: D1SponsorRow): SponsorSlotData {
  return {
    id: row.id,
    name: row.name,
    tagline: row.tagline,
    ctaLabel: row.cta_label,
    href: row.href,
    position: row.position,
    logoUrl: row.logo_url ?? undefined,
    monogram: row.monogram,
    active: Boolean(row.active),
    startDate: row.start_date,
    endDate: row.end_date,
  };
}

export interface D1EnquiryRow {
  id: string;
  type: EnquiryType;
  name: string;
  email: string;
  organization: string | null;
  subject: string;
  message: string;
  status: "new" | "reviewed" | "resolved";
  created_at: string;
}

export function mapD1Enquiry(row: D1EnquiryRow): EnquiryItem {
  return {
    id: row.id,
    type: row.type,
    name: row.name,
    email: row.email,
    organization: row.organization ?? undefined,
    subject: row.subject,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  };
}
