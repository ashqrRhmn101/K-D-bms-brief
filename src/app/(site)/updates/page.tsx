import { CalendarDays } from "lucide-react";
import type { Metadata } from "next";
import { date } from "@/lib/format";
import { getLang } from "@/lib/i18n";
import { getPublicUpdates } from "@/lib/public-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Updates", description: "Administrator-approved project updates from Khalid’s Dreams." };

export default async function PublicUpdatesPage() {
  const [lang, updates, settings] = await Promise.all([getLang(), getPublicUpdates(30), (await import("@/lib/settings")).getSettings()]);
  if (!settings.publicUpdates) {
    return <div className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6"><h1 className="text-[24px] font-semibold text-[#172e21]">{lang === "bn" ? "আপডেট বিভাগটি বর্তমানে প্রাইভেট" : "Updates are currently private"}</h1><p className="mt-2 text-[13px] text-[#5c7063]">{lang === "bn" ? "অ্যাডমিন অনুমোদন করলে প্রকাশিত আপডেটগুলো এখানে দেখা যাবে।" : "Published updates will appear here once enabled by the administrator."}</p></div>;
  }
  return <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
    <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#4d7a5f]">{lang === "bn" ? "প্রকাশিত রেকর্ড" : "Published record"}</p>
    <h1 className="mt-1.5 text-[30px] font-[Inter_Variable] font-semibold tracking-[-.04em] text-[#172e21] sm:text-[38px]">{lang === "bn" ? "প্রকল্পের আপডেট" : "Project updates"}</h1>
    <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-[#5a7062]">{lang === "bn" ? "প্রতিটি আপডেট প্রকাশের আগে অ্যাডমিন পর্যালোচনা ও অনুমোদন করেছেন।" : "Every entry was reviewed and approved by an administrator before publication."}</p>
    {updates.length ? <div className="mt-7 space-y-4">{updates.map((update) => <article key={update.id} className="rounded-2xl border border-[#e0e9e1] bg-white p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6a7d70]"><span className="inline-flex items-center gap-1.5 font-medium"><CalendarDays size={13} aria-hidden="true" />{date(update.publishedAt, lang)}</span>{update.projectCode && <span className="rounded-full bg-[#eef5ef] px-2.5 py-1 font-bold text-[#2c6549]">{lang === "bn" ? update.projectNameBn || update.projectName : update.projectName}</span>}</div><h2 className="mt-2.5 text-[18px] font-semibold tracking-[-.02em] text-[#1c3426]">{lang === "bn" ? update.titleBn || update.titleEn : update.titleEn}</h2><p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-[#526a5b]">{lang === "bn" ? update.contentBn || update.contentEn : update.contentEn}</p></article>)}</div> : <div className="mt-7 rounded-2xl border border-dashed border-[#cfded2] bg-white px-6 py-12 text-center text-[13px] text-[#667b6c]">{lang === "bn" ? "এখনো কোনো অনুমোদিত আপডেট প্রকাশিত হয়নি।" : "No approved updates have been published yet."}</div>}
  </div>;
}
