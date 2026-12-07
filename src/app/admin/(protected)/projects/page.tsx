import { ArrowUpRight, Download, Globe2, MapPin, Plus } from "lucide-react";
import Link from "next/link";
import { CategoryBadge } from "@/components/site/category-badge";
import { Badge, Empty, Field, Flash, PageHeader, buttonClass, inputClass, secondaryButtonClass } from "@/components/admin/ui";
import { CsrfField } from "@/components/admin/csrf-field";
import { listCategories, listProjects } from "@/lib/admin-data";
import { date, money } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";
import { saveProject, setProjectVisibility } from "@/app/admin/actions/projects";

export const dynamic = "force-dynamic";
export const metadata = { title: "Projects" };

export default async function AdminProjectsPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [params, lang, projects, categories] = await Promise.all([searchParams, getLang(), listProjects(), listCategories()]);
  const t = translator(lang);
  return <>
    <PageHeader title={t("projects")} description={lang === "bn" ? "প্রতিটি প্রকল্পের পরিচিতি, মূলধন, আয়-ব্যয় ও পাবলিক অনুমোদন আলাদাভাবে পরিচালনা করুন।" : "Manage each project’s profile, capital, results and public approval separately."}>
      <a href="/api/admin/export?type=projects" className={secondaryButtonClass}><Download size={13} aria-hidden="true" />CSV</a>
    </PageHeader>
    <Flash ok={params.ok} err={params.err} />
    <details className="mb-4 rounded-xl border border-[#dce8de] bg-white">
      <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-[12.5px] font-bold text-[#245b40]"><Plus size={15} aria-hidden="true" />{lang === "bn" ? "নতুন প্রকল্প যোগ করুন" : "Add a new project"}</summary>
      <form action={saveProject} className="grid gap-3 border-t border-[#eaf0e9] p-4 sm:grid-cols-2 lg:grid-cols-3">
        <CsrfField /><input type="hidden" name="returnTo" value="/admin/projects" />
        <Field label={lang === "bn" ? "প্রকল্প কোড *" : "Project code *"} hint="lowercase, e.g. rice-2026"><input name="code" required pattern="[a-z0-9][a-z0-9-]{1,39}" maxLength={40} className={inputClass} placeholder="rice-2026" /></Field>
        <Field label={lang === "bn" ? "নাম (English) *" : "Name (English) *"}><input name="name" required maxLength={160} className={inputClass} /></Field>
        <Field label={lang === "bn" ? "নাম (বাংলা)" : "Name (Bengali)"}><input name="nameBn" maxLength={160} className={inputClass} /></Field>
        <Field label={lang === "bn" ? "ক্যাটাগরি *" : "Category *"}><select name="categoryId" required className={inputClass}>{categories.map((category) => <option key={category.id} value={category.id}>{lang === "bn" ? category.nameBn : category.nameEn}</option>)}</select></Field>
        <Field label={lang === "bn" ? "অবস্থা" : "Status"}><select name="status" className={inputClass} defaultValue="planned"><option value="planned">{lang === "bn" ? "পরিকল্পিত" : "Planned"}</option><option value="active">{lang === "bn" ? "চালু" : "Active"}</option><option value="on_hold">{lang === "bn" ? "স্থগিত" : "On hold"}</option><option value="completed">{lang === "bn" ? "সম্পন্ন" : "Completed"}</option></select></Field>
        <Field label={lang === "bn" ? "শুরুর তারিখ" : "Start date"}><input type="date" name="startDate" className={inputClass} /></Field>
        <Field label={lang === "bn" ? "বাজেট (BDT)" : "Budget (BDT)"}><input type="number" name="budget" min="0" step="0.01" className={inputClass} /></Field>
        <Field label={lang === "bn" ? "অভ্যন্তরীণ লোকেশন" : "Internal location"} hint={lang === "bn" ? "পাবলিক নয়" : "Never public"}><input name="location" maxLength={240} className={inputClass} /></Field>
        <Field label={lang === "bn" ? "পাবলিক লোকেশন" : "Public location"}><input name="publicLocation" maxLength={160} className={inputClass} placeholder={lang === "bn" ? "উপজেলা/জেলা" : "Upazila / district"} /></Field>
        <Field label={lang === "bn" ? "বিবরণ (English)" : "Description (English)"}><textarea name="description" rows={3} maxLength={4000} className={inputClass} /></Field>
        <Field label={lang === "bn" ? "বিবরণ (বাংলা)" : "Description (Bengali)"}><textarea name="descriptionBn" rows={3} maxLength={4000} className={inputClass} /></Field>
        <label className="flex items-start gap-2 rounded-lg bg-[#f6faf6] p-3 text-[11.5px] font-semibold text-[#3d5a48] sm:col-span-2 lg:col-span-2"><input type="checkbox" name="isPublic" className="mt-0.5 size-4 accent-[#0b5b40]" /><span>{lang === "bn" ? "পাবলিক সাইটে প্রকাশের অনুমোদন দিন (প্রকল্প চালু থাকতে হবে)" : "Approve publication on the public site (project must be active)"}</span></label>
        <div className="flex items-end sm:col-span-2 lg:col-span-1"><button type="submit" className={`${buttonClass} w-full`}>{lang === "bn" ? "প্রকল্প সংরক্ষণ করুন" : "Save project"}</button></div>
      </form>
    </details>
    {projects.length ? <div className="space-y-3">{projects.map((project) => {
      const net = Number(project.income) - Number(project.expense);
      return <article key={project.id} className="rounded-xl border border-[#e0e9e1] bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><CategoryBadge code={project.categoryCode}>{lang === "bn" ? project.categoryBn : project.categoryEn}</CategoryBadge><Badge status={project.status} />{project.isPublic && project.categoryIsPublic ? <span className="inline-flex items-center gap-1 rounded-full bg-[#e9f3ec] px-2 py-0.5 text-[10px] font-bold text-[#1f6547]"><Globe2 size={10} aria-hidden="true" />{t("public")}</span> : project.isPublic ? <span className="rounded-full bg-[#fbf1df] px-2 py-0.5 text-[10px] font-bold text-[#8b5a18]">{lang === "bn" ? "ক্যাটাগরি লুকানো" : "Category hidden"}</span> : <span className="rounded-full bg-[#f0f2f0] px-2 py-0.5 text-[10px] font-bold text-[#66796c]">{t("private")}</span>}</div>
            <h2 className="mt-2 text-[16px] font-semibold tracking-[-.02em] text-[#1b3325]">{lang === "bn" ? project.nameBn || project.name : project.name}</h2>
            <p className="mt-0.5 text-[11px] text-[#6b7e71]"><code className="rounded bg-[#f4f7f4] px-1.5 py-0.5">{project.code}</code>{project.publicLocation ? <span className="ml-2 inline-flex items-center gap-1"><MapPin size={11} aria-hidden="true" />{project.publicLocation}</span> : null}{project.startDate ? <span className="ml-2">· {date(project.startDate, lang)}</span> : null}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <form action={setProjectVisibility}><CsrfField /><input type="hidden" name="id" value={project.id} /><input type="hidden" name="returnTo" value="/admin/projects" /><input type="hidden" name="publish" value={project.isPublic ? "false" : "true"} /><button type="submit" className={secondaryButtonClass}>{project.isPublic ? t("unpublish") : t("publish")}</button></form>
            <Link href={`/admin/projects/${project.id}`} className={buttonClass}>{lang === "bn" ? "বিস্তারিত ও হিসাব" : "Details & ledger"}<ArrowUpRight size={14} aria-hidden="true" /></Link>
          </div>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-[#eef2ee] pt-3 sm:grid-cols-4">
          <div><dt className="text-[10px] font-bold uppercase tracking-wide text-[#6b7f70]">{lang === "bn" ? "অনুমোদিত মূলধন" : "Approved capital"}</dt><dd className="mt-0.5 text-[13px] font-semibold text-[#23422f]">{money(project.invested, lang)}</dd></div>
          <div><dt className="text-[10px] font-bold uppercase tracking-wide text-[#6b7f70]">{lang === "bn" ? "আয়" : "Income"}</dt><dd className="mt-0.5 text-[13px] font-semibold text-[#236346]">{money(project.income, lang)}</dd></div>
          <div><dt className="text-[10px] font-bold uppercase tracking-wide text-[#6b7f70]">{lang === "bn" ? "ব্যয়" : "Expense"}</dt><dd className="mt-0.5 text-[13px] font-semibold text-[#8a571c]">{money(project.expense, lang)}</dd></div>
          <div><dt className="text-[10px] font-bold uppercase tracking-wide text-[#6b7f70]">{lang === "bn" ? "পরিচালন ফলাফল" : "Operating result"}</dt><dd className={`mt-0.5 text-[13px] font-bold ${net >= 0 ? "text-[#1d6b48]" : "text-[#973b39]"}`}>{money(net, lang)}</dd></div>
        </dl>
      </article>;
    })}</div> : <Empty>{lang === "bn" ? "এখনো কোনো প্রকল্প নেই। উপরের ফর্ম থেকে প্রথম প্রকল্প তৈরি করুন।" : "No projects yet. Create the first one with the form above."}</Empty>}
  </>;
}
