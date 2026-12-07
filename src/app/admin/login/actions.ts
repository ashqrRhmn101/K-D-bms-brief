"use server";
import { redirect } from "next/navigation";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { admins } from "@/db/schema";
import { safeReturn } from "@/lib/actions-util";
import { audit } from "@/lib/audit";
import { createSession, isAuthConfigured, recentFailures, recordLoginAttempt, requireSameOrigin, verifyPassword } from "@/lib/auth";
import { isEmail } from "@/lib/format";

// Fixed dummy hash keeps timing similar for unknown accounts.
const DUMMY = "scrypt$16384$8$1$00000000000000000000000000000000$" + "0".repeat(128);

export async function signIn(formData: FormData) {
  let destination = "/admin/login?err=credentials";
  try {
    if (!isAuthConfigured()) {
      destination = "/admin/login?err=config";
    } else {
      await requireSameOrigin();
      const email = String(formData.get("email") ?? "").trim().toLowerCase();
      const password = String(formData.get("password") ?? "");
      const next = safeReturn(formData.get("next"), "/admin");
      if (isEmail(email) && password.length >= 8 && password.length <= 200) {
        if ((await recentFailures(email)) >= 5) {
          destination = "/admin/login?err=throttled";
        } else {
          const [admin] = await db.select().from(admins).where(sql`lower(${admins.email}) = ${email}`).limit(1);
          const valid = verifyPassword(password, admin?.passwordHash ?? DUMMY) && Boolean(admin?.isActive);
          await recordLoginAttempt(email, valid);
          if (valid && admin) {
            await createSession(admin.id);
            await audit(admin.id, "auth.login", "admin", admin.id, "Administrator signed in");
            destination = `${next}${next.includes("?") ? "&" : "?"}ok=login`;
          }
        }
      }
    }
  } catch (error) {
    if (error instanceof Error && error.message === "CSRF_REJECTED") {
      destination = "/admin/login?err=origin";
    } else {
      console.error("Sign-in failed:", error instanceof Error ? error.message : "unknown");
    }
  }
  redirect(destination);
}
