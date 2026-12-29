import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { mapArticleRow, type ArticleRow } from "@/lib/articles-db";
import {
  articleInputSchema,
  calculateReadTime,
  slugifyHeadline,
} from "@/lib/validation";
import { SAMPLE_ARTICLES } from "@/data/sample-content";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      mode: "demo",
      articles: SAMPLE_ARTICLES.map((a) => ({ ...a, status: a.status ?? "published" })),
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .order("published_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    mode: "supabase",
    articles: (data as ArticleRow[]).map(mapArticleRow),
  });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error: "Supabase is not configured. Use Demo Mode in /admin or add credentials to .env.local.",
      },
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
    .select("id, full_name, role, beat")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return NextResponse.json({ error: "Newsroom profile missing" }, { status: 403 });
  }

  const json = await request.json().catch(() => null);
  const parsed = articleInputSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const isEditor = profile.role === "editor";

  // Enforce reporter restrictions server-side (mirrors RLS)
  const finalStatus = isEditor ? input.status : "draft";
  const finalIsBreaking = isEditor ? input.isBreaking : false;
  const finalIsLead = isEditor ? input.isLead : false;
  const slug = input.slug || `${slugifyHeadline(input.headline)}-${Date.now().toString(36)}`;

  const payload = {
    slug,
    headline: input.headline,
    deck: input.deck,
    category: input.category,
    tags: input.tags,
    author_id: user.id,
    author_name: input.authorName || profile.full_name,
    author_role: input.authorRole || (isEditor ? "Editor" : "Reporter"),
    author_beat: input.authorBeat || profile.beat,
    location: input.location,
    body: input.body,
    pull_quote: input.pullQuote || null,
    image_url: input.imageUrl || null,
    image_caption: input.imageCaption || null,
    image_credit: input.imageCredit || null,
    youtube_url: input.youtubeUrl || null,
    status: finalStatus,
    scheduled_at:
      finalStatus === "scheduled" && input.scheduledAt ? input.scheduledAt : null,
    published_at:
      finalStatus === "scheduled" && input.scheduledAt
        ? input.scheduledAt
        : new Date().toISOString(),
    read_time_minutes: calculateReadTime(input.body),
    is_breaking: finalIsBreaking,
    is_lead: finalIsLead,
    is_secondary: isEditor ? input.isSecondary : false,
    is_brief: input.isBrief,
  };

  const { data, error } = await supabase
    .from("articles")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ article: mapArticleRow(data as ArticleRow) }, { status: 201 });
}
