import { NextResponse } from "next/server";
import { DEFAULT_CMS } from "@/mock/defaultCMS";
import { getSupabaseAnonServerClient } from "@/lib/supabase/server";
import { requireAdminAuth } from "@/lib/supabase/authCheck";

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
    const supabase = getSupabaseAnonServerClient();
    if (!supabase) {
      return NextResponse.json(
        { ok: true, source: "default", data: DEFAULT_CMS },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const { data, error } = await supabase
      .from("site_settings")
      .select("value, updated_at")
      .eq("key", "cms")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { ok: true, source: "default-fallback", warning: error.message, data: DEFAULT_CMS },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        source: data?.value ? "supabase" : "default",
        updatedAt: data?.updated_at || null,
        data: mergeWithDefaultCms(data?.value),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to load CMS content." },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  const { user, admin, errorResponse } = await requireAdminAuth(request);
  if (errorResponse) return errorResponse;

  try {
    const content = await request.json().catch(() => null);
    if (!content || typeof content !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid CMS payload." }, { status: 400 });
    }

    const { data, error } = await admin
      .from("site_settings")
      .upsert(
        {
          key: "cms",
          value: content,
          updated_at: new Date().toISOString(),
          updated_by: user.email || user.id,
        },
        { onConflict: "key" }
      )
      .select("value, updated_at")
      .single();

    if (error) throw error;

    await admin.from("admin_activities").insert({
      id: `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      type: "cms",
      title: "Website CMS published",
      detail: `Updated live site content by ${user.email || "admin"}`,
    });

    return NextResponse.json({
      ok: true,
      updatedAt: data.updated_at,
      data: mergeWithDefaultCms(data.value),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to save CMS content." },
      { status: 500 }
    );
  }
}
