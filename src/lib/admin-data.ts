import "server-only";
import { and, asc, count, desc, eq, gte, ilike, inArray, isNotNull, or, sql, sum } from "drizzle-orm";
import { db } from "@/db";
import {
  admins, auditLogs, categories, contacts, investments, partners, projectActivities,
  projectPartners, projects, publicUpdates, resellers, resellerOrders, sessions,
  socialPages, tasks, transactions, visits,
} from "@/db/schema";
import { isUuid } from "./format";

const approvedInvestment = sql<string>`coalesce((select sum(${investments.amount}) from ${investments} where ${investments.projectId} = ${projects.id} and ${investments.status} = 'approved'), 0)`;
const projectIncome = sql<string>`coalesce((select sum(${transactions.amount}) from ${transactions} where ${transactions.projectId} = ${projects.id} and ${transactions.kind} = 'income' and ${transactions.status} = 'approved'), 0)`;
const projectExpense = sql<string>`coalesce((select sum(${transactions.amount}) from ${transactions} where ${transactions.projectId} = ${projects.id} and ${transactions.kind} = 'expense' and ${transactions.status} = 'approved'), 0)`;

export type ProjectRow = {
  id: string; code: string; name: string; nameBn: string | null; description: string | null; descriptionBn: string | null;
  location: string | null; publicLocation: string | null; status: string; startDate: string | null;
  budget: string | null; isPublic: boolean; publicPublishedAt: Date | null; archivedAt: Date | null;
  categoryId: string; categoryEn: string; categoryBn: string; categoryCode: string; categoryIsPublic: boolean;
  invested: string; income: string; expense: string;
};

export async function listProjects(): Promise<ProjectRow[]> {
  return db.select({
    id: projects.id, code: projects.code, name: projects.name, nameBn: projects.nameBn,
    description: projects.description, descriptionBn: projects.descriptionBn, location: projects.location,
    publicLocation: projects.publicLocation, status: projects.status, startDate: projects.startDate,
    budget: projects.budget, isPublic: projects.isPublic, publicPublishedAt: projects.publicPublishedAt, archivedAt: projects.archivedAt,
    categoryId: projects.categoryId, categoryEn: categories.nameEn, categoryBn: categories.nameBn,
    categoryCode: categories.code, categoryIsPublic: categories.isPublic,
    invested: approvedInvestment, income: projectIncome, expense: projectExpense,
  }).from(projects).innerJoin(categories, eq(projects.categoryId, categories.id))
    .orderBy(asc(categories.sortOrder), desc(projects.createdAt));
}

export async function getProject(id: string) {
  if (!isUuid(id)) return null;
  const [row] = await db.select({
    id: projects.id, code: projects.code, name: projects.name, nameBn: projects.nameBn,
    description: projects.description, descriptionBn: projects.descriptionBn, location: projects.location,
    publicLocation: projects.publicLocation, status: projects.status, startDate: projects.startDate,
    budget: projects.budget, isPublic: projects.isPublic, publicPublishedAt: projects.publicPublishedAt,
    categoryId: projects.categoryId, categoryEn: categories.nameEn, categoryBn: categories.nameBn,
    categoryCode: categories.code, categoryIsPublic: categories.isPublic,
    invested: approvedInvestment, income: projectIncome, expense: projectExpense,
  }).from(projects).innerJoin(categories, eq(projects.categoryId, categories.id)).where(eq(projects.id, id)).limit(1);
  return row ?? null;
}

export async function listCategories() {
  return db.select().from(categories).where(eq(categories.isActive, true)).orderBy(asc(categories.sortOrder));
}

export async function listProjectActivities(projectId: string) {
  if (!isUuid(projectId)) return [];
  return db.select().from(projectActivities)
    .where(eq(projectActivities.projectId, projectId))
    .orderBy(desc(projectActivities.activityDate), desc(projectActivities.createdAt))
    .limit(50);
}

