import type { CategoryMeta, SocialLink } from "./types";

export const SITE_CONFIG = {
  name: "Lead Up Socially Focus",
  shortName: "LUSF",
  tagline: "Independent Public-Interest Journalism · Daily Digital Broadsheet",
  motto: "Clarity in Reporting. Depth in Context. Accountability in Focus.",
  editionVolume: "Vol. I · No. 1",
  cityEdition: "National & Civic Edition",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://leadupnews.com",
  email: "newsdesk@leadupnews.com",
  adsEmail: "advertising@leadupnews.com",
  grievanceEmail: "grievance@leadupnews.com",
  phone: "+91 11 4000 0192 (Placeholder)",
  address: "Press Annex, 14 Civic Avenue, New Delhi 110001 (Placeholder)",
};

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: "local",
    name: "Local",
    shortDescription:
      "Municipal governance, transit, neighborhood markets, civic budgets, and everyday city life.",
    deskEmail: "local@leadupnews.com",
    sectionCode: "A2",
  },
  {
    slug: "national",
    name: "National",
    shortDescription:
      "Federal policy, public infrastructure, economy, education, and stories shaping the country.",
    deskEmail: "national@leadupnews.com",
    sectionCode: "A1",
  },
  {
    slug: "world",
    name: "World",
    shortDescription:
      "International diplomacy, trade corridors, climate agreements, and global dispatches.",
    deskEmail: "world@leadupnews.com",
    sectionCode: "B1",
  },
  {
    slug: "politics",
    name: "Politics",
    shortDescription:
      "Parliamentary proceedings, legislative accountability, elections, and public policy analysis.",
    deskEmail: "politics@leadupnews.com",
    sectionCode: "A4",
  },
  {
    slug: "social-issues",
    name: "Social Issues",
    shortDescription:
      "Public libraries, healthcare access, housing equity, education reform, and grassroots voices.",
    deskEmail: "social@leadupnews.com",
    sectionCode: "B3",
  },
  {
    slug: "sports",
    name: "Sports",
    shortDescription:
      "Match reports, domestic leagues, youth athletics, and profiles from the touchline.",
    deskEmail: "sports@leadupnews.com",
    sectionCode: "C1",
  },
  {
    slug: "entertainment",
    name: "Entertainment",
    shortDescription:
      "Independent cinema, books, theatre, classical and contemporary music, and cultural criticism.",
    deskEmail: "culture@leadupnews.com",
    sectionCode: "C4",
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c])
) as Record<CategoryMeta["slug"], CategoryMeta>;

export const SOCIAL_LINKS: SocialLink[] = [
  {
    name: "YouTube",
    href: "https://youtube.com/@leadupsociallyfocus-placeholder",
    handle: "@LeadUpSociallyFocus",
  },
  {
    name: "Facebook",
    href: "https://facebook.com/leadupsociallyfocus-placeholder",
    handle: "fb.com/leadupsociallyfocus",
  },
  {
    name: "Instagram",
    href: "https://instagram.com/leadupsociallyfocus-placeholder",
    handle: "@leadupsociallyfocus",
  },
  {
    name: "X",
    href: "https://x.com/lusf_news_placeholder",
    handle: "@lusf_news",
  },
  {
    name: "WhatsApp Channel",
    href: "https://whatsapp.com/channel/placeholder",
    handle: "Daily Briefings Channel",
  },
];

export const FOOTER_PAGES = [
  { label: "About the Newsroom", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Advertise With Us", href: "/advertise" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  {
    label: "Corrections & Grievances",
    href: "/corrections-and-grievances",
  },
];
