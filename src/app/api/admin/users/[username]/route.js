import { NextResponse } from "next/server";
import { hashPassword, requireSuperAdmin } from "@/lib/adminAuth";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";

export const runtime = "nodejs";

/**
 * Super Admin ONLY — update a basic admin's display name, status, or password.
 */
export async function PATCH(request, context) {
  const { session, errorResponse } = requireSuperAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const params = await context.params;
    const username = decodeURIComponent(params?.username || "")
      .trim()
      .toLowerCase();
    const body = await request.json().catch(() => null);

    if (!username || !body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, error: "Invalid update payload." },
        { status: 400 }
      );
    }
    if (!isSheetsDbConfigured()) {
      return NextResponse.json(
        { ok: false, error: "GOOGLE_SHEETS_WEBHOOK_URL is not configured." },
        { status: 503 }
      );
    }

    const update = { username };
    if (body.displayName !== undefined) {
      update.displayName = String(body.displayName).trim().slice(0, 60);
    }
    if (body.status !== undefined) {
      update.status = body.status === "disabled" ? "disabled" : "active";
    }
    if (body.newPassword !== undefined && body.newPassword !== "") {
      if (String(body.newPassword).length < 6) {
        return NextResponse.json(
          { ok: false, error: "New password must be at least 6 characters." },
          { status: 400 }
        );
      }
      update.passwordHash = hashPassword(String(body.newPassword));
    }

    const res = await callSheetsDb("saveAdminUser", {
      user: update,
      updatedBy: session.username,
    });

    return NextResponse.json({ ok: true, user: res.user });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to update admin user." },
      { status: 500 }
    );
  }
}

/**
 * Super Admin ONLY — delete a basic admin user.
 */
export async function DELETE(request, context) {
  const { session, errorResponse } = requireSuperAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const params = await context.params;
    const username = decodeURIComponent(params?.username || "")
      .trim()
      .toLowerCase();
    if (!username) {
      return NextResponse.json(
        { ok: false, error: "Missing username." },
        { status: 400 }
      );
    }
    if (!isSheetsDbConfigured()) {
      return NextResponse.json(
        { ok: false, error: "GOOGLE_SHEETS_WEBHOOK_URL is not configured." },
        { status: 503 }
      );
    }

    await callSheetsDb("deleteAdminUser", {
      username,
      updatedBy: session.username,
    });
    return NextResponse.json({ ok: true, username });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to delete admin user." },
      { status: 500 }
    );
  }
}
