import crypto from "crypto";
import { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "ksa_admin_session";
const DEFAULT_ADMIN_EMAIL = "tyrion.mastermind@gmail.com";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret() {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.GOOGLE_SHEETS_WEBHOOK_URL ||
    "ksa-dev-fallback-secret-change-in-production"
  );
}

export function getConfiguredAdminEmail() {
  return (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
}

export function isAdminAuthConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD_HASH);
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies Super Admin credentials strictly server-side using constant-time comparison.
 * Supports either:
 *   - ADMIN_PASSWORD_HASH (format: scrypt:<saltHex>:<hashHex>) [recommended]
 *   - ADMIN_PASSWORD      (plain env var on Vercel, compared via timingSafeEqual)
 */
export function verifyAdminCredentials(email, password) {
  const expectedEmail = getConfiguredAdminEmail();
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!safeEqual(normalizedEmail, expectedEmail)) return false;

  const pwd = String(password || "");
  if (!pwd) return false;

  const hashEnv = process.env.ADMIN_PASSWORD_HASH;
  if (hashEnv && hashEnv.startsWith("scrypt:")) {
    const [, saltHex, storedHashHex] = hashEnv.split(":");
    if (!saltHex || !storedHashHex) return false;
    const derived = crypto.scryptSync(pwd, Buffer.from(saltHex, "hex"), 64).toString("hex");
    return safeEqual(derived, storedHashHex);
  }

  const plainEnv = process.env.ADMIN_PASSWORD;
  if (plainEnv) {
    return safeEqual(pwd, plainEnv);
  }

  return false;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), Buffer.from(salt, "hex"), 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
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
