export type CategorySlug =
  | "local"
  | "national"
  | "world"
  | "politics"
  | "social-issues"
  | "sports"
  | "entertainment";

export type UserRole = "editor" | "reporter";

export type ArticleStatus = "draft" | "scheduled" | "published";

export interface CategoryMeta {
  slug: CategorySlug;
  name: string;
  shortDescription: string;
  deskEmail: string;
  sectionCode: string;
}

export interface ArticleAuthor {
  name: string;
  role: string;
  beat: string;
}

export interface Article {
  id: string;
  slug: string;
  headline: string;
  deck: string;
  category: CategorySlug;
  tags: string[];
  authorId?: string;
  author: ArticleAuthor;
  status?: ArticleStatus;
  scheduledAt?: string | null;
  publishedAt: string; // ISO string
  updatedAt?: string; // ISO string
  readTimeMinutes: number;
  imageUrl?: string;
  imageCaption?: string;
  imageCredit?: string;
  youtubeUrl?: string;
  isBreaking?: boolean;
  isLead?: boolean;
  isSecondary?: boolean;
  isBrief?: boolean;
  location: string;
  body: string[];
  pullQuote?: string;
}

export interface AdminProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  beat: string;
}

export type EnquiryType = "contact" | "advertise" | "correction";

export interface EnquiryItem {
  id: string;
  type: EnquiryType;
  name: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
  status: "new" | "reviewed" | "resolved";
  createdAt: string;
}

export interface VideoItem {
  id: string;
  slug: string;
  title: string;
  category: CategorySlug;
  duration: string;
  publishedAt: string;
  description: string;
  youtubeUrl: string;
  thumbnailUrl?: string;
  isLive?: boolean;
}

export interface BroadcastSettings {
  isLive: boolean;
  liveTitle: string;
  liveDescription: string;
  liveYoutubeUrl: string;
  updatedAt: string;
}

export type SponsorPosition =
  | "header"
  | "between-sections"
  | "in-article"
  | "footer";

export interface SponsorSlotData {
  id: string;
  name: string;
  tagline: string;
  ctaLabel: string;
  href: string;
  position: SponsorPosition;
  active: boolean;
  monogram: string;
  logoUrl?: string;
  startDate?: string; // YYYY-MM-DD
  endDate?: string | null; // YYYY-MM-DD
}

export interface SocialLink {
  name: "YouTube" | "Facebook" | "Instagram" | "X" | "WhatsApp Channel";
  href: string;
  handle: string;
}

export interface CorrectionEntry {
  id: string;
  date: string;
  articleTitle: string;
  articleSlug?: string;
  note: string;
}
