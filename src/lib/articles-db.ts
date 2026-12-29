import type {
  AdminProfile,
  Article,
  ArticleStatus,
  CategorySlug,
  EnquiryItem,
  EnquiryType,
  UserRole,
} from "./types";

export interface ArticleRow {
  id: string;
  slug: string;
  headline: string;
  deck: string;
  category: CategorySlug;
  tags: string[];
  author_id: string | null;
  author_name: string;
  author_role: string;
  author_beat: string;
  location: string;
  body: string[];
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
  is_breaking: boolean;
  is_lead: boolean;
  is_secondary: boolean;
  is_brief: boolean;
}

export function mapArticleRow(row: ArticleRow): Article {
  return {
    id: row.id,
    slug: row.slug,
    headline: row.headline,
    deck: row.deck,
    category: row.category,
    tags: row.tags ?? [],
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
    isBreaking: row.is_breaking,
    isLead: row.is_lead,
    isSecondary: row.is_secondary,
    isBrief: row.is_brief,
    location: row.location,
    body: row.body ?? [],
    pullQuote: row.pull_quote ?? undefined,
  };
}

export function mapProfileRow(row: {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  beat: string;
}): AdminProfile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    beat: row.beat,
  };
}

export function mapEnquiryRow(row: {
  id: string;
  type: EnquiryType;
  name: string;
  email: string;
  organization: string | null;
  subject: string;
  message: string;
  status: "new" | "reviewed" | "resolved";
  created_at: string;
}): EnquiryItem {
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
