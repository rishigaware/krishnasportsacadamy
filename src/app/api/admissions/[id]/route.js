import { NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/supabase/authCheck";
import { mapAdmissionFromDb } from "@/lib/supabase/mappers";

export const runtime = "nodejs";

const VALID_STATUSES = ["New", "Under Review", "Approved", "Rejected"];

export async function PATCH(request, context) {
  const { user, admin, errorResponse } = await requireAdminAuth(request);
  if (errorResponse) return errorResponse;

  try {
    const params = await context.params;
    const id = params?.id;
    const body = await request.json().catch(() => null);
    if (!id || !body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid update payload." }, { status: 400 });
    }

    const updates = { updated_at: new Date().toISOString() };
    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json({ ok: false, error: "Invalid status value." }, { status: 400 });
      }
      updates.status = body.status;
    }
    if (body.internalNotes !== undefined) {
      updates.internal_notes = String(body.internalNotes || "");
    }

    const { data, error } = await admin
      .from("admissions")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw error;

    if (body.status) {
      await admin.from("admin_activities").insert({
        id: `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        type: "status",
        title: `Application marked ${body.status}`,
        detail: `${data.student_name} (${data.application_id}) updated by ${user.email || "admin"}`,
      });
    }

    return NextResponse.json({ ok: true, data: mapAdmissionFromDb(data) });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to update admission." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, context) {
  const { admin, errorResponse } = await requireAdminAuth(request);
  if (errorResponse) return errorResponse;

  try {
    const params = await context.params;
    const id = params?.id;
    if (!id) {
      return NextResponse.json({ ok: false, error: "Missing admission ID." }, { status: 400 });
    }

    const { error } = await admin.from("admissions").delete().eq("id", id);
    if (error) throw error;

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to delete admission." },
      { status: 500 }
    );
  }
}
