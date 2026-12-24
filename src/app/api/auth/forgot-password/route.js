import { NextResponse } from "next/server";
import { getSheetAuthConfig } from "@/lib/adminAuth";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";
import { ACCOUNT_CONFIG } from "@/config/accountConfig";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const email = String(body?.email || "").trim().toLowerCase();

    if (isSheetsDbConfigured()) {
      try {
        const cfg = await getSheetAuthConfig();
        const matchesOwner =
          email &&
          (email === cfg.adminEmail ||
            email === String(cfg.recipientEmail || "").trim().toLowerCase());
        if (matchesOwner) {
          await callSheetsDb("sendEmail", {
            to: cfg.recipientEmail || ACCOUNT_CONFIG.defaultEmail,
            subject: "[Krishna Sports Academy] Super Admin Password Reset Instructions",
            text:
              "A password reset was requested for the Krishna Sports Academy Super Admin account (" +
              cfg.adminEmail +
              ").\n\n" +
              "Open your private Google Sheet -> tab 'Admin_Credentials' and edit the 'admin_password' row.\n" +
              "Sheet URL: " + ACCOUNT_CONFIG.defaultSheetUrl + "\n\n" +
              "Changes take effect immediately with zero redeploys.",
          });
        }
      } catch {
        // Do not leak delivery details publicly
      }
    }

    return NextResponse.json({
      ok: true,
      message:
        "If that matches the Super Admin username or recovery email, reset instructions have been sent to the academy owner's email.",
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Request failed." },
      { status: 500 }
    );
  }
}