export async function listPartners() {
  return db.select({
    id: partners.id, name: partners.name, phone: partners.phone, email: partners.email,
    address: partners.address, notes: partners.notes, status: partners.status,
    contributed: sql<string>`coalesce((select sum(${investments.amount}) from ${investments} where ${investments.partnerId} = ${partners.id} and ${investments.status} = 'approved'), 0)`,
    pending: sql<string>`coalesce((select sum(${investments.amount}) from ${investments} where ${investments.partnerId} = ${partners.id} and ${investments.status} = 'pending'), 0)`,
    projectCount: sql<number>`(select count(distinct ${projectPartners.projectId})::int from ${projectPartners} where ${projectPartners.partnerId} = ${partners.id})`,
  }).from(partners).orderBy(asc(partners.name));
}

export async function getPartnerDetail(partnerId: string) {
  if (!isUuid(partnerId)) return null;
  const [partner] = await db.select().from(partners).where(eq(partners.id, partnerId)).limit(1);
  if (!partner) return null;
  const [entries, terms] = await Promise.all([
    db.select({
      id: investments.id, amount: investments.amount, investedOn: investments.investedOn, method: investments.method,
      reference: investments.reference, notes: investments.notes, status: investments.status, approvedAt: investments.approvedAt,
      projectId: projects.id, projectName: projects.name, projectNameBn: projects.nameBn, projectCode: projects.code,
    }).from(investments).innerJoin(projects, eq(investments.projectId, projects.id))
      .where(eq(investments.partnerId, partnerId))
      .orderBy(desc(investments.investedOn), desc(investments.createdAt)),
    db.select({
      id: projectPartners.id, projectId: projects.id, projectName: projects.name, projectNameBn: projects.nameBn,
      projectCode: projects.code, projectStatus: projects.status,
      ownershipPercent: projectPartners.ownershipPercent, profitShare: projectPartners.profitShare,
      lossShare: projectPartners.lossShare, notes: projectPartners.notes,
      projectTotalCapital: approvedInvestment,
      partnerProjectCapital: sql<string>`coalesce((select sum(${investments.amount}) from ${investments} where ${investments.projectId} = ${projects.id} and ${investments.partnerId} = ${partnerId} and ${investments.status} = 'approved'), 0)`,
    }).from(projectPartners).innerJoin(projects, eq(projectPartners.projectId, projects.id))
      .where(eq(projectPartners.partnerId, partnerId))
      .orderBy(asc(projects.name)),
  ]);
  return { partner, entries, terms };
}

export async function listProjectInvestments(projectId: string) {
  if (!isUuid(projectId)) return [];
  return db.select({
    id: investments.id, amount: investments.amount, investedOn: investments.investedOn, method: investments.method,
    reference: investments.reference, notes: investments.notes, status: investments.status, approvedAt: investments.approvedAt,
    partnerId: partners.id, partnerName: partners.name,
  }).from(investments).innerJoin(partners, eq(investments.partnerId, partners.id))
    .where(eq(investments.projectId, projectId)).orderBy(desc(investments.investedOn));
}

export async function listProjectMembers(projectId: string) {
  if (!isUuid(projectId)) return [];
  return db.select({
    id: projectPartners.id, partnerId: partners.id, partnerName: partners.name,
    ownershipPercent: projectPartners.ownershipPercent, profitShare: projectPartners.profitShare,
    lossShare: projectPartners.lossShare, notes: projectPartners.notes,
    contributed: sql<string>`coalesce((select sum(${investments.amount}) from ${investments} where ${investments.projectId} = ${projectId} and ${investments.partnerId} = ${partners.id} and ${investments.status} = 'approved'), 0)`,
  }).from(projectPartners).innerJoin(partners, eq(projectPartners.partnerId, partners.id)).where(eq(projectPartners.projectId, projectId));
}

