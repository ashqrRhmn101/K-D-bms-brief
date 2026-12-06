import "server-only";
import { headers } from "next/headers";
import { db } from "@/db";
import { auditLogs } from "@/db/schema";
import { privacyHash } from "./auth";

export async function audit(adminId: string, action: string, entityType: string, entityId: string | null, summary: string, metadata?: Record<string, unknown>) {
  const store = await headers();
  const ip = store.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  await db.insert(auditLogs).values({ adminId, action, entityType, entityId, summary: summary.slice(0, 300), metadata, ipHash: privacyHash(ip) });
}
