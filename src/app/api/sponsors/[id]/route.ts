import { NextResponse } from "next/server";
import { isCloudflareD1Configured } from "@/lib/cloudflare/config";
import { d1Query } from "@/lib/cloudflare/d1";
import { getServerSession } from "@/lib/cloudflare/auth";
import { mapD1Sponsor, type D1SponsorRow } from "@/lib/cloudflare/mappers";
import { sponsorInputSchema } from "@/lib/validation";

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
  if (!profile || profile.role !== "editor") {
    return NextResponse.json(
      { error: "Only editors can edit sponsors" },
      { status: 403 }
    );
  }

  const { id } = await params;
  const json = await request.json().catch(() => null);
  const parsed = sponsorInputSchema.partial().safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const updates: string[] = ["updated_at = ?"];
  const values: unknown[] = [new Date().toISOString()];

  if (input.name !== undefined) {
    updates.push("name = ?");
    values.push(input.name);
  }
  if (input.tagline !== undefined) {
    updates.push("tagline = ?");
    values.push(input.tagline);
  }
  if (input.ctaLabel !== undefined) {
    updates.push("cta_label = ?");
    values.push(input.ctaLabel);
  }
  if (input.href !== undefined) {
    updates.push("href = ?");
    values.push(input.href);
  }
  if (input.position !== undefined) {
    updates.push("position = ?");
    values.push(input.position);
  }
  if (input.logoUrl !== undefined) {
    updates.push("logo_url = ?");
    values.push(input.logoUrl || null);
  }
  if (input.monogram !== undefined) {
    updates.push("monogram = ?");
    values.push(input.monogram.toUpperCase());
  }
  if (input.active !== undefined) {
    updates.push("active = ?");
    values.push(input.active ? 1 : 0);
  }
  if (input.startDate !== undefined) {
    updates.push("start_date = ?");
    values.push(input.startDate);
  }
  if (input.endDate !== undefined) {
    updates.push("end_date = ?");
    values.push(input.endDate || null);
  }

  values.push(id);
  await d1Query(`UPDATE sponsors SET ${updates.join(", ")} WHERE id = ?`, values);

  const rows = await d1Query<D1SponsorRow>(
    "SELECT * FROM sponsors WHERE id = ? LIMIT 1",
    [id]
  );
  return NextResponse.json({ sponsor: mapD1Sponsor(rows[0]) });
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
      { error: "Only editors can delete sponsors" },
      { status: 403 }
    );
  }

  const { id } = await params;
  await d1Query("DELETE FROM sponsors WHERE id = ?", [id]);
  return NextResponse.json({ deleted: true });
}
