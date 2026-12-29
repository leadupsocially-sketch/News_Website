import type { Metadata } from "next";
import { getBackendMode } from "@/lib/cloudflare/config";
import { getServerSession } from "@/lib/cloudflare/auth";
import { d1Query } from "@/lib/cloudflare/d1";
import {
  mapD1Article,
  mapD1Broadcast,
  mapD1Enquiry,
  mapD1Sponsor,
  mapD1Video,
  type D1ArticleRow,
  type D1BroadcastRow,
  type D1EnquiryRow,
  type D1SponsorRow,
  type D1VideoRow,
} from "@/lib/cloudflare/mappers";
import { DEFAULT_BROADCAST_SETTINGS } from "@/lib/media-db";
import {
  SAMPLE_ARTICLES,
  SAMPLE_SPONSORS,
  SAMPLE_VIDEOS,
} from "@/data/sample-content";
import type {
  Article,
  BroadcastSettings,
  EnquiryItem,
  SponsorSlotData,
  VideoItem,
} from "@/lib/types";
import { AdminClient } from "@/components/admin/AdminClient";

export const metadata: Metadata = {
  title: "Newsroom Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const mode = getBackendMode();

  if (mode === "demo") {
    return (
      <AdminClient
        mode="demo"
        initialProfile={null}
        initialArticles={SAMPLE_ARTICLES.map((a) => ({
          ...a,
          status: a.status ?? "published",
        }))}
        initialEnquiries={[]}
        initialVideos={SAMPLE_VIDEOS.filter((v) => !v.isLive)}
        initialBroadcast={DEFAULT_BROADCAST_SETTINGS}
        initialSponsors={Object.values(SAMPLE_SPONSORS).map((s) => ({
          ...s,
          startDate: "2026-01-01",
          endDate: null,
        }))}
      />
    );
  }

  const profile = await getServerSession();
  let articles: Article[] = [];
  let enquiries: EnquiryItem[] = [];
  let videos: VideoItem[] = [];
  let broadcast: BroadcastSettings = DEFAULT_BROADCAST_SETTINGS;
  let sponsors: SponsorSlotData[] = [];

  if (profile) {
    try {
      const articleRows = await d1Query<D1ArticleRow>(
        "SELECT * FROM articles ORDER BY updated_at DESC"
      );
      articles = articleRows.map(mapD1Article);

      if (profile.role === "editor") {
        const [enquiryRows, videoRows, bRows, sponsorRows] = await Promise.all([
          d1Query<D1EnquiryRow>(
            "SELECT * FROM enquiries ORDER BY created_at DESC"
          ),
          d1Query<D1VideoRow>("SELECT * FROM videos ORDER BY published_at DESC"),
          d1Query<D1BroadcastRow>(
            "SELECT * FROM broadcast_settings WHERE id = 1 LIMIT 1"
          ),
          d1Query<D1SponsorRow>("SELECT * FROM sponsors ORDER BY created_at DESC"),
        ]);

        enquiries = enquiryRows.map(mapD1Enquiry);
        videos = videoRows.map(mapD1Video);
        if (bRows[0]) broadcast = mapD1Broadcast(bRows[0]);
        sponsors = sponsorRows.map(mapD1Sponsor);
      }
    } catch {
      // Tables may still be pending schema execution in Cloudflare D1
    }
  }

  return (
    <AdminClient
      mode="cloudflare"
      initialProfile={profile}
      initialArticles={articles}
      initialEnquiries={enquiries}
      initialVideos={videos}
      initialBroadcast={broadcast}
      initialSponsors={sponsors}
    />
  );
}
