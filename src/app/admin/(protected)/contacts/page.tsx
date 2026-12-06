import { CalendarClock, MapPin, Phone, Plus, Search, UserRound } from "lucide-react";
import { CsrfField } from "@/components/admin/csrf-field";
import { Card, Empty, Field, Flash, PageHeader, buttonClass, inputClass, secondaryButtonClass } from "@/components/admin/ui";
import { saveContact } from "@/app/admin/actions/visits-contacts";
import { listContacts } from "@/lib/admin-data";
import { date, dateInput } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminContactsPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string; q?: string }> }) {
  const [params, lang, contacts] = await Promise.all([searchParams, getLang(), listContacts()]);
  const t = translator(lang);
  const bn = lang === "bn";
  const keyword = (params.q ?? "").trim().toLowerCase();
  const filtered = keyword ? contacts.filter((contact) => [contact.name, contact.businessName, contact.phone, contact.district, contact.category].some((value) => value?.toLowerCase().includes(keyword))) : contacts;
  const fields = (contact?: (typeof contacts)[number]) => <>
    <CsrfField /><input type="hidden" name="returnTo" value="/admin/contacts" />{contact && <input type="hidden" name="id" value={contact.id} />}
    <Field label={bn ? "নাম *" : "Name *"}><input name="name" required maxLength={160} defaultValue={contact?.name ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "প্রতিষ্ঠান / দোকান" : "Business / shop"}><input name="businessName" maxLength={160} defaultValue={contact?.businessName ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "মোবাইল" : "Mobile"}><input name="phone" maxLength={40} defaultValue={contact?.phone ?? ""} className={inputClass} /></Field>
    <Field label="WhatsApp"><input name="whatsapp" maxLength={40} defaultValue={contact?.whatsapp ?? ""} className={inputClass} /></Field>
    <Field label="Email"><input name="email" type="email" maxLength={180} defaultValue={contact?.email ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "জেলা" : "District"}><input name="district" maxLength={80} defaultValue={contact?.district ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "শ্রেণি / সম্পর্ক" : "Category / relationship"}><input name="category" maxLength={80} defaultValue={contact?.category ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "পরবর্তী ফলো-আপ" : "Next follow-up"}><input name="nextFollowUp" type="date" defaultValue={contact?.nextFollowUp ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "ঠিকানা" : "Address"}><textarea name="address" rows={2} maxLength={400} defaultValue={contact?.address ?? ""} className={inputClass} /></Field>
    <Field label={bn ? "ভিজিটিং কার্ডের লিঙ্ক" : "Visiting card link"} hint={bn ? "শুধু https লিঙ্ক; ফাইল সরাসরি এখানে আপলোড হয় না" : "https only; files are not uploaded here"}><input name="visitingCardUrl" type="url" maxLength={500} defaultValue={contact?.visitingCardUrl ?? ""} className={inputClass} placeholder="https://…" /></Field>
    <Field label={bn ? "নোট" : "Notes"}><textarea name="notes" rows={2} maxLength={2000} defaultValue={contact?.notes ?? ""} className={inputClass} /></Field>
  </>;
  return <>
    <PageHeader title={t("contacts")} description={bn ? "ব্যক্তি, দোকান ও সরবরাহকারীর তথ্য—পরবর্তী যোগাযোগ ও ফলো-আপ সহজ করতে এক জায়গায়।" : "People, shops and suppliers — stored once so the next conversation is easy."} />
    <Flash ok={params.ok} err={params.err} />
    <div className="grid gap-4 xl:grid-cols-[.9fr_1.35fr]">
      <div className="space-y-3">
        <Card title={bn ? "নতুন কনটাক্ট" : "New contact"}>
          <form action={saveContact} className="grid gap-2.5">{fields()}<button className={buttonClass} type="submit"><Plus size={14} aria-hidden="true" />{bn ? "কনটাক্ট সংরক্ষণ" : "Save contact"}</button></form>
        </Card>
        <form className="flex gap-2" action="/admin/contacts" method="get">
          <label className="flex flex-1 items-center gap-2 rounded-lg border border-[#d8e4da] bg-white px-3"><Search size={15} className="text-[#6b8072]" aria-hidden="true" /><input name="q" defaultValue={params.q} placeholder={bn ? "নাম, ফোন বা দোকান খুঁজুন" : "Search name, phone or shop"} maxLength={80} className="w-full bg-transparent py-2 text-[12.5px] outline-none" aria-label={bn ? "কনটাক্ট খুঁজুন" : "Search contacts"} /></label>
          <button className={secondaryButtonClass} type="submit">{bn ? "খুঁজুন" : "Search"}</button>
        </form>
        <p className="px-1 text-[11px] text-[#6b7f71]">{filtered.length} {bn ? "টি কনটাক্ট" : "contacts"}{keyword ? ` · “${params.q}”` : ""}</p>
        <div className="space-y-2">
          {filtered.length ? filtered.map((contact) => {
            const overdue = contact.nextFollowUp && contact.nextFollowUp < dateInput(new Date());
            return <details key={contact.id} className="rounded-xl border border-[#e0e9e1] bg-white">
              <summary className="flex cursor-pointer items-center gap-2.5 p-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#eef5ef] text-[#2d6c4d]"><UserRound size={16} aria-hidden="true" /></span><span className="min-w-0 flex-1"><span className="block truncate text-[12.5px] font-semibold text-[#233d2d]">{contact.name}{contact.businessName ? <span className="font-normal text-[#718476]"> · {contact.businessName}</span> : null}</span><span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10px] text-[#708477]">{contact.phone ? <span className="inline-flex items-center gap-1"><Phone size={10} aria-hidden="true" />{contact.phone}</span> : null}{contact.district ? <span className="inline-flex items-center gap-1"><MapPin size={10} aria-hidden="true" />{contact.district}</span> : null}<span>{contact.visitCount} {bn ? "ভিজিট" : "visits"}</span></span></span>{contact.nextFollowUp && <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-bold ${overdue ? "bg-[#fbeceb] text-[#973b39]" : "bg-[#eef5ef] text-[#2c6649]"}`}><CalendarClock className="mr-0.5 inline" size={10} aria-hidden="true" />{date(contact.nextFollowUp, lang)}</span>}</summary>
              <form action={saveContact} className="grid gap-2.5 border-t border-[#eaf0e9] p-3 sm:grid-cols-2">{fields(contact)}<div className="sm:col-span-2"><button className={buttonClass} type="submit">{bn ? "আপডেট সংরক্ষণ" : "Save updates"}</button></div></form>
            </details>;
          }) : <Empty>{bn ? "কোনো কনটাক্ট পাওয়া যায়নি।" : "No contacts found."}</Empty>}
        </div>
      </div>
      <Card title={bn ? "অ্যাড্রেস ডিরেক্টরি" : "Address directory"} description={bn ? "কনটাক্টের তথ্য কেবল অ্যাডমিন ওয়ার্কস্পেসে থাকে, কখনো পাবলিক হয় না।" : "Contact data stays inside the admin workspace and is never public."}>
        {filtered.length ? <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-[11.5px]"><thead className="border-b border-[#e6eee7] text-[10px] font-bold uppercase tracking-wide text-[#5e7566]"><tr><th className="py-2 pr-2">{bn ? "নাম" : "Name"}</th><th className="py-2 pr-2">{bn ? "দোকান" : "Business"}</th><th className="py-2 pr-2">{bn ? "ফোন" : "Phone"}</th><th className="py-2 pr-2">{bn ? "জেলা" : "District"}</th><th className="py-2 pr-2">{bn ? "শেষ যোগাযোগ" : "Last contact"}</th></tr></thead><tbody className="divide-y divide-[#f0f4f0]">{filtered.map((contact) => <tr key={contact.id}><td className="py-2 pr-2 font-semibold text-[#294534]">{contact.name}</td><td className="py-2 pr-2">{contact.businessName || "—"}</td><td className="py-2 pr-2 tabular-nums">{contact.phone || "—"}</td><td className="py-2 pr-2">{contact.district || "—"}</td><td className="py-2 pr-2">{contact.lastContactAt ? date(contact.lastContactAt, lang) : "—"}</td></tr>)}</tbody></table></div> : <Empty>{bn ? "ডিরেক্টরি খালি।" : "The directory is empty."}</Empty>}
      </Card>
    </div>
  </>;
}
