import { NextResponse } from "next/server";
import { getConfiguredAdminEmail } from "@/lib/adminAuth";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const email = String(body?.email || "").trim().toLowerCase();
    const adminEmail = getConfiguredAdminEmail();

    if (isSheetsDbConfigured() && email === adminEmail) {
      try {
        await callSheetsDb("sendEmail", {
          to: adminEmail,
          subject: "[Krishna Sports Academy] Super Admin Password Reset Instructions",
          text:
            "A password reset was requested for the Krishna Sports Academy Super Admin panel.\n\n" +
            "Because Super Admin credentials are securely stored in Vercel Environment Variables (no passwords in Google Sheets), " +
            "update ADMIN_PASSWORD or ADMIN_PASSWORD_HASH in:\n" +
            "Vercel -> Project Settings -> Environment Variables -> Redeploy.\n\n" +
            "If you did not request this, you can safely ignore this email.",
        });
      } catch {
        // Don't leak delivery state to unauthenticated callers
      }
    }

    return NextResponse.json({
      ok: true,
      message:
        "If that matches the configured Super Admin email, reset instructions have been sent. To rotate the password directly, update ADMIN_PASSWORD in Vercel Environment Variables and redeploy.",
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Request failed." },
      { status: 500 }
    );
  }
}
