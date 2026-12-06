import { sql } from "drizzle-orm";
import { check, pgPolicy, pgSchema, primaryKey, text, timestamp, varchar } from "drizzle-orm/pg-core";

// Only the Sprint 0 review workspace is migrated. Product entities remain proposals.
export const planning = pgSchema("kd_planning");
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
