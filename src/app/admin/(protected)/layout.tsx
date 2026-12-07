import { ExternalLink, LogOut, Menu, Search, ShieldCheck } from "lucide-react";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AdminNav, type NavKey } from "@/components/admin/admin-nav";
import { CsrfField } from "@/components/admin/csrf-field";
import { LanguageToggle } from "@/components/site/site-chrome";
import { getSession } from "@/lib/auth";
import { getLang, translator } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { endSession } from "./actions";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  const [lang, settings, hdrs] = await Promise.all([getLang(), getSettings(), headers()]);
  const pathname = hdrs.get("x-pathname") ?? "/admin";
  const t = translator(lang);
  const labels: Record<NavKey, string> = {
    dashboard: t("dashboard"), projects: t("projects"), visits: t("visits"), contacts: t("contacts"),
    partners: t("partners"), finance: t("finance"), operations: t("operations"), tasks: t("tasks"),
    search: t("search"), content: t("content"), settings: t("settings"), planning: t("planning"),
  };
  const initials = session.admin.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "KD";
  return <div lang={lang} className="min-h-svh bg-[#f5f8f4] text-[#1c3024]">
    <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[#0b5b40] focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
    <aside className="print-hide fixed inset-y-0 left-0 z-30 hidden w-[236px] flex-col border-r border-[#dfe9e0] bg-white px-3 py-4 lg:flex" aria-label="Admin navigation">
      <div className="px-1.5"><span className="flex items-center gap-2 text-[#113a27]"><span className="grid size-9 place-items-center rounded-lg bg-[#0b4d35] text-[#e4f5e3]"><ShieldCheck size={19} strokeWidth={1.8} aria-hidden="true" /></span><span><strong className="block font-[Inter_Variable] text-[14px] font-bold tracking-[-.03em]">Khalid’s Dreams</strong><small className="block text-[9px] font-bold uppercase tracking-[.12em] text-[#647a6c]">Admin workspace</small></span></span></div>
      {settings.demoMode && <p className="mx-1.5 mt-3 rounded-md bg-[#fcf5e7] px-2 py-1.5 text-[10px] font-bold text-[#8a5c1c]">{t("demoData")} · {lang === "bn" ? "নমুনা তথ্য" : "sample records"}</p>}
      <div className="mt-4 flex-1 overflow-y-auto"><AdminNav labels={labels} />
        <div className="mt-4 border-t border-[#eef2ee] pt-3"><a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] font-semibold text-[#4b6153] hover:bg-[#f1f6f1]"><ExternalLink size={15} aria-hidden="true" />{t("viewSite")}</a></div>
      </div>
      <div className="mt-2 rounded-lg border border-[#e6ede6] bg-[#f7faf6] p-2.5">
        <div className="flex items-center gap-2"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e2f0e4] text-[11px] font-bold text-[#1f5e41]">{initials}</span><div className="min-w-0"><p className="truncate text-[11.5px] font-bold text-[#26452f]">{session.admin.name}</p><p className="truncate text-[10px] text-[#6f8275]">{session.admin.email}</p></div></div>
        <form action={endSession} className="mt-2"><CsrfField /><button type="submit" className="flex w-full items-center justify-center gap-1.5 rounded-md border border-[#d8e4da] bg-white px-2 py-1.5 text-[11px] font-bold text-[#4a6152] hover:border-[#a9c7b1]"><LogOut size={13} aria-hidden="true" />{t("signOut")}</button></form>
      </div>
    </aside>
    <div className="print-main lg:pl-[236px]">
      <header className="print-hide sticky top-0 z-20 border-b border-[#dfe9e0] bg-white/95 backdrop-blur">
        <div className="flex h-14 items-center gap-2.5 px-3 sm:px-5">
          <details className="relative lg:hidden">
            <summary className="grid size-9 place-items-center rounded-lg border border-[#dce7dd] bg-white text-[#2f5641]" aria-label={lang === "bn" ? "মেনু" : "Menu"}><Menu size={18} aria-hidden="true" /></summary>
            <div className="absolute left-0 top-11 z-40 max-h-[80vh] w-64 overflow-y-auto rounded-xl border border-[#dce7dd] bg-white p-2 shadow-xl"><AdminNav labels={labels} /><a href="/" target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 border-t border-[#eef2ee] px-2.5 py-2.5 text-[12px] font-semibold text-[#3e5a48]"><ExternalLink size={14} aria-hidden="true" />{t("viewSite")}</a></div>
          </details>
          <div className="min-w-0"><p className="truncate text-[10.5px] font-medium text-[#6b7f71]">{lang === "bn" ? "প্রাইভেট ওয়ার্কস্পেস" : "Private workspace"}</p><p className="truncate text-[12.5px] font-bold text-[#233c2c]">{session.admin.name}</p></div>
          <form action="/admin/search" method="get" className="ml-auto hidden items-center gap-1.5 rounded-lg border border-[#dce7dd] bg-[#f7faf7] px-2.5 md:flex">
            <Search size={14} className="text-[#697e70]" aria-hidden="true" />
            <input name="q" maxLength={80} placeholder={lang === "bn" ? "প্রকল্প, ফোন, TxID খুঁজুন…" : "Search projects, phone, TxID…"} aria-label={t("search")} className="w-44 bg-transparent py-1.5 text-[12px] outline-none lg:w-56" />
          </form>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <LanguageToggle returnTo={pathname} />
            <a href="/" target="_blank" rel="noreferrer" className="hidden items-center gap-1.5 rounded-lg border border-[#dce7dd] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#3d5a48] hover:bg-[#f4f8f4] xl:inline-flex"><ExternalLink size={13} aria-hidden="true" />{t("viewSite")}</a>
            <form action={endSession}><CsrfField /><button type="submit" className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-[#dce7dd] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#4a6152] hover:border-[#a9c7b1]" aria-label={t("signOut")}><LogOut size={13} aria-hidden="true" /><span className="hidden sm:inline">{t("signOut")}</span></button></form>
          </div>
        </div>
      </header>
      <main id="admin-main" className="mx-auto w-full max-w-[1240px] px-3 py-5 sm:px-5 sm:py-6">{children}</main>
    </div>
  </div>;
}
