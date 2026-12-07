import { ArrowUpRight, Search } from "lucide-react";
import Link from "next/link";
import { Badge, Card, Empty, PageHeader, buttonClass } from "@/components/admin/ui";
import { globalSearch } from "@/lib/admin-data";
import { date, money } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminSearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [params, lang] = await Promise.all([searchParams, getLang()]);
  const t = translator(lang);
  const bn = lang === "bn";
  const query = (params.q ?? "").trim().slice(0, 80);
  const results = query ? await globalSearch(query) : null;
  const total = results
    ? results.projects.length + results.visits.length + results.contacts.length + results.partners.length + results.investments.length + results.transactions.length + results.tasks.length + results.resellers.length
    : 0;

  return <>
    <PageHeader title={t("search")} description={bn ? "নাম, ফোন, দোকান, প্রকল্প, TxID বা যেকোনো শব্দ দিয়ে পুরো বিজনেস মেমরিতে সার্চ করুন।" : "Search across projects, visits, contacts, partners, investments, transactions, tasks and resellers."} />
    <form action="/admin/search" method="get" className="mb-5 flex flex-wrap gap-2">
      <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-[#d4e1d7] bg-white px-3.5 shadow-sm focus-within:border-[#3c835e] focus-within:ring-2 focus-within:ring-[#c4e3ce]">
        <Search size={17} className="text-[#5e7868]" aria-hidden="true" />
        <input name="q" defaultValue={query} maxLength={80} placeholder={bn ? "যেমন: ধান, বীজ, 017, DEMO-TRX-001…" : "e.g. rice, seed, 017, DEMO-TRX-001…"} aria-label={t("search")} className="w-full bg-transparent py-2.5 text-[13.5px] outline-none" />
      </label>
      <button type="submit" className={buttonClass}>{bn ? "সার্চ করুন" : "Search"}</button>
    </form>

    {!results ? <Empty>{bn ? "খুঁজতে উপরে যেকোনো নাম, ফোন নম্বর, প্রকল্প বা কীওয়ার্ড লিখুন।" : "Type a name, phone number, project code, TxID or keyword above."}</Empty> : total === 0 ? <Empty>{bn ? `“${query}” দিয়ে কোনো রেকর্ড পাওয়া যায়নি।` : `No matching records for “${query}”.`}</Empty> : <div className="space-y-4">
      <p className="text-[12px] font-semibold text-[#5c7264]">{bn ? `“${query}”-এর জন্য মোট ${total}টি ফলাফল:` : `${total} matching result(s) for “${query}”:`}</p>
      <div className="grid gap-4 lg:grid-cols-2">
        {results.projects.length > 0 && <Card title={`${bn ? "প্রকল্প" : "Projects"} (${results.projects.length})`}><ul className="divide-y divide-[#eef2ee]">{results.projects.map((p) => <li key={p.id} className="py-2 first:pt-0 last:pb-0"><Link href={`/admin/projects/${p.id}`} className="flex items-center justify-between gap-2 text-[12.5px] font-semibold text-[#1f5c3f] hover:underline"><span>{bn ? p.nameBn || p.name : p.name} <small className="font-mono font-normal text-[#75887b]">({p.code})</small></span><Badge status={p.status} /></Link></li>)}</ul></Card>}
        {results.contacts.length > 0 && <Card title={`${bn ? "কনটাক্ট" : "Contacts"} (${results.contacts.length})`}><ul className="divide-y divide-[#eef2ee]">{results.contacts.map((c) => <li key={c.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"><div><p className="text-[12.5px] font-semibold text-[#233d2d]">{c.name}{c.businessName ? ` · ${c.businessName}` : ""}</p><p className="text-[10.5px] text-[#708477]">{c.phone || "—"}{c.district ? ` · ${c.district}` : ""}</p></div><Link href={`/admin/contacts?q=${encodeURIComponent(c.name)}`} className="text-[11px] font-bold text-[#2a6749]"><ArrowUpRight size={14} /></Link></li>)}</ul></Card>}
        {results.visits.length > 0 && <Card title={`${bn ? "ভিজিট" : "Visits"} (${results.visits.length})`}><ul className="divide-y divide-[#eef2ee]">{results.visits.map((v) => <li key={v.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"><div><p className="text-[12.5px] font-semibold text-[#233d2d]">{v.title}</p><p className="text-[10.5px] text-[#708477]">{date(v.visitDate, lang)}{v.location ? ` · ${v.location}` : ""}</p></div><Badge status={v.status} /></li>)}</ul></Card>}
        {results.partners.length > 0 && <Card title={`${bn ? "পার্টনার" : "Partners"} (${results.partners.length})`}><ul className="divide-y divide-[#eef2ee]">{results.partners.map((p) => <li key={p.id} className="py-2 first:pt-0 last:pb-0"><Link href={`/admin/partners/${p.id}`} className="flex items-center justify-between gap-2 text-[12.5px] font-semibold text-[#1f5c3f] hover:underline"><span>{p.name}</span><span className="text-[10.5px] font-normal text-[#708477]">{p.phone || p.email || "—"}</span></Link></li>)}</ul></Card>}
        {results.investments.length > 0 && <Card title={`${bn ? "বিনিয়োগ" : "Investments"} (${results.investments.length})`}><ul className="divide-y divide-[#eef2ee]">{results.investments.map((i) => <li key={i.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"><div><Link href={`/admin/partners/${i.partnerId}`} className="text-[12px] font-semibold text-[#1f5c3f] hover:underline">{i.partnerName} · {i.projectName}</Link><p className="text-[10px] text-[#708477]">{date(i.investedOn, lang)}{i.reference ? ` · ${i.reference}` : ""}</p></div><span className="text-[12px] font-bold tabular-nums">{money(i.amount, lang)}</span></li>)}</ul></Card>}
        {results.transactions.length > 0 && <Card title={`${bn ? "লেনদেন" : "Transactions"} (${results.transactions.length})`}><ul className="divide-y divide-[#eef2ee]">{results.transactions.map((tx) => <li key={tx.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"><div><p className="text-[12px] font-semibold text-[#233d2d]">{tx.description}</p><p className="text-[10px] text-[#708477]">{date(tx.occurredOn, lang)} · {tx.kind}</p></div><span className="text-[12px] font-bold tabular-nums">{money(tx.amount, lang)}</span></li>)}</ul></Card>}
        {results.tasks.length > 0 && <Card title={`${bn ? "টাস্ক" : "Tasks"} (${results.tasks.length})`}><ul className="divide-y divide-[#eef2ee]">{results.tasks.map((tk) => <li key={tk.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"><Link href="/admin/tasks" className="text-[12px] font-semibold text-[#1f5c3f] hover:underline">{tk.title}</Link><Badge status={tk.status} /></li>)}</ul></Card>}
        {results.resellers.length > 0 && <Card title={`${bn ? "রিসেলার" : "Resellers"} (${results.resellers.length})`}><ul className="divide-y divide-[#eef2ee]">{results.resellers.map((r) => <li key={r.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"><div><p className="text-[12px] font-semibold text-[#233d2d]">{r.name}{r.shopName ? ` · ${r.shopName}` : ""}</p><p className="text-[10px] text-[#708477]">{r.phone || "—"}{r.district ? ` · ${r.district}` : ""}</p></div><Link href="/admin/operations" className="text-[11px] font-bold text-[#2a6749]"><ArrowUpRight size={14} /></Link></li>)}</ul></Card>}
      </div>
    </div>}
  </>;
}
