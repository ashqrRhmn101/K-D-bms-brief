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
  if (!value) return "";
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(value);
}

export function dateTimeInputDhaka(value: string | Date | null | undefined) {
  if (!value) return "";
  const parsed = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(parsed.getTime())) return "";
  const shifted = new Date(parsed.getTime() + 6 * 60 * 60 * 1000);
  return shifted.toISOString().slice(0, 16);
}

export function percent(value: string | number | null | undefined, lang: Lang = "bn") {
  if (value === null || value === undefined || value === "") return "—";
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
  in_progress: { bn: "প্রক্রিয়াধীন", en: "In progress", tone: "blue" },
  done: { bn: "সম্পন্ন", en: "Done", tone: "green" },
  paid: { bn: "পরিশোধিত", en: "Paid", tone: "green" },
  low: { bn: "সাধারণ", en: "Low", tone: "stone" },
  medium: { bn: "মাঝারি", en: "Medium", tone: "blue" },
  high: { bn: "জরুরি", en: "High", tone: "amber" },
  urgent: { bn: "অতি জরুরি", en: "Urgent", tone: "red" },
};

export const transactionKindLabels: Record<string, { bn: string; en: string; operating: boolean; sign: "+" | "−" | "⇄" }> = {
  income: { bn: "আয় (বিক্রয়/সেবা)", en: "Income", operating: true, sign: "+" },
  expense: { bn: "ব্যয় (পরিচালন)", en: "Expense", operating: true, sign: "−" },
  withdrawal: { bn: "পার্টনার উত্তোলন", en: "Withdrawal", operating: false, sign: "−" },
  loan: { bn: "ঋণ গ্রহণ", en: "Loan received", operating: false, sign: "+" },
  loan_repayment: { bn: "ঋণ পরিশোধ", en: "Loan repayment", operating: false, sign: "−" },
  transfer: { bn: "অ্যাকাউন্ট ট্রান্সফার", en: "Account transfer", operating: false, sign: "⇄" },
};

export const activityKindLabels: Record<string, { bn: string; en: string }> = {
  milestone: { bn: "মাইলফলক", en: "Milestone" },
  update: { bn: "দৈনিক কাজ", en: "Daily log" },
  purchase: { bn: "ক্রয়", en: "Purchase" },
  harvest: { bn: "উৎপাদন/সংগ্রহ", en: "Harvest" },
  inspection: { bn: "পরিদর্শন", en: "Inspection" },
  meeting: { bn: "মিটিং/সিদ্ধান্ত", en: "Meeting" },
  issue: { bn: "সমস্যা/সতর্কতা", en: "Issue" },
};

export function cleanText(value: FormDataEntryValue | null, max = 500) {
  return String(value ?? "").trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").slice(0, max);
}

export function cleanAmount(value: FormDataEntryValue | null) {
  const raw = Number(String(value ?? "").replace(/,/g, "").trim());
  if (!Number.isFinite(raw) || raw <= 0 || raw > 9_999_999_999_999) return null;
  return raw.toFixed(2);
}

export function cleanNonNegativeAmount(value: FormDataEntryValue | null) {
  const text = String(value ?? "").replace(/,/g, "").trim();
  if (!text) return null;
  const raw = Number(text);
  if (!Number.isFinite(raw) || raw < 0 || raw > 9_999_999_999_999) return null;
  return raw.toFixed(2);
}

export function safeUrl(value: FormDataEntryValue | null, httpsOnly = false) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    const allowed = httpsOnly ? ["https:"] : ["https:", "http:"];
    return allowed.includes(parsed.protocol) ? parsed.toString().slice(0, 500) : null;
  } catch {
    return null;
  }
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.length <= 180;
}

export function isUuid(value: string | null | undefined): value is string {
  return Boolean(value && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value));
}

export function whatsappHref(value: string | null | undefined) {
  if (!value) return null;
  const digits = value.replace(/\D/g, "");
  if (digits.length < 8) return null;
  const normalized = digits.startsWith("0") && digits.length === 11 ? `88${digits}` : digits;
  return `https://wa.me/${normalized}`;
}

// Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) on CSV export.
export function csvCell(value: string | number | boolean | null | undefined) {
  const raw = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replaceAll('"', '""')}"`;
}