export async function listProjectTransactions(projectId: string) {
  if (!isUuid(projectId)) return [];
  return db.select().from(transactions).where(eq(transactions.projectId, projectId)).orderBy(desc(transactions.occurredOn)).limit(30);
}

export async function listVisits() {
  return db.select({
    id: visits.id, title: visits.title, visitDate: visits.visitDate, location: visits.location,
    mapsUrl: visits.mapsUrl, purpose: visits.purpose, notes: visits.notes, decision: visits.decision,
    followUpDate: visits.followUpDate, status: visits.status, contactName: contacts.name,
    contactPhone: contacts.phone, projectName: projects.name, projectId: projects.id, contactId: contacts.id,
  }).from(visits).leftJoin(contacts, eq(visits.contactId, contacts.id)).leftJoin(projects, eq(visits.projectId, projects.id))
    .orderBy(desc(visits.visitDate)).limit(200);
}

export async function listContacts() {
  return db.select({
    id: contacts.id, name: contacts.name, businessName: contacts.businessName, phone: contacts.phone,
    whatsapp: contacts.whatsapp, email: contacts.email, address: contacts.address, district: contacts.district,
    category: contacts.category, mapsUrl: contacts.mapsUrl, visitingCardUrl: contacts.visitingCardUrl,
    notes: contacts.notes, lastContactAt: contacts.lastContactAt, nextFollowUp: contacts.nextFollowUp,
    visitCount: sql<number>`(select count(*)::int from ${visits} where ${visits.contactId} = ${contacts.id})`,
  }).from(contacts).orderBy(asc(contacts.name)).limit(300);
}

export async function listTransactions() {
  return db.select({
    id: transactions.id, kind: transactions.kind, amount: transactions.amount, occurredOn: transactions.occurredOn,
    description: transactions.description, category: transactions.category, status: transactions.status,
    projectName: projects.name, projectId: projects.id,
  }).from(transactions).leftJoin(projects, eq(transactions.projectId, projects.id)).orderBy(desc(transactions.occurredOn)).limit(200);
}

export async function listInvestments() {
  return db.select({
    id: investments.id, amount: investments.amount, investedOn: investments.investedOn, method: investments.method,
    reference: investments.reference, notes: investments.notes, status: investments.status,
    partnerId: partners.id, partnerName: partners.name, projectName: projects.name, projectCode: projects.code,
  }).from(investments).innerJoin(partners, eq(investments.partnerId, partners.id)).innerJoin(projects, eq(investments.projectId, projects.id))
    .orderBy(desc(investments.investedOn)).limit(200);
}

export async function listSocialPages() {
  return db.select().from(socialPages).orderBy(asc(socialPages.platform), asc(socialPages.pageName));
}

export async function listResellers() {
  return db.select({
    id: resellers.id, name: resellers.name, shopName: resellers.shopName, phone: resellers.phone,
    address: resellers.address, district: resellers.district, status: resellers.status,
    joinedOn: resellers.joinedOn, notes: resellers.notes, createdAt: resellers.createdAt,
    orderTotal: sql<string>`coalesce((select sum(${resellerOrders.total}) from ${resellerOrders} where ${resellerOrders.resellerId} = ${resellers.id} and ${resellerOrders.status} <> 'cancelled'), 0)`,
    orderPaid: sql<string>`coalesce((select sum(${resellerOrders.paid}) from ${resellerOrders} where ${resellerOrders.resellerId} = ${resellers.id} and ${resellerOrders.status} <> 'cancelled'), 0)`,
    orderCount: sql<number>`(select count(*)::int from ${resellerOrders} where ${resellerOrders.resellerId} = ${resellers.id})`,
  }).from(resellers).orderBy(asc(resellers.name));
}

