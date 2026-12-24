import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/adminAuth";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";

export const runtime = "nodejs";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_BASE64_LENGTH = 4.2 * 1024 * 1024; // ~3 MB binary

/**
 * Protected POST /api/upload
 * Uploads CMS website images (logo, hero banner, course images, gallery, instructors)
 * directly to Google Drive (`Krishna Sports Academy - Submissions / Website Assets/`)
 * and returns a publicly viewable Google Drive URL for all visitors.
 */
export async function POST(request) {
  const { errorResponse } = requireSuperAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json().catch(() => null);
    const fileName = String(body?.fileName || "").trim();
    const contentType = String(body?.contentType || "").trim();
    const dataUrl = String(body?.dataUrl || "");

    if (!fileName || !dataUrl.startsWith("data:")) {
      return NextResponse.json(
        { ok: false, error: "Valid fileName and base64 dataUrl are required." },
        { status: 400 }
      );
    }

    if (contentType && !ALLOWED_TYPES.includes(contentType)) {
      return NextResponse.json(
        { ok: false, error: "Unsupported file type. Use JPG, PNG, WEBP, or PDF." },
        { status: 400 }
      );
    }

    if (dataUrl.length > MAX_BASE64_LENGTH) {
      return NextResponse.json(
        { ok: false, error: "File exceeds the 3 MB upload limit." },
        { status: 400 }
      );
    }

    if (!isSheetsDbConfigured()) {
      return NextResponse.json(
        { ok: false, error: "GOOGLE_SHEETS_WEBHOOK_URL is not configured." },
        { status: 503 }
      );
    }

    const res = await callSheetsDb(
      "uploadAsset",
      { fileName, contentType, dataUrl },
      { timeoutMs: 30000 }
    );

    return NextResponse.json({
      ok: true,
      file: res.file,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to upload file to Google Drive." },
      { status: 500 }
    );
  }
}
