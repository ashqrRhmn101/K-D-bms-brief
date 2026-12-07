import { CalendarPlus, Check, Download, ExternalLink, MapPin, X } from "lucide-react";
import { CsrfField } from "@/components/admin/csrf-field";
import { Badge, Card, Empty, Field, Flash, PageHeader, buttonClass, dangerButtonClass, inputClass, secondaryButtonClass } from "@/components/admin/ui";
import { saveVisit, setVisitStatus } from "@/app/admin/actions/visits-contacts";
import { listContacts, listProjects, listVisits } from "@/lib/admin-data";
import { date, dateTimeInputDhaka } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminVisitsPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [params, lang, visits, contacts, projects] = await Promise.all([searchParams, getLang(), listVisits(), listContacts(), listProjects()]);
  const t = translator(lang);
  const bn = lang === "bn";
  const now = Date.now();
  const upcoming = visits.filter((visit) => visit.status === "planned" && new Date(visit.visitDate).getTime() >= now).sort((a, b) => new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime());
  const history = visits.filter((visit) => !upcoming.includes(visit));
  const form = (visit?: (typeof visits)[number]) => <form action={saveVisit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    <CsrfField /><input type="hidden" name="returnTo" value="/admin/visits" />{visit && <input type="hidden" name="id" value={visit.id} />}
    <Field label={bn ? "ভিজিটের শিরোনাম *" : "Visit title *"}><input name="title" required maxLength={160} defaultValue={visit?.title ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "তারিখ ও সময় (বাংলাদেশ) *" : "Date & time (Dhaka) *"}><input name="visitDate" type="datetime-local" required defaultValue={visit ? dateTimeInputDhaka(visit.visitDate) : ""} className={inputClass} /></Field>
    <Field label={bn ? "অবস্থা" : "Status"}><select name="status" defaultValue={visit?.status ?? "planned"} className={inputClass}><option value="planned">{bn ? "পরিকল্পিত" : "Planned"}</option><option value="completed">{bn ? "সম্পন্ন" : "Completed"}</option><option value="cancelled">{bn ? "বাতিল" : "Cancelled"}</option></select></Field>
    <Field label={bn ? "কনটাক্ট" : "Contact"}><select name="contactId" defaultValue={visit?.contactId ?? ""} className={inputClass}><option value="">{bn ? "— নির্বাচন করুন —" : "— select —"}</option>{contacts.map((contact) => <option key={contact.id} value={contact.id}>{contact.name}{contact.businessName ? ` · ${contact.businessName}` : ""}</option>)}</select></Field>
    <Field label={bn ? "প্রকল্প" : "Project"}><select name="projectId" defaultValue={visit?.projectId ?? ""} className={inputClass}><option value="">{bn ? "— নির্বাচন করুন —" : "— select —"}</option>{projects.map((project) => <option key={project.id} value={project.id}>{bn ? project.nameBn || project.name : project.name}</option>)}</select></Field>
    <Field label={bn ? "লোকেশন" : "Location"}><input name="location" maxLength={240} defaultValue={visit?.location ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "Google Maps লিংক (https)" : "Google Maps URL (https)"}><input name="mapsUrl" type="url" maxLength={500} defaultValue={visit?.mapsUrl ?? ""} className={inputClass} placeholder="https://maps.google.com/…" /></Field>
    <Field label={bn ? "উদ্দেশ্য" : "Purpose"}><textarea name="purpose" rows={2} maxLength={1000} defaultValue={visit?.purpose ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "আলোচনার নোট" : "Discussion notes"}><textarea name="notes" rows={2} maxLength={3000} defaultValue={visit?.notes ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "সিদ্ধান্ত" : "Decision"}><textarea name="decision" rows={2} maxLength={1000} defaultValue={visit?.decision ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "পরবর্তী ফলো-আপ" : "Next follow-up"}><input name="followUpDate" type="date" defaultValue={visit?.followUpDate ?? ""} className={inputClass} /></Field>
    <div className="flex items-end"><button className={`${buttonClass} w-full`} type="submit">{visit ? (bn ? "আপডেট সংরক্ষণ" : "Save update") : (bn ? "ভিজিট সংরক্ষণ" : "Save visit")}</button></div>
  </form>;
  return <>
    <PageHeader title={t("visits")} description={bn ? "কোথায় কবে গিয়েছিলেন, কী সিদ্ধান্ত হয়েছে এবং সামনে কবে যাবেন—সব এক জায়গায়।" : "Where you went, what was decided, and what is scheduled next — in one place."}>
      <a href="/api/admin/export?type=visits" className={secondaryButtonClass}><Download size={13} aria-hidden="true" />CSV</a>
    </PageHeader>
    <Flash ok={params.ok} err={params.err} />
    <details className="mb-4 rounded-xl border border-[#dce8de] bg-white">
      <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-[12.5px] font-bold text-[#245b40]"><CalendarPlus size={15} aria-hidden="true" />{bn ? "নতুন ভিজিট পরিকল্পনা যোগ করুন" : "Plan a new visit"}</summary>
      <div className="border-t border-[#eaf0e9] p-4">{form()}</div>
    </details>
    <div className="grid gap-4 xl:grid-cols-[1fr_1.15fr]">
      <Card title={bn ? "আসন্ন ভিজিট" : "Upcoming visits"} description={`${upcoming.length} ${bn ? "টি পরিকল্পনা" : "planned"}`}>
        {upcoming.length ? <div className="space-y-2.5">{upcoming.map((visit) => <article key={visit.id} className="rounded-lg border border-[#e4ece5] p-3">
          <div className="flex items-start justify-between gap-2"><div><p className="text-[13px] font-semibold text-[#233d2d]">{visit.title}</p><p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-[#677d6e]"><span>{date(visit.visitDate, lang, true)}</span>{visit.location && <span className="inline-flex items-center gap-1"><MapPin size={10} aria-hidden="true" />{visit.location}</span>}{visit.contactName && <span>· {visit.contactName}</span>}</p></div><Badge status={visit.status} /></div>
          {visit.purpose && <p className="mt-1.5 line-clamp-2 text-[11.5px] text-[#5a7061]">{visit.purpose}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <form action={setVisitStatus}><CsrfField /><input type="hidden" name="id" value={visit.id} /><input type="hidden" name="status" value="completed" /><input type="hidden" name="returnTo" value="/admin/visits" /><button className={secondaryButtonClass} type="submit"><Check size={12} aria-hidden="true" />{bn ? "সম্পন্ন" : "Complete"}</button></form>
            <form action={setVisitStatus}><CsrfField /><input type="hidden" name="id" value={visit.id} /><input type="hidden" name="status" value="cancelled" /><input type="hidden" name="returnTo" value="/admin/visits" /><button className={dangerButtonClass} type="submit"><X size={12} aria-hidden="true" />{bn ? "বাতিল" : "Cancel"}</button></form>
            {visit.mapsUrl && <a href={visit.mapsUrl} target="_blank" rel="noreferrer" className={secondaryButtonClass}><ExternalLink size={11} aria-hidden="true" />{bn ? "ম্যাপ" : "Map"}</a>}
          </div>
          <details className="mt-2"><summary className="cursor-pointer text-[11px] font-bold text-[#2a6749] hover:underline">{bn ? "সম্পাদনা ও ফলো-আপ" : "Edit & follow up"}</summary><div className="mt-2 border-t border-[#eef2ee] pt-2">{form(visit)}</div></details>
        </article>)}</div> : <Empty>{bn ? "আসন্ন কোনো ভিজিট নেই। উপরের ফর্ম থেকে যোগ করুন।" : "No upcoming visits. Add one with the form above."}</Empty>}
      </Card>
      <Card title={bn ? "ভিজিটের ইতিহাস" : "Visit history"} description={`${history.length} ${bn ? "টি রেকর্ড" : "records"}`}>
        {history.length ? <div className="divide-y divide-[#eef2ee]">{history.map((visit) => <div key={visit.id} className="py-2.5 first:pt-0 last:pb-0"><div className="flex items-start justify-between gap-2"><div><p className="text-[12px] font-semibold text-[#2a4534]">{visit.title}</p><p className="mt-0.5 text-[10.5px] text-[#6b7f71]">{date(visit.visitDate, lang, true)}{visit.location ? ` · ${visit.location}` : ""}{visit.projectName ? ` · ${visit.projectName}` : ""}</p>{visit.decision && <p className="mt-1 text-[10.5px] text-[#4e6757]"><strong>{bn ? "সিদ্ধান্ত" : "Decision"}:</strong> {visit.decision}</p>}{visit.mapsUrl && <a href={visit.mapsUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#2a6749] hover:underline"><ExternalLink size={10} aria-hidden="true" />Google Maps</a>}</div><div className="text-right"><Badge status={visit.status} />{visit.followUpDate && <p className="mt-1 text-[10px] font-semibold text-[#8a5c1c]">{bn ? "ফলো-আপ" : "Follow-up"} {date(visit.followUpDate, lang)}</p>}</div></div><details className="mt-1.5"><summary className="cursor-pointer text-[10.5px] font-semibold text-[#4f6d5c] hover:underline">{bn ? "বিস্তারিত / সম্পাদনা" : "Details / edit"}</summary><div className="mt-2 border-t border-[#eef2ee] pt-2">{form(visit)}</div></details></div>)}</div> : <Empty>{bn ? "এখনো সম্পন্ন বা বাতিল কোনো ভিজিট নেই।" : "No completed or cancelled visits yet."}</Empty>}
      </Card>
    </div>
  </>;
}