export async function listResellerOrders() {
  return db.select({
    id: resellerOrders.id, resellerId: resellerOrders.resellerId, resellerName: resellers.name,
    shopName: resellers.shopName, orderedOn: resellerOrders.orderedOn, total: resellerOrders.total,
    paid: resellerOrders.paid, status: resellerOrders.status,
  }).from(resellerOrders).innerJoin(resellers, eq(resellerOrders.resellerId, resellers.id))
    .orderBy(desc(resellerOrders.orderedOn)).limit(40);
}

export async function listPublicUpdates() {
  return db.select({
    id: publicUpdates.id, projectId: publicUpdates.projectId, titleEn: publicUpdates.titleEn,
    titleBn: publicUpdates.titleBn, contentEn: publicUpdates.contentEn, contentBn: publicUpdates.contentBn,
    isPublic: publicUpdates.isPublic, publishedAt: publicUpdates.publishedAt, createdAt: publicUpdates.createdAt,
    projectCode: projects.code, projectName: projects.name,
  }).from(publicUpdates).leftJoin(projects, eq(publicUpdates.projectId, projects.id)).orderBy(desc(publicUpdates.createdAt));
}

export async function listTasks() {
  return db.select({
    id: tasks.id, title: tasks.title, description: tasks.description, priority: tasks.priority,
    dueDate: tasks.dueDate, status: tasks.status, completedAt: tasks.completedAt,
    projectId: projects.id, projectName: projects.name, projectNameBn: projects.nameBn,
    contactId: contacts.id, contactName: contacts.name,
  }).from(tasks)
    .leftJoin(projects, eq(tasks.projectId, projects.id))
    .leftJoin(contacts, eq(tasks.contactId, contacts.id))
    .orderBy(sql`case ${tasks.status} when 'open' then 0 when 'in_progress' then 1 when 'done' then 2 else 3 end`, asc(tasks.dueDate), desc(tasks.createdAt))
    .limit(150);
}

export async function globalSearch(rawQuery: string) {
  const cleaned = rawQuery.trim().slice(0, 80);
  if (!cleaned) return { projects: [], visits: [], contacts: [], partners: [], investments: [], transactions: [], tasks: [], resellers: [] };
  const pattern = `%${cleaned.replace(/[%_\\]/g, "\\$&")}%`;
  const [foundProjects, foundVisits, foundContacts, foundPartners, foundInvestments, foundTransactions, foundTasks, foundResellers] = await Promise.all([
    db.select({ id: projects.id, code: projects.code, name: projects.name, nameBn: projects.nameBn, status: projects.status, location: projects.location })
      .from(projects).where(or(ilike(projects.name, pattern), ilike(projects.nameBn, pattern), ilike(projects.code, pattern), ilike(projects.location, pattern), ilike(projects.description, pattern))).limit(10),
    db.select({ id: visits.id, title: visits.title, visitDate: visits.visitDate, location: visits.location, status: visits.status })
      .from(visits).where(or(ilike(visits.title, pattern), ilike(visits.location, pattern), ilike(visits.purpose, pattern), ilike(visits.notes, pattern), ilike(visits.decision, pattern))).limit(10),
    db.select({ id: contacts.id, name: contacts.name, businessName: contacts.businessName, phone: contacts.phone, district: contacts.district })
      .from(contacts).where(or(ilike(contacts.name, pattern), ilike(contacts.businessName, pattern), ilike(contacts.phone, pattern), ilike(contacts.district, pattern), ilike(contacts.notes, pattern), ilike(contacts.category, pattern))).limit(10),
    db.select({ id: partners.id, name: partners.name, phone: partners.phone, email: partners.email, status: partners.status })
      .from(partners).where(or(ilike(partners.name, pattern), ilike(partners.phone, pattern), ilike(partners.email, pattern), ilike(partners.notes, pattern))).limit(10),
    db.select({ id: investments.id, amount: investments.amount, investedOn: investments.investedOn, reference: investments.reference, status: investments.status, partnerId: partners.id, partnerName: partners.name, projectName: projects.name })
      .from(investments).innerJoin(partners, eq(investments.partnerId, partners.id)).innerJoin(projects, eq(investments.projectId, projects.id))
      .where(or(ilike(investments.reference, pattern), ilike(investments.notes, pattern), ilike(partners.name, pattern), ilike(projects.name, pattern))).limit(10),
    db.select({ id: transactions.id, kind: transactions.kind, amount: transactions.amount, occurredOn: transactions.occurredOn, description: transactions.description, category: transactions.category })
      .from(transactions).where(or(ilike(transactions.description, pattern), ilike(transactions.category, pattern))).limit(10),
    db.select({ id: tasks.id, title: tasks.title, priority: tasks.priority, dueDate: tasks.dueDate, status: tasks.status })
      .from(tasks).where(or(ilike(tasks.title, pattern), ilike(tasks.description, pattern))).limit(10),
    db.select({ id: resellers.id, name: resellers.name, shopName: resellers.shopName, phone: resellers.phone, district: resellers.district })
      .from(resellers).where(or(ilike(resellers.name, pattern), ilike(resellers.shopName, pattern), ilike(resellers.phone, pattern), ilike(resellers.district, pattern))).limit(10),
  ]);
  return { projects: foundProjects, visits: foundVisits, contacts: foundContacts, partners: foundPartners, investments: foundInvestments, transactions: foundTransactions, tasks: foundTasks, resellers: foundResellers };
}

