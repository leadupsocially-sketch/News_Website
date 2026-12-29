import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { isCloudflareD1Configured } from "@/lib/cloudflare/config";
import { d1Query } from "@/lib/cloudflare/d1";
import { getServerSession } from "@/lib/cloudflare/auth";
import { mapD1Enquiry, type D1EnquiryRow } from "@/lib/cloudflare/mappers";
import { enquiryInputSchema } from "@/lib/validation";

export async function GET() {
  if (!isCloudflareD1Configured()) {
    return NextResponse.json({ mode: "demo", enquiries: [] });
  }

  const profile = await getServerSession();
  if (!profile || profile.role !== "editor") {
    return NextResponse.json(
      { error: "Only editors can view enquiries" },
      { status: 403 }
    );
  }

  try {
    const rows = await d1Query<D1EnquiryRow>(
      "SELECT * FROM enquiries ORDER BY created_at DESC"
    );
    return NextResponse.json({
      mode: "cloudflare",
      enquiries: rows.map(mapD1Enquiry),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = enquiryInputSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your form details.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const id = randomUUID();

  if (!isCloudflareD1Configured()) {
    return NextResponse.json(
      {
        mode: "demo",
        saved: true,
        enquiry: {
          id: `demo-${Date.now()}`,
          ...parsed.data,
          status: "new",
          createdAt: now,
        },
      },
      { status: 201 }
    );
  }

  try {
    await d1Query(
      `INSERT INTO enquiries (id, type, name, email, organization, subject, message, status, created_at)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [
        id,
        parsed.data.type,
        parsed.data.name,
        parsed.data.email,
        parsed.data.organization || null,
        parsed.data.subject,
        parsed.data.message,
        "new",
        now,
      ]
    );
    return NextResponse.json({ mode: "cloudflare", saved: true }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not save enquiry" },
      { status: 500 }
    );
  }
}
