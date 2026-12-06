import "server-only";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { admins, loginAttempts, sessions } from "@/db/schema";

export const SESSION_COOKIE = "kd_admin_session";
const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 };

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters");
  return value;
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password + secret(), salt, SCRYPT.keylen, SCRYPT).toString("hex");
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [scheme, n, r, p, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const candidate = scryptSync(password + secret(), salt, hash.length / 2, { N: Number(n), r: Number(r), p: Number(p) });
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

export const tokenHash = (value: string) => createHash("sha256").update(value + secret()).digest("hex");
export const privacyHash = (value: string) => createHash("sha256").update(value.toLowerCase().trim() + secret()).digest("hex");

async function requestMeta() {
  const store = await headers();
  const forwarded = store.get("x-forwarded-for")?.split(",")[0]?.trim() ?? store.get("x-real-ip") ?? "local";
  return { ipHash: privacyHash(forwarded), userAgent: (store.get("user-agent") ?? "").slice(0, 250) };
}

export async function activeAdminCount() {
  const [row] = await db.select({ count: sql<number>`count(*)::int` }).from(admins).where(eq(admins.isActive, true));
  return row?.count ?? 0;
}

export async function recentFailures(email: string) {
  const { ipHash } = await requestMeta();
  const [row] = await db.select({ count: sql<number>`count(*)::int` }).from(loginAttempts)
    .where(and(eq(loginAttempts.emailHash, privacyHash(email)), eq(loginAttempts.ipHash, ipHash), eq(loginAttempts.succeeded, false), gt(loginAttempts.createdAt, sql`now() - interval '15 minutes'`)));
  return row?.count ?? 0;
}

export async function recordLoginAttempt(email: string, succeeded: boolean) {
  const { ipHash } = await requestMeta();
  await db.insert(loginAttempts).values({ emailHash: privacyHash(email), ipHash, succeeded });
}

const sessionHours = () => {
  const parsed = Number(process.env.SESSION_HOURS ?? "8");
  return Number.isFinite(parsed) && parsed >= 1 && parsed <= 72 ? parsed : 8;
};

export async function createSession(adminId: string) {
  const token = randomBytes(32).toString("hex");
  const csrfToken = randomBytes(24).toString("hex");
  const meta = await requestMeta();
  const expiresAt = new Date(Date.now() + sessionHours() * 60 * 60 * 1000);
  await db.insert(sessions).values({ adminId, tokenHash: tokenHash(token), csrfToken, ...meta, expiresAt });
  await db.update(admins).set({ lastLoginAt: new Date() }).where(eq(admins.id, adminId));
  await db.delete(sessions).where(sql`${sessions.expiresAt} < now() - interval '7 days'`);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", expires: expiresAt,
  });
}

export type AdminIdentity = { id: string; email: string; name: string; role: "owner" };

export const getSession = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const [row] = await db.select({
    sessionId: sessions.id, csrfToken: sessions.csrfToken, expiresAt: sessions.expiresAt,
    id: admins.id, email: admins.email, name: admins.name, role: admins.role, isActive: admins.isActive,
  }).from(sessions).innerJoin(admins, eq(sessions.adminId, admins.id))
    .where(and(eq(sessions.tokenHash, tokenHash(token)), isNull(sessions.revokedAt), gt(sessions.expiresAt, new Date()))).limit(1);
  if (!row || !row.isActive || row.role !== "owner") return null;
  return { sessionId: row.sessionId, csrfToken: row.csrfToken, admin: { id: row.id, email: row.email, name: row.name, role: "owner" as const } };
});

export async function requireAdmin() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function signOut() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) await db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.tokenHash, tokenHash(token)));
  (await cookies()).delete(SESSION_COOKIE);
}

export async function revokeSession(sessionId: string, adminId: string) {
  await db.update(sessions).set({ revokedAt: new Date() }).where(and(eq(sessions.id, sessionId), eq(sessions.adminId, adminId)));
}

export function assertCsrf(session: { csrfToken: string }, formData: FormData) {
  const supplied = String(formData.get("_csrf") ?? "");
  const a = Buffer.from(supplied);
  const b = Buffer.from(session.csrfToken);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error("CSRF_REJECTED");
}

export async function requireSameOrigin() {
  const store = await headers();
  const site = store.get("sec-fetch-site");
  if (site && site !== "same-origin") throw new Error("CSRF_REJECTED");
  const origin = store.get("origin");
  const host = store.get("host");
  if (origin && host && new URL(origin).host !== host) throw new Error("CSRF_REJECTED");
}

export async function guardAction(formData: FormData) {
  await requireSameOrigin();
  const session = await requireAdmin();
  assertCsrf(session, formData);
  return session;
}

export async function changeAdminPassword(adminId: string, password: string) {
  await db.update(admins).set({ passwordHash: hashPassword(password), passwordChangedAt: new Date() }).where(eq(admins.id, adminId));
  await db.update(sessions).set({ revokedAt: new Date() }).where(and(eq(sessions.adminId, adminId), isNull(sessions.revokedAt)));
}