export async function dashboardData() {
  const thirtyDays = new Date(Date.now() + 30 * 86400000);
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  const [projectStats, activeProjects, upcoming, contactCount, partnerCount, socialCount, resellerCount, finance, contributions, pendingInv, openTasks, monthly, recent, followUps] = await Promise.all([
    db.select({ n: count() }).from(projects),
    db.select({ n: count() }).from(projects).where(eq(projects.status, "active")),
    db.select({ id: visits.id, title: visits.title, visitDate: visits.visitDate, location: visits.location, status: visits.status, contactName: contacts.name })
      .from(visits).leftJoin(contacts, eq(visits.contactId, contacts.id))
      .where(and(eq(visits.status, "planned"), gte(visits.visitDate, new Date()), sql`${visits.visitDate} <= ${thirtyDays}`)).orderBy(asc(visits.visitDate)).limit(5),
    db.select({ n: count() }).from(contacts),
    db.select({ n: count() }).from(partners).where(eq(partners.status, "active")),
    db.select({ n: count() }).from(socialPages).where(eq(socialPages.status, "active")),
    db.select({ n: count() }).from(resellers).where(eq(resellers.status, "active")),
    db.select({
      income: sql<string>`coalesce(sum(case when ${transactions.kind} = 'income' and ${transactions.status} = 'approved' then ${transactions.amount} else 0 end), 0)`,
      expense: sql<string>`coalesce(sum(case when ${transactions.kind} = 'expense' and ${transactions.status} = 'approved' then ${transactions.amount} else 0 end), 0)`,
    }).from(transactions),
    db.select({ total: sum(investments.amount) }).from(investments).where(and(eq(investments.status, "approved"), isNotNull(investments.investedOn))),
    db.select({ n: count() }).from(investments).where(eq(investments.status, "pending")),
    db.select({ id: tasks.id, title: tasks.title, priority: tasks.priority, dueDate: tasks.dueDate, status: tasks.status })
      .from(tasks).where(inArray(tasks.status, ["open", "in_progress"])).orderBy(asc(tasks.dueDate)).limit(5),
    db.select({
      month: sql<string>`to_char(date_trunc('month', ${transactions.occurredOn}), 'YYYY-MM')`,
      income: sql<string>`coalesce(sum(case when ${transactions.kind} = 'income' then ${transactions.amount} else 0 end), 0)`,
      expense: sql<string>`coalesce(sum(case when ${transactions.kind} = 'expense' then ${transactions.amount} else 0 end), 0)`,
    }).from(transactions).where(and(eq(transactions.status, "approved"), gte(transactions.occurredOn, sixMonthsAgo.toISOString().slice(0, 10))))
      .groupBy(sql`date_trunc('month', ${transactions.occurredOn})`).orderBy(sql`date_trunc('month', ${transactions.occurredOn})`),
    db.select({ id: auditLogs.id, action: auditLogs.action, summary: auditLogs.summary, createdAt: auditLogs.createdAt, entityType: auditLogs.entityType, actor: admins.name })
      .from(auditLogs).leftJoin(admins, eq(auditLogs.adminId, admins.id)).orderBy(desc(auditLogs.createdAt)).limit(6),
    db.select({ id: contacts.id, name: contacts.name, phone: contacts.phone, nextFollowUp: contacts.nextFollowUp, businessName: contacts.businessName })
      .from(contacts).where(isNotNull(contacts.nextFollowUp)).orderBy(asc(contacts.nextFollowUp)).limit(5),
  ]);
  const income = Number(finance[0]?.income ?? 0);
  const expense = Number(finance[0]?.expense ?? 0);
  return {
    projects: projectStats[0]?.n ?? 0, activeProjects: activeProjects[0]?.n ?? 0,
    contacts: contactCount[0]?.n ?? 0, partners: partnerCount[0]?.n ?? 0,
    socialPages: socialCount[0]?.n ?? 0, resellers: resellerCount[0]?.n ?? 0,
    contributions: String(contributions[0]?.total ?? "0"), pendingInvestments: pendingInv[0]?.n ?? 0,
    openTasks, income, expense, net: income - expense,
    upcoming, monthly, recent, followUps,
  };
}

