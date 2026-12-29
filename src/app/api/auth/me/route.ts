import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/cloudflare/auth";
import { getBackendMode } from "@/lib/cloudflare/config";

export async function GET() {
  const profile = await getServerSession();
  return NextResponse.json({
    mode: getBackendMode(),
    profile,
  });
}
