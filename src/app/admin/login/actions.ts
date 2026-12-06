"use server";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { admins } from "@/db/schema";
import { audit } from "@/lib/audit";
import { createSession, recentFailures, recordLoginAttempt, verifyPassword } from "@/lib/auth";
import { requireSameOrigin } from "@/lib/auth";
import { isEmail } from "@/lib/format";

// A fixed hash keeps unknown-account checks computationally similar.
const DUMMY = "scrypt$16384$8$1$00000000000000000000000000000000$" + "0".repeat(128);

export async function signIn(formData: FormData) {
  let destination = "/admin/login?err=credentials";
  try {
    await requireSameOrigin();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");
    if (!isEmail(email) || password.length < 8 || password.length > 200) redirect(destination);
    if (await recentFailures(email) >= 5) redirect("/admin/login?err=throttled");
    const [admin] = await db.select().from(admins).where(sql`lower(${admins.email}) = ${email}`).limit(1);
    const valid = verifyPassword(password, admin?.passwordHash ?? DUMMY) && Boolean(admin?.isActive);
    await recordLoginAttempt(email, valid);
    if (!valid || !admin) redirect(destination);
    await createSession(admin.id);
    await audit(admin.id, "auth.login", "admin", admin.id, "Administrator signed in");
    destination = "/admin?ok=1";
  } catch (error) {
    if (error instanceof Error && error.message === "CSRF_REJECTED") redirect("/admin/login?err=origin");
    console.error("Sign-in failed:", error instanceof Error ? error.message : "unknown");
  }
  redirect(destination);
}
