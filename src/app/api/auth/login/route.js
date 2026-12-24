import { NextResponse } from "next/server";
import {
  createSessionToken,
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
            "Google Sheets backend is not configured. Set GOOGLE_SHEETS_WEBHOOK_URL in Vercel Environment Variables.",
        },
        { status: 503 }
      );
    }

    const check = await verifyAdminCredentials(email, password);
    if (!check.valid) {
      return NextResponse.json(
        { ok: false, error: "Invalid Super Admin email or password." },
        { status: 401 }
      );
    }

    let profile = {
      ...MOCK_ADMIN_PROFILE,
      email: check.adminEmail,
      role: "Super Admin",
      lastLogin: new Date().toISOString(),
    };

    if (isSheetsDbConfigured()) {
      try {
        const res = await callSheetsDb("getAdminProfile");
        if (res?.data) {
          profile = {
            ...profile,
            ...res.data,
            email: check.adminEmail,
            lastLogin: new Date().toISOString(),
          };
        }
      } catch {
        // Keep default profile metadata
      }
    }

    const token = createSessionToken(check.adminEmail);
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
