import { NextResponse } from "next/server";
import { isSheetsDbConfigured } from "@/lib/sheetsDb";
import { isAdminAuthConfigured, getConfiguredAdminEmail } from "@/lib/adminAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      service: "Krishna Sports Academy Backend API",
      database: "Google Sheets",
      fileStorage: "Google Drive",
      sheetsConfigured: isSheetsDbConfigured(),
      adminAuthConfigured: isAdminAuthConfigured(),
      recipientConfigured: Boolean(process.env.CONTACT_RECIPIENT_EMAIL || "tyrion.mastermind@gmail.com"),
      adminEmailHint: getConfiguredAdminEmail().replace(/(^.).+(@.*$)/, "$1***$2"),
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
