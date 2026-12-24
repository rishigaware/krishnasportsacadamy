import { NextResponse } from "next/server";
import { getSupabaseAnonServerClient, getSupabaseAdminClient } from "./server";

/**
 * Verifies the caller has a valid Supabase Auth session JWT.
 * Returns { user, admin } on success, or { errorResponse } on 401/503.
 */
export async function requireAdminAuth(request) {
  const admin = getSupabaseAdminClient();
  const anon = getSupabaseAnonServerClient();

  if (!admin || !anon) {
    return {
      errorResponse: NextResponse.json(
        { ok: false, error: "Supabase environment variables are not configured on the server." },
        { status: 503 }
      ),
    };
  }

  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!token) {
    return {
      errorResponse: NextResponse.json(
        { ok: false, error: "Unauthorized: admin sign-in required." },
        { status: 401 }
      ),
    };
  }

  const { data, error } = await anon.auth.getUser(token);
  if (error || !data?.user) {
    return {
      errorResponse: NextResponse.json(
        { ok: false, error: "Unauthorized: invalid or expired admin session." },
        { status: 401 }
      ),
    };
  }

  return { user: data.user, admin };
}
