import { ArrowLeft, ArrowUpRight, Check, Clock, Globe2, Receipt, RotateCcw, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CsrfField } from "@/components/admin/csrf-field";
import { Badge, Card, Empty, Field, Flash, PageHeader, buttonClass, dangerButtonClass, inputClass, secondaryButtonClass } from "@/components/admin/ui";
import { addInvestment, addProjectActivity, addTransaction, deleteProjectActivity, removeProjectPartner, saveProject, saveProjectPartner, setInvestmentStatus, setProjectVisibility } from "@/app/admin/actions/projects";
import { getProject, listCategories, listPartners, listProjectActivities, listProjectInvestments, listProjectMembers, listProjectTransactions } from "@/lib/admin-data";
import { activityKindLabels, date, dateInput, money, transactionKindLabels } from "@/lib/format";
import { getLang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [{ id }, query, lang] = await Promise.all([params, searchParams, getLang()]);
  const project = await getProject(id);
  if (!project) notFound();
  const [categories, partners, investments, members, projectTransactions, activities] = await Promise.all([
    listCategories(), listPartners(), listProjectInvestments(id), listProjectMembers(id), listProjectTransactions(id), listProjectActivities(id),
  ]);
  const bn = lang === "bn";
  const net = Number(project.income) - Number(project.expense);
  const back = `/admin/projects/${id}`;
  const today = dateInput(new Date());
  const totalCapital = Number(project.invested);
  return <>
    <Link href="/admin/projects" className="mb-3 inline-flex items-center gap-1.5 text-[12px] font-bold text-[#2a6749] hover:underline"><ArrowLeft size={14} aria-hidden="true" />{bn ? "সব প্রকল্প" : "All projects"}</Link>
    <PageHeader title={bn ? project.nameBn || project.name : project.name} description={`${project.code} · ${bn ? project.categoryBn : project.categoryEn}${!project.categoryIsPublic ? (bn ? " (ক্যাটাগরি বর্তমানে প্রাইভেট)" : " (category currently hidden)") : ""}`}>
      <Badge status={project.status} />
      <form action={setProjectVisibility}><CsrfField /><input type="hidden" name="id" value={project.id} /><input type="hidden" name="returnTo" value={back} /><input type="hidden" name="publish" value={project.isPublic ? "false" : "true"} /><button type="submit" className={secondaryButtonClass}>{project.isPublic ? (bn ? "প্রকাশ বন্ধ" : "Unpublish") : (bn ? "পাবলিক প্রকাশ" : "Publish publicly")}</button></form>
      {project.isPublic && project.categoryIsPublic && <a href={`/projects/${project.code}`} target="_blank" rel="noreferrer" className={secondaryButtonClass}><Globe2 size={13} aria-hidden="true" />{bn ? "পাবলিক পেজ" : "Public page"}</a>}
    </PageHeader>
    <Flash ok={query.ok} err={query.err} />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[{ label: bn ? "অনুমোদিত মূলধন" : "Approved capital", value: money(project.invested, lang), tone: "text-[#443a75]" }, { label: bn ? "আয়" : "Income", value: money(project.income, lang), tone: "text-[#1d6b48]" }, { label: bn ? "ব্যয়" : "Expense", value: money(project.expense, lang), tone: "text-[#99601b]" }, { label: bn ? "পরিচালন ফলাফল" : "Operating result", value: money(net, lang), tone: net >= 0 ? "text-[#1d6b48]" : "text-[#973b39]" }].map((item) => <div key={item.label} className="rounded-xl border border-[#e0e9e1] bg-white p-4"><p className="text-[10.5px] font-bold uppercase tracking-wide text-[#697e70]">{item.label}</p><p className={`mt-1.5 text-[20px] font-semibold tracking-[-.03em] ${item.tone}`}>{item.value}</p></div>)}
    </div>
    <p className="mt-2 text-[10.5px] leading-relaxed text-[#718477]">{bn ? "মূলধন, ঋণ, উত্তোলন বা ট্রান্সফার কখনো আয় নয়। ফলাফল = অনুমোদিত আয় − অনুমোদিত ব্যয়। রিভার্সড এন্ট্রি বাদ যায়।" : "Capital, loans, withdrawals and transfers are never income. Result = approved income − approved expense; reversed entries are excluded."}</p>

    <div className="mt-4 grid gap-4 xl:grid-cols-2">
      <Card title={bn ? "প্রকল্পের তথ্য সম্পাদনা" : "Edit project profile"}>
        <form action={saveProject} className="grid gap-3 sm:grid-cols-2">
          <CsrfField /><input type="hidden" name="id" value={project.id} /><input type="hidden" name="returnTo" value={back} />
          <Field label={bn ? "কোড" : "Code"}><input name="code" required maxLength={40} pattern="[a-z0-9][a-z0-9-]{1,39}" defaultValue={project.code} className={inputClass} /></Field>
          <Field label={bn ? "অবস্থা" : "Status"}><select name="status" defaultValue={project.status} className={inputClass}>{["planned", "active", "on_hold", "completed", "archived"].map((status) => <option key={status} value={status}>{status}</option>)}</select></Field>
          <Field label={bn ? "নাম (English)" : "Name (English)"}><input name="name" required maxLength={160} defaultValue={project.name} className={inputClass} /></Field>
          <Field label={bn ? "নাম (বাংলা)" : "Name (Bengali)"}><input name="nameBn" maxLength={160} defaultValue={project.nameBn ?? ""} className={inputClass} /></Field>
          <Field label={bn ? "ক্যাটাগরি" : "Category"}><select name="categoryId" defaultValue={project.categoryId} className={inputClass}>{categories.map((category) => <option key={category.id} value={category.id}>{bn ? category.nameBn : category.nameEn}</option>)}</select></Field>
          <Field label={bn ? "শুরুর তারিখ" : "Start date"}><input type="date" name="startDate" defaultValue={project.startDate ?? ""} className={inputClass} /></Field>
          <Field label={bn ? "অভ্যন্তরীণ লোকেশন" : "Internal location"}><input name="location" maxLength={240} defaultValue={project.location ?? ""} className={inputClass} /></Field>
          <Field label={bn ? "পাবলিক লোকেশন" : "Public location"}><input name="publicLocation" maxLength={160} defaultValue={project.publicLocation ?? ""} className={inputClass} /></Field>
          <Field label={bn ? "বাজেট (BDT)" : "Budget (BDT)"}><input type="number" name="budget" min="0" step="0.01" defaultValue={project.budget ?? ""} className={inputClass} /></Field>
          <div className="hidden sm:block" />
          <Field label={bn ? "বিবরণ (English)" : "Description (English)"}><textarea name="description" rows={4} maxLength={4000} defaultValue={project.description ?? ""} className={inputClass} /></Field>
          <Field label={bn ? "বিবরণ (বাংলা)" : "Description (Bengali)"}><textarea name="descriptionBn" rows={4} maxLength={4000} defaultValue={project.descriptionBn ?? ""} className={inputClass} /></Field>
          <label className="flex items-start gap-2 rounded-lg bg-[#f6faf6] p-3 text-[11px] font-semibold text-[#3d5a48] sm:col-span-2"><input type="checkbox" name="isPublic" defaultChecked={project.isPublic} className="mt-0.5 size-4 accent-[#0b5b40]" /><span>{bn ? "পাবলিক প্রকাশ অনুমোদিত (শুধু চালু প্রকল্প প্রকাশ হবে)" : "Public publication approved (only active projects can publish)"}</span></label>
          <div className="sm:col-span-2"><button className={buttonClass} type="submit">{bn ? "পরিবর্তন সংরক্ষণ" : "Save changes"}</button></div>
        </form>
      </Card>

      <Card title={bn ? "পার্টনারশিপ শর্ত ও হিসাব" : "Partnership terms & summary"} description={bn ? "মালিকানা, লাভ ও ক্ষতির শতাংশ আলাদা রাখুন—মূলধন থেকে স্বয়ংক্রিয় নয়।" : "Keep ownership, profit and loss shares separate; never derived from capital."}>
        {members.length ? <ul className="divide-y divide-[#eef2ee]">{members.map((member) => {
          const shareOfCapital = totalCapital > 0 ? ((Number(member.contributed) / totalCapital) * 100).toFixed(1) : "0.0";
          return <li key={member.id} className="flex items-start justify-between gap-2 py-2.5 first:pt-0"><div><Link href={`/admin/partners/${member.partnerId}`} className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1f5c3f] hover:underline"><Users size={13} aria-hidden="true" />{member.partnerName}</Link><p className="mt-1 text-[10.5px] text-[#53427a] font-semibold">{bn ? "অনুমোদিত জমা:" : "Approved capital:"} {money(member.contributed, lang)} ({shareOfCapital}% {bn ? "মোট জমার" : "of capital"})</p><p className="mt-0.5 text-[10.5px] text-[#637a6a]">{bn ? "মালিকানা" : "Ownership"} {member.ownershipPercent ?? "—"}% · {bn ? "লাভ" : "Profit"} {member.profitShare ?? "—"}% · {bn ? "ক্ষতি" : "Loss"} {member.lossShare ?? "—"}%</p>{member.notes && <p className="mt-1 text-[10.5px] text-[#718477]">{member.notes}</p>}</div><form action={removeProjectPartner}><CsrfField /><input type="hidden" name="id" value={member.id} /><input type="hidden" name="returnTo" value={back} /><button className={dangerButtonClass} type="submit">{bn ? "সরান" : "Remove"}</button></form></li>;
        })}</ul> : <Empty>{bn ? "এখনো কোনো পার্টনার যুক্ত হয়নি।" : "No partners added yet."}</Empty>}
        <form action={saveProjectPartner} className="mt-3 grid gap-2 border-t border-[#eef2ee] pt-3 sm:grid-cols-2">
          <CsrfField /><input type="hidden" name="projectId" value={project.id} /><input type="hidden" name="returnTo" value={back} />
          <Field label={bn ? "পার্টনার" : "Partner"}><select name="partnerId" required className={inputClass}>{partners.map((partner) => <option key={partner.id} value={partner.id}>{partner.name}</option>)}</select></Field>
          <Field label={bn ? "মালিকানা %" : "Ownership %"}><input type="number" name="ownershipPercent" min="0" max="100" step="0.01" className={inputClass} /></Field>
          <Field label={bn ? "লাভের অংশ %" : "Profit share %"}><input type="number" name="profitShare" min="0" max="100" step="0.01" className={inputClass} /></Field>
          <Field label={bn ? "ক্ষতির অংশ %" : "Loss share %"}><input type="number" name="lossShare" min="0" max="100" step="0.01" className={inputClass} /></Field>
          <div className="sm:col-span-2"><Field label={bn ? "চুক্তির নোট" : "Agreement note"}><input name="notes" maxLength={500} className={inputClass} /></Field></div>
          <div className="sm:col-span-2"><button className={secondaryButtonClass} type="submit">{bn ? "শর্ত সংরক্ষণ / হালনাগাদ" : "Save / update terms"}</button></div>
        </form>
      </Card>
    </div>

    <div className="mt-4 grid gap-4 xl:grid-cols-[1.3fr_1fr]">
      <Card title={bn ? "ইনভেস্টমেন্ট লেজার" : "Investment ledger"} description={bn ? "প্রতিটি জমা আলাদা এন্ট্রি; অনুমোদনের আগে মোটে যোগ হয় না।" : "Each contribution is a separate entry; excluded from totals until approved."}>
        {investments.length ? <div className="overflow-x-auto"><table className="w-full min-w-[520px] text-left text-[11.5px]"><thead className="border-b border-[#e6eee7] text-[10px] font-bold uppercase tracking-wide text-[#5e7566]"><tr><th className="py-2 pr-2">{bn ? "তারিখ" : "Date"}</th><th className="py-2 pr-2">{bn ? "পার্টনার" : "Partner"}</th><th className="py-2 pr-2 text-right">{bn ? "পরিমাণ" : "Amount"}</th><th className="py-2 pr-2">{bn ? "মাধ্যম" : "Method"}</th><th className="py-2 pr-2">{bn ? "অবস্থা" : "Status"}</th><th className="py-2" /></tr></thead><tbody className="divide-y divide-[#f0f4f0]">{investments.map((entry) => <tr key={entry.id}><td className="py-2 pr-2 text-[#5b7162]">{date(entry.investedOn, lang)}</td><td className="py-2 pr-2 font-semibold text-[#294534]"><Link href={`/admin/partners/${entry.partnerId}`} className="hover:underline">{entry.partnerName}</Link><span className="block text-[10px] font-normal text-[#7a8d80]">{entry.reference || "—"}</span></td><td className="py-2 pr-2 text-right font-semibold tabular-nums">{money(entry.amount, lang)}</td><td className="py-2 pr-2 capitalize">{entry.method}</td><td className="py-2 pr-2"><Badge status={entry.status} /></td><td className="py-2"><div className="flex justify-end gap-1">{entry.status === "pending" && <form action={setInvestmentStatus}><CsrfField /><input type="hidden" name="id" value={entry.id} /><input type="hidden" name="status" value="approved" /><input type="hidden" name="returnTo" value={back} /><button type="submit" className={secondaryButtonClass}><Check size={12} aria-hidden="true" />{bn ? "অনুমোদন" : "Approve"}</button></form>}{entry.status === "approved" && <form action={setInvestmentStatus}><CsrfField /><input type="hidden" name="id" value={entry.id} /><input type="hidden" name="status" value="reversed" /><input type="hidden" name="returnTo" value={back} /><button type="submit" className={dangerButtonClass}><RotateCcw size={12} aria-hidden="true" />{bn ? "রিভার্স" : "Reverse"}</button></form>}</div></td></tr>)}</tbody></table></div> : <Empty>{bn ? "এখনো কোনো বিনিয়োগ নেই।" : "No contributions yet."}</Empty>}
        <form action={addInvestment} className="mt-3 grid gap-2 border-t border-[#eef2ee] pt-3 sm:grid-cols-2">
          <CsrfField /><input type="hidden" name="projectId" value={project.id} /><input type="hidden" name="returnTo" value={back} />
          <Field label={bn ? "পার্টনার" : "Partner"}><select name="partnerId" required className={inputClass}>{partners.map((partner) => <option key={partner.id} value={partner.id}>{partner.name}</option>)}</select></Field>
          <Field label={bn ? "পরিমাণ (BDT) *" : "Amount (BDT) *"}><input name="amount" type="number" required min="0.01" step="0.01" className={inputClass} /></Field>
          <Field label={bn ? "তারিখ *" : "Date *"}><input name="investedOn" type="date" required defaultValue={today} className={inputClass} /></Field>
          <Field label={bn ? "মাধ্যম" : "Method"}><select name="method" className={inputClass}><option value="bank">Bank</option><option value="cash">Cash</option><option value="bkash">bKash</option><option value="nagad">Nagad</option><option value="other">Other</option></select></Field>
          <Field label={bn ? "রেফারেন্স / TxID" : "Reference / TxID"}><input name="reference" maxLength={120} className={inputClass} /></Field>
          <Field label={bn ? "নোট" : "Notes"}><input name="notes" maxLength={500} className={inputClass} /></Field>
          <div className="sm:col-span-2"><button type="submit" className={buttonClass}>{bn ? "জমা রেকর্ড করুন (অনুমোদন সাপেক্ষ)" : "Record contribution (pending approval)"}</button></div>
        </form>
      </Card>
      <Card title={bn ? "লেনদেন লেজার" : "Transaction ledger"} description={bn ? "সর্বশেষ ৩০টি এন্ট্রি।" : "Latest 30 entries."} action={<Link href={`/admin/finance?project=${project.id}`} className="text-[11px] font-bold text-[#2a6749] hover:underline">{bn ? "সব" : "All"}<ArrowUpRight className="inline" size={12} aria-hidden="true" /></Link>}>
        {projectTransactions.length ? <ul className="divide-y divide-[#eef2ee]">{projectTransactions.map((entry) => {
          const meta = transactionKindLabels[entry.kind] ?? { bn: entry.kind, en: entry.kind, sign: "+" };
          return <li key={entry.id} className="flex items-start justify-between gap-2 py-2.5 first:pt-0"><div className="min-w-0"><p className="flex items-center gap-1.5 truncate text-[12px] font-semibold text-[#294534]"><Receipt size={12} aria-hidden="true" />{entry.description}</p><p className="mt-0.5 text-[10.5px] text-[#708477]">{date(entry.occurredOn, lang)} · {bn ? meta.bn : meta.en}{entry.category ? ` · ${entry.category}` : ""}</p></div><div className="text-right"><span className={`block text-[12px] font-bold tabular-nums ${entry.kind === "income" ? "text-[#1d6b48]" : entry.kind === "expense" ? "text-[#97581b]" : "text-[#4b5d73]"}`}>{meta.sign}{money(entry.amount, lang)}</span><span className="text-[10px] capitalize text-[#788b7e]">{entry.status}</span></div></li>;
        })}</ul> : <Empty>{bn ? "এই প্রকল্পে কোনো লেনদেন নেই।" : "No entries for this project."}</Empty>}
        <form action={addTransaction} className="mt-3 grid gap-2 border-t border-[#eef2ee] pt-3">
          <CsrfField /><input type="hidden" name="projectId" value={project.id} /><input type="hidden" name="returnTo" value={back} />
          <div className="grid grid-cols-2 gap-2"><Field label={bn ? "ধরন" : "Type"}><select name="kind" className={inputClass}>{Object.entries(transactionKindLabels).map(([key, item]) => <option key={key} value={key}>{bn ? item.bn : item.en}</option>)}</select></Field><Field label={bn ? "পরিমাণ (BDT)" : "Amount (BDT)"}><input name="amount" type="number" required min="0.01" step="0.01" className={inputClass} /></Field></div>
          <div className="grid grid-cols-2 gap-2"><Field label={bn ? "তারিখ" : "Date"}><input name="occurredOn" type="date" required defaultValue={today} className={inputClass} /></Field><Field label={bn ? "খাত" : "Category"}><input name="category" maxLength={80} className={inputClass} /></Field></div>
          <Field label={bn ? "বিবরণ *" : "Description *"}><input name="description" required maxLength={240} className={inputClass} /></Field>
          <button type="submit" className={secondaryButtonClass}>{bn ? "লেনদেন যোগ করুন" : "Add entry"}</button>
        </form>
      </Card>
    </div>

    <div className="mt-4">
      <Card title={bn ? "প্রজেক্ট টাইমলাইন ও দৈনিক অ্যাক্টিভিটি লগ" : "Project timeline & activity log"} description={bn ? "জমি নেওয়া, বীজ/পোনা, পরিদর্শন, সমস্যা ও সংগ্রহের অভ্যন্তরীণ ইতিহাস (কখনো পাবলিক নয়)।" : "Private internal history of milestones, purchases, inspections, issues and harvests (never public)."}>
        <form action={addProjectActivity} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <CsrfField /><input type="hidden" name="projectId" value={project.id} /><input type="hidden" name="returnTo" value={back} />
          <Field label={bn ? "শিরোনাম *" : "Title *"}><input name="title" required maxLength={180} className={inputClass} placeholder={bn ? "যেমন: চারা রোপণ সম্পন্ন" : "e.g. Planting completed"} /></Field>
          <Field label={bn ? "ধরন" : "Kind"}><select name="kind" className={inputClass}>{Object.entries(activityKindLabels).map(([key, item]) => <option key={key} value={key}>{bn ? item.bn : item.en}</option>)}</select></Field>
          <Field label={bn ? "তারিখ *" : "Date *"}><input name="activityDate" type="date" required defaultValue={today} className={inputClass} /></Field>
          <div className="flex items-end"><button type="submit" className={`${buttonClass} w-full`}><Clock size={14} aria-hidden="true" />{bn ? "লগ যোগ করুন" : "Add log"}</button></div>
          <div className="sm:col-span-2 lg:col-span-4"><Field label={bn ? "বিস্তারিত নোট" : "Details"}><input name="notes" maxLength={2000} className={inputClass} /></Field></div>
        </form>
        {activities.length ? <ol className="mt-4 space-y-2.5 border-l-2 border-[#d9e7dc] pl-4">{activities.map((activity) => {
          const kind = activityKindLabels[activity.kind] ?? { bn: activity.kind, en: activity.kind };
          return <li key={activity.id} className="relative rounded-lg border border-[#e6eee7] bg-[#fafcfa] p-3">
            <span aria-hidden="true" className="absolute -left-[22px] top-4 size-2.5 rounded-full border-2 border-white bg-[#2c7a55]" />
            <div className="flex items-start justify-between gap-2"><div><span className="rounded-full bg-[#e9f3ec] px-2 py-0.5 text-[10px] font-bold text-[#226445]">{bn ? kind.bn : kind.en}</span><span className="ml-2 text-[10.5px] font-medium text-[#6a7e70]">{date(activity.activityDate, lang)}</span><p className="mt-1 text-[13px] font-semibold text-[#213a2a]">{activity.title}</p>{activity.notes && <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#5b7063]">{activity.notes}</p>}</div><form action={deleteProjectActivity}><CsrfField /><input type="hidden" name="id" value={activity.id} /><input type="hidden" name="returnTo" value={back} /><button type="submit" className={dangerButtonClass} aria-label={bn ? "মুছুন" : "Delete"}><Trash2 size={12} aria-hidden="true" /></button></form></div>
          </li>;
        })}</ol> : <div className="mt-3"><Empty>{bn ? "এই প্রকল্পে এখনো কোনো টাইমলাইন লগ নেই।" : "No timeline logs for this project yet."}</Empty></div>}
      </Card>
    </div>
  </>;
}
