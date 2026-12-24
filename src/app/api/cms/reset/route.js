import { NextResponse } from "next/server";
import { DEFAULT_CMS } from "@/mock/defaultCMS";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";
import { requireSuperAdmin } from "@/lib/adminAuth";

export const runtime = "nodejs";

export async function POST(request) {
  const { session, errorResponse } = requireSuperAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    if (!isSheetsDbConfigured()) {
      return NextResponse.json(
        { ok: false, error: "GOOGLE_SHEETS_WEBHOOK_URL is not configured." },
        { status: 503 }
      );
    }

    await callSheetsDb("resetCms", { updatedBy: session.email });
    return NextResponse.json({ ok: true, data: DEFAULT_CMS });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to reset CMS content." },
      { status: 500 }
    );
  }
}
