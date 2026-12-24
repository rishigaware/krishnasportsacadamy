import { NextResponse } from "next/server";
import { DEFAULT_THEME } from "@/mock/defaultTheme";
import { getSupabaseAnonServerClient } from "@/lib/supabase/server";
import { requireAdminAuth } from "@/lib/supabase/authCheck";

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
    const supabase = getSupabaseAnonServerClient();
    if (!supabase) {
      return NextResponse.json(
        { ok: true, source: "default", data: DEFAULT_THEME },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const { data, error } = await supabase
      .from("site_settings")
      .select("value, updated_at")
      .eq("key", "theme")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { ok: true, source: "default-fallback", warning: error.message, data: DEFAULT_THEME },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        source: data?.value ? "supabase" : "default",
        updatedAt: data?.updated_at || null,
        data: mergeWithDefaultTheme(data?.value),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to load theme." },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  const { user, admin, errorResponse } = await requireAdminAuth(request);
  if (errorResponse) return errorResponse;

  try {
    const theme = await request.json().catch(() => null);
    if (!theme || typeof theme !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid theme payload." }, { status: 400 });
    }

    const { data, error } = await admin
      .from("site_settings")
      .upsert(
        {
          key: "theme",
          value: theme,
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
      type: "theme",
      title: "Theme published live",
      detail: `Active theme set to "${theme.name || theme.mode}" by ${user.email || "admin"}`,
    });

    return NextResponse.json({
      ok: true,
      updatedAt: data.updated_at,
      data: mergeWithDefaultTheme(data.value),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to publish theme." },
      { status: 500 }
    );
  }
}
