import { ArrowRight, LockKeyhole, Menu, Sprout } from "lucide-react";
import Link from "next/link";
import { getLang, translator } from "@/lib/i18n";
import { setLanguage } from "@/lib/language-actions";
import { getSettings } from "@/lib/settings";

export async function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-[var(--forest)]">
      <span className="grid size-10 place-items-center rounded-xl bg-[#094b34] text-[#e4f5e3] shadow-sm"><Sprout size={23} strokeWidth={1.8} aria-hidden="true" /></span>
      <span className="leading-tight">
        <strong className="block font-[Inter_Variable] text-[15px] font-bold tracking-[-.035em] text-[#172b20]">Khalid’s Dreams</strong>
        {!compact && <small className="block text-[9px] font-semibold uppercase tracking-[.14em] text-[#5a6e62]">Projects & ventures</small>}
      </span>
    </Link>
  );
}

export async function LanguageToggle({ returnTo }: { returnTo: string }) {
  const lang = await getLang();
  return (
    <form action={setLanguage} className="flex items-center rounded-lg border border-[#dbe5dc] bg-white p-0.5 text-[11px] font-semibold">
      <input type="hidden" name="returnTo" value={returnTo} />
      <input type="hidden" name="lang" value={lang === "bn" ? "en" : "bn"} />
      <button type="submit" className="rounded-md px-2 py-1.5 text-[#37624b] hover:bg-[#eef5ef]" aria-label={lang === "bn" ? "Switch to English" : "বাংলায় দেখুন"}>
        {lang === "bn" ? "EN" : "বাংলা"}
      </button>
    </form>
  );
}

