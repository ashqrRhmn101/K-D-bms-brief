import { relations, sql } from "drizzle-orm";
import {
  boolean, check, date, index, integer, jsonb, numeric, pgPolicy, pgSchema, primaryKey, text,
  timestamp, uniqueIndex, uuid, varchar,
} from "drizzle-orm/pg-core";

// The product schema is never exposed through a Data API. All access is server-side.
export const kd = pgSchema("kd");
export const planning = pgSchema("kd_planning");

const stamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

export const admins = kd.table("admins", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("owner"),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  passwordChangedAt: timestamp("password_changed_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: stamps.createdAt,
}, (table) => [
  uniqueIndex("admins_email_unique").on(sql`lower(${table.email})`),
  check("admins_role", sql`${table.role} in ('owner')`),
]);

export const sessions = kd.table("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  adminId: uuid("admin_id").notNull().references(() => admins.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull(),
  csrfToken: text("csrf_token").notNull(),
  ipHash: text("ip_hash").notNull(),
  userAgent: text("user_agent").notNull().default(""),
  createdAt: stamps.createdAt,
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
}, (table) => [uniqueIndex("sessions_token_unique").on(table.tokenHash), index("sessions_admin_idx").on(table.adminId)]);

export const loginAttempts = kd.table("login_attempts", {
  id: uuid("id").primaryKey().defaultRandom(),
  emailHash: text("email_hash").notNull(),
  ipHash: text("ip_hash").notNull(),
  succeeded: boolean("succeeded").notNull().default(false),
  createdAt: stamps.createdAt,
}, (table) => [index("login_attempts_lookup_idx").on(table.emailHash, table.ipHash, table.createdAt)]);

export const auditLogs = kd.table("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  adminId: uuid("admin_id").references(() => admins.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  summary: text("summary").notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  ipHash: text("ip_hash"),
  createdAt: stamps.createdAt,
}, (table) => [index("audit_logs_created_idx").on(table.createdAt)]);

export const categories = kd.table("project_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  nameEn: text("name_en").notNull(),
  nameBn: text("name_bn").notNull(),
  icon: text("icon").notNull().default("sprout"),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublic: boolean("is_public").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
});

export const projects = kd.table("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  nameBn: text("name_bn"),
  categoryId: uuid("category_id").notNull().references(() => categories.id),
  description: text("description"),
  descriptionBn: text("description_bn"),
  location: text("location"),
  publicLocation: text("public_location"),
  status: text("status").notNull().default("planned"),
  startDate: date("start_date"),
  budget: numeric("budget", { precision: 14, scale: 2 }),
  currency: varchar("currency", { length: 3 }).notNull().default("BDT"),
  isPublic: boolean("is_public").notNull().default(false),
  publicPublishedAt: timestamp("public_published_at", { withTimezone: true }),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
  createdAt: stamps.createdAt,
  updatedAt: stamps.updatedAt,
}, (table) => [
  check("projects_status", sql`${table.status} in ('planned','active','on_hold','completed','archived')`),
  check("projects_budget", sql`${table.budget} is null or ${table.budget} >= 0`),
  index("projects_public_idx").on(table.isPublic, table.status),
]);

export const contacts = kd.table("contacts", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  businessName: text("business_name"),
  phone: text("phone"),
  whatsapp: text("whatsapp"),
  email: text("email"),
  address: text("address"),
  district: text("district"),
  category: text("category"),
  mapsUrl: text("maps_url"),
  visitingCardUrl: text("visiting_card_url"),
  notes: text("notes"),
  lastContactAt: timestamp("last_contact_at", { withTimezone: true }),
  nextFollowUp: date("next_follow_up"),
  createdAt: stamps.createdAt,
  updatedAt: stamps.updatedAt,
}, (table) => [index("contacts_name_idx").on(table.name)]);

export const visits = kd.table("visits", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  visitDate: timestamp("visit_date", { withTimezone: true }).notNull(),
  contactId: uuid("contact_id").references(() => contacts.id, { onDelete: "set null" }),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
  location: text("location"),
  mapsUrl: text("maps_url"),
  purpose: text("purpose"),
  notes: text("notes"),
  decision: text("decision"),
  followUpDate: date("follow_up_date"),
  status: text("status").notNull().default("planned"),
  createdAt: stamps.createdAt,
  updatedAt: stamps.updatedAt,
}, (table) => [
  check("visits_status", sql`${table.status} in ('planned','completed','cancelled')`),
  index("visits_date_idx").on(table.visitDate),
]);

export const partners = kd.table("partners", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  notes: text("notes"),
  status: text("status").notNull().default("active"),
  createdAt: stamps.createdAt,
  updatedAt: stamps.updatedAt,
});

export const projectPartners = kd.table("project_partners", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  partnerId: uuid("partner_id").notNull().references(() => partners.id, { onDelete: "cascade" }),
  ownershipPercent: numeric("ownership_percent", { precision: 5, scale: 2 }),
  profitShare: numeric("profit_share", { precision: 5, scale: 2 }),
  lossShare: numeric("loss_share", { precision: 5, scale: 2 }),
  notes: text("notes"),
  createdAt: stamps.createdAt,
}, (table) => [
  uniqueIndex("project_partner_unique").on(table.projectId, table.partnerId),
  check("project_partner_shares", sql`coalesce(${table.ownershipPercent},0) between 0 and 100 and coalesce(${table.profitShare},0) between 0 and 100 and coalesce(${table.lossShare},0) between 0 and 100`),
]);

