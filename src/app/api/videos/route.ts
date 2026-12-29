import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { mapVideoRow, type VideoRow } from "@/lib/media-db";
import { slugifyHeadline, videoInputSchema } from "@/lib/validation";
import { SAMPLE_VIDEOS } from "@/data/sample-content";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      mode: "demo",
      videos: SAMPLE_VIDEOS.filter((v) => !v.isLive),
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .order("published_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    mode: "supabase",
    videos: (data as VideoRow[]).map(mapVideoRow),
  });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured. Changes run in local preview mode." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "editor") {
    return NextResponse.json(
      { error: "Only editors can manage video uploads" },
      { status: 403 }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = videoInputSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const slug = input.slug || `${slugifyHeadline(input.title)}-${Date.now().toString(36)}`;

  const { data, error } = await supabase
    .from("videos")
    .insert({
      slug,
      title: input.title,
      category: input.category,
      duration: input.duration,
      description: input.description,
      youtube_url: input.youtubeUrl,
      thumbnail_url: input.thumbnailUrl || null,
      published_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ video: mapVideoRow(data as VideoRow) }, { status: 201 });
}
