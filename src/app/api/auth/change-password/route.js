import { NextResponse } from "next/server";
import {
  hashPassword,
  requireSuperAdmin,
  verifyAdminCredentials,
} from "@/lib/adminAuth";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";

export const runtime = "nodejs";

export async function POST(request) {
  const { session, errorResponse } = requireSuperAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json().catch(() => null);
    const currentPassword = String(body?.currentPassword || "");
    const newPassword = String(body?.newPassword || "");

    if (newPassword.length < 6) {
      return NextResponse.json(
        { ok: false, error: "New password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const check = await verifyAdminCredentials(session.email, currentPassword);
    if (!check.valid) {
      return NextResponse.json(
        { ok: false, error: "Current password is incorrect." },
        { status: 401 }
      );
    }

    if (!isSheetsDbConfigured()) {
      return NextResponse.json(
        { ok: false, error: "GOOGLE_SHEETS_WEBHOOK_URL is not configured." },
        { status: 503 }
      );
    }

    // Store salted scrypt hash directly in the private Google Sheet `Admin_Credentials` tab
    const hashed = hashPassword(newPassword);
    await callSheetsDb("saveAdminAuth", { adminPassword: hashed });

    return NextResponse.json({
      ok: true,
      savedToSheet: true,
      message:
        "Password updated live inside Google Sheets (Admin_Credentials tab)! No redeploy required.",
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to update password." },
      { status: 500 }
    );
  }
}