export const investments = kd.table("investments", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "restrict" }),
  partnerId: uuid("partner_id").notNull().references(() => partners.id, { onDelete: "restrict" }),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  investedOn: date("invested_on").notNull(),
  method: text("method").notNull().default("bank"),
  reference: text("reference"),
  notes: text("notes"),
  status: text("status").notNull().default("pending"),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  createdAt: stamps.createdAt,
}, (table) => [
  check("investments_amount", sql`${table.amount} > 0`),
  check("investments_status", sql`${table.status} in ('pending','approved','reversed')`),
  index("investments_project_idx").on(table.projectId),
  index("investments_partner_idx").on(table.partnerId),
]);

export const transactions = kd.table("transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
  kind: text("kind").notNull(),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  occurredOn: date("occurred_on").notNull(),
  description: text("description").notNull(),
  category: text("category"),
  status: text("status").notNull().default("approved"),
  createdAt: stamps.createdAt,
}, (table) => [
  check("transactions_kind", sql`${table.kind} in ('income','expense','withdrawal','loan','loan_repayment','transfer')`),
  check("transactions_amount", sql`${table.amount} > 0`),
  check("transactions_status", sql`${table.status} in ('pending','approved','reversed')`),
  index("transactions_date_idx").on(table.occurredOn),
]);

export const socialPages = kd.table("social_pages", {
  id: uuid("id").primaryKey().defaultRandom(),
  platform: text("platform").notNull(),
  pageName: text("page_name").notNull(),
  url: text("url").notNull(),
  category: text("category"),
  followers: integer("followers"),
  metricsAsOf: date("metrics_as_of"),
  isPublic: boolean("is_public").notNull().default(false),
  status: text("status").notNull().default("active"),
  createdAt: stamps.createdAt,
}, (table) => [check("social_followers", sql`${table.followers} is null or ${table.followers} >= 0`)]);

export const resellers = kd.table("resellers", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  shopName: text("shop_name"),
  phone: text("phone"),
  address: text("address"),
  district: text("district"),
  status: text("status").notNull().default("active"),
  joinedOn: date("joined_on"),
  notes: text("notes"),
  createdAt: stamps.createdAt,
}, (table) => [index("resellers_status_idx").on(table.status)]);

export const resellerOrders = kd.table("reseller_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  resellerId: uuid("reseller_id").notNull().references(() => resellers.id, { onDelete: "cascade" }),
  orderedOn: date("ordered_on").notNull(),
  total: numeric("total", { precision: 14, scale: 2 }).notNull(),
  paid: numeric("paid", { precision: 14, scale: 2 }).notNull().default("0"),
  status: text("status").notNull().default("open"),
  createdAt: stamps.createdAt,
}, (table) => [
  check("reseller_orders_amounts", sql`${table.total} > 0 and ${table.paid} >= 0 and ${table.paid} <= ${table.total}`),
  check("reseller_orders_status", sql`${table.status} in ('open','paid','cancelled')`),
]);

export const publicUpdates = kd.table("public_updates", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
  titleEn: text("title_en").notNull(),
  titleBn: text("title_bn"),
  contentEn: text("content_en").notNull(),
  contentBn: text("content_bn"),
  isPublic: boolean("is_public").notNull().default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: stamps.createdAt,
}, (table) => [index("public_updates_public_idx").on(table.isPublic, table.publishedAt)]);

export const projectActivities = kd.table("project_activities", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  activityDate: date("activity_date").notNull(),
  kind: text("kind").notNull().default("update"),
  notes: text("notes"),
  createdAt: stamps.createdAt,
}, (table) => [
  check("project_activities_kind", sql`${table.kind} in ('milestone','update','purchase','harvest','issue','meeting','inspection')`),
  index("project_activities_project_idx").on(table.projectId, table.activityDate),
]);

export const tasks = kd.table("tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
  contactId: uuid("contact_id").references(() => contacts.id, { onDelete: "set null" }),
  priority: text("priority").notNull().default("medium"),
  dueDate: date("due_date"),
  status: text("status").notNull().default("open"),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: stamps.createdAt,
  updatedAt: stamps.updatedAt,
}, (table) => [
  check("tasks_priority", sql`${table.priority} in ('low','medium','high','urgent')`),
  check("tasks_status", sql`${table.status} in ('open','in_progress','done','cancelled')`),
  index("tasks_status_due_idx").on(table.status, table.dueDate),
]);

export const siteSettings = kd.table("site_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: stamps.updatedAt,
});

export const adminRelations = relations(admins, ({ many }) => ({ sessions: many(sessions), auditLogs: many(auditLogs) }));
export const sessionRelations = relations(sessions, ({ one }) => ({ admin: one(admins, { fields: [sessions.adminId], references: [admins.id] }) }));
export const projectRelations = relations(projects, ({ one, many }) => ({
  category: one(categories, { fields: [projects.categoryId], references: [categories.id] }),
  investments: many(investments), transactions: many(transactions), members: many(projectPartners),
}));
export const investmentRelations = relations(investments, ({ one }) => ({
  project: one(projects, { fields: [investments.projectId], references: [projects.id] }),
  partner: one(partners, { fields: [investments.partnerId], references: [partners.id] }),
}));

// Sprint 0 review progress remains separate from company data.
const browserScope = sql`reviewer_key = nullif(current_setting('kd.review_key', true), '')`;
export const reviewMarks = planning.table("review_marks", {
  reviewerKey: varchar("reviewer_key", { length: 64 }).notNull(),
  documentId: text("document_id").notNull(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  primaryKey({ columns: [table.reviewerKey, table.documentId] }),
  check("review_key_digest", sql`${table.reviewerKey} ~ '^[0-9a-f]{64}$'`),
  check("review_document_id", sql`${table.documentId} in ('requirements', 'erd', 'database', 'permissions', 'security', 'decisions')`),
  pgPolicy("review_session_scope", { for: "all", using: browserScope, withCheck: browserScope }),
]).enableRLS();
