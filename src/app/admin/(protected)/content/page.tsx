import { Eye, EyeOff, Globe2, Newspaper, ShieldCheck, Trash2 } from "lucide-react";
import Link from "next/link";
import { CsrfField } from "@/components/admin/csrf-field";
import { Badge, Card, Empty, Field, Flash, PageHeader, buttonClass, dangerButtonClass, inputClass, secondaryButtonClass } from "@/components/admin/ui";
import { deleteUpdate, savePublicSettings, saveUpdate, setCategoryVisibility, setUpdateVisibility } from "@/app/admin/actions/content";
import { setSocialVisibility } from "@/app/admin/actions/operations";
import { setProjectVisibility } from "@/app/admin/actions/projects";
import { listCategories, listProjects, listPublicUpdates, listSocialPages } from "@/lib/admin-data";
import { date } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminContentPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [params, lang, settings, categories, updates, projects, social] = await Promise.all([
    searchParams, getLang(), getSettings(), listCategories(), listPublicUpdates(), listProjects(), listSocialPages(),
  ]);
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
    <PageHeader title={t("content")} description={bn ? "প্রতিটি সেকশন, ক্যাটাগরি, প্রকল্প, সোশ্যাল পেজ ও পোস্ট—পাবলিক কী দেখবে আর কী লুকানো থাকবে তা এখান থেকে নিয়ন্ত্রণ করুন।" : "Control what visitors see at the section, category, project, social-page and post level — enforced server-side."} />
    <Flash ok={params.ok} err={params.err} />
    <div className="grid gap-4 xl:grid-cols-[.9fr_1.1fr]">
      <div className="min-w-0 space-y-4">
        <Card title={bn ? "১. সেকশন ও ফিচার ভিজিবিলিটি" : "1. Section & feature visibility"} description={bn ? "বন্ধ করলে সার্ভার থেকেই ডেটা পাঠানো বন্ধ হয় (শুধু CSS হাইড নয়)।" : "Turning off a switch stops its data being returned on the server."}>
          <form action={savePublicSettings} className="grid gap-2">
            <CsrfField /><input type="hidden" name="returnTo" value="/admin/content" />
            <label className="flex items-center gap-2 rounded-lg border border-[#e6eee7] p-2.5 text-[12px] font-semibold text-[#35513f]"><input type="checkbox" name="publicProjects" defaultChecked={settings.publicProjects} className="size-4 accent-[#0b5b40]" />{bn ? "প্রকল্পের তালিকা ও বিস্তারিত পেজ" : "Project directory & detail pages"}</label>
            <label className="flex items-center gap-2 rounded-lg border border-[#e6eee7] p-2.5 text-[12px] font-semibold text-[#35513f]"><input type="checkbox" name="publicUpdates" defaultChecked={settings.publicUpdates} className="size-4 accent-[#0b5b40]" />{bn ? "অনুমোদিত আপডেট ফিড" : "Approved updates feed"}</label>
            <label className="flex items-center gap-2 rounded-lg border border-[#e6eee7] p-2.5 text-[12px] font-semibold text-[#35513f]"><input type="checkbox" name="publicSocial" defaultChecked={settings.publicSocial} className="size-4 accent-[#0b5b40]" />{bn ? "সোশ্যাল মিডিয়া পেজ (পাবলিক চিহ্নিত)" : "Social media pages (marked public)"}</label>
            <label className="flex items-center gap-2 rounded-lg border border-[#e6eee7] p-2.5 text-[12px] font-semibold text-[#35513f]"><input type="checkbox" name="publicResellerStats" defaultChecked={settings.publicResellerStats} className="size-4 accent-[#0b5b40]" />{bn ? "রিসেলারের মোট সংখ্যা (নাম/ফোন নয়)" : "Reseller total count (no personal details)"}</label>
            <label className="flex items-center gap-2 rounded-lg border border-[#e6eee7] p-2.5 text-[12px] font-semibold text-[#35513f]"><input type="checkbox" name="publicApproach" defaultChecked={settings.publicApproach} className="size-4 accent-[#0b5b40]" />{bn ? "“আমরা যেভাবে কাজ করি” পরিচিতি সেকশন" : "“How we work” overview section"}</label>
            <label className="flex items-center gap-2 rounded-lg border border-[#e6eee7] p-2.5 text-[12px] font-semibold text-[#35513f]"><input type="checkbox" name="publicContact" defaultChecked={settings.publicContact} className="size-4 accent-[#0b5b40]" />{bn ? "যোগাযোগের তথ্য সেকশন" : "Public contact details section"}</label>
            <label className="flex items-center gap-2 rounded-lg border border-[#e6eee7] p-2.5 text-[12px] font-semibold text-[#35513f]"><input type="checkbox" name="publicPlanning" defaultChecked={settings.publicPlanning} className="size-4 accent-[#0b5b40]" />{bn ? "ফুটারে পরিকল্পনা নথির লিংক (/planning)" : "Footer link to planning brief (/planning)"}</label>
            <div className="mt-1 grid gap-2 sm:grid-cols-2">
              <Field label={bn ? "পাবলিক ইমেইল" : "Public email"}><input name="publicContactEmail" type="email" maxLength={180} defaultValue={settings.publicContactEmail} className={inputClass} /></Field>
              <Field label={bn ? "পাবলিক ফোন" : "Public phone"}><input name="publicContactPhone" maxLength={40} defaultValue={settings.publicContactPhone} className={inputClass} /></Field>
            </div>
            <button className={buttonClass} type="submit"><ShieldCheck size={14} aria-hidden="true" />{bn ? "পাবলিক অনুমতি সংরক্ষণ" : "Save public permissions"}</button>
          </form>
          <p className="mt-3 rounded-lg bg-[#f6faf6] p-2.5 text-[10.5px] leading-relaxed text-[#61776a]"><strong>{bn ? "স্থায়ীভাবে শুধু অ্যাডমিনের জন্য:" : "Strictly admin-only (never public):"}</strong> {bn ? "বিনিয়োগ, আয়-ব্যয়, ঋণ, পার্টনার, ভিজিট, কনটাক্ট, Google Maps লিংক, প্রজেক্ট টাইমলাইন, টাস্ক, সেশন ও অডিট লগ।" : "Investments, transactions, loans, partners, visits, contacts, Maps links, project timelines, tasks, sessions and audit logs."}</p>
        </Card>

        <Card title={bn ? "২. ক্যাটাগরি-ভিত্তিক ভিজিবিলিটি" : "2. Category-level visibility"} description={bn ? "কোনো ক্যাটাগরি লুকালে তার সব প্রকল্প পাবলিক সাইট থেকে তৎক্ষণাৎ সরে যাবে।" : "Hiding a category immediately hides all of its projects from every public route."}>
          <ul className="divide-y divide-[#eef2ee]">{categories.map((cat) => <li key={cat.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
            <div><p className="text-[12.5px] font-semibold text-[#233d2d]">{bn ? cat.nameBn : cat.nameEn}</p><p className="font-mono text-[10px] text-[#75887b]">{cat.code}</p></div>
            <div className="flex items-center gap-1.5">
              <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${cat.isPublic ? "bg-[#e9f3ec] text-[#1f6547]" : "bg-[#f0f2f0] text-[#66796c]"}`}>{cat.isPublic ? t("public") : t("private")}</span>
              <form action={setCategoryVisibility}><CsrfField /><input type="hidden" name="id" value={cat.id} /><input type="hidden" name="publish" value={cat.isPublic ? "false" : "true"} /><input type="hidden" name="returnTo" value="/admin/content" /><button type="submit" className={secondaryButtonClass} aria-label={`${cat.isPublic ? t("unpublish") : t("publish")} ${cat.nameEn}`}>{cat.isPublic ? <EyeOff size={12} aria-hidden="true" /> : <Eye size={12} aria-hidden="true" />}</button></form>
            </div>
          </li>)}</ul>
        </Card>

        <Card title={bn ? "৩. প্রকল্পের প্রকাশনা" : "3. Project publication"} description={bn ? "শুধু চালু (Active) প্রকল্প পাবলিক করা যাবে।" : "Only Active projects may be published."}>
          {projects.length ? <ul className="divide-y divide-[#eef2ee]">{projects.map((project) => <li key={project.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"><div className="min-w-0"><p className="truncate text-[12px] font-semibold text-[#294534]">{bn ? project.nameBn || project.name : project.name}</p><p className="text-[10px] text-[#718477]">{project.code} · {project.status}{!project.categoryIsPublic ? (bn ? " · ক্যাটাগরি লুকানো" : " · category hidden") : ""}</p></div><div className="flex shrink-0 items-center gap-1.5"><span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${project.isPublic && project.categoryIsPublic ? "bg-[#e9f3ec] text-[#1f6547]" : "bg-[#f0f2f0] text-[#66796c]"}`}>{project.isPublic && project.categoryIsPublic ? t("public") : t("private")}</span><form action={setProjectVisibility}><CsrfField /><input type="hidden" name="id" value={project.id} /><input type="hidden" name="returnTo" value="/admin/content" /><input type="hidden" name="publish" value={project.isPublic ? "false" : "true"} /><button type="submit" disabled={!project.isPublic && project.status !== "active"} title={!project.isPublic && project.status !== "active" ? (bn ? "আগে প্রকল্পটি চালু (Active) করুন" : "Set project status to Active first") : undefined} className={secondaryButtonClass} aria-label={project.isPublic ? t("unpublish") : t("publish")}>{project.isPublic ? <EyeOff size={12} aria-hidden="true" /> : <Eye size={12} aria-hidden="true" />}</button></form></div></li>)}</ul> : <Empty>{bn ? "প্রকল্প নেই।" : "No projects."}</Empty>}
          <Link href="/admin/projects" className="mt-2 inline-flex items-center text-[11px] font-bold text-[#2a6749] hover:underline">{bn ? "প্রকল্প পরিচালনা করুন" : "Manage projects"}<Globe2 className="ml-1" size={12} aria-hidden="true" /></Link>
        </Card>

        <Card title={bn ? "৪. সোশ্যাল পেজ প্রকাশনা" : "4. Social page visibility"}>
          {social.length ? <ul className="divide-y divide-[#eef2ee]">{social.map((page) => <li key={page.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"><div className="min-w-0"><p className="truncate text-[12px] font-semibold text-[#294534]">{page.pageName}</p><p className="text-[10px] text-[#718477]">{page.platform}</p></div><div className="flex shrink-0 items-center gap-1.5"><span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${page.isPublic ? "bg-[#e9f3ec] text-[#1f6547]" : "bg-[#f0f2f0] text-[#66796c]"}`}>{page.isPublic ? t("public") : t("private")}</span><form action={setSocialVisibility}><CsrfField /><input type="hidden" name="id" value={page.id} /><input type="hidden" name="publish" value={page.isPublic ? "false" : "true"} /><input type="hidden" name="returnTo" value="/admin/content" /><button type="submit" className={secondaryButtonClass} aria-label={page.isPublic ? t("unpublish") : t("publish")}>{page.isPublic ? <EyeOff size={12} aria-hidden="true" /> : <Eye size={12} aria-hidden="true" />}</button></form></div></li>)}</ul> : <Empty>{bn ? "কোনো সোশ্যাল পেজ নেই।" : "No social pages."}</Empty>}
        </Card>
      </div>
      <div className="min-w-0 space-y-4">
        <Card title={bn ? "নতুন পাবলিক আপডেট / পোস্ট" : "New public update / post"} description={bn ? "খসড়া হিসেবে সংরক্ষণ করুন, পর্যালোচনা শেষে প্রকাশ করুন।" : "Save as draft, review both languages, then publish."}>{form()}</Card>
        <Card title={bn ? "পোস্ট ও আপডেট তালিকা" : "Updates & drafts"}>
          {updates.length ? <div className="space-y-2">{updates.map((update) => <div key={update.id} className="rounded-lg border border-[#e4ece5] p-3">
            <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="text-[12.5px] font-semibold text-[#253f2e]">{bn ? update.titleBn || update.titleEn : update.titleEn}</p><p className="mt-0.5 text-[10px] text-[#718477]">{update.projectName || (bn ? "সাধারণ" : "General")} · {update.publishedAt ? date(update.publishedAt, lang) : (bn ? "খসড়া" : "Draft")}</p></div>{update.isPublic ? <span className="rounded-full bg-[#e9f3ec] px-2 py-0.5 text-[9.5px] font-bold text-[#1f6547]">{t("public")}</span> : <span className="rounded-full bg-[#f0f2f0] px-2 py-0.5 text-[9.5px] font-bold text-[#66796c]">{bn ? "খসড়া" : "Draft"}</span>}</div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <form action={setUpdateVisibility}><CsrfField /><input type="hidden" name="id" value={update.id} /><input type="hidden" name="publish" value={update.isPublic ? "false" : "true"} /><input type="hidden" name="returnTo" value="/admin/content" /><button type="submit" className={secondaryButtonClass}>{update.isPublic ? <><EyeOff size={12} aria-hidden="true" />{t("unpublish")}</> : <><Eye size={12} aria-hidden="true" />{t("publish")}</>}</button></form>
              <form action={deleteUpdate}><CsrfField /><input type="hidden" name="id" value={update.id} /><input type="hidden" name="returnTo" value="/admin/content" /><button type="submit" className={dangerButtonClass} aria-label={bn ? "মুছুন" : "Delete"}><Trash2 size={12} aria-hidden="true" /></button></form>
              <Badge status={update.isPublic ? "approved" : "pending"} />
            </div>
            <details className="mt-2 border-t border-[#eef2ee] pt-2"><summary className="cursor-pointer text-[10.5px] font-bold text-[#2a6749] hover:underline">{bn ? "সম্পাদনা" : "Edit"}</summary><div className="mt-2">{form(update)}</div></details>
          </div>)}</div> : <Empty>{bn ? "কোনো পাবলিক আপডেট নেই।" : "No public updates yet."}</Empty>}
        </Card>
      </div>
    </div>
  </>;
}
