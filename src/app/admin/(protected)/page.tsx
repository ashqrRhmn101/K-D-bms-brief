import { ArrowRight, CalendarCheck, CheckSquare, CircleAlert, Coins, Contact, MapPin, Receipt, ShieldCheck, TrendingDown, TrendingUp, UserRound } from "lucide-react";
import Link from "next/link";
import { Badge, Card, Flash, PageHeader, Stat } from "@/components/admin/ui";
import { dashboardData } from "@/lib/admin-data";
import { date, dateInput, money, number } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [params, lang, data, settings] = await Promise.all([searchParams, getLang(), dashboardData(), getSettings()]);
  const t = translator(lang);
  const bn = lang === "bn";
  const today = dateInput(new Date());
  const max = Math.max(1, ...data.monthly.flatMap((row) => [Number(row.income), Number(row.expense)]));
  const monthName = (value: string) => new Intl.DateTimeFormat(bn ? "bn-BD" : "en-GB", { month: "short" }).format(new Date(`${value}-01T00:00:00`));
  return <>
    <PageHeader title={t("dashboard")} description={bn ? "প্রকল্প, ভিজিট, টাস্ক, পার্টনার মূলধন ও আর্থিক অবস্থার সারসংক্ষেপ।" : "A snapshot of projects, visits, tasks, partner capital and financial position."}>
      <Link href="/admin/visits" className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b5b40] px-3 py-2 text-[12px] font-bold text-white hover:bg-[#08452f]"><CalendarCheck size={14} aria-hidden="true" />{bn ? "নতুন ভিজিট" : "New visit"}</Link>
      <Link href="/admin/contacts" className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8e4da] bg-white px-2.5 py-2 text-[11.5px] font-semibold text-[#35513f] hover:bg-[#f5faf5]"><Contact size={13} aria-hidden="true" />{bn ? "কনটাক্ট" : "Contact"}</Link>
      <Link href="/admin/partners" className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8e4da] bg-white px-2.5 py-2 text-[11.5px] font-semibold text-[#35513f] hover:bg-[#f5faf5]"><Coins size={13} aria-hidden="true" />{bn ? "বিনিয়োগ" : "Capital"}</Link>
      <Link href="/admin/finance" className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8e4da] bg-white px-2.5 py-2 text-[11.5px] font-semibold text-[#35513f] hover:bg-[#f5faf5]"><Receipt size={13} aria-hidden="true" />{bn ? "আয়-ব্যয়" : "Ledger"}</Link>
    </PageHeader>
    <Flash ok={params.ok} err={params.err} />
    {settings.demoMode && <p className="mb-3 flex items-start gap-2 rounded-lg border border-[#eedfc2] bg-[#fcf7ea] px-3 py-2 text-[11.5px] leading-relaxed text-[#755327]"><CircleAlert size={15} className="mt-0.5 shrink-0" aria-hidden="true" />{t("demoNotice")}</p>}
    {data.pendingInvestments > 0 && <Link href="/admin/partners" className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-[#e2d8f0] bg-[#f7f3fc] px-3.5 py-2 text-[12px] font-semibold text-[#53427a] hover:border-[#c8b7e3]"><span className="inline-flex items-center gap-2"><Coins size={14} aria-hidden="true" />{bn ? `${number(data.pendingInvestments, lang)}টি পার্টনার বিনিয়োগ অনুমোদনের অপেক্ষায় আছে` : `${data.pendingInvestments} partner contribution(s) awaiting approval`}</span><ArrowRight size={14} aria-hidden="true" /></Link>}

    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Stat label={bn ? "সক্রিয় প্রকল্প" : "Active projects"} value={number(data.activeProjects, lang)} hint={`${bn ? "মোট" : "Total"}: ${number(data.projects, lang)}`} />
      <Stat label={bn ? "অনুমোদিত মূলধন" : "Approved capital"} value={money(data.contributions, lang)} hint={bn ? "পার্টনার জমা (আয় নয়)" : "Partner capital (not income)"} tone="violet" />
      <Stat label={bn ? "স্বীকৃত আয়" : "Recognised income"} value={money(data.income, lang)} hint={bn ? "অনুমোদিত লেনদেন" : "Approved entries"} tone="blue" />
      <Stat label={bn ? "স্বীকৃত ব্যয়" : "Recognised expenses"} value={money(data.expense, lang)} hint={`${bn ? "পরিচালন ফলাফল" : "Operating result"}: ${money(data.net, lang)}`} tone="amber" />
    </div>
    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {[{ label: bn ? "কনটাক্ট" : "Contacts", value: data.contacts, href: "/admin/contacts", icon: UserRound }, { label: bn ? "পার্টনার" : "Partners", value: data.partners, href: "/admin/partners", icon: TrendingUp }, { label: bn ? "সোশ্যাল পেজ" : "Social pages", value: data.socialPages, href: "/admin/operations", icon: MapPin }, { label: bn ? "রিসেলার" : "Resellers", value: data.resellers, href: "/admin/operations", icon: TrendingDown }].map((item) => <Link key={item.label} href={item.href} className="group flex items-center gap-2.5 rounded-xl border border-[#e0e9e1] bg-white px-3 py-2.5 hover:border-[#aecbb6]"><span className="grid size-8 place-items-center rounded-lg bg-[#f0f6f1] text-[#356a4d]"><item.icon size={15} aria-hidden="true" /></span><span><strong className="block text-[16px] font-semibold leading-none text-[#1b3527]">{number(item.value, lang)}</strong><span className="mt-1 block text-[10.5px] font-medium text-[#6a7e70]">{item.label}</span></span><ArrowRight size={13} className="ml-auto text-[#8a9c8f] group-hover:text-[#286447]" aria-hidden="true" /></Link>)}
    </div>

    <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_1fr]">
      <Card title={bn ? "মাসিক আয় ও ব্যয়" : "Monthly income & expense"} description={bn ? "সর্বশেষ ছয় মাসের অনুমোদিত পরিচালন লেনদেন (BDT)" : "Approved operating transactions over the last six months (BDT)"}>
        {data.monthly.length ? <div className="flex h-[190px] items-end gap-3 border-b border-[#e9efe9] pb-1">
          {data.monthly.map((row) => <div key={row.month} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <div className="flex h-[150px] w-full items-end justify-center gap-1">
              <div className="w-1/3 rounded-t bg-[#2c7a55]" style={{ height: `${Math.max(2, (Number(row.income) / max) * 100)}%` }} title={`${bn ? "আয়" : "Income"}: ${money(row.income, lang)}`} />
              <div className="w-1/3 rounded-t bg-[#d9a05b]" style={{ height: `${Math.max(2, (Number(row.expense) / max) * 100)}%` }} title={`${bn ? "ব্যয়" : "Expense"}: ${money(row.expense, lang)}`} />
            </div>
            <span className="truncate text-[10px] font-semibold text-[#687d6f]">{monthName(row.month)}</span>
          </div>)}
        </div> : <div className="grid h-[150px] place-items-center text-center text-[12px] text-[#6b7f71]">{bn ? "এখনো কোনো লেনদেন নেই। আয়-ব্যয় পেজ থেকে যোগ করুন।" : "No transactions yet. Add entries from the finance page."}</div>}
        <div className="mt-3 flex flex-wrap items-center gap-4 text-[10.5px] font-semibold text-[#5f7466]"><span className="inline-flex items-center gap-1.5"><i className="size-2 rounded-full bg-[#2c7a55]" />{bn ? "আয়" : "Income"}</span><span className="inline-flex items-center gap-1.5"><i className="size-2 rounded-full bg-[#d9a05b]" />{bn ? "ব্যয়" : "Expense"}</span><Link href="/admin/finance" className="ml-auto font-bold text-[#266347] hover:underline">{t("finance")}</Link></div>
      </Card>
      <Card title={bn ? "আসন্ন ভিজিট" : "Upcoming visits"} description={bn ? "আগামী ৩০ দিনের পরিকল্পনা" : "Planned for the next 30 days"} action={<Link href="/admin/visits" className="text-[11px] font-bold text-[#2a6749] hover:underline">{bn ? "সব দেখুন" : "View all"}</Link>}>
        {data.upcoming.length ? <ul className="divide-y divide-[#eef2ee]">{data.upcoming.map((visit) => <li key={visit.id} className="flex gap-3 py-2.5 first:pt-0 last:pb-0"><div className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#eef6ef] text-center"><span className="text-[13px] font-bold leading-none text-[#255f43]">{new Date(visit.visitDate).getDate()}</span><span className="text-[8px] font-bold uppercase text-[#6a8a77]">{new Intl.DateTimeFormat(bn ? "bn-BD" : "en-GB", { month: "short", timeZone: "Asia/Dhaka" }).format(new Date(visit.visitDate))}</span></div><div className="min-w-0"><p className="truncate text-[12.5px] font-semibold text-[#233d2d]">{visit.title}</p><p className="truncate text-[10.5px] text-[#6a7e70]">{date(visit.visitDate, lang, true)}{visit.location ? ` · ${visit.location}` : ""}{visit.contactName ? ` · ${visit.contactName}` : ""}</p></div></li>)}</ul> : <p className="py-6 text-center text-[12px] text-[#6b7f71]">{bn ? "আগামী ৩০ দিনে কোনো ভিজিট নেই।" : "No visits scheduled in the next 30 days."}</p>}
      </Card>
    </div>

    <div className="mt-4 grid gap-4 lg:grid-cols-3">
      <Card title={bn ? "চলমান টাস্ক" : "Pending tasks"} action={<Link href="/admin/tasks" className="text-[11px] font-bold text-[#2a6749] hover:underline">{bn ? "সব টাস্ক" : "All tasks"}</Link>}>
        {data.openTasks.length ? <ul className="divide-y divide-[#eef2ee]">{data.openTasks.map((task) => <li key={task.id} className="flex items-start justify-between gap-2 py-2.5 first:pt-0 last:pb-0"><div className="min-w-0"><p className="flex items-center gap-1.5 truncate text-[12px] font-semibold text-[#233d2d]"><CheckSquare size={12} className="shrink-0 text-[#4d7c61]" aria-hidden="true" />{task.title}</p>{task.dueDate && <p className={`mt-0.5 text-[10px] ${task.dueDate < today ? "font-bold text-[#973b39]" : "text-[#6a7e70]"}`}>{date(task.dueDate, lang)}</p>}</div><Badge status={task.priority} /></li>)}</ul> : <p className="py-6 text-center text-[12px] text-[#6b7f71]">{bn ? "কোনো অসমাপ্ত টাস্ক নেই।" : "No pending tasks."}</p>}
      </Card>
      <Card title={bn ? "ফলো-আপের অপেক্ষায়" : "Follow-ups due"} action={<Link href="/admin/contacts" className="text-[11px] font-bold text-[#2a6749] hover:underline">{t("contacts")}</Link>}>
        {data.followUps.length ? <ul className="divide-y divide-[#eef2ee]">{data.followUps.map((item) => <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"><div className="min-w-0"><p className="truncate text-[12.5px] font-semibold text-[#233d2d]">{item.name}{item.businessName ? <span className="font-normal text-[#718476]"> · {item.businessName}</span> : null}</p><p className="text-[10.5px] text-[#6a7e70]">{item.phone || "—"}</p></div><span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${item.nextFollowUp && item.nextFollowUp < today ? "bg-[#fbeceb] text-[#973b39]" : "bg-[#eef5ef] text-[#2c6649]"}`}>{date(item.nextFollowUp, lang)}</span></li>)}</ul> : <p className="py-6 text-center text-[12px] text-[#6b7f71]">{bn ? "কোনো ফলো-আপ নির্ধারিত নেই।" : "No follow-ups scheduled."}</p>}
      </Card>
      <Card title={bn ? "সাম্প্রতিক অ্যাক্টিভিটি" : "Recent activity"} action={<Link href="/admin/settings" className="text-[11px] font-bold text-[#2a6749] hover:underline">{bn ? "অডিট লগ" : "Audit log"}</Link>}>
        {data.recent.length ? <ul className="space-y-2.5">{data.recent.map((entry) => <li key={entry.id} className="flex gap-2.5"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-[#75a98b]" aria-hidden="true" /><div className="min-w-0"><p className="text-[11.5px] font-medium leading-snug text-[#2a4634]">{entry.summary}</p><p className="mt-0.5 text-[10px] text-[#728476]">{entry.actor || "System"} · {date(entry.createdAt, lang, true)}</p></div></li>)}</ul> : <p className="flex items-center justify-center gap-1.5 py-6 text-center text-[12px] text-[#6b7f71]"><ShieldCheck size={14} aria-hidden="true" />{bn ? "অ্যাক্টিভিটি শুরু হলে এখানে দেখা যাবে।" : "Activity will appear here."}</p>}
      </Card>
    </div>
  </>;
}
