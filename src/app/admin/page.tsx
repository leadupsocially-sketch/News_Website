import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  mapArticleRow,
  mapEnquiryRow,
  mapProfileRow,
  type ArticleRow,
} from "@/lib/articles-db";
import {
  DEFAULT_BROADCAST_SETTINGS,
  mapBroadcastRow,
  mapVideoRow,
  type BroadcastSettingsRow,
  type VideoRow,
} from "@/lib/media-db";
import { mapSponsorRow, type SponsorRow } from "@/lib/sponsors-db";
import {
  SAMPLE_ARTICLES,
  SAMPLE_SPONSORS,
  SAMPLE_VIDEOS,
} from "@/data/sample-content";
import type {
  AdminProfile,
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
  if (!isSupabaseConfigured()) {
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

  const supabase = await createSupabaseServerClient();
  let profile: AdminProfile | null = null;
  let articles: Article[] = [];
  let enquiries: EnquiryItem[] = [];
  let videos: VideoItem[] = [];
  let broadcast: BroadcastSettings = DEFAULT_BROADCAST_SETTINGS;
  let sponsors: SponsorSlotData[] = [];

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: profileRow } = await supabase
        .from("profiles")
        .select("id, email, full_name, role, beat")
        .eq("id", user.id)
        .single();

      if (profileRow) {
        profile = mapProfileRow(profileRow);
      }

      const { data: articleRows } = await supabase
        .from("articles")
        .select("*")
        .order("updated_at", { ascending: false });

      if (articleRows) {
        articles = (articleRows as ArticleRow[]).map(mapArticleRow);
      }

      if (profile?.role === "editor") {
        const [
          { data: enquiryRows },
          { data: videoRows },
          { data: bRow },
          { data: sponsorRows },
        ] = await Promise.all([
          supabase
            .from("enquiries")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase
            .from("videos")
            .select("*")
            .order("published_at", { ascending: false }),
          supabase
            .from("broadcast_settings")
            .select("*")
            .eq("id", 1)
            .single(),
          supabase
            .from("sponsors")
            .select("*")
            .order("created_at", { ascending: false }),
        ]);

        if (enquiryRows) enquiries = enquiryRows.map(mapEnquiryRow);
        if (videoRows) videos = (videoRows as VideoRow[]).map(mapVideoRow);
        if (bRow) broadcast = mapBroadcastRow(bRow as BroadcastSettingsRow);
        if (sponsorRows)
          sponsors = (sponsorRows as SponsorRow[]).map(mapSponsorRow);
      }
    }
  }

  return (
    <AdminClient
      mode="supabase"
      initialProfile={profile}
      initialArticles={articles}
      initialEnquiries={enquiries}
      initialVideos={videos}
      initialBroadcast={broadcast}
      initialSponsors={sponsors}
    />
  );
}
