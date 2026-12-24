import crypto from "crypto";
import { NextResponse } from "next/server";
import { ACCOUNT_CONFIG } from "@/config/accountConfig";
import { callSheetsDb, isSheetsDbConfigured } from "@/lib/sheetsDb";

export const SESSION_COOKIE_NAME = "ksa_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret() {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.GOOGLE_SHEETS_WEBHOOK_URL ||
    "ksa-dev-fallback-secret-change-in-production"
  );
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), Buffer.from(salt, "hex"), 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verifyPasswordAgainstStored(plainPassword, storedValue) {
  const pwd = String(plainPassword || "");
  const stored = String(storedValue || "").trim();
  if (!pwd || !stored) return false;

  if (stored.startsWith("scrypt:")) {
    const [, saltHex, storedHashHex] = stored.split(":");
    if (!saltHex || !storedHashHex) return false;
    const derived = crypto.scryptSync(pwd, Buffer.from(saltHex, "hex"), 64).toString("hex");
    return safeEqual(derived, storedHashHex);
  }

  // Allows the owner to type a new password directly in the private Google Sheet tab
  return safeEqual(pwd, stored);
}

export function isAdminAuthConfigured() {
  return isSheetsDbConfigured() || Boolean(process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD_HASH);
}

export function getConfiguredAdminEmail() {
  return (process.env.ADMIN_EMAIL || ACCOUNT_CONFIG.defaultEmail).trim().toLowerCase();
}

/**
 * Fetches active Super Admin credentials & notification email directly from
 * Google Sheets (`Admin_Credentials` tab) so email & password can be changed
 * live inside the Sheet with ZERO Vercel env edits or redeploys.
 */
export async function getSheetAuthConfig() {
  if (!isSheetsDbConfigured()) {
    return {
      source: "env",
      adminEmail: getConfiguredAdminEmail(),
      adminPassword: process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD || "",
      recipientEmail: (process.env.CONTACT_RECIPIENT_EMAIL || ACCOUNT_CONFIG.defaultEmail).trim(),
    };
  }

  try {
    const res = await callSheetsDb("getAdminAuth");
    return {
      source: "google-sheets",
      adminEmail: String(res?.adminEmail || ACCOUNT_CONFIG.defaultEmail).trim().toLowerCase(),
      adminPassword: String(res?.adminPassword || "").trim(),
      recipientEmail: String(res?.recipientEmail || res?.adminEmail || ACCOUNT_CONFIG.defaultEmail).trim(),
    };
  } catch (err) {
    throw new Error(
      `Could not read Admin_Credentials tab from Google Sheets: ${err.message}. Make sure docs/google-apps-script.js is deployed as New version.`
    );
  }
}

export async function verifyAdminCredentials(email, password) {
  const cfg = await getSheetAuthConfig();
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!safeEqual(normalizedEmail, cfg.adminEmail)) {
    return { valid: false, adminEmail: cfg.adminEmail };
  }
  const ok = verifyPasswordAgainstStored(password, cfg.adminPassword);
  return { valid: ok, adminEmail: cfg.adminEmail, recipientEmail: cfg.recipientEmail };
}

function signPayload(base64Payload) {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(base64Payload)
    .digest("base64url");
}

export function createSessionToken(email) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    email,
    role: "super_admin",
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = signPayload(encoded);
  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp < now) return null;
    if (!payload.email) return null;
    return payload;
  } catch {
    return null;
  }
}

export function getSessionFromRequest(request) {
  const cookie = request.cookies?.get?.(SESSION_COOKIE_NAME)?.value;
  if (cookie) {
    const verified = verifySessionToken(cookie);
    if (verified) return verified;
  }
  return null;
}

export function requireSuperAdmin(request) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { ok: false, error: "Unauthorized: please sign in as Super Admin." },
        { status: 401 }
      ),
    };
  }
  return { session, errorResponse: null };
}

export function setSessionCookie(response, token) {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(response) {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
