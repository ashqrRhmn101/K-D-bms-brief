import { Check, Coins, Download, FileText, RotateCcw, UserPlus } from "lucide-react";
import Link from "next/link";
import { CsrfField } from "@/components/admin/csrf-field";
import { PrintButton } from "@/components/admin/print-button";
import { Badge, Card, Empty, Field, Flash, PageHeader, buttonClass, dangerButtonClass, inputClass, secondaryButtonClass } from "@/components/admin/ui";
import { addInvestment, setInvestmentStatus } from "@/app/admin/actions/projects";
import { savePartner } from "@/app/admin/actions/partners";
import { listInvestments, listPartners, listProjects } from "@/lib/admin-data";
import { date, money } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminPartnersPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [params, lang, partners, investments, projects] = await Promise.all([searchParams, getLang(), listPartners(), listInvestments(), listProjects()]);
  const t = translator(lang);
  const bn = lang === "bn";
  const today = new Date().toISOString().slice(0, 10);
  return <>
    <PageHeader title={t("partners")} description={bn ? "কে কত টাকা, কবে, কোন প্রকল্পে দিয়েছেন—প্রতিটি জমা আলাদা ও অনুমোদনযোগ্য। মালিকানা ও লাভ-ক্ষতির অংশ আলাদা চুক্তির শর্ত।" : "Who contributed what, when and to which project — each entry separate and approvable. Ownership and profit/loss shares remain separate agreement terms."}>
      <a href="/api/admin/export?type=investments" className={secondaryButtonClass}><Download size={13} aria-hidden="true" />CSV</a>
    </PageHeader>
    <Flash ok={params.ok} err={params.err} />
    <div className="grid gap-4 xl:grid-cols-[1.15fr_.85fr]">
      <div className="min-w-0 space-y-4">
        <Card title={bn ? "পার্টনার তালিকা" : "Partner directory"} description={`${partners.length} ${bn ? "জন পার্টনার" : "partners"}`}>
          {partners.length ? <div className="space-y-2.5">{partners.map((partner) => <details key={partner.id} className="rounded-lg border border-[#e4ece5] p-3">
            <summary className="flex cursor-pointer items-start justify-between gap-2"><div><p className="text-[13px] font-semibold text-[#233d2d]">{partner.name}</p><p className="mt-0.5 text-[10.5px] text-[#6b7f71]">{partner.phone || "—"}{partner.email ? ` · ${partner.email}` : ""} · {partner.projectCount} {bn ? "প্রকল্প" : "projects"}</p></div><div className="text-right"><span className="block text-[13px] font-bold tabular-nums text-[#5b4a86]">{money(partner.contributed, lang)}</span><span className="text-[9.5px] font-semibold text-[#7a8d80]">{bn ? "অনুমোদিত জমা" : "approved capital"}</span></div></summary>
            <form action={savePartner} className="mt-3 grid gap-2 border-t border-[#eef2ee] pt-3 sm:grid-cols-2">
              <CsrfField /><input type="hidden" name="id" value={partner.id} /><input type="hidden" name="returnTo" value="/admin/partners" />
              <Field label={bn ? "নাম" : "Name"}><input name="name" required maxLength={160} defaultValue={partner.name} className={inputClass} /></Field>
              <Field label={bn ? "ফোন" : "Phone"}><input name="phone" maxLength={40} defaultValue={partner.phone ?? ""} className={inputClass} /></Field>
              <Field label="Email"><input name="email" type="email" maxLength={180} defaultValue={partner.email ?? ""} className={inputClass} /></Field>
              <Field label={bn ? "অবস্থা" : "Status"}><select name="status" defaultValue={partner.status} className={inputClass}><option value="active">{bn ? "সক্রিয়" : "Active"}</option><option value="inactive">{bn ? "নিষ্ক্রিয়" : "Inactive"}</option></select></Field>
              <Field label={bn ? "ঠিকানা" : "Address"}><input name="address" maxLength={400} defaultValue={partner.address ?? ""} className={inputClass} /></Field>
              <Field label={bn ? "নোট" : "Notes"}><input name="notes" maxLength={1000} defaultValue={partner.notes ?? ""} className={inputClass} /></Field>
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <button className={secondaryButtonClass} type="submit">{bn ? "পার্টনার আপডেট" : "Update partner"}</button>
                <Link href={`/admin/partners/${partner.id}`} className={buttonClass}><FileText size={13} aria-hidden="true" />{bn ? "স্টেটমেন্ট ও রসিদ" : "Statement & receipt"}</Link>
              </div>
            </form>
          </details>)}</div> : <Empty>{bn ? "এখনো কোনো পার্টনার নেই।" : "No partners yet."}</Empty>}
        </Card>
        <Card title={bn ? "সব বিনিয়োগ রেকর্ড" : "All contribution records"} action={<PrintButton label={bn ? "প্রিন্ট" : "Print"} />}>
          {investments.length ? <div className="overflow-x-auto"><table className="w-full min-w-[580px] text-left text-[11.5px]"><thead className="border-b border-[#e6eee7] text-[10px] font-bold uppercase tracking-wide text-[#5e7566]"><tr><th className="py-2 pr-2">{bn ? "তারিখ" : "Date"}</th><th className="py-2 pr-2">{bn ? "পার্টনার" : "Partner"}</th><th className="py-2 pr-2">{bn ? "প্রকল্প" : "Project"}</th><th className="py-2 pr-2 text-right">{bn ? "পরিমাণ" : "Amount"}</th><th className="py-2 pr-2">{bn ? "অবস্থা" : "Status"}</th><th className="py-2" /></tr></thead><tbody className="divide-y divide-[#f0f4f0]">{investments.map((entry) => <tr key={entry.id}><td className="py-2 pr-2 text-[#5b7162]">{date(entry.investedOn, lang)}</td><td className="py-2 pr-2 font-semibold text-[#294534]">{entry.partnerName}</td><td className="py-2 pr-2">{entry.projectName}</td><td className="py-2 pr-2 text-right font-semibold tabular-nums">{money(entry.amount, lang)}</td><td className="py-2 pr-2"><Badge status={entry.status} /></td><td className="py-2"><div className="flex justify-end gap-1">{entry.status === "pending" && <form action={setInvestmentStatus}><CsrfField /><input type="hidden" name="id" value={entry.id} /><input type="hidden" name="status" value="approved" /><input type="hidden" name="returnTo" value="/admin/partners" /><button type="submit" className={secondaryButtonClass}><Check size={12} aria-hidden="true" />{bn ? "অনুমোদন" : "Approve"}</button></form>}{entry.status === "approved" && <form action={setInvestmentStatus}><CsrfField /><input type="hidden" name="id" value={entry.id} /><input type="hidden" name="status" value="reversed" /><input type="hidden" name="returnTo" value="/admin/partners" /><button type="submit" className={dangerButtonClass}><RotateCcw size={12} aria-hidden="true" />{bn ? "রিভার্স" : "Reverse"}</button></form>}</div></td></tr>)}</tbody></table></div> : <Empty>{bn ? "কোনো বিনিয়োগ রেকর্ড নেই।" : "No contribution records."}</Empty>}
        </Card>
      </div>
      <div className="min-w-0 space-y-4">
        <Card title={bn ? "নতুন পার্টনার" : "New partner"}>
          <form action={savePartner} className="grid gap-2.5">
            <CsrfField /><input type="hidden" name="returnTo" value="/admin/partners" />
            <Field label={bn ? "নাম *" : "Name *"}><input name="name" required maxLength={160} className={inputClass} /></Field>
            <Field label={bn ? "ফোন" : "Phone"}><input name="phone" maxLength={40} className={inputClass} /></Field>
            <Field label="Email"><input name="email" type="email" maxLength={180} className={inputClass} /></Field>
            <Field label={bn ? "ঠিকানা" : "Address"}><input name="address" maxLength={400} className={inputClass} /></Field>
            <Field label={bn ? "নোট" : "Notes"}><textarea name="notes" rows={2} maxLength={1000} className={inputClass} /></Field>
            <button className={buttonClass} type="submit"><UserPlus size={14} aria-hidden="true" />{bn ? "পার্টনার সংরক্ষণ" : "Save partner"}</button>
          </form>
        </Card>
        <Card title={bn ? "জমা রেকর্ড করুন" : "Record a contribution"} description={bn ? "জমা প্রথমে অনুমোদনের অপেক্ষায় থাকবে; মোটে যোগ হবে অনুমোদনের পরে।" : "Contributions stay pending until approved and only then count toward totals."}>
          <form action={addInvestment} className="grid gap-2.5">
            <CsrfField /><input type="hidden" name="returnTo" value="/admin/partners" />
            <Field label={bn ? "প্রকল্প *" : "Project *"}><select name="projectId" required className={inputClass}>{projects.map((project) => <option key={project.id} value={project.id}>{bn ? project.nameBn || project.name : project.name}</option>)}</select></Field>
            <Field label={bn ? "পার্টনার *" : "Partner *"}><select name="partnerId" required className={inputClass}>{partners.map((partner) => <option key={partner.id} value={partner.id}>{partner.name}</option>)}</select></Field>
            <Field label={bn ? "পরিমাণ (BDT) *" : "Amount (BDT) *"}><input name="amount" type="number" required min="0.01" step="0.01" className={inputClass} /></Field>
            <Field label={bn ? "তারিখ *" : "Date *"}><input name="investedOn" type="date" required defaultValue={today} className={inputClass} /></Field>
            <Field label={bn ? "মাধ্যম" : "Method"}><select name="method" className={inputClass}><option value="bank">Bank</option><option value="cash">Cash</option><option value="bkash">bKash</option><option value="nagad">Nagad</option><option value="other">Other</option></select></Field>
            <Field label={bn ? "রেফারেন্স / TxID" : "Reference / TxID"}><input name="reference" maxLength={120} className={inputClass} /></Field>
            <button className={buttonClass} type="submit"><Coins size={14} aria-hidden="true" />{bn ? "জমা যোগ করুন" : "Add contribution"}</button>
          </form>
        </Card>
        <div className="rounded-xl border border-[#e7e1f2] bg-[#f8f5fc] p-4 text-[11.5px] leading-relaxed text-[#5f5478]"><p className="font-bold">{bn ? "হিসাবের নীতি" : "Accounting rule"}</p><p className="mt-1">{bn ? "মূলধন আয় নয়। মালিকানা, লাভের অংশ ও ক্ষতির অংশ মূলধনের পরিমাণ থেকে স্বয়ংক্রিয়ভাবে নির্ধারিত হয় না—এগুলো লিখিত চুক্তির শর্ত।" : "Capital is not income. Ownership, profit and loss shares are never inferred from the amount contributed; they follow written agreement terms."}</p></div>
      </div>
    </div>
  </>;
}
