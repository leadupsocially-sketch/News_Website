import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { getBackendMode, isCloudflareD1Configured } from "@/lib/cloudflare/config";
import { d1Query } from "@/lib/cloudflare/d1";
import { getServerSession } from "@/lib/cloudflare/auth";
import { mapD1Article, type D1ArticleRow } from "@/lib/cloudflare/mappers";
import {
  articleInputSchema,
  calculateReadTime,
  slugifyHeadline,
} from "@/lib/validation";
import { SAMPLE_ARTICLES } from "@/data/sample-content";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const breakingOnly = searchParams.get("breaking") === "1";

  if (!isCloudflareD1Configured()) {
    const list = SAMPLE_ARTICLES.map((a) => ({
      ...a,
      status: a.status ?? "published",
    }));
    return NextResponse.json({
      mode: "demo",
      articles: breakingOnly ? list.filter((a) => a.isBreaking) : list,
    });
  }

  try {
    const sql = breakingOnly
      ? "SELECT * FROM articles WHERE status = 'published' AND is_breaking = 1 ORDER BY published_at DESC LIMIT 12"
      : "SELECT * FROM articles ORDER BY published_at DESC";
    const rows = await d1Query<D1ArticleRow>(sql);
    return NextResponse.json({
      mode: getBackendMode(),
      articles: rows.map(mapD1Article),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!isCloudflareD1Configured()) {
    return NextResponse.json(
      {
        error:
          "Cloudflare D1 is not configured yet. Changes run in local preview mode.",
      },
      { status: 503 }
    );
  }

  const profile = await getServerSession();
  if (!profile) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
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
  const now = new Date().toISOString();
  const id = randomUUID();
  const finalStatus = isEditor ? input.status : "draft";
  const slug =
    input.slug || `${slugifyHeadline(input.headline)}-${Date.now().toString(36)}`;
  const publishedAt =
    finalStatus === "scheduled" && input.scheduledAt ? input.scheduledAt : now;
  const readTime = calculateReadTime(input.body);

  try {
    await d1Query(
      `INSERT INTO articles (
        id, slug, headline, deck, category, tags_json,
        author_id, author_name, author_role, author_beat,
        location, body_json, pull_quote,
        image_url, image_caption, image_credit, youtube_url,
        status, scheduled_at, published_at, updated_at, read_time_minutes,
        is_breaking, is_lead, is_secondary, is_brief
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        id,
        slug,
        input.headline,
        input.deck,
        input.category,
        JSON.stringify(input.tags),
        profile.id,
        input.authorName || profile.fullName,
        input.authorRole || (isEditor ? "Editor" : "Reporter"),
        input.authorBeat || profile.beat,
        input.location,
        JSON.stringify(input.body),
        input.pullQuote || null,
        input.imageUrl || null,
        input.imageCaption || null,
        input.imageCredit || null,
        input.youtubeUrl || null,
        finalStatus,
        finalStatus === "scheduled" && input.scheduledAt
          ? input.scheduledAt
          : null,
        publishedAt,
        now,
        readTime,
        isEditor && input.isBreaking ? 1 : 0,
        isEditor && input.isLead ? 1 : 0,
        isEditor && input.isSecondary ? 1 : 0,
        input.isBrief ? 1 : 0,
      ]
    );

    const rows = await d1Query<D1ArticleRow>(
      "SELECT * FROM articles WHERE id = ? LIMIT 1",
      [id]
    );

    return NextResponse.json(
      { article: mapD1Article(rows[0]) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Insert failed" },
      { status: 400 }
    );
  }
}
