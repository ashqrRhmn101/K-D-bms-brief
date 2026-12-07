import { ArrowUpRight, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getLang, translator } from "@/lib/i18n";
import { getPublicProjects } from "@/lib/public-data";
import { CategoryBadge } from "@/components/site/category-badge";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Projects", description: "Approved project portfolio of Khalid’s Dreams." };

export default async function PublicProjectsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [{ category }, lang, projects, settings] = await Promise.all([searchParams, getLang(), getPublicProjects(), (await import("@/lib/settings")).getSettings()]);
  if (!settings.publicProjects) {
    return <div className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6"><h1 className="text-[24px] font-semibold text-[#172e21]">{lang === "bn" ? "প্রকল্প বিভাগটি বর্তমানে প্রাইভেট" : "Projects are currently private"}</h1><p className="mt-2 text-[13px] text-[#5c7063]">{lang === "bn" ? "অ্যাডমিন অনুমোদন করলে নির্বাচিত প্রকল্পগুলো এখানে দেখা যাবে।" : "Selected projects will appear here once enabled by the administrator."}</p></div>;
  }
  const t = translator(lang);
  const categories = [...new Map(projects.map((project) => [project.categoryCode, lang === "bn" ? project.categoryBn : project.categoryEn])).entries()];
  const filtered = category ? projects.filter((project) => project.categoryCode === category) : projects;
  return <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
    <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#4d7a5f]">{lang === "bn" ? "অনুমোদিত পোর্টফোলিও" : "Approved portfolio"}</p>
    <h1 className="mt-1.5 text-[30px] font-[Inter_Variable] font-semibold tracking-[-.04em] text-[#172e21] sm:text-[38px]">{t("ourProjects")}</h1>
    <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-[#5a7062]">{lang === "bn" ? "ধান, গবাদি পশু, মুরগি, মাছ, মধু ও অন্যান্য ব্যবসার অনুমোদিত পরিচিতি।" : "Approved summaries across rice, cattle, poultry, fish, honey and other ventures."}</p>
    {categories.length > 1 && <div className="mt-6 flex flex-wrap gap-2"><Link href="/projects" className={`rounded-full border px-3 py-1.5 text-[11.5px] font-bold ${!category ? "border-[#1e6646] bg-[#1e6646] text-white" : "border-[#d8e5da] bg-white text-[#3d5b49] hover:border-[#a9c9b2]"}`}>{lang === "bn" ? "সব" : "All"}</Link>{categories.map(([code, name]) => <Link key={code} href={`/projects?category=${code}`} className={`rounded-full border px-3 py-1.5 text-[11.5px] font-bold ${category === code ? "border-[#1e6646] bg-[#1e6646] text-white" : "border-[#d8e5da] bg-white text-[#3d5b49] hover:border-[#a9c9b2]"}`}>{name}</Link>)}</div>}
    {filtered.length ? <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((project) => <Link key={project.id} href={`/projects/${project.code}`} className="group flex flex-col rounded-2xl border border-[#e0e9e1] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#aacbb4] hover:shadow-[0_14px_30px_#173b2814]"><div className="flex items-center justify-between gap-2"><CategoryBadge code={project.categoryCode}>{lang === "bn" ? project.categoryBn : project.categoryEn}</CategoryBadge><ArrowUpRight size={15} className="text-[#7d9184] group-hover:text-[#215f43]" aria-hidden="true" /></div><h2 className="mt-4 text-[17px] font-semibold tracking-[-.02em] text-[#1b3325]">{lang === "bn" ? project.nameBn || project.name : project.name}</h2><p className="mt-2 line-clamp-4 flex-1 text-[12.5px] leading-relaxed text-[#5c7063]">{lang === "bn" ? project.descriptionBn || project.description : project.description}</p><span className="mt-4 inline-flex items-center gap-1.5 border-t border-[#eef2ee] pt-3 text-[11.5px] text-[#5d7264]"><MapPin size={12} aria-hidden="true" />{project.publicLocation || (lang === "bn" ? "অনুমোদিত অবস্থান" : "Approved location")}</span></Link>)}</div> : <div className="mt-7 rounded-2xl border border-dashed border-[#cfded2] bg-white px-6 py-12 text-center"><p className="font-semibold text-[#31513d]">{t("noProjects")}</p><p className="mt-1 text-[12px] text-[#667b6c]">{lang === "bn" ? "অ্যাডমিন প্যানেল থেকে প্রকল্প প্রকাশ করুন।" : "Publish projects from the admin panel."}</p></div>}
  </div>;
}
