import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  DEFAULT_BROADCAST_SETTINGS,
  mapBroadcastRow,
  type BroadcastSettingsRow,
} from "@/lib/media-db";
import { broadcastSettingsSchema } from "@/lib/validation";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      mode: "demo",
      broadcast: DEFAULT_BROADCAST_SETTINGS,
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("broadcast_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error || !data) {
    return NextResponse.json({
      mode: "supabase",
      broadcast: DEFAULT_BROADCAST_SETTINGS,
    });
  }

  return NextResponse.json({
    mode: "supabase",
    broadcast: mapBroadcastRow(data as BroadcastSettingsRow),
  });
}

export async function PATCH(request: Request) {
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
  const { data, error } = await supabase
    .from("broadcast_settings")
    .upsert({
      id: 1,
      is_live: input.isLive,
      live_title: input.liveTitle,
      live_description: input.liveDescription,
      live_youtube_url: input.liveYoutubeUrl,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    broadcast: mapBroadcastRow(data as BroadcastSettingsRow),
  });
}
