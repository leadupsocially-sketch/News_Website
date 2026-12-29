import { NextResponse } from "next/server";
import { z } from "zod";
import { isCloudflareD1Configured } from "@/lib/cloudflare/config";
import { d1Query } from "@/lib/cloudflare/d1";
import {
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  signSessionToken,
  verifyPassword,
} from "@/lib/cloudflare/auth";
import type { AdminProfile, UserRole } from "@/lib/types";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

interface StaffUserRow {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  beat: string;
  password_hash: string;
}

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email and password." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;
  let profile: AdminProfile | null = null;

  // 1. Check optional bootstrap Editor account from environment variables
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD;
  if (envEmail && envPassword && email === envEmail && password === envPassword) {
    profile = {
      id: "env-editor",
      email: envEmail,
      fullName: process.env.ADMIN_NAME?.trim() || "Chief Editor",
      role: "editor",
      beat: "Editorial Desk",
    };
  }

  // 2. Otherwise check Cloudflare D1 staff_users table
  if (!profile && isCloudflareD1Configured()) {
    try {
      const rows = await d1Query<StaffUserRow>(
        "SELECT id, email, full_name, role, beat, password_hash FROM staff_users WHERE lower(email) = ? LIMIT 1",
        [email]
      );
      const user = rows[0];
      if (user && verifyPassword(password, user.password_hash)) {
        profile = {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          role: user.role,
          beat: user.beat,
        };
      }
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Database error" },
        { status: 500 }
      );
    }
  }

  if (!profile) {
    return NextResponse.json(
      { error: "Invalid newsroom email or password." },
      { status: 401 }
    );
  }

  const token = signSessionToken(profile);
  const response = NextResponse.json({ profile });
  response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
  return response;
}
