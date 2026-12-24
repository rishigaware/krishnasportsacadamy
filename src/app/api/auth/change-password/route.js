import { NextResponse } from "next/server";
import {
  hashPassword,
  requireSuperAdmin,
  verifyAdminCredentials,
} from "@/lib/adminAuth";

export const runtime = "nodejs";

export async function POST(request) {
  const { session, errorResponse } = requireSuperAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json().catch(() => null);
    const currentPassword = String(body?.currentPassword || "");
    const newPassword = String(body?.newPassword || "");

    if (newPassword.length < 8) {
      return NextResponse.json(
        { ok: false, error: "New password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    if (!verifyAdminCredentials(session.email, currentPassword)) {
      return NextResponse.json(
        { ok: false, error: "Current password is incorrect." },
        { status: 401 }
      );
    }

    // Generate a salted scrypt hash ready to paste into Vercel env var ADMIN_PASSWORD_HASH
    const newHash = hashPassword(newPassword);

    return NextResponse.json({
      ok: true,
      generatedHash: newHash,
      message:
        "Current password verified! For maximum security (no passwords stored in Google Sheets), set ADMIN_PASSWORD_HASH below in Vercel Environment Variables and redeploy.",
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to generate password hash." },
      { status: 500 }
    );
  }
}
