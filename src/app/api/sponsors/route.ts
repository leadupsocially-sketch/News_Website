import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { isCloudflareD1Configured } from "@/lib/cloudflare/config";
import { d1Query } from "@/lib/cloudflare/d1";
import { getServerSession } from "@/lib/cloudflare/auth";
import { mapD1Sponsor, type D1SponsorRow } from "@/lib/cloudflare/mappers";
import { sponsorInputSchema } from "@/lib/validation";
import { SAMPLE_SPONSORS } from "@/data/sample-content";

export async function GET() {
  if (!isCloudflareD1Configured()) {
    return NextResponse.json({
      mode: "demo",
      sponsors: Object.values(SAMPLE_SPONSORS).map((s) => ({
        ...s,
        startDate: "2026-01-01",
        endDate: null,
      })),
    });
  }

  try {
    const rows = await d1Query<D1SponsorRow>(
      "SELECT * FROM sponsors ORDER BY created_at DESC"
    );
    return NextResponse.json({
      mode: "cloudflare",
      sponsors: rows.map(mapD1Sponsor),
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
      { error: "Only editors can manage sponsors" },
      { status: 403 }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = sponsorInputSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const id = randomUUID();
  const now = new Date().toISOString();

  await d1Query(
    `INSERT INTO sponsors (id, name, tagline, cta_label, href, position, logo_url, monogram, active, start_date, end_date, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      id,
      input.name,
      input.tagline,
      input.ctaLabel,
      input.href,
      input.position,
      input.logoUrl || null,
      input.monogram.toUpperCase(),
      input.active ? 1 : 0,
      input.startDate,
      input.endDate || null,
      now,
    ]
  );

  const rows = await d1Query<D1SponsorRow>(
    "SELECT * FROM sponsors WHERE id = ? LIMIT 1",
    [id]
  );
  return NextResponse.json(
    { sponsor: mapD1Sponsor(rows[0]) },
    { status: 201 }
  );
}
