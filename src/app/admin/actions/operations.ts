"use server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { resellers, resellerOrders, socialPages } from "@/db/schema";
import { ActionError, checkbox, requireText, runAdminAction, validDate, validUuid } from "@/lib/actions-util";
import { audit } from "@/lib/audit";
import { cleanAmount, cleanNonNegativeAmount, cleanText, safeUrl } from "@/lib/format";

export async function saveSocialPage(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const platform = requireText(formData.get("platform"), 60);
    const pageName = requireText(formData.get("pageName"), 160);
    const url = safeUrl(formData.get("url"), true);
    if (!url) throw new ActionError("invalid_url");
    const followersRaw = String(formData.get("followers") ?? "").trim();
    const parsed = followersRaw ? Number(followersRaw) : null;
    if (followersRaw && (!Number.isFinite(parsed) || (parsed ?? 0) < 0)) throw new ActionError("invalid_amount");
    const followers = parsed !== null ? Math.min(2_000_000_000, Math.floor(parsed)) : null;
    const values = {
      platform, pageName, url,
      category: cleanText(formData.get("category"), 60) || null,
      followers,
      metricsAsOf: validDate(formData.get("metricsAsOf")),
      isPublic: checkbox(formData, "isPublic"),
      status: formData.get("status") === "inactive" ? "inactive" : "active",
    };
    if (id) await db.update(socialPages).set(values).where(eq(socialPages.id, id));
    else await db.insert(socialPages).values(values);
    await audit(session.admin.id, id ? "social.update" : "social.create", "social_page", id, `Saved social page ${pageName}`, { public: values.isPublic });
  }, "/admin/operations");
}

export async function setSocialVisibility(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const publish = formData.get("publish") === "true";
    if (!id) throw new ActionError("invalid_input");
    const [row] = await db.update(socialPages).set({ isPublic: publish }).where(eq(socialPages.id, id)).returning({ pageName: socialPages.pageName });
    if (!row) throw new ActionError("not_found");
    await audit(session.admin.id, publish ? "social.publish" : "social.unpublish", "social_page", id, `${publish ? "Published" : "Hid"} social page ${row.pageName}`);
  }, "/admin/operations");
}

export async function saveReseller(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const name = requireText(formData.get("name"), 160);
    const values = {
      name,
      shopName: cleanText(formData.get("shopName"), 160) || null,
      phone: cleanText(formData.get("phone"), 40) || null,
      address: cleanText(formData.get("address"), 400) || null,
      district: cleanText(formData.get("district"), 80) || null,
      joinedOn: validDate(formData.get("joinedOn")),
      notes: cleanText(formData.get("notes"), 1000) || null,
      status: formData.get("status") === "inactive" ? "inactive" : "active",
    };
    if (id) await db.update(resellers).set(values).where(eq(resellers.id, id));
    else await db.insert(resellers).values(values);
    await audit(session.admin.id, id ? "reseller.update" : "reseller.create", "reseller", id, `Saved reseller ${name}`);
  }, "/admin/operations");
}

export async function addResellerOrder(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const resellerId = validUuid(formData.get("resellerId"));
    const total = cleanAmount(formData.get("total"));
    const rawPaid = String(formData.get("paid") ?? "").trim();
    const paid = rawPaid ? cleanNonNegativeAmount(rawPaid) : "0.00";
    const orderedOn = validDate(formData.get("orderedOn"));
    if (!resellerId || !orderedOn) throw new ActionError("invalid_input");
    if (!total || paid === null) throw new ActionError("invalid_amount");
    if (Number(paid) > Number(total)) throw new ActionError("paid_exceeds_total");
    const [row] = await db.insert(resellerOrders).values({
      resellerId, total, paid, orderedOn,
      status: Number(paid) === Number(total) ? "paid" : "open",
    }).returning({ id: resellerOrders.id });
    await audit(session.admin.id, "reseller.order", "reseller_order", row?.id ?? null, `Recorded reseller order ${total} BDT (paid ${paid})`);
  }, "/admin/operations");
}

export async function recordResellerPayment(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const payment = cleanAmount(formData.get("amount"));
    if (!id) throw new ActionError("invalid_input");
    if (!payment) throw new ActionError("invalid_amount");
    const [existing] = await db.select().from(resellerOrders).where(eq(resellerOrders.id, id)).limit(1);
    if (!existing || existing.status === "cancelled") throw new ActionError("not_found");
    const nextPaid = Number(existing.paid) + Number(payment);
    if (nextPaid > Number(existing.total) + 0.001) throw new ActionError("paid_exceeds_total");
    const clamped = Math.min(nextPaid, Number(existing.total)).toFixed(2);
    await db.update(resellerOrders).set({
      paid: clamped,
      status: Number(clamped) >= Number(existing.total) ? "paid" : "open",
    }).where(eq(resellerOrders.id, id));
    await audit(session.admin.id, "reseller.payment", "reseller_order", id, `Recorded payment ${payment} BDT (total paid ${clamped})`);
  }, "/admin/operations");
}
