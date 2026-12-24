import { NextResponse } from "next/server";
import { DEFAULT_THEME } from "@/mock/defaultTheme";
import { requireAdminAuth } from "@/lib/supabase/authCheck";

export const runtime = "nodejs";

export async function POST(request) {
  const { user, admin, errorResponse } = await requireAdminAuth(request);
  if (errorResponse) return errorResponse;

  try {
    const { error } = await admin.from("site_settings").upsert(
      {
        key: "theme",
        value: DEFAULT_THEME,
        updated_at: new Date().toISOString(),
        updated_by: user.email || user.id,
      },
      { onConflict: "key" }
    );
    if (error) throw error;

    await admin.from("admin_activities").insert({
      id: `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      type: "theme",
      title: "Theme reset to default",
      detail: `Reset performed by ${user.email || "admin"}`,
    });

    return NextResponse.json({ ok: true, data: DEFAULT_THEME });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to reset theme." },
      { status: 500 }
    );
  }
}
