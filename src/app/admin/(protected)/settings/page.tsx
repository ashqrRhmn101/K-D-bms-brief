import { KeyRound, Laptop, ShieldCheck, UserRound } from "lucide-react";
import { CsrfField } from "@/components/admin/csrf-field";
import { Card, Empty, Field, Flash, PageHeader, buttonClass, dangerButtonClass, inputClass, secondaryButtonClass } from "@/components/admin/ui";
import { revokeAllOtherSessions, revokeOwnSession, updateOwnProfile, updatePassword } from "@/app/admin/actions/security";
import { listAuditLogs, listSessions } from "@/lib/admin-data";
import { getSession } from "@/lib/auth";
import { date } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [params, lang, session] = await Promise.all([searchParams, getLang(), getSession()]);
  const t = translator(lang);
  const bn = lang === "bn";
  if (!session) return null;
  const [sessions, logs] = await Promise.all([listSessions(session.admin.id), listAuditLogs()]);
  const posture = [
    { label: bn ? "সার্ভার-সাইড সেশন" : "Server-side sessions", value: bn ? "সক্রিয়" : "Enabled", ok: true },
    { label: bn ? "পাসওয়ার্ড হ্যাশিং" : "Password hashing", value: "scrypt", ok: true },
    { label: bn ? "CSRF সুরক্ষা" : "CSRF protection", value: bn ? "Origin + token" : "Origin + token", ok: true },
    { label: bn ? "ডেমো মোড" : "Demo mode", value: process.env.DEMO_MODE === "true" ? (bn ? "চালু" : "On") : (bn ? "বন্ধ" : "Off"), ok: process.env.DEMO_MODE !== "true" },
    { label: "AUTH_SECRET", value: (process.env.AUTH_SECRET?.length ?? 0) >= 32 ? (bn ? "কনফিগার করা" : "Configured") : (bn ? "দুর্বল" : "Weak"), ok: (process.env.AUTH_SECRET?.length ?? 0) >= 32 },
    { label: bn ? "সেশন মেয়াদ" : "Session lifetime", value: `${process.env.SESSION_HOURS ?? "8"}h`, ok: true },
  ];
  return <>
    <PageHeader title={t("settings")} description={bn ? "আপনার অ্যাকাউন্ট, সক্রিয় সেশন, পাসওয়ার্ড এবং সম্পূর্ণ অডিট ইতিহাস।" : "Your account, active sessions, password and the full audit history."} />
    <Flash ok={params.ok} err={params.err} />
    <div className="grid gap-4 xl:grid-cols-2">
      <div className="min-w-0 space-y-4">
        <Card title={bn ? "প্রোফাইল" : "Profile"} description={session.admin.email}>
          <form action={updateOwnProfile} className="flex flex-wrap items-end gap-2">
            <CsrfField /><input type="hidden" name="returnTo" value="/admin/settings" />
            <Field label={bn ? "প্রদর্শিত নাম" : "Display name"}><input name="name" required maxLength={120} defaultValue={session.admin.name} className={inputClass} /></Field>
            <button className={secondaryButtonClass} type="submit"><UserRound size={13} aria-hidden="true" />{bn ? "নাম সংরক্ষণ" : "Save name"}</button>
          </form>
        </Card>
        <Card title={bn ? "পাসওয়ার্ড পরিবর্তন" : "Change password"} description={bn ? "কমপক্ষে ১২ অক্ষর, বড়-ছোট হাতের অক্ষর, সংখ্যা ও চিহ্ন। পরিবর্তনের পর সব সেশন বাতিল হবে।" : "At least 12 characters with upper/lowercase, a number and a symbol. All sessions are revoked."}>
          <form action={updatePassword} className="grid gap-2.5">
            <CsrfField />
            <Field label={bn ? "বর্তমান পাসওয়ার্ড" : "Current password"}><input name="currentPassword" type="password" required autoComplete="current-password" className={inputClass} /></Field>
            <Field label={bn ? "নতুন পাসওয়ার্ড" : "New password"}><input name="newPassword" type="password" required minLength={12} maxLength={200} autoComplete="new-password" className={inputClass} /></Field>
            <Field label={bn ? "নতুন পাসওয়ার্ড আবার" : "Confirm new password"}><input name="confirmPassword" type="password" required minLength={12} maxLength={200} autoComplete="new-password" className={inputClass} /></Field>
            <button className={buttonClass} type="submit"><KeyRound size={14} aria-hidden="true" />{bn ? "পাসওয়ার্ড বদলান" : "Update password"}</button>
          </form>
        </Card>
        <Card title={bn ? "সেশন ও ডিভাইস" : "Sessions & devices"}>
          <ul className="space-y-2">{sessions.map((item) => <li key={item.id} className="flex items-start justify-between gap-2 rounded-lg border border-[#e8efe8] p-2.5"><div className="min-w-0"><p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#2a4634]"><Laptop size={13} aria-hidden="true" />{item.id === session.sessionId ? (bn ? "এই ডিভাইস" : "This device") : (bn ? "অন্য ডিভাইস" : "Another device")}</p><p className="mt-0.5 truncate text-[10px] text-[#718477]">{item.userAgent || "—"}</p><p className="mt-0.5 text-[10px] text-[#718477]">{bn ? "শুরু" : "Started"} {date(item.createdAt, lang, true)} · {bn ? "মেয়াদ" : "Expires"} {date(item.expiresAt, lang)}</p></div>{item.id !== session.sessionId && <form action={revokeOwnSession}><CsrfField /><input type="hidden" name="id" value={item.id} /><input type="hidden" name="returnTo" value="/admin/settings" /><button className={dangerButtonClass} type="submit">{bn ? "বাতিল" : "Revoke"}</button></form>}</li>)}</ul>
          {sessions.length > 1 && <form action={revokeAllOtherSessions} className="mt-2"><CsrfField /><input type="hidden" name="returnTo" value="/admin/settings" /><button className={secondaryButtonClass} type="submit">{bn ? "অন্য সব সেশন বাতিল" : "Revoke all other sessions"}</button></form>}
        </Card>
      </div>
      <div className="min-w-0 space-y-4">
        <Card title={bn ? "নিরাপত্তা অবস্থা" : "Security posture"}>
          <ul className="space-y-2">{posture.map((item) => <li key={item.label} className="flex items-center justify-between gap-3 border-b border-[#f0f4f0] pb-2 text-[12px] last:border-0 last:pb-0"><span className="flex items-center gap-2 text-[#3d5947]"><ShieldCheck size={14} className={item.ok ? "text-[#2b7a54]" : "text-[#b5762b]"} aria-hidden="true" />{item.label}</span><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.ok ? "bg-[#eaf5ec] text-[#246a48]" : "bg-[#fcf3e2] text-[#8d5d1c]"}`}>{item.value}</span></li>)}</ul>
          <p className="mt-3 rounded-lg bg-[#f6faf6] p-2.5 text-[10.5px] leading-relaxed text-[#61776a]">{bn ? "ডেটাবেস সনদ শুধু সার্ভারে থাকে; ব্রাউজারে কোনো ডাটাবেস কী বা সার্ভিস রোল পাঠানো হয় না। Cloudflare-এ WAF ও রেট লিমিটিং চালু রাখুন (README দেখুন)।" : "Database credentials stay on the server; no database key or service role is sent to the browser. Enable Cloudflare WAF and rate limiting (see README)."}</p>
        </Card>
        <Card title={bn ? "অডিট লগ (সর্বশেষ ৬০)" : "Audit log (latest 60)"} description={bn ? "কে, কখন, কী পরিবর্তন করেছেন—সংবেদনশীল মান ছাড়া।" : "Who changed what, when — without sensitive values."}>
          {logs.length ? <div className="max-h-[420px] overflow-auto"><table className="w-full min-w-[360px] text-left text-[11px]"><thead className="sticky top-0 bg-white text-[9.5px] font-bold uppercase tracking-wide text-[#5e7566]"><tr><th className="py-1.5 pr-2">{bn ? "সময়" : "Time"}</th><th className="py-1.5 pr-2">{bn ? "ব্যক্তি" : "Actor"}</th><th className="py-1.5">{bn ? "বিবরণ" : "Summary"}</th></tr></thead><tbody className="divide-y divide-[#f0f4f0]">{logs.map((entry) => <tr key={entry.id}><td className="whitespace-nowrap py-1.5 pr-2 align-top text-[#718477]">{date(entry.createdAt, lang, true)}</td><td className="py-1.5 pr-2 align-top font-semibold text-[#35513f]">{entry.actor || "System"}</td><td className="py-1.5 align-top text-[#4b6353]">{entry.summary}<span className="block text-[9.5px] text-[#869688]">{entry.action}</span></td></tr>)}</tbody></table></div> : <Empty>{bn ? "এখনো কোনো অডিট নেই।" : "No audit entries yet."}</Empty>}
        </Card>
      </div>
    </div>
  </>;
}
