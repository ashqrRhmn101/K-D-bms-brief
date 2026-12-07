"use server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, publicUpdates, siteSettings } from "@/db/schema";
import { ActionError, checkbox, requireText, runAdminAction, validUuid } from "@/lib/actions-util";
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
      if (!existing) throw new ActionError("not_found");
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
    if (!id) throw new ActionError("invalid_input");
    const [row] = await db.update(publicUpdates).set({ isPublic: publish, publishedAt: publish ? new Date() : null }).where(eq(publicUpdates.id, id)).returning({ title: publicUpdates.titleEn });
    if (!row) throw new ActionError("not_found");
    await audit(session.admin.id, publish ? "update.publish" : "update.unpublish", "public_update", id, `${publish ? "Published" : "Unpublished"} ${row.title}`);
  }, "/admin/content");
}

export async function deleteUpdate(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    if (!id) throw new ActionError("invalid_input");
    const [row] = await db.delete(publicUpdates).where(eq(publicUpdates.id, id)).returning({ title: publicUpdates.titleEn });
    if (row) await audit(session.admin.id, "update.delete", "public_update", id, `Deleted update: ${row.title}`);
  }, "/admin/content");
}

export async function setCategoryVisibility(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const publish = formData.get("publish") === "true";
    if (!id) throw new ActionError("invalid_input");
    const [row] = await db.update(categories).set({ isPublic: publish }).where(eq(categories.id, id)).returning({ code: categories.code, nameEn: categories.nameEn });
    if (!row) throw new ActionError("not_found");
    await audit(session.admin.id, publish ? "category.publish" : "category.hide", "project_category", id, `${publish ? "Enabled" : "Hid"} public category ${row.nameEn}`, { code: row.code });
  }, "/admin/content");
}

export async function savePublicSettings(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const email = cleanText(formData.get("publicContactEmail"), 180);
    if (email && !isEmail(email)) throw new ActionError("invalid_email");
    const phone = cleanText(formData.get("publicContactPhone"), 40);
    const value = {
      publicProjects: checkbox(formData, "publicProjects"),
      publicUpdates: checkbox(formData, "publicUpdates"),
      publicSocial: checkbox(formData, "publicSocial"),
      publicResellerStats: checkbox(formData, "publicResellerStats"),
      publicContact: checkbox(formData, "publicContact"),
      publicApproach: checkbox(formData, "publicApproach"),
      publicPlanning: checkbox(formData, "publicPlanning"),
      publicContactEmail: email,
      publicContactPhone: phone,
    };
    await db.insert(siteSettings).values({ key: SETTINGS_KEY, value }).onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
    await audit(session.admin.id, "settings.public", "site_settings", SETTINGS_KEY, "Updated public visibility settings", value);
  }, "/admin/content");
}
