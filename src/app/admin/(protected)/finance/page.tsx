import { ArrowDownLeft, ArrowUpRight, Receipt, RotateCcw } from "lucide-react";
import Link from "next/link";
import { CsrfField } from "@/components/admin/csrf-field";
import { Badge, Card, Empty, Field, Flash, PageHeader, Stat, buttonClass, dangerButtonClass, inputClass } from "@/components/admin/ui";
import { addTransaction, reverseTransaction } from "@/app/admin/actions/projects";
import { getFinanceTotals, listProjects, listTransactions } from "@/lib/admin-data";
import { date, money } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminFinancePage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string; kind?: string; project?: string }> }) {
  const [params, lang, totals, transactions, projects] = await Promise.all([searchParams, getLang(), getFinanceTotals(), listTransactions(), listProjects()]);
  const t = translator(lang);
  const bn = lang === "bn";
  const filtered = transactions.filter((entry) => (!params.kind || entry.kind === params.kind) && (!params.project || entry.projectId === params.project));
  const today = new Date().toISOString().slice(0, 10);
  return <>
    <PageHeader title={t("finance")} description={bn ? "অনুমোদিত আয় ও ব্যয়ের হিসাব। আয় − ব্যয় = পরিচালন ফলাফল; মূলধন এর মধ্যে পড়ে না।" : "Approved income and expenses. Income − expense = operating result; capital is separate."} />
    <Flash ok={params.ok} err={params.err} />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Stat label={bn ? "অনুমোদিত আয়" : "Approved income"} value={money(totals.income, lang)} tone="blue" />
      <Stat label={bn ? "অনুমোদিত ব্যয়" : "Approved expenses"} value={money(totals.expense, lang)} tone="amber" />
      <Stat label={bn ? "পরিচালন ফলাফল" : "Operating result"} value={money(Number(totals.income) - Number(totals.expense), lang)} tone="mint" hint={bn ? "মূলধন ও উত্তোলন ছাড়াই" : "Excluding capital and withdrawals"} />
      <Stat label={bn ? "অনুমোদিত মূলধন" : "Approved capital"} value={money(totals.capital, lang)} tone="violet" hint={bn ? "আয় নয়" : "Not income"} />
    </div>
    <div className="mt-4 grid gap-4 xl:grid-cols-[.8fr_1.5fr]">
      <Card title={bn ? "লেনদেন যোগ করুন" : "Add an entry"} description={bn ? "আয় বা ব্যয়—প্রতিটি এন্ট্রি আলাদা ও অডিটযোগ্য।" : "Income or expense — each entry separate and audited."}>
        <form action={addTransaction} className="grid gap-2.5">
          <CsrfField /><input type="hidden" name="returnTo" value="/admin/finance" />
          <Field label={bn ? "ধরন *" : "Type *"}><select name="kind" className={inputClass}><option value="income">{bn ? "আয়" : "Income"}</option><option value="expense">{bn ? "ব্যয়" : "Expense"}</option></select></Field>
          <Field label={bn ? "পরিমাণ (BDT) *" : "Amount (BDT) *"}><input name="amount" type="number" required min="0.01" step="0.01" className={inputClass} /></Field>
          <Field label={bn ? "তারিখ *" : "Date *"}><input name="occurredOn" type="date" required defaultValue={today} className={inputClass} /></Field>
          <Field label={bn ? "প্রকল্প" : "Project"}><select name="projectId" className={inputClass}><option value="">{bn ? "— সাধারণ / নির্বাচন নেই —" : "— general / none —"}</option>{projects.map((project) => <option key={project.id} value={project.id}>{bn ? project.nameBn || project.name : project.name}</option>)}</select></Field>
          <Field label={bn ? "খাত" : "Category"}><input name="category" maxLength={80} className={inputClass} placeholder={bn ? "যেমন: বীজ, খাদ্য" : "e.g. seed, feed"} /></Field>
          <Field label={bn ? "বিবরণ *" : "Description *"}><input name="description" required maxLength={240} className={inputClass} /></Field>
          <button className={buttonClass} type="submit"><Receipt size={14} aria-hidden="true" />{bn ? "লেনদেন সংরক্ষণ" : "Save entry"}</button>
        </form>
      </Card>
      <Card title={bn ? "লেনদেন লেজার" : "Transaction ledger"} action={<div className="flex flex-wrap gap-1.5"><Link href="/admin/finance" className="rounded-md border border-[#d8e4da] px-2 py-1 text-[10.5px] font-bold text-[#3d5a48]">{bn ? "সব" : "All"}</Link><Link href="/admin/finance?kind=income" className="rounded-md border border-[#d8e4da] px-2 py-1 text-[10.5px] font-bold text-[#3d5a48]">{bn ? "আয়" : "Income"}</Link><Link href="/admin/finance?kind=expense" className="rounded-md border border-[#d8e4da] px-2 py-1 text-[10.5px] font-bold text-[#3d5a48]">{bn ? "ব্যয়" : "Expense"}</Link></div>}>
        {filtered.length ? <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-[11.5px]"><thead className="border-b border-[#e6eee7] text-[10px] font-bold uppercase tracking-wide text-[#5e7566]"><tr><th className="py-2 pr-2">{bn ? "তারিখ" : "Date"}</th><th className="py-2 pr-2">{bn ? "বিবরণ" : "Description"}</th><th className="py-2 pr-2">{bn ? "প্রকল্প" : "Project"}</th><th className="py-2 pr-2 text-right">{bn ? "পরিমাণ" : "Amount"}</th><th className="py-2 pr-2">{bn ? "অবস্থা" : "Status"}</th><th className="py-2" /></tr></thead><tbody className="divide-y divide-[#f0f4f0]">{filtered.map((entry) => <tr key={entry.id}><td className="py-2 pr-2 whitespace-nowrap text-[#5b7162]">{date(entry.occurredOn, lang)}</td><td className="py-2 pr-2"><span className="flex items-center gap-1.5 font-semibold text-[#274432]">{entry.kind === "income" ? <ArrowDownLeft size={12} className="text-[#23704d]" aria-hidden="true" /> : <ArrowUpRight size={12} className="text-[#9a5c1d]" aria-hidden="true" />}{entry.description}</span><span className="text-[10px] text-[#7a8d80]">{entry.category || "—"}</span></td><td className="py-2 pr-2">{entry.projectName || (bn ? "সাধারণ" : "General")}</td><td className={`py-2 pr-2 text-right font-semibold tabular-nums ${entry.kind === "income" ? "text-[#1d6b48]" : "text-[#97581b]"}`}>{money(entry.amount, lang)}</td><td className="py-2 pr-2"><Badge status={entry.status} /></td><td className="py-2">{entry.status === "approved" && <form action={reverseTransaction}><CsrfField /><input type="hidden" name="id" value={entry.id} /><input type="hidden" name="returnTo" value="/admin/finance" /><button type="submit" className={dangerButtonClass}><RotateCcw size={12} aria-hidden="true" />{bn ? "রিভার্স" : "Reverse"}</button></form>}</td></tr>)}</tbody></table></div> : <Empty>{bn ? "কোনো লেনদেন পাওয়া যায়নি।" : "No transactions found."}</Empty>}
        <p className="mt-3 border-t border-[#eef2ee] pt-2 text-[10.5px] leading-relaxed text-[#718477]">{bn ? "পোস্ট করা এন্ট্রি সম্পাদনা বা মুছে ফেলা যায় না। ভুল হলে রিভার্স করুন—মূল এন্ট্রি অডিটে থাকে। এই মডিউলটি সরল ব্যবস্থাপনা রিপোর্ট, ডাবল-এন্ট্রি স্টেটমেন্ট নয়।" : "Posted entries cannot be edited or deleted. Reverse a mistake instead; the original remains in the audit trail. This is a management ledger, not double-entry statements."}</p>
      </Card>
    </div>
  </>;
}
