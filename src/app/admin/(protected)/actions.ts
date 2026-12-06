"use server";
import { redirect } from "next/navigation";
import { audit } from "@/lib/audit";
import { guardAction, signOut } from "@/lib/auth";

export async function endSession(formData: FormData) {
  let target = "/admin/login";
  try {
    const session = await guardAction(formData);
    await audit(session.admin.id, "auth.logout", "admin", session.admin.id, "Administrator signed out");
    await signOut();
  } catch {
    target = "/admin?err=1";
  }
  redirect(target);
}
