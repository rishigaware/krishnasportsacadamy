import { NextResponse } from "next/server";
import { DEFAULT_CMS } from "@/mock/defaultCMS";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";
import { requireSuperAdmin } from "@/lib/adminAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function mergeWithDefaultCms(saved) {
  if (!saved || typeof saved !== "object") return structuredClone(DEFAULT_CMS);
  return {
    ...structuredClone(DEFAULT_CMS),
    ...saved,
    header: { ...DEFAULT_CMS.header, ...(saved.header || {}) },
    hero: { ...DEFAULT_CMS.hero, ...(saved.hero || {}) },
    about: { ...DEFAULT_CMS.about, ...(saved.about || {}) },
    gallery: { ...DEFAULT_CMS.gallery, ...(saved.gallery || {}) },
    contact: { ...DEFAULT_CMS.contact, ...(saved.contact || {}) },
    footer: { ...DEFAULT_CMS.footer, ...(saved.footer || {}) },
  };
}

export async function GET() {
  try {
    if (!isSheetsDbConfigured()) {
      return NextResponse.json(
        { ok: true, source: "default", data: DEFAULT_CMS },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const res = await callSheetsDb("getCms");
    const saved = res?.data && Object.keys(res.data).length > 0 ? res.data : null;

    return NextResponse.json(
      {
        ok: true,
        source: saved ? "google-sheets" : "default",
        updatedAt: res?.updatedAt || null,
        data: mergeWithDefaultCms(saved),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    // Gracefully return defaults if the Apps Script hasn't been redeployed to v2 yet
    return NextResponse.json(
      {
        ok: true,
        source: "default-fallback",
        warning: err.message,
        data: DEFAULT_CMS,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function PUT(request) {
  const { session, errorResponse } = requireSuperAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const content = await request.json().catch(() => null);
    if (!content || typeof content !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid CMS payload." }, { status: 400 });
    }

    if (!isSheetsDbConfigured()) {
      return NextResponse.json(
        { ok: false, error: "GOOGLE_SHEETS_WEBHOOK_URL is not configured on the server." },
        { status: 503 }
      );
    }

    // Store each CMS section in its own Google Sheets row to stay under the 50k char cell limit
    const sections = {
      header: content.header,
      hero: content.hero,
      homeSections: content.homeSections,
      about: content.about,
      courses: content.courses,
      coursesPage: content.coursesPage,
      gallery: content.gallery,
      testimonials: content.testimonials,
      contact: content.contact,
      footer: content.footer,
    };

    const res = await callSheetsDb("saveCms", {
      sections,
      updatedBy: session.email,
    });

    return NextResponse.json({
      ok: true,
      source: "google-sheets",
      updatedAt: res.updatedAt,
      data: mergeWithDefaultCms(sections),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to save CMS content to Google Sheets." },
      { status: 500 }
    );
  }
}
