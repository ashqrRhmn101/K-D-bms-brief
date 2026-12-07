"use server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contacts, visits } from "@/db/schema";
import { ActionError, requireText, runAdminAction, validDate, validDateTime, validUuid } from "@/lib/actions-util";
import { audit } from "@/lib/audit";
import { cleanText, isEmail, safeUrl } from "@/lib/format";

export async function saveVisit(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const title = requireText(formData.get("title"), 160);
    const visitDate = validDateTime(formData.get("visitDate"));
    if (!visitDate) throw new ActionError("invalid_input");
    const status = String(formData.get("status") ?? "planned");
    if (!["planned", "completed", "cancelled"].includes(status)) throw new ActionError("invalid_input");
    const rawMaps = String(formData.get("mapsUrl") ?? "").trim();
    const mapsUrl = rawMaps ? safeUrl(rawMaps, true) : null;
    if (rawMaps && !mapsUrl) throw new ActionError("invalid_url");
    const values = {
      title, visitDate, status,
      contactId: validUuid(formData.get("contactId")),
      projectId: validUuid(formData.get("projectId")),
      location: cleanText(formData.get("location"), 240) || null,
      mapsUrl,
      purpose: cleanText(formData.get("purpose"), 1000) || null,
      notes: cleanText(formData.get("notes"), 3000) || null,
      decision: cleanText(formData.get("decision"), 1000) || null,
      followUpDate: validDate(formData.get("followUpDate")),
      updatedAt: new Date(),
    };
    if (id) await db.update(visits).set(values).where(eq(visits.id, id));
    else await db.insert(visits).values(values);
    if (values.contactId && (status === "completed" || values.followUpDate)) {
      await db.update(contacts).set({
        ...(status === "completed" ? { lastContactAt: visitDate } : {}),
        ...(values.followUpDate ? { nextFollowUp: values.followUpDate } : {}),
        updatedAt: new Date(),
      }).where(eq(contacts.id, values.contactId));
    }
    await audit(session.admin.id, id ? "visit.update" : "visit.create", "visit", id, `Saved visit: ${title}`, { status, followUp: values.followUpDate });
  }, "/admin/visits");
}

export async function setVisitStatus(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const status = String(formData.get("status"));
    if (!id || !["planned", "completed", "cancelled"].includes(status)) throw new ActionError("invalid_input");
    const [row] = await db.update(visits).set({ status, updatedAt: new Date() }).where(eq(visits.id, id)).returning({ title: visits.title, contactId: visits.contactId });
    if (!row) throw new ActionError("not_found");
    if (row.contactId && status === "completed") await db.update(contacts).set({ lastContactAt: new Date(), updatedAt: new Date() }).where(eq(contacts.id, row.contactId));
    await audit(session.admin.id, `visit.${status}`, "visit", id, `Visit ${status}: ${row.title}`);
  }, "/admin/visits");
}

export async function saveContact(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const name = requireText(formData.get("name"), 160);
    const email = cleanText(formData.get("email"), 180);
    if (email && !isEmail(email)) throw new ActionError("invalid_email");
    const rawCard = String(formData.get("visitingCardUrl") ?? "").trim();
    const visitingCardUrl = rawCard ? safeUrl(rawCard, true) : null;
    if (rawCard && !visitingCardUrl) throw new ActionError("invalid_url");
    const rawMaps = String(formData.get("mapsUrl") ?? "").trim();
    const mapsUrl = rawMaps ? safeUrl(rawMaps, true) : null;
    if (rawMaps && !mapsUrl) throw new ActionError("invalid_url");
    const values = {
      name,
      businessName: cleanText(formData.get("businessName"), 160) || null,
      phone: cleanText(formData.get("phone"), 40) || null,
      whatsapp: cleanText(formData.get("whatsapp"), 40) || null,
      email: email || null,
      address: cleanText(formData.get("address"), 400) || null,
      district: cleanText(formData.get("district"), 80) || null,
      category: cleanText(formData.get("category"), 80) || null,
      mapsUrl,
      visitingCardUrl,
      notes: cleanText(formData.get("notes"), 2000) || null,
      nextFollowUp: validDate(formData.get("nextFollowUp")),
      updatedAt: new Date(),
    };
    if (id) await db.update(contacts).set(values).where(eq(contacts.id, id));
    else await db.insert(contacts).values(values);
    await audit(session.admin.id, id ? "contact.update" : "contact.create", "contact", id, `Saved contact ${name}`);
  }, "/admin/contacts");
}

export async function deleteContact(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    if (!id) throw new ActionError("invalid_input");
    const [row] = await db.delete(contacts).where(eq(contacts.id, id)).returning({ name: contacts.name });
    if (row) await audit(session.admin.id, "contact.delete", "contact", id, `Deleted contact ${row.name}`);
  }, "/admin/contacts");
}
