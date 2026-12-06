import { createHash, randomBytes } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { reviewMarks } from "@/db/schema";
import { isDocumentId, type DocumentId } from "@/lib/review-plan";

export const dynamic = "force-dynamic";
const cookieName = "kd_sprint0_review";
const age = 60 * 60 * 24 * 30;
const headers = { "Cache-Control": "private, no-store", Vary: "Cookie", "X-Content-Type-Options": "nosniff" };

type Mutation = { documentId: DocumentId; reviewed: boolean };

function json(body: object, status = 200) {
  return NextResponse.json(body, { status, headers });
}

function session(request: NextRequest) {
  const token = request.cookies.get(cookieName)?.value;
  return token && /^[a-f0-9]{64}$/.test(token) ? token : null;
}

async function readOrUpdate(token: string, mutation?: Mutation) {
  const key = createHash("sha256").update(token).digest("hex");
  return db.transaction(async (tx) => {
    // Transaction-local, never an application-wide or pooled session setting.
    await tx.execute(sql`select set_config('kd.review_key', ${key}, true)`);
    if (mutation?.reviewed) {
      await tx.insert(reviewMarks).values({ reviewerKey: key, documentId: mutation.documentId }).onConflictDoNothing();
    } else if (mutation) {
      await tx.delete(reviewMarks).where(and(eq(reviewMarks.reviewerKey, key), eq(reviewMarks.documentId, mutation.documentId)));
    }
    const marks = await tx.select({ document: reviewMarks.documentId }).from(reviewMarks).where(eq(reviewMarks.reviewerKey, key));
    return marks.map(({ document }) => document).filter(isDocumentId);
  });
}

function sameOrigin(request: NextRequest) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  return request.headers.get("origin") === new URL(request.url).origin;
}

export async function GET(request: NextRequest) {
  const token = session(request);
  try {
    return json({ reviewed: token ? await readOrUpdate(token) : [] });
  } catch {
    console.error("Sprint 0 review progress read failed");
    return json({ error: "progress_unavailable" }, 503);
  }
}

export async function PUT(request: NextRequest) {
  if (!sameOrigin(request)) return json({ error: "origin_not_allowed" }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return json({ error: "invalid_content_type" }, 415);
  }

  let input: unknown;
  try {
    const reader = request.body?.getReader();
    const decoder = new TextDecoder();
    let size = 0;
    let body = "";
    if (reader) {
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        size += chunk.value.byteLength;
        if (size > 512) {
          await reader.cancel();
          return json({ error: "body_too_large" }, 413);
        }
        body += decoder.decode(chunk.value, { stream: true });
      }
    }
    input = JSON.parse(body + decoder.decode());
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  if (!input || typeof input !== "object" || !("documentId" in input) || !("reviewed" in input) ||
      !isDocumentId(input.documentId) || typeof input.reviewed !== "boolean") {
    return json({ error: "invalid_review_mark" }, 400);
  }

  const existing = session(request);
  if (!existing && !input.reviewed) return json({ reviewed: [] });
  const token = existing ?? randomBytes(32).toString("hex");
  try {
    const response = json({ reviewed: await readOrUpdate(token, { documentId: input.documentId, reviewed: input.reviewed }) });
    if (!existing) {
      response.cookies.set(cookieName, token, {
        httpOnly: true,
        path: "/",
        maxAge: age,
        sameSite: "lax",
        secure: request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https:" || request.headers.get("origin")?.startsWith("https://") === true,
      });
    }
    return response;
  } catch {
    console.error("Sprint 0 review progress write failed");
    return json({ error: "progress_unavailable" }, 503);
  }
}
