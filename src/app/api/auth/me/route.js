import { NextResponse } from "next/server";
import {
  getConfiguredAdminEmail,
  getSessionFromRequest,
  isAdminAuthConfigured,
} from "@/lib/adminAuth";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";
import { MOCK_ADMIN_PROFILE } from "@/mock/mockAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      {
        ok: true,
        authenticated: false,
        authConfigured: isAdminAuthConfigured(),
        user: null,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  let profile = {
    ...MOCK_ADMIN_PROFILE,
    email: getConfiguredAdminEmail(),
    role: "Super Admin",
  };

  if (isSheetsDbConfigured()) {
    try {
      const res = await callSheetsDb("getAdminProfile");
      if (res?.data) {
        profile = { ...profile, ...res.data, email: getConfiguredAdminEmail() };
      }
    } catch {
      // Keep default profile metadata
    }
  }

  return NextResponse.json(
    {
      ok: true,
      authenticated: true,
      authConfigured: true,
      mode: "sheets-super-admin",
      user: profile,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
