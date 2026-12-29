import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { isCloudflareD1Configured } from "@/lib/cloudflare/config";
import { d1Query } from "@/lib/cloudflare/d1";
import { getServerSession } from "@/lib/cloudflare/auth";
import { mapD1Video, type D1VideoRow } from "@/lib/cloudflare/mappers";
import { slugifyHeadline, videoInputSchema } from "@/lib/validation";
import { SAMPLE_VIDEOS } from "@/data/sample-content";

export async function GET() {
  if (!isCloudflareD1Configured()) {
    return NextResponse.json({
      mode: "demo",
      videos: SAMPLE_VIDEOS.filter((v) => !v.isLive),
    });
  }

  try {
    const rows = await d1Query<D1VideoRow>(
      "SELECT * FROM videos ORDER BY published_at DESC"
    );
    return NextResponse.json({
      mode: "cloudflare",
      videos: rows.map(mapD1Video),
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
      { error: "Cloudflare D1 is not configured yet." },
      { status: 503 }
    );
  }

  const profile = await getServerSession();
  if (!profile || profile.role !== "editor") {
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
  const id = randomUUID();
  const slug =
    input.slug || `${slugifyHeadline(input.title)}-${Date.now().toString(36)}`;
  const now = new Date().toISOString();

  await d1Query(
    `INSERT INTO videos (id, slug, title, category, duration, description, youtube_url, thumbnail_url, published_at)
     VALUES (?,?,?,?,?,?,?,?,?)`,
    [
      id,
      slug,
      input.title,
      input.category,
      input.duration,
      input.description,
      input.youtubeUrl,
      input.thumbnailUrl || null,
      now,
    ]
  );

  const rows = await d1Query<D1VideoRow>(
    "SELECT * FROM videos WHERE id = ? LIMIT 1",
    [id]
  );
  return NextResponse.json({ video: mapD1Video(rows[0]) }, { status: 201 });
}
