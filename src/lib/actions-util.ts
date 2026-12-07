import "server-only";
import { redirect } from "next/navigation";
import { guardAction } from "./auth";
import { isUuid } from "./format";

export class ActionError extends Error {
  code: string;
  constructor(code: string, message?: string) {
    super(message ?? code);
    this.code = code;
  }
}

export function safeReturn(value: FormDataEntryValue | null, fallback: string) {
  const target = String(value ?? "").trim();
  return target === "/admin" || /^\/admin\/[a-z0-9\-/]*$/i.test(target) ? target : fallback;
}

export async function runAdminAction(
  formData: FormData,
  work: (session: { sessionId: string; csrfToken: string; admin: { id: string; name: string; email: string } }) => Promise<void>,
  fallback = "/admin",
) {
  const target = safeReturn(formData.get("returnTo"), fallback);
  let errCode: string | null = null;
  try {
    const session = await guardAction(formData);
    await work(session);
  } catch (error) {
    if (error instanceof ActionError) {
      errCode = error.code;
    } else if (error instanceof Error && error.message === "CSRF_REJECTED") {
      errCode = "csrf";
    } else if (error instanceof Error && error.message === "UNAUTHORIZED") {
      redirect("/admin/login");
    } else if (typeof error === "object" && error !== null && "code" in error && (error as { code?: string }).code === "23505") {
      errCode = "duplicate";
    } else {
      errCode = "1";
    }
    console.error("Admin action failed:", error instanceof Error ? error.message : "unknown");
  }
  redirect(`${target}${target.includes("?") ? "&" : "?"}${errCode ? `err=${encodeURIComponent(errCode)}` : "ok=1"}`);
}

export function checkbox(formData: FormData, name: string) {
  return formData.get(name) === "on" || formData.get(name) === "true";
}

export function validUuid(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim();
  return isUuid(text) ? text : null;
}

export function validDate(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const parsed = new Date(`${text}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) || parsed.getFullYear() < 1990 || parsed.getFullYear() > 2100 ? null : text;
}

export function validDateTime(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim();
  if (!text) return null;
  // Interpret bare datetime-local values as Asia/Dhaka (+06:00).
  const normalized = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text) ? `${text}:00+06:00` : text;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function optionalPercent(value: FormDataEntryValue | null) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) throw new ActionError("invalid_percent");
  return parsed.toFixed(2);
}

export function requireText(value: FormDataEntryValue | null, max = 200) {
  const text = String(value ?? "").trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  if (!text || text.length > max) throw new ActionError("invalid_input");
  return text;
}
