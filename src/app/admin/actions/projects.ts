"use server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { investments, projectPartners, projects, transactions } from "@/db/schema";
import { audit } from "@/lib/audit";
import { runAdminAction, checkbox, optionalPercent, validDate, validUuid, requireText } from "@/lib/actions-util";
import { cleanAmount, cleanText } from "@/lib/format";

export async function saveProject(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const code = requireText(formData.get("code"), 40).toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{1,39}$/.test(code)) throw new Error("Invalid project code");
    const name = requireText(formData.get("name"), 160);
    const categoryId = validUuid(formData.get("categoryId"));
    if (!categoryId) throw new Error("Category required");
    const status = String(formData.get("status") ?? "planned");
    if (!["planned", "active", "on_hold", "completed", "archived"].includes(status)) throw new Error("Invalid status");
    const budget = formData.get("budget") ? cleanAmount(formData.get("budget")) : null;
    if (formData.get("budget") && !budget) throw new Error("Invalid budget");
    const shouldPublish = checkbox(formData, "isPublic") && status === "active";
    const values = {
      code, name, nameBn: cleanText(formData.get("nameBn"), 160) || null,
      categoryId, description: cleanText(formData.get("description"), 4000) || null,
      descriptionBn: cleanText(formData.get("descriptionBn"), 4000) || null,
      location: cleanText(formData.get("location"), 240) || null,
      publicLocation: cleanText(formData.get("publicLocation"), 160) || null,
      status, startDate: validDate(formData.get("startDate")), budget, isPublic: shouldPublish,
      updatedAt: new Date(),
    };
    if (id) {
      const [existing] = await db.select({ publishedAt: projects.publicPublishedAt, code: projects.code }).from(projects).where(eq(projects.id, id));
      if (!existing) throw new Error("Project not found");
      await db.update(projects).set({ ...values, publicPublishedAt: shouldPublish ? existing.publishedAt ?? new Date() : null }).where(eq(projects.id, id));
      await audit(session.admin.id, "project.update", "project", id, `Updated project ${name}`, { code, status, public: shouldPublish });
    } else {
      const [created] = await db.insert(projects).values({ ...values, publicPublishedAt: shouldPublish ? new Date() : null }).returning({ id: projects.id });
      await audit(session.admin.id, "project.create", "project", created?.id ?? null, `Created project ${name}`, { code, status });
    }
  }, "/admin/projects");
}

export async function setProjectVisibility(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    if (!id) throw new Error("Invalid project");
    const publish = formData.get("publish") === "true";
    const [project] = await db.select({ name: projects.name, status: projects.status, isPublic: projects.isPublic }).from(projects).where(eq(projects.id, id));
    if (!project) throw new Error("Project not found");
    if (publish && project.status !== "active") throw new Error("Only active projects can be published");
    await db.update(projects).set({ isPublic: publish, publicPublishedAt: publish ? new Date() : null, updatedAt: new Date() }).where(eq(projects.id, id));
    await audit(session.admin.id, publish ? "project.publish" : "project.unpublish", "project", id, `${publish ? "Published" : "Unpublished"} ${project.name}`);
  }, "/admin/projects");
}

export async function saveProjectPartner(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const projectId = validUuid(formData.get("projectId"));
    const partnerId = validUuid(formData.get("partnerId"));
    if (!projectId || !partnerId) throw new Error("Project and partner required");
    const values = { projectId, partnerId, ownershipPercent: optionalPercent(formData.get("ownershipPercent")), profitShare: optionalPercent(formData.get("profitShare")), lossShare: optionalPercent(formData.get("lossShare")), notes: cleanText(formData.get("notes"), 500) || null };
    await db.insert(projectPartners).values(values).onConflictDoUpdate({ target: [projectPartners.projectId, projectPartners.partnerId], set: values });
    await audit(session.admin.id, "partnership.save", "project_partner", partnerId, "Saved partnership terms", { projectId });
  }, "/admin/partners");
}

export async function addInvestment(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const projectId = validUuid(formData.get("projectId"));
    const partnerId = validUuid(formData.get("partnerId"));
    const amount = cleanAmount(formData.get("amount"));
    const investedOn = validDate(formData.get("investedOn"));
    if (!projectId || !partnerId || !amount || !investedOn) throw new Error("Invalid contribution");
    const method = String(formData.get("method") ?? "bank");
    if (!["cash", "bank", "bkash", "nagad", "other"].includes(method)) throw new Error("Invalid method");
    const [row] = await db.insert(investments).values({ projectId, partnerId, amount, investedOn, method, reference: cleanText(formData.get("reference"), 120) || null, notes: cleanText(formData.get("notes"), 500) || null, status: "pending" }).returning({ id: investments.id });
    await audit(session.admin.id, "investment.create", "investment", row?.id ?? null, `Recorded contribution ${amount} BDT`, { projectId, partnerId });
  }, "/admin/partners");
}

export async function setInvestmentStatus(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const status = String(formData.get("status"));
    if (!id || !["approved", "reversed"].includes(status)) throw new Error("Invalid contribution state");
    const [row] = await db.update(investments).set({ status, approvedAt: status === "approved" ? new Date() : null }).where(eq(investments.id, id)).returning({ amount: investments.amount });
    if (!row) throw new Error("Contribution not found");
    await audit(session.admin.id, `investment.${status}`, "investment", id, `${status === "approved" ? "Approved" : "Reversed"} contribution ${row.amount} BDT`);
  }, "/admin/partners");
}

export async function addTransaction(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const kind = String(formData.get("kind"));
    if (!["income", "expense"].includes(kind)) throw new Error("Invalid transaction type");
    const amount = cleanAmount(formData.get("amount"));
    const occurredOn = validDate(formData.get("occurredOn"));
    if (!amount || !occurredOn) throw new Error("Invalid amount or date");
    const [row] = await db.insert(transactions).values({ projectId: validUuid(formData.get("projectId")), kind, amount, occurredOn, description: requireText(formData.get("description"), 240), category: cleanText(formData.get("category"), 80) || null, status: "approved" }).returning({ id: transactions.id });
    await audit(session.admin.id, `${kind}.create`, "transaction", row?.id ?? null, `Recorded ${kind} ${amount} BDT`);
  }, "/admin/finance");
}

export async function reverseTransaction(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    if (!id) throw new Error("Invalid transaction");
    const [row] = await db.update(transactions).set({ status: "reversed" }).where(and(eq(transactions.id, id), eq(transactions.status, "approved"))).returning({ amount: transactions.amount, kind: transactions.kind });
    if (!row) throw new Error("Only approved transactions can be reversed");
    await audit(session.admin.id, "transaction.reverse", "transaction", id, `Reversed ${row.kind} ${row.amount} BDT; original retained`);
  }, "/admin/finance");
}

export async function removeProjectPartner(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    if (!id) throw new Error("Invalid partnership");
    await db.delete(projectPartners).where(eq(projectPartners.id, id));
    await audit(session.admin.id, "partnership.remove", "project_partner", id, "Removed partnership terms");
  }, "/admin/projects");
}
