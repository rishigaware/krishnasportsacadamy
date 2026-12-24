import { NextResponse } from "next/server";
import { requireSuperAdmin, isAdminAuthConfigured, getSheetAuthConfig } from "@/lib/adminAuth";
import { isSheetsDbConfigured } from "@/lib/sheetsDb";
import { ACCOUNT_CONFIG } from "@/config/accountConfig";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const { errorResponse } = requireSuperAdmin(request);
  if (errorResponse) return errorResponse;

  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL || "";
  const maskedWebhook = webhookUrl
    ? webhookUrl.replace(/(\/macros\/s\/.{8}).+(\/exec)/, "$1••••••••$2")
    : "";

  let adminEmail = ACCOUNT_CONFIG.defaultEmail;
  let recipientEmail = ACCOUNT_CONFIG.defaultEmail;
  try {
    const cfg = await getSheetAuthConfig();
    adminEmail = cfg.adminEmail;
    recipientEmail = cfg.recipientEmail;
  } catch {
    // Keep defaults if Apps Script v2 hasn't been redeployed yet
  }

  return NextResponse.json(
    {
      ok: true,
      adminEmail,
      recipientEmail,
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL || ACCOUNT_CONFIG.defaultSiteUrl,
      sheetsConfigured: isSheetsDbConfigured(),
      adminAuthConfigured: isAdminAuthConfigured(),
      sendEmailViaAppsScript: process.env.SEND_EMAIL_VIA_APPS_SCRIPT !== "false",
      webhookHint: maskedWebhook,
      configFilePath: "src/config/accountConfig.js",
      sheetId: ACCOUNT_CONFIG.defaultSheetId,
      sheetUrl: ACCOUNT_CONFIG.defaultSheetUrl,
      driveRootFolderName: ACCOUNT_CONFIG.driveRootFolderName,
      sheetTabs: ACCOUNT_CONFIG.sheetTabs,
      driveSubfolders: ACCOUNT_CONFIG.driveSubfolders,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
