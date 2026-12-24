/**
 * SINGLE SOURCE OF TRUTH — Account, Google Sheet, Drive & Migration Config
 * ---------------------------------------------------------------------------
 * All default email/account references live ONLY here (server env vars always
 * override these defaults on Vercel without editing code).
 *
 * To move to a new Gmail account later:
 *   1. Follow the checklist in Admin Portal -> "Account & Switch Guide" (/admin/account-migration)
 *   2. Or update the env vars in Vercel (no code changes needed!)
 *   3. Optionally update `defaultEmail` & `defaultSheetId` below if changing defaults in Git.
 */

export const ACCOUNT_CONFIG = {
  // Default personal Gmail account currently owning Sheet, Drive, Apps Script & email alerts
  defaultEmail: "tyrion.mastermind@gmail.com",

  // Current Google Spreadsheet (primary database — all 8 tabs)
  defaultSheetId: "1zf-EtU1npDkT_Ljeco9U3jX3CLv-sCtp9Hs8sXtQb4A",
  defaultSheetUrl:
    "https://docs.google.com/spreadsheets/d/1zf-EtU1npDkT_Ljeco9U3jX3CLv-sCtp9Hs8sXtQb4A/edit",

  // Google Drive root folder created/used by Apps Script
  driveRootFolderName: "Krishna Sports Academy - Submissions",

  // Primary production site URL
  defaultSiteUrl: "https://krishnasportsacadamy.vercel.app",

  // All Google Sheet tabs used by the backend
  sheetTabs: [
    "Contact Inquiries",
    "Karate",
    "Taekwondo",
    "Both (Dual Track)",
    "CMS_Data",
    "Theme_Config",
    "Activity_Log",
    "Admin_Profile",
    "Admin_Credentials",
    "Admin_Users",
  ],

  // All Drive subfolders under driveRootFolderName
  driveSubfolders: [
    "Contact Inquiries",
    "Karate",
    "Taekwondo",
    "Both (Dual Track)",
    "Website Assets",
  ],
};

export function getServerAccountEmail() {
  return (
    process.env.CONTACT_RECIPIENT_EMAIL ||
    process.env.ADMIN_EMAIL ||
    ACCOUNT_CONFIG.defaultEmail
  ).trim();
}

export function getServerAdminEmail() {
  return (process.env.ADMIN_EMAIL || ACCOUNT_CONFIG.defaultEmail)
    .trim()
    .toLowerCase();
}
