"use server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { investments, projectActivities, projectPartners, projects, transactions } from "@/db/schema";
import { ActionError, checkbox, optionalPercent, requireText, runAdminAction, validDate, validUuid } from "@/lib/actions-util";
import { audit } from "@/lib/audit";
import { cleanAmount, cleanNonNegativeAmount, cleanText } from "@/lib/format";

const ALLOWED_TX_KINDS = ["income", "expense", "withdrawal", "loan", "loan_repayment", "transfer"];
const ALLOWED_ACTIVITY_KINDS = ["milestone", "update", "purchase", "harvest", "issue", "meeting", "inspection"];

export async function saveProject(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const code = requireText(formData.get("code"), 40).toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{1,39}$/.test(code)) throw new ActionError("invalid_code");
    const name = requireText(formData.get("name"), 160);
    const categoryId = validUuid(formData.get("categoryId"));
    if (!categoryId) throw new ActionError("invalid_input");
    const status = String(formData.get("status") ?? "planned");
    if (!["planned", "active", "on_hold", "completed", "archived"].includes(status)) throw new ActionError("invalid_input");
    const rawBudget = String(formData.get("budget") ?? "").trim();
    const budget = rawBudget ? cleanNonNegativeAmount(rawBudget) : null;
    if (rawBudget && budget === null) throw new ActionError("invalid_amount");
    const wantsPublic = checkbox(formData, "isPublic");
    const shouldPublish = wantsPublic && status === "active";
    const values = {
      code, name, nameBn: cleanText(formData.get("nameBn"), 160) || null,
      categoryId, description: cleanText(formData.get("description"), 4000) || null,
      descriptionBn: cleanText(formData.get("descriptionBn"), 4000) || null,
      location: cleanText(formData.get("location"), 240) || null,
      publicLocation: cleanText(formData.get("publicLocation"), 160) || null,
      status, startDate: validDate(formData.get("startDate")), budget, isPublic: shouldPublish,
      archivedAt: status === "archived" ? new Date() : null,
      updatedAt: new Date(),
    };
    if (id) {
      const [existing] = await db.select({ publishedAt: projects.publicPublishedAt }).from(projects).where(eq(projects.id, id));
      if (!existing) throw new ActionError("not_found");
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
    if (!id) throw new ActionError("invalid_input");
    const publish = formData.get("publish") === "true";
    const [project] = await db.select({ name: projects.name, status: projects.status }).from(projects).where(eq(projects.id, id));
    if (!project) throw new ActionError("not_found");
    if (publish && project.status !== "active") throw new ActionError("active_required");
    await db.update(projects).set({ isPublic: publish, publicPublishedAt: publish ? new Date() : null, updatedAt: new Date() }).where(eq(projects.id, id));
    await audit(session.admin.id, publish ? "project.publish" : "project.unpublish", "project", id, `${publish ? "Published" : "Unpublished"} ${project.name}`);
  }, "/admin/projects");
}

export async function saveProjectPartner(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const projectId = validUuid(formData.get("projectId"));
    const partnerId = validUuid(formData.get("partnerId"));
    if (!projectId || !partnerId) throw new ActionError("invalid_input");
    const values = {
      projectId, partnerId,
      ownershipPercent: optionalPercent(formData.get("ownershipPercent")),
      profitShare: optionalPercent(formData.get("profitShare")),
      lossShare: optionalPercent(formData.get("lossShare")),
      notes: cleanText(formData.get("notes"), 500) || null,
    };
    await db.insert(projectPartners).values(values).onConflictDoUpdate({ target: [projectPartners.projectId, projectPartners.partnerId], set: values });
    await audit(session.admin.id, "partnership.save", "project_partner", partnerId, "Saved partnership terms", { projectId });
  }, "/admin/partners");
}

export async function removeProjectPartner(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    if (!id) throw new ActionError("invalid_input");
    await db.delete(projectPartners).where(eq(projectPartners.id, id));
    await audit(session.admin.id, "partnership.remove", "project_partner", id, "Removed partnership terms");
  }, "/admin/projects");
}

