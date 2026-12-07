import type { ReactNode } from "react";
import { statusLabels } from "@/lib/format";
import { getLang } from "@/lib/i18n";

export async function PageHeader({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
    <div><h1 className="text-[24px] font-semibold tracking-[-.035em] text-[#183023] sm:text-[28px]">{title}</h1>{description && <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-[#5f7365]">{description}</p>}</div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>;
}

export function Card({ title, description, action, children, className = "" }: { title?: string; description?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`min-w-0 max-w-full overflow-hidden rounded-xl border border-[#e0e9e1] bg-white ${className}`}>
    {(title || action) && <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eaf0e9] px-4 py-3"><div className="min-w-0">{title && <h2 className="text-[14px] font-semibold text-[#1e3728]">{title}</h2>}{description && <p className="mt-0.5 text-[11.5px] text-[#687c6e]">{description}</p>}</div>{action}</div>}
    <div className="min-w-0 p-4">{children}</div>
  </section>;
}

export function Stat({ label, value, hint, tone = "mint" }: { label: string; value: string; hint?: string; tone?: "mint" | "amber" | "blue" | "violet" }) {
  const tones = { mint: "bg-[#eaf4eb] text-[#236b4a]", amber: "bg-[#fbf1df] text-[#96601c]", blue: "bg-[#eaf1f8] text-[#3f6688]", violet: "bg-[#f0ecf7] text-[#69578b]" };
  return <div className="rounded-xl border border-[#e0e9e1] bg-white p-4">
    <div className="flex items-start justify-between gap-2"><p className="text-[11px] font-semibold uppercase tracking-wide text-[#647a6b]">{label}</p><span className={`size-2 rounded-full ${tones[tone]}`} aria-hidden="true" /></div>
    <p className="mt-2 text-[22px] font-semibold leading-none tracking-[-.04em] text-[#172f21]">{value}</p>
    {hint && <p className="mt-1.5 text-[11px] text-[#6a7e70]">{hint}</p>}
  </div>;
}

export async function Badge({ status }: { status: string }) {
  const lang = await getLang();
  const item = statusLabels[status] ?? { bn: status, en: status, tone: "stone" };
  const tones: Record<string, string> = { green: "bg-[#e8f4ea] text-[#236b49]", amber: "bg-[#fbf1df] text-[#8b5a18]", red: "bg-[#faeae9] text-[#9a3434]", blue: "bg-[#eaf1f8] text-[#39617f]", stone: "bg-[#eff2ef] text-[#5b6d61]" };
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-bold ${tones[item.tone] ?? tones.stone}`}>{lang === "bn" ? item.bn : item.en}</span>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-lg border border-dashed border-[#d5e1d7] bg-[#fafcf9] px-4 py-7 text-center text-[12.5px] text-[#657a6c]">{children}</div>;
}

const errorMessages: Record<string, { bn: string; en: string }> = {
  forbidden: { bn: "এই কাজটি করার অনুমতি নেই।", en: "You do not have permission to do that." },
  csrf: { bn: "সেশন বা অনুরোধ যাচাই ব্যর্থ হয়েছে। পেজ রিলোড করে আবার চেষ্টা করুন।", en: "Security token check failed. Reload the page and try again." },
  active_required: { bn: "শুধুমাত্র ‘চালু (Active)’ অবস্থার প্রকল্প পাবলিক করা যাবে। আগে অবস্থা পরিবর্তন করুন।", en: "Only Active projects can be published. Change the project status to Active first." },
  duplicate: { bn: "এই কোড বা রেকর্ডটি আগে থেকেই আছে। অন্য একটি মান দিন।", en: "That code or record already exists. Choose a unique value." },
  invalid_amount: { bn: "সঠিক পরিমাণ (BDT) দিন।", en: "Enter a valid BDT amount." },
  invalid_percent: { bn: "শতাংশ ০ থেকে ১০০-এর মধ্যে হতে হবে।", en: "Percentages must be between 0 and 100." },
  invalid_url: { bn: "শুধুমাত্র বৈধ https:// লিংক গ্রহণযোগ্য।", en: "Only valid https:// URLs are allowed." },
  invalid_email: { bn: "সঠিক ইমেইল ঠিকানা দিন।", en: "Enter a valid email address." },
  invalid_code: { bn: "প্রকল্প কোডে শুধু ছোট হাতের ইংরেজি অক্ষর, সংখ্যা ও হাইফেন (-) ব্যবহার করুন।", en: "Project codes may use only lowercase letters, numbers and hyphens." },
  paid_exceeds_total: { bn: "পরিশোধিত টাকা মোট অর্ডারের চেয়ে বেশি হতে পারবে না।", en: "Paid amount cannot exceed the order total." },
  password_mismatch: { bn: "নতুন পাসওয়ার্ড দুটি মেলেনি।", en: "The new passwords do not match." },
  password_weak: { bn: "পাসওয়ার্ড কমপক্ষে ১২ অক্ষরের হতে হবে এবং বড় হাতের, ছোট হাতের অক্ষর, সংখ্যা ও চিহ্ন থাকতে হবে।", en: "Password must be 12+ characters with uppercase, lowercase, number and symbol." },
  password_wrong: { bn: "বর্তমান পাসওয়ার্ড সঠিক নয়।", en: "The current password is incorrect." },
  password: { bn: "পাসওয়ার্ড পরিবর্তন করা যায়নি। শর্তগুলো যাচাই করুন।", en: "Could not update the password. Check the requirements." },
};

export async function Flash({ ok, err }: { ok?: string; err?: string }) {
  const [lang, dict] = await Promise.all([getLang(), import("@/lib/i18n")]);
  if (!ok && !err) return null;
  const message = err
    ? (errorMessages[err]?.[lang] ?? dict.translator(lang)("error"))
    : ok === "login"
      ? (lang === "bn" ? "সফলভাবে লগইন সম্পন্ন হয়েছে।" : "Signed in successfully.")
      : dict.translator(lang)("saved");
  return <div role={err ? "alert" : "status"} className={`mb-4 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-[12px] font-semibold ${err ? "border-[#efcccc] bg-[#fdf2f1] text-[#8d3838]" : "border-[#cde5d2] bg-[#eff8f1] text-[#226443]"}`}>
    <span aria-hidden="true">{err ? "!" : "✓"}</span>{message}
  </div>;
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label className="block text-[11.5px] font-semibold text-[#46604f]"><span className="mb-1 block">{label}</span>{children}{hint && <span className="mt-1 block text-[10.5px] font-normal text-[#718477]">{hint}</span>}</label>;
}

export const inputClass = "w-full rounded-lg border border-[#d8e4da] bg-white px-3 py-2 text-[13px] font-normal text-[#21382a] outline-none placeholder:text-[#9aab9e] focus:border-[#4b8a68] focus:ring-2 focus:ring-[#bfe0c9]";
export const buttonClass = "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-[#0b5b40] px-3.5 py-2 text-[12px] font-bold text-white hover:bg-[#08452f] disabled:opacity-60";
export const secondaryButtonClass = "inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg border border-[#d8e4da] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#385444] hover:border-[#a9c7b1] hover:bg-[#f6faf6]";
export const dangerButtonClass = "inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg border border-[#edd3d1] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#933c3c] hover:bg-[#fdf3f2]";