export async function SiteHeader({ returnTo }: { returnTo: string }) {
  const [lang, settings] = await Promise.all([getLang(), getSettings()]);
  const t = translator(lang);
  const links = [
    ...(settings.publicProjects ? [{ href: "/projects", label: t("projects") }] : []),
    ...(settings.publicUpdates ? [{ href: "/updates", label: t("updates") }] : []),
    ...(settings.publicSocial ? [{ href: "/#social", label: lang === "bn" ? "সোশ্যাল পেজ" : "Social" }] : []),
    ...(settings.publicApproach ? [{ href: "/#approach", label: lang === "bn" ? "আমাদের পথ" : "Our approach" }] : []),
    ...(settings.publicContact ? [{ href: "/#contact", label: t("contact") }] : []),
  ];
  return (
    <header className="sticky top-0 z-30 border-b border-[#e2eae2] bg-[#fbfcfa]/95 backdrop-blur">
      <div className="mx-auto flex h-[70px] w-full max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Brand />
        <nav className="ml-auto hidden items-center gap-6 text-[13px] font-semibold text-[#42584a] md:flex" aria-label="Public navigation">
          {links.map((link) => <Link key={link.href} href={link.href} className="rounded hover:text-[var(--green)]">{link.label}</Link>)}
          <Link href="/admin" className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--forest)] px-3.5 py-2 text-white hover:bg-[#0a4a34]"><LockKeyhole size={13} aria-hidden="true" />{t("adminLogin")}</Link>
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <LanguageToggle returnTo={returnTo} />
          <details className="relative md:hidden">
            <summary className="grid size-9 place-items-center rounded-lg border border-[#dbe5dc] bg-white text-[#2f5641]" aria-label={lang === "bn" ? "মেনু" : "Menu"}><Menu size={18} aria-hidden="true" /></summary>
            <div className="absolute right-0 top-11 z-40 w-52 rounded-xl border border-[#dce7dd] bg-white p-2 shadow-xl">
              {links.map((link) => <Link key={link.href} href={link.href} className="block rounded-lg px-3 py-2.5 text-[13px] font-semibold text-[#3c5747] hover:bg-[#f0f6f1]">{link.label}</Link>)}
              <Link href="/admin" className="mt-1 flex items-center gap-2 rounded-lg bg-[#eef5ef] px-3 py-2.5 text-[13px] font-semibold text-[var(--forest)]"><LockKeyhole size={13} aria-hidden="true" />{t("adminLogin")}</Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

export async function SiteFooter() {
  const [lang, settings] = await Promise.all([getLang(), getSettings()]);
  const t = translator(lang);
  return (
    <footer className="mt-16 border-t border-[#dde7de] bg-[#f2f6f1]">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div><Brand /><p className="mt-4 max-w-sm text-[13px] leading-relaxed text-[#526759]">{lang === "bn" ? "ধান, গবাদি পশু, মুরগি, মাছ ও মধু—প্রতিটি প্রকল্পের দায়বদ্ধ ও সুসংগঠিত ব্যবস্থাপনার লক্ষ্যে।" : "Rice, cattle, poultry, fish and honey — managed with accountability and careful records."}</p></div>
        <div><h2 className="text-[11px] font-bold uppercase tracking-widest text-[#52705d]">{t("publicHome")}</h2><ul className="mt-3 space-y-2 text-[13px] font-medium text-[#40594a]">
          {settings.publicProjects && <li><Link href="/projects" className="hover:text-[var(--green)]">{t("projects")}</Link></li>}
          {settings.publicUpdates && <li><Link href="/updates" className="hover:text-[var(--green)]">{t("updates")}</Link></li>}
          {settings.publicSocial && <li><Link href="/#social" className="hover:text-[var(--green)]">{lang === "bn" ? "সোশ্যাল পেজ" : "Social pages"}</Link></li>}
          {settings.publicPlanning && <li><Link href="/planning" className="hover:text-[var(--green)]">{t("planning")}</Link></li>}
          <li><Link href="/admin" className="hover:text-[var(--green)]">{t("adminLogin")}</Link></li>
        </ul></div>
        <div><h2 className="text-[11px] font-bold uppercase tracking-widest text-[#52705d]">{t("contact")}</h2>{settings.publicContact && (settings.publicContactEmail || settings.publicContactPhone) ? <ul className="mt-3 space-y-2 text-[13px] text-[#40594a]">
          {settings.publicContactEmail && <li><a href={`mailto:${settings.publicContactEmail}`} className="hover:text-[var(--green)]">{settings.publicContactEmail}</a></li>}
          {settings.publicContactPhone && <li><a href={`tel:${settings.publicContactPhone.replace(/[^+\d]/g, "")}`} className="hover:text-[var(--green)]">{settings.publicContactPhone}</a></li>}
        </ul> : <p className="mt-3 text-[13px] text-[#5b7062]">{lang === "bn" ? "যোগাযোগের তথ্য অ্যাডমিন প্রকাশ করলে এখানে দেখা যাবে।" : "Contact details appear when published by the administrator."}</p>}<Link href="/admin" className="mt-4 inline-flex items-center gap-1 text-[12px] font-bold text-[var(--green)]">{t("managePortal")}<ArrowRight size={13} aria-hidden="true" /></Link></div>
      </div>
      <div className="border-t border-[#dfe8e0]"><div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-[11px] text-[#64796b] sm:px-6"><span>© 2026 Khalid’s Dreams</span><span>{lang === "bn" ? "শুধুমাত্র অনুমোদিত তথ্য প্রকাশিত" : "Approved information only"}</span></div></div>
    </footer>
  );
}

export async function DemoBanner() {
  const [settings, lang] = await Promise.all([getSettings(), getLang()]);
  if (!settings.demoMode) return null;
  return <div className="border-b border-[#efdfc3] bg-[#fcf5e8] px-4 py-2 text-center text-[11px] font-semibold text-[#7a5320]">{lang === "bn" ? "ডেমো কনটেন্ট: এই সাইটে নমুনা প্রকল্প ও আপডেট দেখানো হচ্ছে।" : "Demo content: this site shows sample projects and updates."}</div>;
}
