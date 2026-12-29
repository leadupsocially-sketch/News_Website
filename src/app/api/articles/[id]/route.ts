import { NextResponse } from "next/server";
import { isCloudflareD1Configured } from "@/lib/cloudflare/config";
import { d1Query } from "@/lib/cloudflare/d1";
import { getServerSession } from "@/lib/cloudflare/auth";
import { mapD1Article, type D1ArticleRow } from "@/lib/cloudflare/mappers";
import { articleInputSchema, calculateReadTime } from "@/lib/validation";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isCloudflareD1Configured()) {
    return NextResponse.json(
      { error: "Cloudflare D1 is not configured" },
      { status: 503 }
    );
  }

  const profile = await getServerSession();
  if (!profile) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  const existingRows = await d1Query<D1ArticleRow>(
    "SELECT * FROM articles WHERE id = ? LIMIT 1",
    [id]
  );
  const existing = existingRows[0];
  if (!existing) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  const isEditor = profile.role === "editor";
  if (!isEditor && (existing.author_id !== profile.id || existing.status !== "draft")) {
    return NextResponse.json(
      { error: "Reporters can only edit their own drafts" },
      { status: 403 }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = articleInputSchema.partial().safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const now = new Date().toISOString();
  const bodyArr = input.body;

  const updates: string[] = ["updated_at = ?"];
  const values: unknown[] = [now];

  if (input.headline !== undefined) {
    updates.push("headline = ?");
    values.push(input.headline);
  }
  if (input.deck !== undefined) {
    updates.push("deck = ?");
    values.push(input.deck);
  }
  if (input.category !== undefined) {
    updates.push("category = ?");
    values.push(input.category);
  }
  if (input.tags !== undefined) {
    updates.push("tags_json = ?");
    values.push(JSON.stringify(input.tags));
  }
  if (input.location !== undefined) {
    updates.push("location = ?");
    values.push(input.location);
  }
  if (bodyArr !== undefined) {
    updates.push("body_json = ?", "read_time_minutes = ?");
    values.push(JSON.stringify(bodyArr), calculateReadTime(bodyArr));
  }
  if (input.pullQuote !== undefined) {
    updates.push("pull_quote = ?");
    values.push(input.pullQuote || null);
  }
  if (input.imageUrl !== undefined) {
    updates.push("image_url = ?");
    values.push(input.imageUrl || null);
  }
  if (input.imageCaption !== undefined) {
    updates.push("image_caption = ?");
    values.push(input.imageCaption || null);
  }
  if (input.imageCredit !== undefined) {
    updates.push("image_credit = ?");
    values.push(input.imageCredit || null);
  }
  if (input.youtubeUrl !== undefined) {
    updates.push("youtube_url = ?");
    values.push(input.youtubeUrl || null);
  }
  if (input.isBrief !== undefined) {
    updates.push("is_brief = ?");
    values.push(input.isBrief ? 1 : 0);
  }
  if (isEditor) {
    if (input.status !== undefined) {
      updates.push("status = ?");
      values.push(input.status);
    }
    if (input.scheduledAt !== undefined) {
      updates.push("scheduled_at = ?");
      values.push(input.scheduledAt);
    }
    if (input.isBreaking !== undefined) {
      updates.push("is_breaking = ?");
      values.push(input.isBreaking ? 1 : 0);
    }
    if (input.isLead !== undefined) {
      updates.push("is_lead = ?");
      values.push(input.isLead ? 1 : 0);
    }
    if (input.isSecondary !== undefined) {
      updates.push("is_secondary = ?");
      values.push(input.isSecondary ? 1 : 0);
    }
  }

  values.push(id);
  await d1Query(`UPDATE articles SET ${updates.join(", ")} WHERE id = ?`, values);

  const updatedRows = await d1Query<D1ArticleRow>(
    "SELECT * FROM articles WHERE id = ? LIMIT 1",
    [id]
  );

  return NextResponse.json({ article: mapD1Article(updatedRows[0]) });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isCloudflareD1Configured()) {
    return NextResponse.json(
      { error: "Cloudflare D1 is not configured" },
      { status: 503 }
    );
  }

  const profile = await getServerSession();
  if (!profile || profile.role !== "editor") {
    return NextResponse.json(
      { error: "Only editors can delete articles" },
      { status: 403 }
    );
  }

  const { id } = await params;
  await d1Query("DELETE FROM articles WHERE id = ?", [id]);
  return NextResponse.json({ deleted: true });
}
