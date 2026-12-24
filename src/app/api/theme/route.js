import { NextResponse } from "next/server";
import { DEFAULT_THEME } from "@/mock/defaultTheme";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";
import { requireSuperAdmin } from "@/lib/adminAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function mergeWithDefaultTheme(saved) {
  if (!saved || typeof saved !== "object") return structuredClone(DEFAULT_THEME);
  return {
    ...structuredClone(DEFAULT_THEME),
    ...saved,
    colors: { ...DEFAULT_THEME.colors, ...(saved.colors || {}) },
    typography: { ...DEFAULT_THEME.typography, ...(saved.typography || {}) },
    appearance: { ...DEFAULT_THEME.appearance, ...(saved.appearance || {}) },
  };
}

export async function GET() {
  try {
    if (!isSheetsDbConfigured()) {
      return NextResponse.json(
        { ok: true, source: "default", data: DEFAULT_THEME },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const res = await callSheetsDb("getTheme");
    return NextResponse.json(
      {
        ok: true,
        source: res?.data ? "google-sheets" : "default",
        updatedAt: res?.updatedAt || null,
        data: mergeWithDefaultTheme(res?.data),
        draft: res?.draft ? mergeWithDefaultTheme(res.draft) : null,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: true, source: "default-fallback", warning: err.message, data: DEFAULT_THEME },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function PUT(request) {
  const { session, errorResponse } = requireSuperAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json().catch(() => null);
    const theme = body?.theme || body;
    const slot = body?.slot === "draft" ? "draft" : "published";

    if (!theme || typeof theme !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid theme payload." }, { status: 400 });
    }

    if (!isSheetsDbConfigured()) {
      return NextResponse.json(
        { ok: false, error: "GOOGLE_SHEETS_WEBHOOK_URL is not configured." },
        { status: 503 }
      );
    }

    const res = await callSheetsDb("saveTheme", {
      theme,
      slot,
      updatedBy: session.email,
    });

    return NextResponse.json({
      ok: true,
      source: "google-sheets",
      slot,
      updatedAt: res.updatedAt,
      data: mergeWithDefaultTheme(theme),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to save theme to Google Sheets." },
      { status: 500 }
    );
  }
}
