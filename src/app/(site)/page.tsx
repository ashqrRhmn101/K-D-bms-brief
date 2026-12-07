import { ArrowRight, ArrowUpRight, CalendarDays, Globe2, MapPin, ShieldCheck, Sprout, Store, TrendingUp, Users } from "lucide-react";
import Link from "next/link";
import { CategoryBadge, categoryIcons } from "@/components/site/category-badge";
import { date, number } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";
import { getPublicProjects, getPublicSocialPages, getPublicSummary, getPublicUpdates } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function PublicHomePage() {
  const [lang, projects, updates, socialPages, summary] = await Promise.all([
    getLang(),
    getPublicProjects(6),
    getPublicUpdates(3),
    getPublicSocialPages(),
    getPublicSummary(),
  ]);
  const t = translator(lang);
  const { settings } = summary;
  const bn = lang === "bn";
  const projectName = (project: { name: string; nameBn: string | null }) => (bn ? project.nameBn || project.name : project.name);
  const stats = [
    settings.publicProjects && { value: summary.projects, label: bn ? "প্রকাশিত প্রকল্প" : "Published projects", icon: Sprout },
    settings.publicUpdates && { value: summary.updates, label: bn ? "অনুমোদিত আপডেট" : "Approved updates", icon: CalendarDays },
    settings.publicResellerStats && { value: summary.resellers, label: bn ? "সক্রিয় রিসেলার" : "Active resellers", icon: Users },
    settings.publicSocial && { value: summary.socialPages, label: bn ? "সোশ্যাল পেজ" : "Social pages", icon: TrendingUp },
  ].filter(Boolean) as { value: number; label: string; icon: typeof Sprout }[];

  return <>
    <section className="relative overflow-hidden bg-[#073b2b] text-white">
      <div aria-hidden="true" className="absolute inset-0 bg-[url('/images/architecture-field.jpg')] bg-[length:auto_150%] bg-right bg-no-repeat opacity-60 sm:opacity-80 lg:bg-[length:58%_auto]" />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,#073b2b_10%,#073b2be6_52%,#073b2b20_100%)]" />
      <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#cfe8d34d] px-3 py-1 text-[10px] font-bold uppercase tracking-[.12em] text-[#dcefd9]"><i className="size-1.5 rounded-full bg-[#b9e797]" />Khalid’s Dreams · {t("brandTag")}</span>
          <h1 className="mt-5 text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.12] tracking-[-.03em] text-[#f8fcf8]">{t("heroTitle")}</h1>
          <p className="mt-5 max-w-lg text-[14px] leading-relaxed text-[#d3e5d8] sm:text-[15px]">{t("heroBody")}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {settings.publicProjects && <Link href="/projects" className="inline-flex items-center gap-2 rounded-lg bg-[#eaf6e9] px-4 py-2.5 text-[13px] font-bold text-[#10452f] hover:bg-white">{t("exploreProjects")}<ArrowRight size={15} aria-hidden="true" /></Link>}
            {settings.publicContact && <Link href="#contact" className="inline-flex items-center gap-2 rounded-lg border border-[#cfe8d34d] px-4 py-2.5 text-[13px] font-semibold text-[#e5f4e6] hover:bg-white/10">{t("contact")}</Link>}
          </div>
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-medium text-[#c5dccd]">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} aria-hidden="true" />{t("approvedInfo")}</span>
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} aria-hidden="true" />{t("privateByDefault")}</span>
          </div>
        </div>
      </div>
    </section>

    {stats.length > 0 && <section aria-label={bn ? "সংখ্যায় Khalid’s Dreams" : "Khalid’s Dreams in numbers"} className="relative z-10 mx-auto -mt-7 w-full max-w-6xl px-4 sm:px-6">
      <div className={`grid gap-3 rounded-2xl border border-[#e0e9e1] bg-white p-3 shadow-[0_12px_30px_#163c2810] ${stats.length === 1 ? "sm:grid-cols-1" : stats.length === 2 ? "sm:grid-cols-2" : stats.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
        {stats.map((stat) => <div key={stat.label} className="flex items-center gap-3 rounded-xl px-3 py-2.5"><span className="grid size-10 place-items-center rounded-lg bg-[#edf5ee] text-[#2b7150]"><stat.icon size={19} strokeWidth={1.8} aria-hidden="true" /></span><div><strong className="block text-[22px] font-semibold leading-none tracking-[-.04em] text-[#1a3526]">{number(stat.value, lang)}</strong><span className="mt-1 block text-[11.5px] font-medium text-[#5a6f61]">{stat.label}</span></div></div>)}
      </div>
    </section>}

    {settings.publicProjects && <section className="mx-auto mt-14 w-full max-w-6xl px-4 sm:px-6" aria-labelledby="projects-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#4d7a5f]">{bn ? "অনুমোদিত পোর্টফোলিও" : "Approved portfolio"}</p><h2 id="projects-heading" className="mt-1.5 text-[26px] font-semibold tracking-[-.03em] text-[#172e21] sm:text-[30px]">{t("ourProjects")}</h2><p className="mt-2 max-w-xl text-[13px] leading-relaxed text-[#5a7062]">{bn ? "অ্যাডমিন অনুমোদিত প্রকল্পের পরিচিতি, সাধারণ অবস্থান ও সাম্প্রতিক আপডেট। আর্থিক ও পার্টনার তথ্য কখনো প্রকাশিত হয় না।" : "Approved project summaries, general locations and recent updates. Financial and partner records are never published."}</p></div>
        <Link href="/projects" className="inline-flex items-center gap-1.5 rounded-lg border border-[#d7e4d9] bg-white px-3.5 py-2 text-[12px] font-bold text-[#225c41] hover:border-[#a9c9b2]">{t("allProjects")}<ArrowRight size={14} aria-hidden="true" /></Link>
      </div>
      {projects.length ? <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{projects.map((project) => {
        const Icon = categoryIcons[project.categoryCode] ?? Sprout;
        return <Link key={project.id} href={`/projects/${project.code}`} className="group flex flex-col rounded-2xl border border-[#e0e9e1] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#aacbb4] hover:shadow-[0_14px_30px_#173b2814]">
          <div className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-xl bg-[#eaf4ec] text-[#2b6f4e]"><Icon size={22} strokeWidth={1.7} aria-hidden="true" /></span><span className="rounded-full bg-[#f2f6f2] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#55705f]">{bn ? project.categoryBn : project.categoryEn}</span></div>
          <h3 className="mt-4 text-[17px] font-semibold tracking-[-.015em] text-[#1b3325]">{projectName(project)}</h3>
          <p className="mt-2 line-clamp-3 flex-1 text-[12.5px] leading-relaxed text-[#5c7063]">{bn ? project.descriptionBn || project.description : project.description}</p>
          <div className="mt-4 flex items-center justify-between border-t border-[#eef2ee] pt-3 text-[11.5px] text-[#5d7264]">
            <span className="inline-flex items-center gap-1.5"><MapPin size={12} aria-hidden="true" />{project.publicLocation || (bn ? "অনুমোদিত অবস্থান" : "Approved location")}</span>
            <span className="inline-flex items-center gap-1 font-bold text-[#2b6b4d] group-hover:text-[#174c33]">{bn ? "বিস্তারিত" : "Details"}<ArrowUpRight size={13} aria-hidden="true" /></span>
          </div>
        </Link>;
      })}</div> : <div className="mt-6 rounded-2xl border border-dashed border-[#cfded2] bg-white px-6 py-10 text-center"><p className="text-[14px] font-semibold text-[#31513d]">{t("noProjects")}</p><p className="mt-1 text-[12px] text-[#667b6c]">{bn ? "অ্যাডমিন প্যানেল থেকে প্রকল্প ও পাবলিক ভিজিবিলিটি সেট করুন।" : "Create a project and approve its public visibility in the admin panel."}</p></div>}
    </section>}

    {settings.publicApproach && <section id="approach" className="mx-auto mt-16 w-full max-w-6xl scroll-mt-24 px-4 sm:px-6" aria-labelledby="approach-heading">
      <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#4d7a5f]">{bn ? "আমরা যেভাবে কাজ করি" : "How we work"}</p>
      <h2 id="approach-heading" className="mt-1.5 text-[26px] font-semibold tracking-[-.03em] text-[#172e21] sm:text-[30px]">{bn ? "মাঠ থেকে হিসাব—সবকিছুর দায়বদ্ধ রেকর্ড" : "From the field to the ledger — accountable at every step"}</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          { icon: CalendarDays, title: bn ? "পরিকল্পিত ভিজিট ও ফলো-আপ" : "Planned visits & follow-up", body: bn ? "প্রতিটি সাক্ষাতের তারিখ, উদ্দেশ্য, সিদ্ধান্ত ও পরবর্তী করণীয় সংরক্ষিত থাকে—যাতে কোনো সুযোগ হাতছাড়া না হয়।" : "Each visit records its purpose, decision and next action, so business relationships are never left to memory." },
          { icon: TrendingUp, title: bn ? "পার্টনারশিপের স্পষ্ট হিসাব" : "Clear partnership records", body: bn ? "কে কত তারিখে কত টাকা দিয়েছেন, কোন প্রকল্পে—আলাদা লেনদেন হিসেবে। মালিকানা ও লাভ-ক্ষতির অংশ চুক্তির শর্ত অনুযায়ী।" : "Who contributed what, when, and to which project. Ownership, profit and loss shares follow agreement terms, not assumptions." },
          { icon: ShieldCheck, title: bn ? "প্রাইভেট বাই ডিফল্ট" : "Private by default", body: bn ? "আর্থিক তথ্য, যোগাযোগ ও নথি কেবল অ্যাডমিন দেখেন। পাবলিক সাইটে অ্যাডমিনের অনুমোদিত তথ্যই প্রকাশ পায়।" : "Financial records, contacts and documents stay inside the admin workspace. Only administrator-approved content reaches this site." },
        ].map((item) => <article key={item.title} className="rounded-2xl border border-[#e1eae2] bg-white p-5"><span className="grid size-10 place-items-center rounded-lg bg-[#edf5ee] text-[#2b7150]"><item.icon size={19} strokeWidth={1.8} aria-hidden="true" /></span><h3 className="mt-4 text-[15px] font-semibold text-[#1d3527]">{item.title}</h3><p className="mt-2 text-[12.5px] leading-relaxed text-[#5c7063]">{item.body}</p></article>)}
      </div>
    </section>}

    {(settings.publicSocial || settings.publicResellerStats) && <section id="social" className="mx-auto mt-16 w-full max-w-6xl scroll-mt-24 px-4 sm:px-6" aria-labelledby="network-heading">
      <div className={`grid gap-4 ${settings.publicSocial && settings.publicResellerStats ? "lg:grid-cols-[1.35fr_.85fr]" : ""}`}>
        {settings.publicSocial && <div className="rounded-2xl border border-[#e0e9e1] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2"><div><p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#4d7a5f]">{bn ? "অফিশিয়াল চ্যানেল" : "Official channels"}</p><h2 id="network-heading" className="mt-1 text-[21px] font-semibold tracking-[-.025em] text-[#172e21]">{bn ? "আমাদের সোশ্যাল মিডিয়া পেজ" : "Our social media pages"}</h2></div><span className="rounded-full bg-[#edf5ee] px-2.5 py-1 text-[11px] font-bold text-[#246a4b]">{number(socialPages.length, lang)}</span></div>
          {socialPages.length ? <div className="mt-4 grid gap-2.5 sm:grid-cols-2">{socialPages.map((page) => <a key={page.id} href={page.url} target="_blank" rel="noreferrer" className="group flex items-start justify-between gap-2 rounded-xl border border-[#e4ece5] bg-[#fafcfa] p-3.5 transition hover:border-[#a8cab2] hover:bg-white">
            <div className="min-w-0"><span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-[#4e7a60]"><Globe2 size={11} aria-hidden="true" />{page.platform}</span><p className="mt-1 truncate text-[13.5px] font-semibold text-[#1b3325]">{page.pageName}</p>{page.followers !== null && <p className="mt-0.5 text-[11px] text-[#617669]">{number(page.followers, lang)} {bn ? "ফলোয়ার" : "followers"}{page.metricsAsOf ? ` · ${date(page.metricsAsOf, lang)}` : ""}</p>}</div>
            <ArrowUpRight size={14} className="mt-0.5 shrink-0 text-[#7d9184] group-hover:text-[#176443]" aria-hidden="true" />
          </a>)}</div> : <p className="mt-4 rounded-xl border border-dashed border-[#d4e1d6] px-4 py-6 text-center text-[12.5px] text-[#657a6c]">{bn ? "এখনো কোনো পাবলিক সোশ্যাল পেজ যুক্ত করা হয়নি।" : "No public social pages listed yet."}</p>}
        </div>}
        {settings.publicResellerStats && <div className="flex flex-col justify-between rounded-2xl border border-[#e6dec9] bg-[#fcf8ef] p-5 sm:p-6">
          <div><span className="grid size-11 place-items-center rounded-xl bg-[#faefda] text-[#9b5f1c]"><Store size={21} strokeWidth={1.8} aria-hidden="true" /></span><p className="mt-4 text-[10px] font-bold uppercase tracking-[.14em] text-[#8d5d22]">{bn ? "পাইকারি ও বিতরণ" : "Wholesale network"}</p><h3 className="mt-1 text-[21px] font-semibold tracking-[-.025em] text-[#3a2a15]">{bn ? "রিসেলার নেটওয়ার্ক" : "Reseller network"}</h3><p className="mt-3 text-[36px] font-bold leading-none tracking-[-.04em] text-[#2c1f0e]">{number(summary.resellers, lang)}</p><p className="mt-2 text-[12.5px] leading-relaxed text-[#6b583f]">{bn ? "সক্রিয় পাইকারি ও রিসেলার আমাদের অধীনে কাজ করছেন। ব্যক্তিগত নাম, ফোন ও লেনদেন সম্পূর্ণ গোপন রাখা হয়।" : "Active wholesale and reseller partners work with us. Personal names, phones and balances stay strictly private."}</p></div>
          {settings.publicContact && <Link href="#contact" className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#9b5f1c] px-3.5 py-2 text-[12px] font-bold text-white hover:bg-[#7d4c15]">{bn ? "রিসেলার হতে যোগাযোগ করুন" : "Inquire about wholesale"}<ArrowRight size={13} aria-hidden="true" /></Link>}
        </div>}
      </div>
    </section>}

    {settings.publicUpdates && <section id="updates" className="mx-auto mt-16 w-full max-w-6xl scroll-mt-24 px-4 sm:px-6" aria-labelledby="updates-heading">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#4d7a5f]">{bn ? "অনুমোদিত কার্যক্রম" : "Approved activity"}</p><h2 id="updates-heading" className="mt-1.5 text-[26px] font-semibold tracking-[-.03em] text-[#172e21] sm:text-[30px]">{t("latestUpdates")}</h2></div><Link href="/updates" className="text-[12px] font-bold text-[#225c41] hover:underline">{bn ? "সব আপডেট" : "All updates"}<ArrowRight className="ml-1 inline" size={13} aria-hidden="true" /></Link></div>
      {updates.length ? <div className="mt-5 grid gap-4 md:grid-cols-3">{updates.map((update) => <article key={update.id} className="flex flex-col rounded-2xl border border-[#e1eae2] bg-white p-5"><div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#6a7d70]"><span>{date(update.publishedAt, lang)}</span>{update.projectCode && <CategoryBadge code="other">{bn ? update.projectNameBn || update.projectName : update.projectName}</CategoryBadge>}</div><h3 className="mt-3 text-[15px] font-semibold leading-snug text-[#1c3426]">{bn ? update.titleBn || update.titleEn : update.titleEn}</h3><p className="mt-2 line-clamp-4 text-[12.5px] leading-relaxed text-[#5c7063]">{bn ? update.contentBn || update.contentEn : update.contentEn}</p></article>)}</div> : <div className="mt-5 rounded-2xl border border-dashed border-[#cfded2] bg-white px-6 py-8 text-center text-[13px] text-[#61766a]">{t("noUpdates")}</div>}
    </section>}

    {settings.publicContact && <section id="contact" className="mx-auto mt-16 w-full max-w-6xl scroll-mt-24 px-4 sm:px-6">
      <div className="overflow-hidden rounded-2xl bg-[#0a4732] px-5 py-7 text-white sm:px-8"><div className="flex flex-wrap items-center justify-between gap-5"><div><h2 className="text-[23px] font-semibold tracking-[-.03em]">{t("contactTitle")}</h2><p className="mt-2 max-w-lg text-[13px] leading-relaxed text-[#cfe3d6]">{t("contactBody")}</p></div><div className="flex flex-wrap gap-2">{settings.publicContactEmail && <a href={`mailto:${settings.publicContactEmail}`} className="rounded-lg bg-[#eaf6e9] px-4 py-2.5 text-[12px] font-bold text-[#10452f] hover:bg-white">{settings.publicContactEmail}</a>}{settings.publicContactPhone && <a href={`tel:${settings.publicContactPhone.replace(/[^+\d]/g, "")}`} className="rounded-lg border border-[#cfe8d34d] px-4 py-2.5 text-[12px] font-semibold text-[#e6f4e8] hover:bg-white/10">{settings.publicContactPhone}</a>}</div></div>{!settings.publicContactEmail && !settings.publicContactPhone && <p className="mt-4 text-[12px] text-[#bcd6c6]">{bn ? "যোগাযোগের তথ্য শীঘ্রই প্রকাশ করা হবে।" : "Contact details will be published soon."}</p>}</div>
    </section>}

    <div className="mx-auto mt-10 w-full max-w-6xl px-4 sm:px-6"><p className="flex items-center gap-2 rounded-xl border border-[#e0e9e1] bg-white px-4 py-3 text-[11.5px] leading-relaxed text-[#5c7164]"><ShieldCheck size={15} className="shrink-0 text-[#2d7352]" aria-hidden="true" />{bn ? "এই সাইটে কোনো বিনিয়োগের পরিমাণ, পার্টনার তথ্য বা অভ্যন্তরীণ নোট প্রকাশ করা হয় না। শুধুমাত্র অ্যাডমিন-অনুমোদিত তথ্য দেখা যায়।" : "Investment amounts, partner details and internal notes are never published here. Only administrator-approved information is shown."}</p></div>
  </>;
}
