import type { Metadata } from "next";
import {
  Libre_Franklin,
  Playfair_Display,
  Source_Serif_4,
} from "next/font/google";
import "./globals.css";
import { SITE_CONFIG, SOCIAL_LINKS } from "@/lib/site-config";
const SOCIAL_LINKS_LIST = SOCIAL_LINKS.map((s) => s.href);
import { getBreakingArticles } from "@/data/sample-content";
import { LiveTickerBridge } from "@/components/LiveTickerBridge";
import { NewspaperMasthead } from "@/components/NewspaperMasthead";
import { NewspaperFooter } from "@/components/NewspaperFooter";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-source-serif",
  display: "swap",
});

const franklin = Libre_Franklin({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-franklin",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  alternates: {
    canonical: "/",
  },
  title: {
    default: `${SITE_CONFIG.name} — Independent Digital Broadsheet`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description:
    "Lead Up Socially Focus delivers independent reporting on local, national, world, politics, social issues, sports, and entertainment.",
  openGraph: {
    title: SITE_CONFIG.name,
    description: SITE_CONFIG.tagline,
    url: SITE_CONFIG.url,
    type: "website",
    siteName: SITE_CONFIG.name,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_CONFIG.name,
    description: SITE_CONFIG.tagline,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const breaking = getBreakingArticles();
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    email: SITE_CONFIG.email,
    sameAs: SOCIAL_LINKS_LIST,
  };

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${sourceSerif.variable} ${franklin.variable}`}
    >
      <body className="antialiased flex flex-col min-h-dvh">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:bg-accent focus:text-paper-bright focus:px-4 focus:py-2 focus:font-sans focus:text-sm focus:font-semibold"
        >
          Skip to main content
        </a>

        <LiveTickerBridge initialItems={breaking} />
        <NewspaperMasthead />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <NewspaperFooter />
      </body>
    </html>
  );
}
