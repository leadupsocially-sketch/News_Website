import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { mapArticleRow, type ArticleRow } from "@/lib/articles-db";
import { articleInputSchema, calculateReadTime } from "@/lib/validation";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const { id } = await params;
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

  if (!profile) {
    return NextResponse.json({ error: "Newsroom profile missing" }, { status: 403 });
  }

  const json = await request.json().catch(() => null);
  const parsed = articleInputSchema.partial().safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const isEditor = profile.role === "editor";
  const input = parsed.data;

  const updates: Record<string, unknown> = {};
  if (input.headline !== undefined) updates.headline = input.headline;
  if (input.deck !== undefined) updates.deck = input.deck;
  if (input.category !== undefined) updates.category = input.category;
  if (input.tags !== undefined) updates.tags = input.tags;
  if (input.location !== undefined) updates.location = input.location;
  if (input.body !== undefined) {
    updates.body = input.body;
    updates.read_time_minutes = calculateReadTime(input.body);
  }
  if (input.pullQuote !== undefined) updates.pull_quote = input.pullQuote || null;
  if (input.imageUrl !== undefined) updates.image_url = input.imageUrl || null;
  if (input.imageCaption !== undefined)
    updates.image_caption = input.imageCaption || null;
  if (input.imageCredit !== undefined)
    updates.image_credit = input.imageCredit || null;
  if (input.youtubeUrl !== undefined) updates.youtube_url = input.youtubeUrl || null;
  if (input.isBrief !== undefined) updates.is_brief = input.isBrief;

  if (isEditor) {
    if (input.status !== undefined) updates.status = input.status;
    if (input.scheduledAt !== undefined) updates.scheduled_at = input.scheduledAt;
    if (input.isBreaking !== undefined) updates.is_breaking = input.isBreaking;
    if (input.isLead !== undefined) updates.is_lead = input.isLead;
    if (input.isSecondary !== undefined) updates.is_secondary = input.isSecondary;
    if (input.authorName !== undefined) updates.author_name = input.authorName;
    if (input.authorRole !== undefined) updates.author_role = input.authorRole;
    if (input.authorBeat !== undefined) updates.author_beat = input.authorBeat;
  }

  const { data, error } = await supabase
    .from("articles")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ article: mapArticleRow(data as ArticleRow) });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const { id } = await params;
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
      { error: "Only editors can delete articles" },
      { status: 403 }
    );
  }

  const { error } = await supabase.from("articles").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
