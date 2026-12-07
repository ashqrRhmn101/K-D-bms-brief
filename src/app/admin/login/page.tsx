import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LanguageToggle } from "@/components/site/site-chrome";
import { getSession, isAuthConfigured } from "@/lib/auth";
import { getLang, translator } from "@/lib/i18n";
import { signIn } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

const errors: Record<string, { bn: string; en: string }> = {
  credentials: { bn: "ইমেইল বা পাসওয়ার্ড সঠিক নয়।", en: "The email or password is incorrect." },
  throttled: { bn: "অনেকবার ভুল চেষ্টা হয়েছে। ১৫ মিনিট পর আবার চেষ্টা করুন।", en: "Too many failed attempts. Try again in 15 minutes." },
  origin: { bn: "অনুরোধের উৎস যাচাই করা যায়নি। পেজ রিলোড করে আবার চেষ্টা করুন।", en: "The request origin could not be verified. Reload and try again." },
  config: { bn: "সার্ভারে AUTH_SECRET (কমপক্ষে ৩২ অক্ষর) কনফিগার করা হয়নি। .env ফাইল যাচাই করুন।", en: "AUTH_SECRET (at least 32 characters) is missing in .env. Check server configuration." },
};

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ err?: string; ok?: string; next?: string }> }) {
  const [params, lang] = await Promise.all([searchParams, getLang()]);
  if (await getSession()) redirect("/admin");
  const t = translator(lang);
  const configured = isAuthConfigured();
  const error = !configured ? errors.config : params.err ? errors[params.err] ?? errors.credentials : null;
  const demo = process.env.DEMO_MODE === "true" && configured;
  const safeNext = params.next && /^\/admin(\/[a-z0-9\-/]*)?$/i.test(params.next) ? params.next : "/admin";
  return <div lang={lang} className="grid min-h-svh bg-[#f5f8f4] lg:grid-cols-[1.1fr_1fr]">
    <section className="relative hidden overflow-hidden bg-[#073b2b] p-10 text-white lg:flex lg:flex-col lg:justify-between">
      <div aria-hidden="true" className="absolute inset-0 bg-[url('/images/architecture-field.jpg')] bg-cover bg-center opacity-35" />
      <div className="relative"><span className="inline-flex items-center gap-2 rounded-full border border-[#d6eed84d] px-3 py-1 text-[10px] font-bold uppercase tracking-[.12em] text-[#d8eed9]"><ShieldCheck size={12} aria-hidden="true" />{t("adminOnly")}</span><h1 className="mt-6 max-w-md text-[34px] font-semibold leading-tight tracking-[-.03em]">{lang === "bn" ? "আপনার ব্যবসার নির্ভরযোগ্য ডিজিটাল সদর দপ্তর" : "A dependable digital headquarters for your ventures"}</h1><p className="mt-4 max-w-sm text-[13px] leading-relaxed text-[#cfe3d6]">{lang === "bn" ? "প্রকল্প, ভিজিট, যোগাযোগ, পার্টনার ইনভেস্টমেন্ট ও পাবলিক প্রকাশনা—সবকিছু এক জায়গায়, শুধু আপনার নিয়ন্ত্রণে।" : "Projects, visits, contacts, partner contributions and publishing decisions — in one place, under your control."}</p></div>
      <div className="relative space-y-2 text-[11.5px] text-[#c8dfd1]"><p className="flex items-center gap-2"><ShieldCheck size={14} aria-hidden="true" />{lang === "bn" ? "পাবলিক অর্থনৈতিক তথ্য কখনো প্রকাশিত হয় না" : "Public finance exposure is never allowed"}</p><p className="flex items-center gap-2"><ShieldCheck size={14} aria-hidden="true" />{lang === "bn" ? "প্রতিটি গুরুত্বপূর্ণ পরিবর্তন অডিট করা হয়" : "Every significant change is audited"}</p></div>
    </section>
    <section className="flex items-center justify-center px-4 py-10 sm:px-8">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#49634f] hover:text-[var(--green)]"><ArrowLeft size={14} aria-hidden="true" />{t("backToSite")}</Link>
          <LanguageToggle returnTo="/admin/login" />
        </div>
        <div className="mt-5 rounded-2xl border border-[#dfe9e1] bg-white p-6 shadow-[0_14px_40px_#173d2812]">
          <span className="grid size-11 place-items-center rounded-xl bg-[#eaf4eb] text-[#236b4a]"><LockKeyhole size={21} strokeWidth={1.8} aria-hidden="true" /></span>
          <h2 className="mt-4 text-[21px] font-semibold tracking-[-.025em] text-[#172f21]">{t("adminLogin")}</h2>
          <p className="mt-1 text-[12px] leading-relaxed text-[#63786a]">{lang === "bn" ? "শুধুমাত্র অনুমোদিত অ্যাডমিন অ্যাকাউন্ট প্রবেশ করতে পারবে।" : "Only the authorised administrator account may sign in."}</p>
          {error && <p role="alert" className="mt-4 rounded-lg border border-[#efcfcc] bg-[#fdf3f2] px-3 py-2 text-[12px] font-semibold text-[#933c3a]">{error[lang]}</p>}
          {params.ok === "password" && <p role="status" className="mt-4 rounded-lg border border-[#cde5d2] bg-[#f0f8f2] px-3 py-2 text-[12px] font-semibold text-[#226443]">{lang === "bn" ? "পাসওয়ার্ড বদলানো হয়েছে। নতুন পাসওয়ার্ড দিয়ে আবার লগইন করুন।" : "Password changed. Sign in again with your new password."}</p>}
          <form action={signIn} className="mt-5 space-y-3">
            <input type="hidden" name="next" value={safeNext} />
            <label className="block text-[11.5px] font-semibold text-[#46604f]"><span className="mb-1 block">{lang === "bn" ? "ইমেইল" : "Email"}</span><input name="email" type="email" required autoComplete="username" maxLength={180} className="w-full rounded-lg border border-[#d8e4da] px-3 py-2.5 text-[13px] outline-none focus:border-[#4b8a68] focus:ring-2 focus:ring-[#bfe0c9]" /></label>
            <label className="block text-[11.5px] font-semibold text-[#46604f]"><span className="mb-1 block">{lang === "bn" ? "পাসওয়ার্ড" : "Password"}</span><input name="password" type="password" required autoComplete="current-password" minLength={8} maxLength={200} className="w-full rounded-lg border border-[#d8e4da] px-3 py-2.5 text-[13px] outline-none focus:border-[#4b8a68] focus:ring-2 focus:ring-[#bfe0c9]" /></label>
            <button type="submit" disabled={!configured} className="mt-1 w-full rounded-lg bg-[#0b5b40] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#08452f] disabled:opacity-60">{t("adminLogin")}</button>
          </form>
          {demo && <div className="mt-4 rounded-lg border border-[#eedfc2] bg-[#fcf6e9] p-3 text-[11px] leading-relaxed text-[#765426]"><strong>{lang === "bn" ? "ডেমো অ্যাক্সেস" : "Demo access"}</strong><p className="mt-1 break-all">{process.env.ADMIN_EMAIL} · {process.env.ADMIN_PASSWORD}</p><p className="mt-1 font-semibold">{lang === "bn" ? "প্রোডাকশনের আগে DEMO_MODE=false করে পাসওয়ার্ড বদলান।" : "Before production set DEMO_MODE=false and change the password."}</p></div>}
        </div>
        <p className="mt-4 text-center text-[10.5px] leading-relaxed text-[#728576]">{lang === "bn" ? "সেশন সুরক্ষিত HttpOnly কুকিতে সংরক্ষিত হয়। কাজ শেষে লগআউট করুন।" : "Sessions use a secure, HttpOnly server-verified cookie. Sign out when finished."}</p>
      </div>
    </section>
  </div>;
}
