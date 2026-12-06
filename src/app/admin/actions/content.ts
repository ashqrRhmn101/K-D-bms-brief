"use server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { publicUpdates, siteSettings } from "@/db/schema";
import { checkbox, requireText, runAdminAction, validUuid } from "@/lib/actions-util";
import { audit } from "@/lib/audit";
import { cleanText, isEmail } from "@/lib/format";
import { SETTINGS_KEY } from "@/lib/settings";

export async function saveUpdate(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const titleEn = requireText(formData.get("titleEn"), 200);
    const contentEn = requireText(formData.get("contentEn"), 6000);
    const publish = checkbox(formData, "isPublic");
    const values = {
      projectId: validUuid(formData.get("projectId")),
      titleEn, titleBn: cleanText(formData.get("titleBn"), 200) || null,
      contentEn, contentBn: cleanText(formData.get("contentBn"), 6000) || null,
      isPublic: publish,
    };
    if (id) {
      const [existing] = await db.select({ publishedAt: publicUpdates.publishedAt }).from(publicUpdates).where(eq(publicUpdates.id, id));
      if (!existing) throw new Error("Update not found");
      await db.update(publicUpdates).set({ ...values, publishedAt: publish ? existing.publishedAt ?? new Date() : null }).where(eq(publicUpdates.id, id));
    } else {
      await db.insert(publicUpdates).values({ ...values, publishedAt: publish ? new Date() : null });
    }
    await audit(session.admin.id, id ? "update.update" : "update.create", "public_update", id, `Saved public update ${titleEn}`, { published: publish });
  }, "/admin/content");
}

export async function setUpdateVisibility(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const publish = formData.get("publish") === "true";
    if (!id) throw new Error("Invalid update");
    const [row] = await db.update(publicUpdates).set({ isPublic: publish, publishedAt: publish ? new Date() : null }).where(eq(publicUpdates.id, id)).returning({ title: publicUpdates.titleEn });
    if (!row) throw new Error("Update not found");
    await audit(session.admin.id, publish ? "update.publish" : "update.unpublish", "public_update", id, `${publish ? "Published" : "Unpublished"} ${row.title}`);
  }, "/admin/content");
}

export async function savePublicSettings(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const email = cleanText(formData.get("publicContactEmail"), 180);
    if (email && !isEmail(email)) throw new Error("Invalid public contact email");
    const phone = cleanText(formData.get("publicContactPhone"), 40);
    const value = {
      publicProjects: checkbox(formData, "publicProjects"),
      publicUpdates: checkbox(formData, "publicUpdates"),
      publicSocial: checkbox(formData, "publicSocial"),
      publicResellerStats: checkbox(formData, "publicResellerStats"),
      publicContact: checkbox(formData, "publicContact"),
      publicContactEmail: email,
      publicContactPhone: phone,
    };
    await db.insert(siteSettings).values({ key: SETTINGS_KEY, value }).onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
    await audit(session.admin.id, "settings.public", "site_settings", SETTINGS_KEY, "Updated public visibility settings", value);
  }, "/admin/content");
}
