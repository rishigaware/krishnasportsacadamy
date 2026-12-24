import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/adminAuth";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";

export const runtime = "nodejs";

export async function PUT(request) {
  const { session, errorResponse } = requireSuperAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid profile payload." }, { status: 400 });
    }

    // Never store passwords in Google Sheets Admin_Profile
    const safeProfile = {
      name: String(body.name || "").trim().slice(0, 120),
      role: String(body.role || "Super Admin").trim().slice(0, 80),
      email: session.email,
      phone: String(body.phone || "").trim().slice(0, 40),
      department: String(body.department || "").trim().slice(0, 120),
      avatar: String(body.avatar || "").trim().slice(0, 500),
      updatedAt: new Date().toISOString(),
    };

    if (isSheetsDbConfigured()) {
      await callSheetsDb("saveAdminProfile", {
        profile: safeProfile,
        updatedBy: session.email,
      });
    }

    return NextResponse.json({ ok: true, data: safeProfile });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to update admin profile." },
      { status: 500 }
    );
  }
}
