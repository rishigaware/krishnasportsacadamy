import { NextResponse } from "next/server";
import {
  ROLE_SUPER_ADMIN,
  createSessionToken,
  isAdminAuthConfigured,
  setSessionCookie,
  verifyAnyAdminCredentials,
} from "@/lib/adminAuth";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";
import { MOCK_ADMIN_PROFILE } from "@/mock/mockAdmin";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const username = String(body?.username || body?.email || "").trim();
    const password = String(body?.password || "");

    if (!username || !password) {
      return NextResponse.json(
        { ok: false, error: "Username and password are required." },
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

    const check = await verifyAnyAdminCredentials(username, password);
    if (!check.valid) {
      return NextResponse.json(
        {
          ok: false,
          error: check.disabled
            ? "This admin account has been disabled by Super Admin."
            : "Invalid username or password.",
        },
        { status: check.disabled ? 403 : 401 }
      );
    }

    const isSuperAdmin = check.role === ROLE_SUPER_ADMIN;
    let profile;

    if (isSuperAdmin) {
      profile = {
        ...MOCK_ADMIN_PROFILE,
        email: check.username,
        username: check.username,
        role: "Super Admin",
        roleKey: "super_admin",
        lastLogin: new Date().toISOString(),
      };
      if (isSheetsDbConfigured()) {
        try {
          const res = await callSheetsDb("getAdminProfile");
          if (res?.data) {
            profile = {
              ...profile,
              ...res.data,
              email: check.username,
              username: check.username,
              role: res.data.role || "Super Admin",
              roleKey: "super_admin",
              lastLogin: new Date().toISOString(),
            };
          }
        } catch {
          // Keep default profile metadata
        }
      }
    } else {
      profile = {
        id: `admin-${check.username}`,
        name: check.displayName || check.username,
        username: check.username,
        email: check.username,
        role: "Admin (View Only)",
        roleKey: "admin",
        avatar: "/images/instructor-taekwondo.jpg",
        department: "Admissions Viewer",
        lastLogin: new Date().toISOString(),
      };
    }

    const token = createSessionToken(
      check.username,
      check.role,
      profile.name
    );
    const response = NextResponse.json({
      ok: true,
      authenticated: true,
      role: check.role,
      isSuperAdmin,
      mode: isSuperAdmin ? "sheets-super-admin" : "sheets-basic-admin",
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
