import { ArrowLeft, Download, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/admin/print-button";
import { Badge, Card, Empty, Stat, secondaryButtonClass } from "@/components/admin/ui";
import { getPartnerDetail } from "@/lib/admin-data";
import { date, money, percent } from "@/lib/format";
import { getLang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function PartnerStatementPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, lang] = await Promise.all([params, getLang()]);
  const detail = await getPartnerDetail(id);
  if (!detail) notFound();
  const bn = lang === "bn";
  const { partner, entries, terms } = detail;
  const approvedTotal = entries.filter((e) => e.status === "approved").reduce((sum, e) => sum + Number(e.amount), 0);
  const pendingTotal = entries.filter((e) => e.status === "pending").reduce((sum, e) => sum + Number(e.amount), 0);
  const reversedTotal = entries.filter((e) => e.status === "reversed").reduce((sum, e) => sum + Number(e.amount), 0);
  const generatedOn = date(new Date(), lang, true);

  return <div className="space-y-4">
    <div className="print-hide flex items-center justify-between gap-2">
      <Link href="/admin/partners" className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#2a6749] hover:underline"><ArrowLeft size={14} aria-hidden="true" />{bn ? "পার্টনার তালিকায় ফিরুন" : "Back to partners"}</Link>
      <div className="flex items-center gap-2">
        <a href="/api/admin/export?type=investments" className={secondaryButtonClass}><Download size={13} aria-hidden="true" />CSV</a>
        <PrintButton label={bn ? "স্টেটমেন্ট প্রিন্ট / PDF" : "Print / Save PDF"} />
      </div>
    </div>

    <div className="rounded-xl border border-[#dce7dd] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e6eee7] pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#4d7a5f]">Khalid’s Dreams · {bn ? "পার্টনার বিনিয়োগ স্টেটমেন্ট" : "Partner Investment Statement"}</p>
          <h1 className="mt-1.5 text-[24px] font-semibold tracking-[-.03em] text-[#172e21]">{partner.name}</h1>
          <p className="mt-1 text-[12px] text-[#5e7264]">{partner.phone || "—"}{partner.email ? ` · ${partner.email}` : ""}{partner.address ? ` · ${partner.address}` : ""}</p>
        </div>
        <div className="text-right text-[11px] text-[#667a6c]">
          <Badge status={partner.status === "active" ? "active" : "archived"} />
          <p className="mt-1.5">{bn ? "প্রস্তুতের তারিখ:" : "Generated:"} {generatedOn}</p>
          <p className="mt-0.5 font-mono text-[10px]">REF: KD-STMT-{partner.id.slice(0, 8).toUpperCase()}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Stat label={bn ? "মোট অনুমোদিত মূলধন" : "Total approved capital"} value={money(approvedTotal, lang)} tone="violet" hint={bn ? "যাচাইকৃত জমা" : "Verified contributions"} />
        <Stat label={bn ? "অনুমোদনের অপেক্ষায়" : "Pending verification"} value={money(pendingTotal, lang)} tone="amber" hint={bn ? "মোটে যোগ নয়" : "Excluded from total"} />
        <Stat label={bn ? "রিভার্সড / সমন্বিত" : "Reversed entries"} value={money(reversedTotal, lang)} tone="blue" hint={bn ? "মূল রেকর্ড সংরক্ষিত" : "Retained for audit"} />
      </div>

      <div className="mt-6">
        <div className="mb-3"><h2 className="text-[18px] font-semibold tracking-[-.02em] text-[#183023]">{bn ? "প্রকল্পভিত্তিক চুক্তি ও মূলধন" : "Project agreements & capital breakdown"}</h2><p className="mt-0.5 text-[12px] text-[#5f7365]">{bn ? "মালিকানা, লাভ ও ক্ষতির শতাংশ লিখিত চুক্তি অনুযায়ী; মূলধনের শতকরা হার কেবল তথ্যের জন্য।" : "Ownership, profit and loss shares come from written terms; share of capital is informational only."}</p></div>
        {terms.length ? <div className="overflow-x-auto rounded-lg border border-[#e6eee7]"><table className="w-full min-w-[600px] text-left text-[12px]"><thead className="bg-[#f3f7f3] text-[10px] font-bold uppercase tracking-wide text-[#556f5f]"><tr><th className="p-3">{bn ? "প্রকল্প" : "Project"}</th><th className="p-3 text-right">{bn ? "পার্টনারের জমা" : "Partner capital"}</th><th className="p-3 text-right">{bn ? "প্রকল্পের মোট জমা" : "Project total"}</th><th className="p-3 text-right">{bn ? "জমার %" : "% of capital"}</th><th className="p-3 text-right">{bn ? "মালিকানা" : "Ownership"}</th><th className="p-3 text-right">{bn ? "লাভ" : "Profit"}</th><th className="p-3 text-right">{bn ? "ক্ষতি" : "Loss"}</th></tr></thead><tbody className="divide-y divide-[#edf2ed]">{terms.map((row) => {
          const total = Number(row.projectTotalCapital);
          const own = Number(row.partnerProjectCapital);
          const ratio = total > 0 ? ((own / total) * 100).toFixed(2) : "0.00";
          return <tr key={row.id}><td className="p-3 font-semibold text-[#233d2d]">{bn ? row.projectNameBn || row.projectName : row.projectName}<span className="block font-mono text-[10px] font-normal text-[#728577]">{row.projectCode}</span></td><td className="p-3 text-right font-semibold tabular-nums text-[#52407c]">{money(own, lang)}</td><td className="p-3 text-right tabular-nums text-[#5b7162]">{money(total, lang)}</td><td className="p-3 text-right tabular-nums">{ratio}%</td><td className="p-3 text-right tabular-nums">{percent(row.ownershipPercent, lang)}</td><td className="p-3 text-right tabular-nums">{percent(row.profitShare, lang)}</td><td className="p-3 text-right tabular-nums">{percent(row.lossShare, lang)}</td></tr>;
        })}</tbody></table></div> : <Empty>{bn ? "কোনো প্রকল্পের চুক্তি এখনো নথিভুক্ত হয়নি।" : "No project agreements recorded yet."}</Empty>}
      </div>

      <div className="mt-6">
        <Card title={bn ? "তারিখভিত্তিক জমার রসিদ তালিকা" : "Dated contribution receipts"} description={`${entries.length} ${bn ? "টি রেকর্ড" : "records"}`}>
          {entries.length ? <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-[11.5px]"><thead className="border-b border-[#e6eee7] text-[10px] font-bold uppercase tracking-wide text-[#5e7566]"><tr><th className="py-2 pr-2">{bn ? "রসিদ নং" : "Receipt ID"}</th><th className="py-2 pr-2">{bn ? "তারিখ" : "Date"}</th><th className="py-2 pr-2">{bn ? "প্রকল্প" : "Project"}</th><th className="py-2 pr-2">{bn ? "মাধ্যম ও রেফারেন্স" : "Method & reference"}</th><th className="py-2 pr-2 text-right">{bn ? "পরিমাণ (BDT)" : "Amount (BDT)"}</th><th className="py-2">{bn ? "অবস্থা" : "Status"}</th></tr></thead><tbody className="divide-y divide-[#f0f4f0]">{entries.map((entry) => <tr key={entry.id}><td className="py-2 pr-2 font-mono text-[10px] text-[#667a6c]">KD-INV-{entry.id.slice(0, 8).toUpperCase()}</td><td className="py-2 pr-2 whitespace-nowrap text-[#5b7162]">{date(entry.investedOn, lang)}</td><td className="py-2 pr-2 font-semibold text-[#294534]">{bn ? entry.projectNameBn || entry.projectName : entry.projectName}</td><td className="py-2 pr-2 capitalize">{entry.method}{entry.reference ? ` · ${entry.reference}` : ""}{entry.notes ? <span className="block text-[10px] normal-case text-[#75887b]">{entry.notes}</span> : null}</td><td className="py-2 pr-2 text-right font-semibold tabular-nums">{money(entry.amount, lang)}</td><td className="py-2"><Badge status={entry.status} /></td></tr>)}</tbody></table></div> : <Empty>{bn ? "কোনো জমা রেকর্ড নেই।" : "No contributions recorded."}</Empty>}
        </Card>
      </div>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4 border-t border-dashed border-[#d8e4da] pt-4 text-[10.5px] text-[#677b6d]">
        <p className="flex max-w-xl items-start gap-1.5 leading-relaxed"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#2b7150]" aria-hidden="true" />{bn ? "সতর্কতা: কেবল ‘অনুমোদিত (Approved)’ চিহ্নিত জমাগুলো মোট মূলধনে গণনা করা হয়েছে। মূলধন ব্যবসার আয় নয়; লাভ-ক্ষতির বণ্টন লিখিত চুক্তি অনুযায়ী প্রযোজ্য।" : "Note: Only entries marked Approved are included in total capital. Capital is not operating income; profit/loss distribution follows written agreement terms."}</p>
        <div className="min-w-[160px] text-center"><div className="h-7 border-b border-[#9ab0a0]" /><p className="mt-1 font-semibold">{bn ? "অনুমোদনকারীর স্বাক্ষর" : "Authorised signature"}</p></div>
      </div>
    </div>
  </div>;
}
