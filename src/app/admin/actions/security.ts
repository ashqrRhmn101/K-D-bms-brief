"use server";
import { and, eq, isNull, ne } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { admins, sessions } from "@/db/schema";
import { requireText, runAdminAction, validUuid } from "@/lib/actions-util";
import { audit } from "@/lib/audit";
import { changeAdminPassword, guardAction, signOut, verifyPassword } from "@/lib/auth";

export async function updateOwnProfile(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const name = requireText(formData.get("name"), 120);
    await db.update(admins).set({ name }).where(eq(admins.id, session.admin.id));
    await audit(session.admin.id, "admin.profile", "admin", session.admin.id, "Updated own display name");
  }, "/admin/settings");
}

export async function revokeOwnSession(formData: FormData) {
  let target = "/admin/settings?err=1";
  try {
    const session = await guardAction(formData);
    const id = validUuid(formData.get("id"));
    if (!id) throw new Error("Invalid session");
    await db.update(sessions).set({ revokedAt: new Date() }).where(and(eq(sessions.id, id), eq(sessions.adminId, session.admin.id), ne(sessions.id, session.sessionId)));
    await audit(session.admin.id, "session.revoke", "session", id, "Revoked another administrator session");
    target = "/admin/settings?ok=1";
  } catch (error) {
    console.error("Session revocation failed", error instanceof Error ? error.message : "unknown");
  }
  redirect(target);
}

export async function revokeAllOtherSessions(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    await db.update(sessions).set({ revokedAt: new Date() }).where(and(eq(sessions.adminId, session.admin.id), isNull(sessions.revokedAt), ne(sessions.id, session.sessionId)));
    await audit(session.admin.id, "session.revoke_all", "session", null, "Revoked all other sessions");
  }, "/admin/settings");
}

export async function updatePassword(formData: FormData) {
  let target = "/admin/settings?err=password";
  try {
    const session = await guardAction(formData);
    const current = String(formData.get("currentPassword") ?? "");
    const next = String(formData.get("newPassword") ?? "");
    const confirm = String(formData.get("confirmPassword") ?? "");
    if (next !== confirm) { target = "/admin/settings?err=password_mismatch"; throw new Error("Password mismatch"); }
    if (next.length < 12 || next.length > 200 || !/[a-z]/.test(next) || !/[A-Z]/.test(next) || !/\d/.test(next) || !/[^A-Za-z0-9]/.test(next)) { target = "/admin/settings?err=password_weak"; throw new Error("Password weak"); }
    const [admin] = await db.select({ passwordHash: admins.passwordHash }).from(admins).where(eq(admins.id, session.admin.id));
    if (!admin || !verifyPassword(current, admin.passwordHash)) { target = "/admin/settings?err=password_wrong"; throw new Error("Current password incorrect"); }
    await changeAdminPassword(session.admin.id, next);
    await audit(session.admin.id, "admin.password", "admin", session.admin.id, "Changed password and revoked all sessions");
    await signOut();
    target = "/admin/login?ok=password";
  } catch (error) {
    console.error("Password change failed", error instanceof Error ? error.message : "unknown");
  }
  redirect(target);
}
