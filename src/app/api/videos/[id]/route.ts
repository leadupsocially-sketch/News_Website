import { NextResponse } from "next/server";
import { isCloudflareD1Configured } from "@/lib/cloudflare/config";
import { d1Query } from "@/lib/cloudflare/d1";
import { getServerSession } from "@/lib/cloudflare/auth";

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
      { error: "Only editors can delete videos" },
      { status: 403 }
    );
  }

  const { id } = await params;
  await d1Query("DELETE FROM videos WHERE id = ?", [id]);
  return NextResponse.json({ deleted: true });
}
