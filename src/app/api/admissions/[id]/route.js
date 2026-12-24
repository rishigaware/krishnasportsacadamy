import { NextResponse } from "next/server";
import {
  ROLE_SUPER_ADMIN,
  requireAnyAdmin,
  requireSuperAdmin,
} from "@/lib/adminAuth";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";

export const runtime = "nodejs";

const VALID_STATUSES = ["New", "Under Review", "Approved", "Rejected"];

export async function PATCH(request, context) {
  const { session, errorResponse } = requireAnyAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const params = await context.params;
    const applicationId = params?.id;
    const body = await request.json().catch(() => null);
    if (!applicationId || !body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid update payload." }, { status: 400 });
    }

    const isSuperAdmin = session.role === ROLE_SUPER_ADMIN;
    if (!isSuperAdmin && body.internalNotes !== undefined) {
      return NextResponse.json(
        { ok: false, error: "Forbidden: only Super Admin can edit internal notes." },
        { status: 403 }
      );
    }

    if (!isSheetsDbConfigured()) {
      return NextResponse.json(
        { ok: false, error: "Service is temporarily unavailable." },
        { status: 503 }
      );
    }

    if (body.status !== undefined && !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json({ ok: false, error: "Invalid admission status." }, { status: 400 });
    }

    const res = await callSheetsDb("updateAdmission", {
      applicationId,
      status: body.status,
      internalNotes: isSuperAdmin ? body.internalNotes : undefined,
      updatedBy: session.username || session.email,
    });

    return NextResponse.json({ ok: true, applicationId, sheetTab: res.sheetTab });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to update admission." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, context) {
  const { errorResponse } = requireSuperAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const params = await context.params;
    const applicationId = params?.id;
    if (!applicationId) {
      return NextResponse.json({ ok: false, error: "Missing application ID." }, { status: 400 });
    }

    if (!isSheetsDbConfigured()) {
      return NextResponse.json(
        { ok: false, error: "GOOGLE_SHEETS_WEBHOOK_URL is not configured." },
        { status: 503 }
      );
    }

    await callSheetsDb("deleteAdmission", { applicationId });
    return NextResponse.json({ ok: true, applicationId });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to delete admission." },
      { status: 500 }
    );
  }
}
