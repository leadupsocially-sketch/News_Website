import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { mapSponsorRow, type SponsorRow } from "@/lib/sponsors-db";
import { sponsorInputSchema } from "@/lib/validation";
import { SAMPLE_SPONSORS } from "@/data/sample-content";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      mode: "demo",
      sponsors: Object.values(SAMPLE_SPONSORS).map((s) => ({
        ...s,
        startDate: "2026-01-01",
        endDate: null,
      })),
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("sponsors")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    mode: "supabase",
    sponsors: (data as SponsorRow[]).map(mapSponsorRow),
  });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured. Changes run in local preview mode." },
      { status: 503 }
    );
  }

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
  const { data, error } = await supabase
    .from("sponsors")
    .insert({
      name: input.name,
      tagline: input.tagline,
      cta_label: input.ctaLabel,
      href: input.href,
      position: input.position,
      logo_url: input.logoUrl || null,
      monogram: input.monogram.toUpperCase(),
      active: input.active,
      start_date: input.startDate,
      end_date: input.endDate || null,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(
    { sponsor: mapSponsorRow(data as SponsorRow) },
    { status: 201 }
  );
}
