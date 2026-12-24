/**
 * Server-only client for the Google Sheets + Google Drive Apps Script backend bridge.
 * No MongoDB, PostgreSQL, Supabase, or Firebase — 100% Google Sheets DB + Drive storage.
 */
export function isSheetsDbConfigured() {
  return Boolean(process.env.GOOGLE_SHEETS_WEBHOOK_URL);
}

export async function callSheetsDb(action, payload = {}, { timeoutMs = 25000 } = {}) {
  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!url) {
    throw new Error("GOOGLE_SHEETS_WEBHOOK_URL is not configured.");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal,
      body: JSON.stringify({
        action,
        ...payload,
        secret: process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || "",
      }),
    });

    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(
        "Google Apps Script returned non-JSON response. Please deploy the latest docs/google-apps-script.js as a Web App (Who has access: Anyone)."
      );
    }

    if (!res.ok || data?.ok === false) {
      throw new Error(data?.error || `Google Sheets action '${action}' failed.`);
    }

    return data;
  } finally {
    clearTimeout(timer);
  }
}
