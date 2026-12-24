import { NextResponse } from "next/server";
import {
  getSheetAuthConfig,
  hashPassword,
  requireSuperAdmin,
} from "@/lib/adminAuth";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const USERNAME_RE = /^[a-z0-9._-]{3,32}$/;

/**
 * Super Admin ONLY — list all basic (view-only) admin users.
 * Password hashes are NEVER returned to the client.
 */
export async function GET(request) {
  const { errorResponse } = requireSuperAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    if (!isSheetsDbConfigured()) {
      return NextResponse.json(
        { ok: false, error: "GOOGLE_SHEETS_WEBHOOK_URL is not configured." },
        { status: 503 }
      );
    }

    const [usersRes, authCfg] = await Promise.all([
      callSheetsDb("listAdminUsers", { includeHashes: false }),
      getSheetAuthConfig(),
    ]);

    const safeUsers = (usersRes?.users || []).map((u) => ({
      username: u.username,
      displayName: u.displayName || u.username,
      role: "admin",
      status: u.status === "disabled" ? "disabled" : "active",
      createdAt: u.createdAt || "",
      updatedAt: u.updatedAt || "",
    }));

    return NextResponse.json(
      {
        ok: true,
        superAdminUsername: authCfg.adminEmail,
        users: safeUsers,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to load admin users." },
      { status: 500 }
    );
  }
}

/**
 * Super Admin ONLY — create a new basic (view-only) admin user.
 */
export async function POST(request) {
  const { session, errorResponse } = requireSuperAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json().catch(() => null);
    const username = String(body?.username || "").trim().toLowerCase();
    const displayName = String(body?.displayName || username).trim().slice(0, 60);
    const password = String(body?.password || "");

    if (!USERNAME_RE.test(username)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Username must be 3–32 characters using letters, numbers, dot, dash, or underscore.",
        },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { ok: false, error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }
    if (!isSheetsDbConfigured()) {
      return NextResponse.json(
        { ok: false, error: "GOOGLE_SHEETS_WEBHOOK_URL is not configured." },
        { status: 503 }
      );
    }

    const authCfg = await getSheetAuthConfig();
    if (username === authCfg.adminEmail || username === "superadmin") {
      return NextResponse.json(
        { ok: false, error: "This username is reserved for the Super Admin." },
        { status: 400 }
      );
    }

    const existing = await callSheetsDb("listAdminUsers", { includeHashes: false });
    if (
      (existing?.users || []).some(
        (u) => String(u.username || "").toLowerCase() === username
      )
    ) {
      return NextResponse.json(
        { ok: false, error: `Admin username '${username}' already exists.` },
        { status: 409 }
      );
    }

    const res = await callSheetsDb("saveAdminUser", {
      user: {
        username,
        displayName,
        role: "admin",
        passwordHash: hashPassword(password),
        status: "active",
      },
      updatedBy: session.username,
    });

    return NextResponse.json({ ok: true, user: res.user }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to create admin user." },
      { status: 500 }
    );
  }
}
