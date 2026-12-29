import { NextResponse } from "next/server";
import { isCloudflareD1Configured } from "@/lib/cloudflare/config";
import { d1Query } from "@/lib/cloudflare/d1";
import { getServerSession } from "@/lib/cloudflare/auth";
import { mapD1Broadcast, type D1BroadcastRow } from "@/lib/cloudflare/mappers";
import { DEFAULT_BROADCAST_SETTINGS } from "@/lib/media-db";
import { broadcastSettingsSchema } from "@/lib/validation";

export async function GET() {
  if (!isCloudflareD1Configured()) {
    return NextResponse.json({
      mode: "demo",
      broadcast: DEFAULT_BROADCAST_SETTINGS,
    });
  }

  try {
    const rows = await d1Query<D1BroadcastRow>(
      "SELECT * FROM broadcast_settings WHERE id = 1 LIMIT 1"
    );
    return NextResponse.json({
      mode: "cloudflare",
      broadcast: rows[0] ? mapD1Broadcast(rows[0]) : DEFAULT_BROADCAST_SETTINGS,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database error" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!isCloudflareD1Configured()) {
    return NextResponse.json(
      { error: "Cloudflare D1 is not configured yet." },
      { status: 503 }
    );
  }

  const profile = await getServerSession();
  if (!profile || profile.role !== "editor") {
    return NextResponse.json(
      { error: "Only editors can toggle live stream settings" },
      { status: 403 }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = broadcastSettingsSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const now = new Date().toISOString();

  await d1Query(
    `INSERT INTO broadcast_settings (id, is_live, live_title, live_description, live_youtube_url, updated_at)
     VALUES (1, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       is_live = excluded.is_live,
       live_title = excluded.live_title,
       live_description = excluded.live_description,
       live_youtube_url = excluded.live_youtube_url,
       updated_at = excluded.updated_at`,
    [
      input.isLive ? 1 : 0,
      input.liveTitle,
      input.liveDescription,
      input.liveYoutubeUrl,
      now,
    ]
  );

  const rows = await d1Query<D1BroadcastRow>(
    "SELECT * FROM broadcast_settings WHERE id = 1 LIMIT 1"
  );
  return NextResponse.json({ broadcast: mapD1Broadcast(rows[0]) });
}
