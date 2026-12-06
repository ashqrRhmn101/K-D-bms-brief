import "server-only";
import { redirect } from "next/navigation";
import { guardAction } from "./auth";

export function safeReturn(value: FormDataEntryValue | null, fallback: string) {
  const target = String(value ?? "");
  return target === "/admin" || /^\/admin\/[a-z0-9\-/]*$/i.test(target) ? target : fallback;
}

export async function runAdminAction(
  formData: FormData,
  work: (session: { sessionId: string; csrfToken: string; admin: { id: string; name: string; email: string } }) => Promise<void>,
  fallback = "/admin",
) {
  const target = safeReturn(formData.get("returnTo"), fallback);
  let failed = false;
  try {
    const session = await guardAction(formData);
    await work(session);
  } catch (error) {
    failed = true;
    console.error("Admin action failed:", error instanceof Error ? error.message : "unknown");
  }
  redirect(`${target}${target.includes("?") ? "&" : "?"}${failed ? "err=1" : "ok=1"}`);
}

export function checkbox(formData: FormData, name: string) {
  return formData.get(name) === "on" || formData.get(name) === "true";
}

export function validUuid(value: FormDataEntryValue | null) {
  const text = String(value ?? "");
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(text) ? text : null;
}

export function validDate(value: FormDataEntryValue | null) {
  const text = String(value ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const parsed = new Date(`${text}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) || parsed.getFullYear() < 1990 || parsed.getFullYear() > 2100 ? null : text;
}

export function validDateTime(value: FormDataEntryValue | null) {
  const text = String(value ?? "");
  const parsed = new Date(text);
  return text && !Number.isNaN(parsed.getTime()) ? parsed : null;
}

export function optionalPercent(value: FormDataEntryValue | null) {
  if (!String(value ?? "").trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 100 ? parsed.toFixed(2) : null;
}

export function requireText(value: FormDataEntryValue | null, max = 200) {
  const text = String(value ?? "").trim();
  if (!text || text.length > max) throw new Error("Invalid text field");
  return text;
}