export async function addInvestment(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const projectId = validUuid(formData.get("projectId"));
    const partnerId = validUuid(formData.get("partnerId"));
    const amount = cleanAmount(formData.get("amount"));
    const investedOn = validDate(formData.get("investedOn"));
    if (!projectId || !partnerId || !investedOn) throw new ActionError("invalid_input");
    if (!amount) throw new ActionError("invalid_amount");
    const method = String(formData.get("method") ?? "bank");
    if (!["cash", "bank", "bkash", "nagad", "other"].includes(method)) throw new ActionError("invalid_input");
    const [row] = await db.insert(investments).values({
      projectId, partnerId, amount, investedOn, method,
      reference: cleanText(formData.get("reference"), 120) || null,
      notes: cleanText(formData.get("notes"), 500) || null,
      status: "pending",
    }).returning({ id: investments.id });
    await audit(session.admin.id, "investment.create", "investment", row?.id ?? null, `Recorded contribution ${amount} BDT`, { projectId, partnerId });
  }, "/admin/partners");
}

export async function setInvestmentStatus(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const status = String(formData.get("status"));
    if (!id || !["approved", "reversed"].includes(status)) throw new ActionError("invalid_input");
    const requiredPrevious = status === "approved" ? "pending" : "approved";
    const [row] = await db.update(investments)
      .set({ status, approvedAt: status === "approved" ? new Date() : null })
      .where(and(eq(investments.id, id), eq(investments.status, requiredPrevious)))
      .returning({ amount: investments.amount });
    if (!row) throw new ActionError("invalid_state");
    await audit(session.admin.id, `investment.${status}`, "investment", id, `${status === "approved" ? "Approved" : "Reversed"} contribution ${row.amount} BDT`);
  }, "/admin/partners");
}

export async function addTransaction(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const kind = String(formData.get("kind"));
    if (!ALLOWED_TX_KINDS.includes(kind)) throw new ActionError("invalid_input");
    const amount = cleanAmount(formData.get("amount"));
    const occurredOn = validDate(formData.get("occurredOn"));
    if (!amount) throw new ActionError("invalid_amount");
    if (!occurredOn) throw new ActionError("invalid_input");
    const [row] = await db.insert(transactions).values({
      projectId: validUuid(formData.get("projectId")),
      kind, amount, occurredOn,
      description: requireText(formData.get("description"), 240),
      category: cleanText(formData.get("category"), 80) || null,
      status: "approved",
    }).returning({ id: transactions.id });
    await audit(session.admin.id, `${kind}.create`, "transaction", row?.id ?? null, `Recorded ${kind} ${amount} BDT`);
  }, "/admin/finance");
}

export async function reverseTransaction(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    if (!id) throw new ActionError("invalid_input");
    const [row] = await db.update(transactions)
      .set({ status: "reversed" })
      .where(and(eq(transactions.id, id), eq(transactions.status, "approved")))
      .returning({ amount: transactions.amount, kind: transactions.kind });
    if (!row) throw new ActionError("invalid_state");
    await audit(session.admin.id, "transaction.reverse", "transaction", id, `Reversed ${row.kind} ${row.amount} BDT; original retained`);
  }, "/admin/finance");
}

export async function addProjectActivity(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const projectId = validUuid(formData.get("projectId"));
    const activityDate = validDate(formData.get("activityDate"));
    const kind = String(formData.get("kind") ?? "update");
    if (!projectId || !activityDate || !ALLOWED_ACTIVITY_KINDS.includes(kind)) throw new ActionError("invalid_input");
    const title = requireText(formData.get("title"), 180);
    const [row] = await db.insert(projectActivities).values({
      projectId, title, activityDate, kind,
      notes: cleanText(formData.get("notes"), 2000) || null,
    }).returning({ id: projectActivities.id });
    await audit(session.admin.id, "activity.create", "project_activity", row?.id ?? null, `Logged activity: ${title}`, { projectId, kind });
  }, "/admin/projects");
}

export async function deleteProjectActivity(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    if (!id) throw new ActionError("invalid_input");
    const [row] = await db.delete(projectActivities).where(eq(projectActivities.id, id)).returning({ title: projectActivities.title });
    if (row) await audit(session.admin.id, "activity.delete", "project_activity", id, `Deleted timeline log: ${row.title}`);
  }, "/admin/projects");
}
