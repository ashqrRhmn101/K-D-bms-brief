import { Eye, EyeOff, Globe2, Newspaper, Plus, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { CsrfField } from "@/components/admin/csrf-field";
import { Badge, Card, Empty, Field, Flash, PageHeader, buttonClass, inputClass, secondaryButtonClass } from "@/components/admin/ui";
import { savePublicSettings, saveUpdate, setUpdateVisibility } from "@/app/admin/actions/content";
import { setProjectVisibility } from "@/app/admin/actions/projects";
import { listProjects, listPublicUpdates } from "@/lib/admin-data";
import { date } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminContentPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [params, lang, settings, updates, projects] = await Promise.all([searchParams, getLang(), getSettings(), listPublicUpdates(), listProjects()]);
  const t = translator(lang);
  const bn = lang === "bn";
  const form = (update?: (typeof updates)[number]) => <form action={saveUpdate} className="grid gap-2.5 sm:grid-cols-2">
    <CsrfField /><input type="hidden" name="returnTo" value="/admin/content" />{update && <input type="hidden" name="id" value={update.id} />}
    <Field label={bn ? "শিরোনাম (English) *" : "Title (English) *"}><input name="titleEn" required maxLength={200} defaultValue={update?.titleEn ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "শিরোনাম (বাংলা)" : "Title (Bengali)"}><input name="titleBn" maxLength={200} defaultValue={update?.titleBn ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "বিষয়বস্তু (English) *" : "Content (English) *"}><textarea name="contentEn" required rows={4} maxLength={6000} defaultValue={update?.contentEn ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "বিষয়বস্তু (বাংলা)" : "Content (Bengali)"}><textarea name="contentBn" rows={4} maxLength={6000} defaultValue={update?.contentBn ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "সংশ্লিষ্ট প্রকল্প" : "Related project"}><select name="projectId" defaultValue={update?.projectId ?? ""} className={inputClass}><option value="">{bn ? "— সাধারণ আপডেট —" : "— general update —"}</option>{projects.map((project) => <option key={project.id} value={project.id}>{bn ? project.nameBn || project.name : project.name}</option>)}</select></Field>
    <div className="flex flex-col justify-end gap-2"><label className="flex items-center gap-2 text-[11.5px] font-semibold text-[#3d5a48]"><input type="checkbox" name="isPublic" defaultChecked={update?.isPublic} className="size-4 accent-[#0b5b40]" />{bn ? "পর্যালোচনা শেষে প্রকাশ করুন" : "Publish after review"}</label><button className={buttonClass} type="submit"><Newspaper size={14} aria-hidden="true" />{update ? (bn ? "আপডেট সংরক্ষণ" : "Save update") : (bn ? "আপডেট তৈরি" : "Create update")}</button></div>
  </form>;
  return <>
    <PageHeader title={t("content")} description={bn ? "কোন তথ্য পাবলিক হবে তা আপনি ঠিক করবেন। প্রকাশের আগে প্রতিটি আপডেট পর্যালোচনা করুন।" : "You decide what is public. Review every update before it is published."} />
    <Flash ok={params.ok} err={params.err} />
    <div className="grid gap-4 xl:grid-cols-[.85fr_1.15fr]">
      <div className="space-y-4">
        <Card title={bn ? "পাবলিক সাইটের অনুমতি" : "Public portal permissions"} description={bn ? "মডিউল বন্ধ করলে তথ্য সার্ভারেই আর ফেরত দেওয়া হয় না।" : "Disabling a module stops its data being returned at all."}>
          <form action={savePublicSettings} className="grid gap-2.5">
            <CsrfField /><input type="hidden" name="returnTo" value="/admin/content" />
            <label className="flex items-center gap-2 rounded-lg border border-[#e6eee7] p-2.5 text-[12px] font-semibold text-[#35513f]"><input type="checkbox" name="publicProjects" defaultChecked={settings.publicProjects} className="size-4 accent-[#0b5b40]" />{bn ? "প্রকল্পের তালিকা ও পেজ" : "Project directory and pages"}</label>
            <label className="flex items-center gap-2 rounded-lg border border-[#e6eee7] p-2.5 text-[12px] font-semibold text-[#35513f]"><input type="checkbox" name="publicUpdates" defaultChecked={settings.publicUpdates} className="size-4 accent-[#0b5b40]" />{bn ? "অনুমোদিত আপডেট" : "Approved updates"}</label>
            <label className="flex items-center gap-2 rounded-lg border border-[#e6eee7] p-2.5 text-[12px] font-semibold text-[#35513f]"><input type="checkbox" name="publicSocial" defaultChecked={settings.publicSocial} className="size-4 accent-[#0b5b40]" />{bn ? "সোশ্যাল পেজ (পাবলিক চিহ্নিত)" : "Social pages (marked public)"}</label>
            <label className="flex items-center gap-2 rounded-lg border border-[#e6eee7] p-2.5 text-[12px] font-semibold text-[#35513f]"><input type="checkbox" name="publicResellerStats" defaultChecked={settings.publicResellerStats} className="size-4 accent-[#0b5b40]" />{bn ? "রিসেলারের মোট সংখ্যা" : "Reseller aggregate count"}</label>
            <label className="flex items-center gap-2 rounded-lg border border-[#e6eee7] p-2.5 text-[12px] font-semibold text-[#35513f]"><input type="checkbox" name="publicContact" defaultChecked={settings.publicContact} className="size-4 accent-[#0b5b40]" />{bn ? "যোগাযোগের তথ্য দেখান" : "Show contact details"}</label>
            <Field label={bn ? "পাবলিক ইমেইল" : "Public email"}><input name="publicContactEmail" type="email" maxLength={180} defaultValue={settings.publicContactEmail} className={inputClass} /></Field>
            <Field label={bn ? "পাবলিক ফোন" : "Public phone"}><input name="publicContactPhone" maxLength={40} defaultValue={settings.publicContactPhone} className={inputClass} /></Field>
            <button className={buttonClass} type="submit"><ShieldCheck size={14} aria-hidden="true" />{bn ? "পাবলিক অনুমতি সংরক্ষণ" : "Save public permissions"}</button>
          </form>
          <p className="mt-3 rounded-lg bg-[#f6faf6] p-2.5 text-[10.5px] leading-relaxed text-[#61776a]"><strong>{bn ? "কখনো পাবলিক নয়:" : "Never public:"}</strong> {bn ? "বিনিয়োগ, আয়-ব্যয়, পার্টনার, কনটাক্ট, অভ্যন্তরীণ নোট, নথি ও সেশন।" : "Investment, transactions, partners, contacts, internal notes, documents, sessions."}</p>
        </Card>
        <Card title={bn ? "কোন প্রকল্প প্রকাশিত" : "Project publication status"}>
          {projects.length ? <ul className="divide-y divide-[#eef2ee]">{projects.map((project) => <li key={project.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"><div className="min-w-0"><p className="truncate text-[12px] font-semibold text-[#294534]">{bn ? project.nameBn || project.name : project.name}</p><p className="text-[10px] text-[#718477]">{project.code} · {project.status}</p></div><div className="flex shrink-0 items-center gap-1.5"><span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${project.isPublic ? "bg-[#e9f3ec] text-[#1f6547]" : "bg-[#f0f2f0] text-[#66796c]"}`}>{project.isPublic ? t("public") : t("private")}</span><form action={setProjectVisibility}><CsrfField /><input type="hidden" name="id" value={project.id} /><input type="hidden" name="returnTo" value="/admin/content" /><input type="hidden" name="publish" value={project.isPublic ? "false" : "true"} /><button type="submit" className={secondaryButtonClass} aria-label={project.isPublic ? t("unpublish") : t("publish")}>{project.isPublic ? <EyeOff size={12} aria-hidden="true" /> : <Eye size={12} aria-hidden="true" />}</button></form></div></li>)}</ul> : <Empty>{bn ? "প্রকল্প নেই।" : "No projects."}</Empty>}
          <Link href="/admin/projects" className="mt-2 inline-flex text-[11px] font-bold text-[#2a6749] hover:underline">{bn ? "প্রকল্প পরিচালনা করুন" : "Manage projects"}<Globe2 className="ml-1" size={12} aria-hidden="true" /></Link>
        </Card>
      </div>
      <div className="space-y-4">
        <Card title={bn ? "নতুন পাবলিক আপডেট" : "New public update"} description={bn ? "খসড়া হিসেবে সংরক্ষণ করুন, তারপর প্রকাশ করুন।" : "Save as a draft, review, then publish."}>{form()}</Card>
        <Card title={bn ? "আপডেট তালিকা" : "Updates"}>
          {updates.length ? <div className="space-y-2">{updates.map((update) => <div key={update.id} className="rounded-lg border border-[#e4ece5] p-3">
            <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="text-[12.5px] font-semibold text-[#253f2e]">{update.titleBn || update.titleEn}</p><p className="mt-0.5 text-[10px] text-[#718477]">{update.projectName || (bn ? "সাধারণ" : "General")} · {update.publishedAt ? date(update.publishedAt, lang) : (bn ? "খসড়া" : "Draft")}</p></div>{update.isPublic ? <span className="rounded-full bg-[#e9f3ec] px-2 py-0.5 text-[9.5px] font-bold text-[#1f6547]">{t("public")}</span> : <span className="rounded-full bg-[#f0f2f0] px-2 py-0.5 text-[9.5px] font-bold text-[#66796c]">{bn ? "খসড়া" : "Draft"}</span>}</div>
            <div className="mt-2 flex items-center gap-1.5"><form action={setUpdateVisibility}><CsrfField /><input type="hidden" name="id" value={update.id} /><input type="hidden" name="publish" value={update.isPublic ? "false" : "true"} /><input type="hidden" name="returnTo" value="/admin/content" /><button type="submit" className={secondaryButtonClass}>{update.isPublic ? <><EyeOff size={12} aria-hidden="true" />{t("unpublish")}</> : <><Eye size={12} aria-hidden="true" />{t("publish")}</>}</button></form><Badge status={update.isPublic ? "approved" : "pending"} /></div>
            <details className="mt-2 border-t border-[#eef2ee] pt-2"><summary className="cursor-pointer text-[10.5px] font-bold text-[#2a6749] hover:underline">{bn ? "সম্পাদনা" : "Edit"}</summary><div className="mt-2">{form(update)}</div></details>
          </div>)}</div> : <Empty>{bn ? "কোনো পাবলিক আপডেট নেই।" : "No public updates yet."}</Empty>}
        </Card>
      </div>
    </div>
  </>;
}
