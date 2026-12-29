import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { enquiryInputSchema } from "@/lib/validation";
import { mapEnquiryRow } from "@/lib/articles-db";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ mode: "demo", enquiries: [] });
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
      { error: "Only editors can view enquiries" },
      { status: 403 }
    );
  }

  const { data, error } = await supabase
    .from("enquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    mode: "supabase",
    enquiries: (data ?? []).map(mapEnquiryRow),
  });
}

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = enquiryInputSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your form details.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        mode: "demo",
        saved: true,
        enquiry: {
          id: `demo-${Date.now()}`,
          ...parsed.data,
          status: "new",
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { error } = await supabase.from("enquiries").insert({
    type: parsed.data.type,
    name: parsed.data.name,
    email: parsed.data.email,
    organization: parsed.data.organization || null,
    subject: parsed.data.subject,
    message: parsed.data.message,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ mode: "supabase", saved: true }, { status: 201 });
}
