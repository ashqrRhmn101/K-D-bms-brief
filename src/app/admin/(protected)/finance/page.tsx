import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Download, Receipt, RotateCcw } from "lucide-react";
import Link from "next/link";
import { CsrfField } from "@/components/admin/csrf-field";
import { Badge, Card, Empty, Field, Flash, PageHeader, Stat, buttonClass, dangerButtonClass, inputClass, secondaryButtonClass } from "@/components/admin/ui";
import { addTransaction, reverseTransaction } from "@/app/admin/actions/projects";
import { getFinanceTotals, listProjects, listTransactions } from "@/lib/admin-data";
import { date, dateInput, money, transactionKindLabels } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminFinancePage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string; kind?: string; project?: string }> }) {
  const [params, lang, totals, transactions, projects] = await Promise.all([searchParams, getLang(), getFinanceTotals(), listTransactions(), listProjects()]);
  const t = translator(lang);
  const bn = lang === "bn";
  const filtered = transactions.filter((entry) => (!params.kind || entry.kind === params.kind) && (!params.project || entry.projectId === params.project));
  const today = dateInput(new Date());
  const kinds = Object.entries(transactionKindLabels);
  return <>
    <PageHeader title={t("finance")} description={bn ? "স্বীকৃত আয়, ব্যয়, উত্তোলন, ঋণ ও ট্রান্সফার আলাদা ধরন হিসেবে সংরক্ষিত। আয় − ব্যয় = পরিচালন ফলাফল; মূলধন ও ঋণ কখনো আয় নয়।" : "Income, expenses, withdrawals, loans and transfers stay separate. Income − expense = operating result; capital and loans are never income."}>
      <a href="/api/admin/export?type=transactions" className={secondaryButtonClass}><Download size={13} aria-hidden="true" />CSV</a>
    </PageHeader>
    <Flash ok={params.ok} err={params.err} />
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <Stat label={bn ? "স্বীকৃত আয়" : "Approved income"} value={money(totals.income, lang)} tone="blue" />
      <Stat label={bn ? "স্বীকৃত ব্যয়" : "Approved expenses"} value={money(totals.expense, lang)} tone="amber" />
      <Stat label={bn ? "পরিচালন ফলাফল" : "Operating result"} value={money(Number(totals.income) - Number(totals.expense), lang)} tone="mint" hint={bn ? "আয় − ব্যয়" : "Income − expense"} />
      <Stat label={bn ? "অনুমোদিত মূলধন" : "Approved capital"} value={money(totals.capital, lang)} tone="violet" hint={bn ? "আয় নয়" : "Not income"} />
      <Stat label={bn ? "পার্টনার উত্তোলন" : "Withdrawals"} value={money(totals.withdrawals, lang)} tone="amber" hint={bn ? "ব্যয় নয়" : "Not expense"} />
      <Stat label={bn ? "নিট ঋণ দায়" : "Net loan balance"} value={money(totals.loansNet, lang)} tone="blue" hint={bn ? "মূলধন থেকে আলাদা" : "Separate from capital"} />
    </div>
    <div className="mt-4 grid gap-4 xl:grid-cols-[.8fr_1.5fr]">
      <Card title={bn ? "লেনদেন যোগ করুন" : "Add an entry"} description={bn ? "প্রতিটি লেনদেন আলাদা ও অডিটযোগ্য। পোস্ট হলে মুছা যাবে না, ভুল হলে রিভার্স করুন।" : "Each entry is audited. Posted rows cannot be deleted; use Reversal instead."}>
        <form action={addTransaction} className="grid gap-2.5">
          <CsrfField /><input type="hidden" name="returnTo" value="/admin/finance" />
          <Field label={bn ? "ধরন *" : "Type *"}><select name="kind" className={inputClass}>{kinds.map(([key, item]) => <option key={key} value={key}>{bn ? item.bn : item.en}</option>)}</select></Field>
          <Field label={bn ? "পরিমাণ (BDT) *" : "Amount (BDT) *"}><input name="amount" type="number" required min="0.01" step="0.01" className={inputClass} /></Field>
          <Field label={bn ? "তারিখ *" : "Date *"}><input name="occurredOn" type="date" required defaultValue={today} className={inputClass} /></Field>
          <Field label={bn ? "প্রকল্প" : "Project"}><select name="projectId" defaultValue={params.project ?? ""} className={inputClass}><option value="">{bn ? "— সাধারণ / নির্বাচন নেই —" : "— general / none —"}</option>{projects.map((project) => <option key={project.id} value={project.id}>{bn ? project.nameBn || project.name : project.name}</option>)}</select></Field>
          <Field label={bn ? "খাত" : "Category"}><input name="category" maxLength={80} className={inputClass} placeholder={bn ? "যেমন: বীজ, খাদ্য, বিক্রয়" : "e.g. seed, feed, sales"} /></Field>
          <Field label={bn ? "বিবরণ *" : "Description *"}><input name="description" required maxLength={240} className={inputClass} /></Field>
          <button className={buttonClass} type="submit"><Receipt size={14} aria-hidden="true" />{bn ? "লেনদেন সংরক্ষণ" : "Save entry"}</button>
        </form>
      </Card>
      <Card title={bn ? "লেনদেন লেজার" : "Transaction ledger"} description={`${filtered.length} ${bn ? "টি এন্ট্রি" : "entries"}`} action={<div className="flex flex-wrap gap-1"><Link href="/admin/finance" className={`rounded-md border px-2 py-1 text-[10.5px] font-bold ${!params.kind && !params.project ? "border-[#0b5b40] bg-[#0b5b40] text-white" : "border-[#d8e4da] text-[#3d5a48]"}`}>{bn ? "সব" : "All"}</Link>{(["income", "expense", "withdrawal", "loan", "transfer"] as const).map((k) => <Link key={k} href={`/admin/finance?kind=${k}`} className={`rounded-md border px-2 py-1 text-[10.5px] font-bold ${params.kind === k ? "border-[#0b5b40] bg-[#0b5b40] text-white" : "border-[#d8e4da] text-[#3d5a48]"}`}>{bn ? transactionKindLabels[k].bn.split(" ")[0] : transactionKindLabels[k].en}</Link>)}</div>}>
        {filtered.length ? <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-[11.5px]"><thead className="border-b border-[#e6eee7] text-[10px] font-bold uppercase tracking-wide text-[#5e7566]"><tr><th className="py-2 pr-2">{bn ? "তারিখ" : "Date"}</th><th className="py-2 pr-2">{bn ? "বিবরণ ও ধরন" : "Description & type"}</th><th className="py-2 pr-2">{bn ? "প্রকল্প" : "Project"}</th><th className="py-2 pr-2 text-right">{bn ? "পরিমাণ" : "Amount"}</th><th className="py-2 pr-2">{bn ? "অবস্থা" : "Status"}</th><th className="py-2" /></tr></thead><tbody className="divide-y divide-[#f0f4f0]">{filtered.map((entry) => {
          const meta = transactionKindLabels[entry.kind] ?? { bn: entry.kind, en: entry.kind, sign: "+" };
          return <tr key={entry.id}><td className="whitespace-nowrap py-2 pr-2 text-[#5b7162]">{date(entry.occurredOn, lang)}</td><td className="py-2 pr-2"><span className="flex items-center gap-1.5 font-semibold text-[#274432]">{entry.kind === "income" ? <ArrowDownLeft size={12} className="text-[#23704d]" aria-hidden="true" /> : entry.kind === "transfer" ? <ArrowLeftRight size={12} className="text-[#456888]" aria-hidden="true" /> : <ArrowUpRight size={12} className="text-[#9a5c1d]" aria-hidden="true" />}{entry.description}</span><span className="text-[10px] text-[#7a8d80]">{bn ? meta.bn : meta.en}{entry.category ? ` · ${entry.category}` : ""}</span></td><td className="py-2 pr-2">{entry.projectName || (bn ? "সাধারণ" : "General")}</td><td className={`py-2 pr-2 text-right font-semibold tabular-nums ${entry.kind === "income" ? "text-[#1d6b48]" : entry.kind === "expense" ? "text-[#97581b]" : "text-[#405c77]"}`}>{meta.sign}{money(entry.amount, lang)}</td><td className="py-2 pr-2"><Badge status={entry.status} /></td><td className="py-2">{entry.status === "approved" && <form action={reverseTransaction}><CsrfField /><input type="hidden" name="id" value={entry.id} /><input type="hidden" name="returnTo" value="/admin/finance" /><button type="submit" className={dangerButtonClass}><RotateCcw size={12} aria-hidden="true" />{bn ? "রিভার্স" : "Reverse"}</button></form>}</td></tr>;
        })}</tbody></table></div> : <Empty>{bn ? "কোনো লেনদেন পাওয়া যায়নি।" : "No transactions found."}</Empty>}
        <p className="mt-3 border-t border-[#eef2ee] pt-2 text-[10.5px] leading-relaxed text-[#718477]">{bn ? "পোস্ট করা এন্ট্রি সম্পাদনা বা মুছে ফেলা যায় না। ভুল হলে রিভার্স করুন—মূল এন্ট্রি অডিটে থাকে। অ্যাকাউন্ট ট্রান্সফার, ঋণ ও পার্টনার উত্তোলন পরিচালন আয় বা ব্যয়ে যুক্ত হয় না।" : "Posted entries cannot be edited or deleted. Reverse a mistake instead; the original remains in the audit trail. Transfers, loans and withdrawals never affect operating income or expense."}</p>
      </Card>
    </div>
  </>;
}
