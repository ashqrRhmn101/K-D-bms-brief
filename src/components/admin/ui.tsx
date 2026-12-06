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
  return <section className={`rounded-xl border border-[#e0e9e1] bg-white ${className}`}>
    {(title || action) && <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eaf0e9] px-4 py-3"><div>{title && <h2 className="text-[14px] font-semibold text-[#1e3728]">{title}</h2>}{description && <p className="mt-0.5 text-[11.5px] text-[#687c6e]">{description}</p>}</div>{action}</div>}
    <div className="p-4">{children}</div>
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

export async function Flash({ ok, err }: { ok?: string; err?: string }) {
  const [lang, dict] = await Promise.all([getLang(), import("@/lib/i18n")]);
  if (!ok && !err) return null;
  const message = err
    ? dict.translator(lang)(err === "forbidden" ? "forbidden" : err === "csrf" ? "forbidden" : "error")
    : dict.translator(lang)("saved");
  return <div role="status" className={`mb-4 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-[12px] font-semibold ${err ? "border-[#efcccc] bg-[#fdf2f1] text-[#8d3838]" : "border-[#cde5d2] bg-[#eff8f1] text-[#226443]"}`}>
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
