export type Lang = "bn" | "en";

export function money(value: string | number | null | undefined, lang: Lang = "bn") {
  const amount = typeof value === "number" ? value : Number(value ?? 0);
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-BD", {
    style: "currency", currency: "BDT", maximumFractionDigits: 0,
  }).format(safe);
}

export function number(value: number | string | null | undefined, lang: Lang = "bn") {
  const parsed = typeof value === "number" ? value : Number(value ?? 0);
  return new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-US").format(Number.isFinite(parsed) ? parsed : 0);
}

export function date(value: string | Date | null | undefined, lang: Lang = "bn", withTime = false) {
  if (!value) return "—";
  const parsed = typeof value === "string" ? new Date(value.length <= 10 ? `${value}T00:00:00+06:00` : value) : value;
  if (Number.isNaN(parsed.getTime())) return "—";
  return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(parsed);
}

export function dateInput(value: Date | null | undefined) {
  return value ? value.toISOString().slice(0, 10) : "";
}

export function percent(value: string | number | null | undefined, lang: Lang = "bn") {
  if (value === null || value === undefined) return "—";
  return `${number(value, lang)}%`;
}

export const statusLabels: Record<string, { bn: string; en: string; tone: string }> = {
  planned: { bn: "পরিকল্পিত", en: "Planned", tone: "amber" },
  active: { bn: "চালু", en: "Active", tone: "green" },
  completed: { bn: "সম্পন্ন", en: "Completed", tone: "blue" },
  on_hold: { bn: "স্থগিত", en: "On hold", tone: "stone" },
  archived: { bn: "আর্কাইভ", en: "Archived", tone: "stone" },
  pending: { bn: "অনুমোদনের অপেক্ষায়", en: "Pending", tone: "amber" },
  approved: { bn: "অনুমোদিত", en: "Approved", tone: "green" },
  reversed: { bn: "রিভার্সড", en: "Reversed", tone: "red" },
  cancelled: { bn: "বাতিল", en: "Cancelled", tone: "stone" },
  open: { bn: "চলমান", en: "Open", tone: "amber" },
  paid: { bn: "পরিশোধিত", en: "Paid", tone: "green" },
};

export function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9\u0980-\u09FF]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

export function cleanText(value: FormDataEntryValue | null, max = 500) {
  return String(value ?? "").trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").slice(0, max);
}

export function cleanAmount(value: FormDataEntryValue | null) {
  const raw = Number(String(value ?? "").replace(/,/g, "").trim());
  if (!Number.isFinite(raw) || raw <= 0 || raw > 9_999_999_999_999) return null;
  return raw.toFixed(2);
}

export function safeUrl(value: FormDataEntryValue | null) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return ["https:", "http:"].includes(parsed.protocol) ? parsed.toString().slice(0, 500) : null;
  } catch { return null; }
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.length <= 180;
}
