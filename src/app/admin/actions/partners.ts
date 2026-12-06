"use server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { partners } from "@/db/schema";
import { requireText, runAdminAction, validUuid } from "@/lib/actions-util";
import { audit } from "@/lib/audit";
import { cleanText, isEmail } from "@/lib/format";

export async function savePartner(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const name = requireText(formData.get("name"), 160);
    const email = cleanText(formData.get("email"), 180);
    if (email && !isEmail(email)) throw new Error("Invalid email");
    const status = String(formData.get("status") ?? "active");
    if (!["active", "inactive"].includes(status)) throw new Error("Invalid status");
    const values = { name, phone: cleanText(formData.get("phone"), 40) || null, email: email || null, address: cleanText(formData.get("address"), 400) || null, notes: cleanText(formData.get("notes"), 1000) || null, status, updatedAt: new Date() };
    if (id) await db.update(partners).set(values).where(eq(partners.id, id)); else await db.insert(partners).values(values);
    await audit(session.admin.id, id ? "partner.update" : "partner.create", "partner", id, `Saved partner ${name}`);
  }, "/admin/partners");
}
