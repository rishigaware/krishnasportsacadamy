import { NextResponse } from "next/server";
import {
  createSessionToken,
  getConfiguredAdminEmail,
  isAdminAuthConfigured,
  setSessionCookie,
  verifyAdminCredentials,
} from "@/lib/adminAuth";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";
import { MOCK_ADMIN_PROFILE } from "@/mock/mockAdmin";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const email = String(body?.email || "").trim();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (!isAdminAuthConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Server admin password is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH), and ADMIN_SESSION_SECRET in .env.local / Vercel.",
        },
        { status: 503 }
      );
    }

    const valid = verifyAdminCredentials(email, password);
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "Invalid Super Admin email or password." },
        { status: 401 }
      );
    }

    let profile = {
      ...MOCK_ADMIN_PROFILE,
      email: getConfiguredAdminEmail(),
      role: "Super Admin",
      lastLogin: new Date().toISOString(),
    };

    if (isSheetsDbConfigured()) {
      try {
        const res = await callSheetsDb("getAdminProfile");
        if (res?.data) {
          profile = { ...profile, ...res.data, email: getConfiguredAdminEmail(), lastLogin: new Date().toISOString() };
        }
      } catch {
        // Fallback to default profile metadata if sheet bridge isn't updated yet
      }
    }

    const token = createSessionToken(profile.email);
    const response = NextResponse.json({
      ok: true,
      authenticated: true,
      mode: "sheets-super-admin",
      user: profile,
    });
    setSessionCookie(response, token);
    return response;
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Sign-in error." },
      { status: 500 }
    );
  }
}
