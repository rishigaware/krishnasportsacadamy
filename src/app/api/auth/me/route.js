import { NextResponse } from "next/server";
import {
  ROLE_SUPER_ADMIN,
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
        role: null,
        isSuperAdmin: false,
        user: null,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const isSuperAdmin = session.role === ROLE_SUPER_ADMIN;
  let profile;

  if (isSuperAdmin) {
    profile = {
      ...MOCK_ADMIN_PROFILE,
      email: session.username,
      username: session.username,
      role: "Super Admin",
      roleKey: "super_admin",
    };

    if (isSheetsDbConfigured()) {
      try {
        const res = await callSheetsDb("getAdminProfile");
        if (res?.data) {
          profile = {
            ...profile,
            ...res.data,
            email: session.username,
            username: session.username,
            roleKey: "super_admin",
          };
        }
      } catch {
        // Keep default profile metadata
      }
    }
  } else {
    profile = {
      id: `admin-${session.username}`,
      name: session.displayName || session.username,
      username: session.username,
      email: session.username,
      role: "Admin (View Only)",
      roleKey: "admin",
      avatar: "/images/instructor-taekwondo.jpg",
      department: "Admissions Viewer",
    };
  }

  return NextResponse.json(
    {
      ok: true,
      authenticated: true,
      authConfigured: true,
      role: session.role,
      isSuperAdmin,
      mode: isSuperAdmin ? "sheets-super-admin" : "sheets-basic-admin",
      user: profile,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