export async function listSessions(adminId: string) {
  return db.select().from(sessions).where(and(eq(sessions.adminId, adminId), sql`${sessions.revokedAt} is null`, sql`${sessions.expiresAt} > now()`)).orderBy(desc(sessions.createdAt));
}

export async function listAuditLogs() {
  return db.select({ id: auditLogs.id, action: auditLogs.action, entityType: auditLogs.entityType, summary: auditLogs.summary, createdAt: auditLogs.createdAt, actor: admins.name })
    .from(auditLogs).leftJoin(admins, eq(auditLogs.adminId, admins.id)).orderBy(desc(auditLogs.createdAt)).limit(80);
}

export async function getFinanceTotals() {
  const [row] = await db.select({
    income: sql<string>`coalesce(sum(case when ${transactions.kind} = 'income' and ${transactions.status} = 'approved' then ${transactions.amount} else 0 end), 0)`,
    expense: sql<string>`coalesce(sum(case when ${transactions.kind} = 'expense' and ${transactions.status} = 'approved' then ${transactions.amount} else 0 end), 0)`,
    withdrawals: sql<string>`coalesce(sum(case when ${transactions.kind} = 'withdrawal' and ${transactions.status} = 'approved' then ${transactions.amount} else 0 end), 0)`,
    loans: sql<string>`coalesce(sum(case when ${transactions.kind} = 'loan' and ${transactions.status} = 'approved' then ${transactions.amount} else 0 end), 0)`,
    loanRepaid: sql<string>`coalesce(sum(case when ${transactions.kind} = 'loan_repayment' and ${transactions.status} = 'approved' then ${transactions.amount} else 0 end), 0)`,
    pending: sql<number>`count(*) filter (where ${transactions.status} = 'pending')::int`,
  }).from(transactions);
  const [capital] = await db.select({ total: sum(investments.amount) }).from(investments).where(eq(investments.status, "approved"));
  return {
    income: String(row?.income ?? "0"),
    expense: String(row?.expense ?? "0"),
    withdrawals: String(row?.withdrawals ?? "0"),
    loansNet: String(Number(row?.loans ?? 0) - Number(row?.loanRepaid ?? 0)),
    pending: row?.pending ?? 0,
    capital: String(capital?.total ?? "0"),
  };
}
