import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { date } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";
import { getPublicProject, getPublicProjects, getPublicProjectUpdates } from "@/lib/public-data";
import { CategoryBadge } from "@/components/site/category-badge";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { code } = await params;
  const project = await getPublicProject(code);
  if (!project) return { title: "Project not found" };
  return { title: project.name, description: project.description?.slice(0, 150) };
}

export default async function PublicProjectPage({ params }: Params) {
  const { code } = await params;
  const [lang, project, allProjects] = await Promise.all([getLang(), getPublicProject(code), getPublicProjects()]);
  if (!project) notFound();
  const t = translator(lang);
  const updates = await getPublicProjectUpdates(project.id);
  const name = lang === "bn" ? project.nameBn || project.name : project.name;
  const description = lang === "bn" ? project.descriptionBn || project.description : project.description;
  const related = allProjects.filter((item) => item.id !== project.id).slice(0, 2);
  return <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
    <Link href="/projects" className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#2b654a] hover:underline"><ArrowLeft size={14} aria-hidden="true" />{t("allProjects")}</Link>
    <div className="mt-5 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <article>
        <CategoryBadge code={project.categoryCode}>{lang === "bn" ? project.categoryBn : project.categoryEn}</CategoryBadge>
        <h1 className="mt-3 text-[clamp(1.7rem,4vw,2.6rem)] font-[Inter_Variable] font-semibold leading-tight tracking-[-.04em] text-[#172e21]">{name}</h1>
        <p className="mt-2 text-[13px] font-medium text-[#5d7464]">{lang === "bn" ? project.name : project.nameBn}</p>
        <div className="mt-5 flex flex-wrap gap-4 text-[12px] text-[#516a5a]">
          <span className="inline-flex items-center gap-1.5"><MapPin size={14} aria-hidden="true" />{project.publicLocation || (lang === "bn" ? "অনুমোদিত অবস্থান" : "Approved location")}</span>
          {project.startDate && <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} aria-hidden="true" />{lang === "bn" ? "শুরু" : "Started"} {date(project.startDate, lang)}</span>}
        </div>
        <div className="mt-6 whitespace-pre-line rounded-2xl border border-[#e0e9e1] bg-white p-5 text-[14px] leading-[1.75] text-[#40594a] sm:p-6">{description || (lang === "bn" ? "এই প্রকল্পের পাবলিক বিবরণ এখনো প্রকাশ করা হয়নি।" : "A public description has not been published yet.")}</div>
        <section className="mt-7" aria-labelledby="project-updates"><h2 id="project-updates" className="text-[20px] font-semibold tracking-[-.03em] text-[#1b3426]">{lang === "bn" ? "প্রকল্পের আপডেট" : "Project updates"}</h2>
          {updates.length ? <div className="mt-4 space-y-3">{updates.map((update) => <div key={update.id} className="rounded-xl border border-[#e2eae2] bg-white p-4"><p className="text-[11px] font-medium text-[#6b7f71]">{date(update.publishedAt, lang)}</p><h3 className="mt-1.5 text-[14.5px] font-semibold text-[#20392a]">{lang === "bn" ? update.titleBn || update.titleEn : update.titleEn}</h3><p className="mt-2 whitespace-pre-line text-[12.5px] leading-relaxed text-[#576d5f]">{lang === "bn" ? update.contentBn || update.contentEn : update.contentEn}</p></div>)}</div> : <p className="mt-3 rounded-xl border border-dashed border-[#d3e0d5] bg-white px-4 py-5 text-[12.5px] text-[#64796b]">{lang === "bn" ? "এই প্রকল্পে এখনো কোনো অনুমোদিত আপডেট নেই।" : "No approved updates for this project yet."}</p>}
        </section>
      </article>
      <aside className="space-y-4">
        <div className="rounded-2xl border border-[#e0e9e1] bg-[#f4f8f3] p-5"><div className="flex items-center gap-2 text-[12px] font-bold text-[#285c42]"><ShieldCheck size={15} aria-hidden="true" />{lang === "bn" ? "পাবলিক তথ্যের সীমা" : "Public information boundary"}</div><p className="mt-2 text-[12px] leading-relaxed text-[#556d5e]">{lang === "bn" ? "এই পেজে প্রকল্পের অনুমোদিত পরিচিতি প্রকাশিত হয়েছে। বিনিয়োগ, আয়-ব্যয়, পার্টনারশিপের শর্ত, যোগাযোগ ও নথি কেবল অ্যাডমিন ওয়ার্কস্পেসে সংরক্ষিত।" : "This page publishes only an approved project summary. Investment, income, expense, partnership terms, contacts and documents remain in the private admin workspace."}</p></div>
        {related.length > 0 && <div className="rounded-2xl border border-[#e0e9e1] bg-white p-5"><h2 className="text-[12px] font-bold uppercase tracking-wider text-[#52705d]">{lang === "bn" ? "অন্যান্য প্রকল্প" : "Other projects"}</h2><ul className="mt-3 space-y-2">{related.map((item) => <li key={item.id}><Link href={`/projects/${item.code}`} className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-[12.5px] font-semibold text-[#31513d] hover:bg-[#f1f6f1]"><span>{lang === "bn" ? item.nameBn || item.name : item.name}</span><ArrowUpRight size={13} aria-hidden="true" /></Link></li>)}</ul></div>}
      </aside>
    </div>
  </div>;
}
