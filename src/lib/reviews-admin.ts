import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Gate for the staging-only review moderation page (/admin/reviews) and its API.
 *
 * The page and API answer 404 as if they didn't exist unless REVIEWS_ADMIN_ENABLED=1.
 * Set that on the STAGING deployment only - never on production. (Server-side env,
 * read at runtime, deliberately not NEXT_PUBLIC so it can't be baked into a build.)
 *
 * The password is hardcoded below for staging (this file lives on the staging
 * branch only). REVIEWS_ADMIN_PASSWORD, if set, overrides it. Anyone who can read
 * the repo can read this password - rotate it here if that ever matters.
 *
 * Login sets a signed, expiring, httpOnly cookie; nothing is stored server-side.
 * Changing the password invalidates every session.
 */

export const ADMIN_COOKIE = "rv_admin";
const STAGING_ADMIN_PASSWORD = "vhsmo-Ni8gsZXQ6SxB5fSq";
const adminPassword = () => process.env.REVIEWS_ADMIN_PASSWORD || STAGING_ADMIN_PASSWORD;
const SESSION_SECONDS = 8 * 60 * 60;

export const adminEnabled = () => process.env.REVIEWS_ADMIN_ENABLED === "1";

const mac = (value: string) =>
  createHmac("sha256", adminPassword()).update(`reviews-admin:${value}`).digest("hex");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(input: string): boolean {
  // Compare digests so length differences don't leak through timing.
  return safeEqual(mac(`pw:${input}`), mac(`pw:${adminPassword()}`));
}

/** `<expiryUnixSeconds>.<signature>` */
export function newSessionToken(): string {
  const exp = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return `${exp}.${mac(exp)}`;
}

export function validSession(token: string | null | undefined): boolean {
  if (!adminEnabled() || !token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp)) return false;
  if (Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, mac(exp));
}

export const sessionCookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_SECONDS,
};

// Best-effort brute-force brake (per server instance).
const attempts = new Map<string, number[]>();
export function loginThrottled(ip: string): boolean {
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  attempts.set(ip, recent);
  return recent.length > 8;
}
