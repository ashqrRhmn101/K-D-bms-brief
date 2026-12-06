"use server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { resellers, resellerOrders, socialPages } from "@/db/schema";
import { checkbox, requireText, runAdminAction, validDate, validUuid } from "@/lib/actions-util";
import { audit } from "@/lib/audit";
import { cleanAmount, cleanText, safeUrl } from "@/lib/format";

export async function saveSocialPage(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const platform = requireText(formData.get("platform"), 60);
    const pageName = requireText(formData.get("pageName"), 160);
    const url = safeUrl(formData.get("url"));
    if (!url || !url.startsWith("https://")) throw new Error("A secure https URL is required");
    const followersRaw = String(formData.get("followers") ?? "").trim();
    const followers = followersRaw ? Math.max(0, Math.min(2_000_000_000, Math.floor(Number(followersRaw)))) : null;
    if (followersRaw && !Number.isFinite(followers)) throw new Error("Invalid follower count");
    const values = { platform, pageName, url, category: cleanText(formData.get("category"), 60) || null, followers, metricsAsOf: validDate(formData.get("metricsAsOf")), isPublic: checkbox(formData, "isPublic"), status: formData.get("status") === "inactive" ? "inactive" : "active" };
    if (id) await db.update(socialPages).set(values).where(eq(socialPages.id, id)); else await db.insert(socialPages).values(values);
    await audit(session.admin.id, id ? "social.update" : "social.create", "social_page", id, `Saved social page ${pageName}`, { public: values.isPublic });
  }, "/admin/operations");
}

export async function saveReseller(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const name = requireText(formData.get("name"), 160);
    const values = { name, shopName: cleanText(formData.get("shopName"), 160) || null, phone: cleanText(formData.get("phone"), 40) || null, address: cleanText(formData.get("address"), 400) || null, district: cleanText(formData.get("district"), 80) || null, joinedOn: validDate(formData.get("joinedOn")), notes: cleanText(formData.get("notes"), 1000) || null, status: formData.get("status") === "inactive" ? "inactive" : "active" };
    if (id) await db.update(resellers).set(values).where(eq(resellers.id, id)); else await db.insert(resellers).values(values);
    await audit(session.admin.id, id ? "reseller.update" : "reseller.create", "reseller", id, `Saved reseller ${name}`);
  }, "/admin/operations");
}

export async function addResellerOrder(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const resellerId = validUuid(formData.get("resellerId"));
    const total = cleanAmount(formData.get("total"));
    const paid = cleanAmount(formData.get("paid"));
    const orderedOn = validDate(formData.get("orderedOn"));
    if (!resellerId || !total || !orderedOn) throw new Error("Reseller, total and date are required");
    if (paid && Number(paid) > Number(total)) throw new Error("Paid cannot exceed the order total");
    const [row] = await db.insert(resellerOrders).values({ resellerId, total, paid: paid ?? "0", orderedOn, status: paid && paid === total ? "paid" : "open" }).returning({ id: resellerOrders.id });
    await audit(session.admin.id, "reseller.order", "reseller_order", row?.id ?? null, `Recorded reseller order ${total} BDT`);
  }, "/admin/operations");
}
