import { Download, Eye, EyeOff, Globe2, Plus, Store, TrendingUp } from "lucide-react";
import { CsrfField } from "@/components/admin/csrf-field";
import { Badge, Card, Empty, Field, Flash, PageHeader, buttonClass, inputClass, secondaryButtonClass } from "@/components/admin/ui";
import { addResellerOrder, recordResellerPayment, saveReseller, saveSocialPage, setSocialVisibility } from "@/app/admin/actions/operations";
import { listResellerOrders, listResellers, listSocialPages } from "@/lib/admin-data";
import { date, dateInput, money, number } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminOperationsPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [params, lang, social, resellers, orders] = await Promise.all([searchParams, getLang(), listSocialPages(), listResellers(), listResellerOrders()]);
  const t = translator(lang);
  const bn = lang === "bn";
  const today = dateInput(new Date());
  const outstanding = resellers.reduce((total, reseller) => total + Number(reseller.orderTotal) - Number(reseller.orderPaid), 0);
  const openOrders = orders.filter((order) => order.status === "open");
  return <>
    <PageHeader title={t("operations")} description={bn ? "সোশ্যাল পেজ, পাইকারি রিসেলার ও তাদের পাওনা এক জায়গায়। পাবলিক সাইটে শুধু অনুমোদিত পেজ ও মোট রিসেলার সংখ্যা যায়।" : "Social pages, wholesale resellers and their balances. Only approved pages and aggregate reseller count reach the public site."}>
      <a href="/api/admin/export?type=resellers" className={secondaryButtonClass}><Download size={13} aria-hidden="true" />{bn ? "রিসেলার CSV" : "Resellers CSV"}</a>
    </PageHeader>
    <Flash ok={params.ok} err={params.err} />
    <div className="grid gap-4 xl:grid-cols-2">
      <div className="min-w-0 space-y-4">
        <Card title={bn ? "সোশ্যাল মিডিয়া পেজ" : "Social media pages"} description={`${social.length} ${bn ? "টি পেজ" : "pages"}`}>
          <form action={saveSocialPage} className="grid gap-2.5 sm:grid-cols-2">
            <CsrfField /><input type="hidden" name="returnTo" value="/admin/operations" />
            <Field label={bn ? "প্ল্যাটফর্ম *" : "Platform *"}><select name="platform" required className={inputClass}><option value="Facebook">Facebook</option><option value="YouTube">YouTube</option><option value="Instagram">Instagram</option><option value="TikTok">TikTok</option><option value="LinkedIn">LinkedIn</option><option value="Other">{bn ? "অন্যান্য" : "Other"}</option></select></Field>
            <Field label={bn ? "পেজের নাম *" : "Page name *"}><input name="pageName" required maxLength={160} className={inputClass} /></Field>
            <Field label={bn ? "URL * (https)" : "URL * (https)"}><input name="url" type="url" required maxLength={500} className={inputClass} placeholder="https://facebook.com/…" /></Field>
            <Field label={bn ? "ক্যাটাগরি" : "Category"}><input name="category" maxLength={60} className={inputClass} placeholder={bn ? "যেমন: খামার, মধু" : "e.g. farm, honey"} /></Field>
            <Field label={bn ? "ফলোয়ার (ম্যানুয়াল)" : "Followers (manual)"} hint={bn ? "তারিখসহ ম্যানুয়াল সংখ্যা" : "Manual count with date"}><input name="followers" type="number" min="0" max="2000000000" className={inputClass} /></Field>
            <Field label={bn ? "পরিমাপের তারিখ" : "Metrics as of"}><input name="metricsAsOf" type="date" defaultValue={today} className={inputClass} /></Field>
            <label className="flex items-center gap-2 text-[11.5px] font-semibold text-[#3d5a48]"><input type="checkbox" name="isPublic" className="size-4 accent-[#0b5b40]" />{bn ? "পাবলিক লিস্টে দেখান" : "Show in public list"}</label>
            <div className="flex items-end"><button className={secondaryButtonClass} type="submit"><Plus size={13} aria-hidden="true" />{bn ? "পেজ যোগ" : "Add page"}</button></div>
          </form>
          {social.length ? <ul className="mt-3 divide-y divide-[#eef2ee] border-t border-[#eef2ee]">{social.map((page) => <li key={page.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5"><div className="min-w-0 flex-1"><p className="truncate text-[12px] font-semibold text-[#294534]">{page.pageName}</p><p className="text-[10px] text-[#718477]">{page.platform}{page.category ? ` · ${page.category}` : ""} · {page.followers !== null ? number(page.followers, lang) : "—"} {bn ? "ফলোয়ার" : "followers"}{page.metricsAsOf ? ` (${date(page.metricsAsOf, lang)})` : ""}</p></div><div className="flex shrink-0 items-center gap-1.5">{page.isPublic ? <span className="inline-flex items-center gap-1 rounded-full bg-[#e9f3ec] px-2 py-0.5 text-[9.5px] font-bold text-[#1f6547]"><Globe2 size={9} aria-hidden="true" />{t("public")}</span> : <span className="rounded-full bg-[#f0f2f0] px-2 py-0.5 text-[9.5px] font-bold text-[#66796c]">{t("private")}</span>}<form action={setSocialVisibility}><CsrfField /><input type="hidden" name="id" value={page.id} /><input type="hidden" name="publish" value={page.isPublic ? "false" : "true"} /><input type="hidden" name="returnTo" value="/admin/operations" /><button type="submit" className={secondaryButtonClass} title={page.isPublic ? t("unpublish") : t("publish")} aria-label={page.isPublic ? t("unpublish") : t("publish")}>{page.isPublic ? <EyeOff size={12} aria-hidden="true" /> : <Eye size={12} aria-hidden="true" />}</button></form><a href={page.url} target="_blank" rel="noreferrer" className="text-[10.5px] font-bold text-[#2a6749] hover:underline">{bn ? "খুলুন" : "Open"}</a></div></li>)}</ul> : <Empty>{bn ? "কোনো সোশ্যাল পেজ নেই।" : "No social pages yet."}</Empty>}
        </Card>
      </div>
      <div className="min-w-0 space-y-4">
        <Card title={bn ? "রিসেলার ও পাইকারি" : "Resellers & wholesale"} description={`${resellers.length} ${bn ? "জন রিসেলার" : "resellers"} · ${bn ? "মোট পাওনা" : "Outstanding"} ${money(outstanding, lang)}`}>
          <form action={saveReseller} className="grid gap-2.5 sm:grid-cols-2">
            <CsrfField /><input type="hidden" name="returnTo" value="/admin/operations" />
            <Field label={bn ? "নাম *" : "Name *"}><input name="name" required maxLength={160} className={inputClass} /></Field>
            <Field label={bn ? "দোকানের নাম" : "Shop name"}><input name="shopName" maxLength={160} className={inputClass} /></Field>
            <Field label={bn ? "ফোন" : "Phone"}><input name="phone" maxLength={40} className={inputClass} /></Field>
            <Field label={bn ? "জেলা" : "District"}><input name="district" maxLength={80} className={inputClass} /></Field>
            <Field label={bn ? "যোগদানের তারিখ" : "Joined on"}><input name="joinedOn" type="date" className={inputClass} /></Field>
            <Field label={bn ? "ঠিকানা" : "Address"}><input name="address" maxLength={400} className={inputClass} /></Field>
            <div className="flex items-end sm:col-span-2"><button className={secondaryButtonClass} type="submit"><Store size={13} aria-hidden="true" />{bn ? "রিসেলার যোগ" : "Add reseller"}</button></div>
          </form>
          {resellers.length ? <div className="mt-3 overflow-x-auto border-t border-[#eef2ee] pt-2"><table className="w-full min-w-[520px] text-left text-[11.5px]"><thead className="text-[10px] font-bold uppercase tracking-wide text-[#5e7566]"><tr><th className="py-1.5 pr-2">{bn ? "নাম" : "Name"}</th><th className="py-1.5 pr-2">{bn ? "অর্ডার" : "Orders"}</th><th className="py-1.5 pr-2 text-right">{bn ? "বিক্রয়" : "Sales"}</th><th className="py-1.5 pr-2 text-right">{bn ? "পাওনা" : "Due"}</th><th className="py-1.5">{bn ? "অবস্থা" : "Status"}</th></tr></thead><tbody className="divide-y divide-[#f0f4f0]">{resellers.map((reseller) => <tr key={reseller.id}><td className="py-2 pr-2 font-semibold text-[#294534]">{reseller.name}<span className="block text-[9.5px] font-normal text-[#7a8d80]">{reseller.shopName || reseller.district || "—"}</span></td><td className="py-2 pr-2">{number(reseller.orderCount, lang)}</td><td className="py-2 pr-2 text-right tabular-nums">{money(reseller.orderTotal, lang)}</td><td className="py-2 pr-2 text-right font-semibold tabular-nums text-[#97581b]">{money(Number(reseller.orderTotal) - Number(reseller.orderPaid), lang)}</td><td className="py-2"><Badge status={reseller.status === "active" ? "active" : "archived"} /></td></tr>)}</tbody></table></div> : <Empty>{bn ? "কোনো রিসেলার নেই।" : "No resellers yet."}</Empty>}
        </Card>
        <Card title={bn ? "নতুন রিসেলার অর্ডার" : "Record a reseller order"} description={bn ? "পাওনা স্বয়ংক্রিয়ভাবে বিক্রয় ও পরিশোধ থেকে হিসাব হয়।" : "Balance is derived from order total and paid amount."}>
          {resellers.length ? <form action={addResellerOrder} className="grid gap-2.5 sm:grid-cols-2">
            <CsrfField /><input type="hidden" name="returnTo" value="/admin/operations" />
            <Field label={bn ? "রিসেলার *" : "Reseller *"}><select name="resellerId" required className={inputClass}>{resellers.map((reseller) => <option key={reseller.id} value={reseller.id}>{reseller.name}</option>)}</select></Field>
            <Field label={bn ? "তারিখ *" : "Date *"}><input name="orderedOn" type="date" required defaultValue={today} className={inputClass} /></Field>
            <Field label={bn ? "মোট (BDT) *" : "Total (BDT) *"}><input name="total" type="number" required min="0.01" step="0.01" className={inputClass} /></Field>
            <Field label={bn ? "পরিশোধিত (BDT)" : "Paid (BDT)"}><input name="paid" type="number" min="0" step="0.01" defaultValue="0" className={inputClass} /></Field>
            <div className="sm:col-span-2"><button className={buttonClass} type="submit"><TrendingUp size={13} aria-hidden="true" />{bn ? "অর্ডার সংরক্ষণ" : "Save order"}</button></div>
          </form> : <Empty>{bn ? "আগে একটি রিসেলার যোগ করুন।" : "Add a reseller first."}</Empty>}
        </Card>
        {openOrders.length > 0 && <Card title={bn ? "বকেয়া অর্ডারে পেমেন্ট জমা" : "Collect payment on open orders"} description={`${openOrders.length} ${bn ? "টি চলমান অর্ডার" : "open orders"}`}>
          <ul className="divide-y divide-[#eef2ee]">{openOrders.map((order) => {
            const due = Math.max(0, Number(order.total) - Number(order.paid));
            return <li key={order.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
              <div><p className="text-[12px] font-semibold text-[#233d2d]">{order.resellerName}</p><p className="text-[10px] text-[#718477]">{date(order.orderedOn, lang)} · {bn ? "বাকি" : "Due"} <strong className="text-[#97581b]">{money(due, lang)}</strong> / {money(order.total, lang)}</p></div>
              <form action={recordResellerPayment} className="flex items-center gap-1.5"><CsrfField /><input type="hidden" name="id" value={order.id} /><input type="hidden" name="returnTo" value="/admin/operations" /><input type="number" name="amount" required min="0.01" max={due.toFixed(2)} step="0.01" defaultValue={due.toFixed(2)} aria-label={bn ? "পেমেন্ট পরিমাণ" : "Payment amount"} className="w-24 rounded-lg border border-[#d8e4da] px-2 py-1 text-[11.5px]" /><button type="submit" className={secondaryButtonClass}>{bn ? "জমা দিন" : "Record"}</button></form>
            </li>;
          })}</ul>
        </Card>}
      </div>
    </div>
  </>;
}
