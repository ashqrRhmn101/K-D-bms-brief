"use client";

import { ArrowRight, ArrowUpRight, Check, ClipboardCheck, Download, Files, GitBranch, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { decisions, documents, documentNumber } from "@/lib/review-plan";
import { downloadText, reviewBrief } from "@/lib/review-export";
import { DocumentIcon, EnsureReviewShell, localNumber, useReview } from "./review-shell";

export function ReviewGate({ condensed = false }: { condensed?: boolean }) {
  const { t } = useReview();
  return (
    <aside className={`review-gate${condensed ? " gate-condensed" : ""}`}>
      <span className="gate-icon"><LockKeyhole size={18} strokeWidth={1.85} aria-hidden="true" /></span>
      <div className="gate-content"><strong>{t("Implementation gate", "বাস্তবায়নের শর্ত")}</strong><p>{t("Implementation is on hold until the owner approves the architecture.", "মালিক আর্কিটেকচার অনুমোদন না করা পর্যন্ত বাস্তবায়ন স্থগিত থাকবে।")}</p></div>
      <span className="gate-status"><i className="status-dot" />{t("Awaiting review", "রিভিউয়ের অপেক্ষায়")}</span>
    </aside>
  );
}

export function ReviewOverview() {
  return <EnsureReviewShell><ReviewOverviewInner /></EnsureReviewShell>;
}

function ReviewOverviewInner() {
  const { language, t, reviewed, notify } = useReview();
  const nextDocument = documents.find((item) => !reviewed.includes(item.id));
  const number = (value: number) => localNumber(value, language);
  const download = () => {
    downloadText(`kd-bms-sprint-0-brief-${language}.md`, reviewBrief(language), "text/markdown;charset=utf-8");
    notify(t("Review brief downloaded.", "রিভিউ নথি ডাউনলোড হয়েছে।"));
  };

  return (
    <div className="overview-page">
      <section className="review-hero" aria-labelledby="overview-title">
        <div className="hero-art" aria-hidden="true" />
        <div className="hero-content">
          <span className="hero-tag"><i />{t("SPRINT 0", "স্প্রিন্ট ০")}<b />{t("PLANNING & SETUP", "পরিকল্পনা ও সেটআপ")}</span>
          <h1 id="overview-title">{t("Architecture Review", "আর্কিটেকচার রিভিউ")}</h1>
          <p>{t("Review the requirements, data model, and security plan for the Khalid’s Dreams Business Management System.", "Khalid’s Dreams Business Management System-এর চাহিদা, ডেটা মডেল ও নিরাপত্তা পরিকল্পনা পর্যালোচনা করুন।")}</p>
          <Link className="hero-button" href={`/planning/${nextDocument?.id ?? "decisions"}`}>
            {reviewed.length === documents.length ? t("Review decisions", "সিদ্ধান্তগুলো দেখুন") : reviewed.length ? t("Continue review", "রিভিউ চালিয়ে যান") : t("Start review", "রিভিউ শুরু করুন")}<ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="stats-grid" aria-label={t("Review summary", "রিভিউয়ের সারাংশ")}>
        <div className="stat-card">
          <span className="stat-icon tone-mint"><Files size={21} strokeWidth={1.8} aria-hidden="true" /></span>
          <div className="stat-text"><strong>{number(documents.length)}</strong><span>{t("Planning deliverables", "পরিকল্পনার নথি")}</span></div>
        </div>
        <div className="stat-card">
          <span className="stat-icon tone-teal"><ClipboardCheck size={22} strokeWidth={1.75} aria-hidden="true" /></span>
          <div className="stat-text"><strong>{number(reviewed.length)} <small>/ {number(documents.length)}</small></strong><span>{t("Documents reviewed", "রিভিউ সম্পন্ন নথি")}</span></div>
        </div>
        <Link className="stat-card stat-link" href="/planning/decisions">
          <span className="stat-icon tone-amber"><GitBranch size={22} strokeWidth={1.75} aria-hidden="true" /></span>
          <div className="stat-text"><strong>{number(decisions.length)}</strong><span>{t("Open decisions", "অমীমাংসিত সিদ্ধান্ত")}</span></div>
          <ArrowUpRight className="stat-arrow" size={16} strokeWidth={1.8} aria-hidden="true" />
        </Link>
      </section>

      <section className="planning-section" aria-labelledby="documents-title">
        <div className="section-heading">
          <div><h2 id="documents-title">{t("Planning documents", "পরিকল্পনার নথি")}</h2><p>{t("The six deliverables for Sprint 0, ready to review.", "Sprint 0-এর ছয়টি নথি রিভিউয়ের জন্য প্রস্তুত।")}</p></div>
          <button className="button button-outline export-button" type="button" onClick={download}><Download size={16} strokeWidth={1.85} aria-hidden="true" />{t("Download brief", "নথি ডাউনলোড")}</button>
        </div>
        <div className="document-grid">
          {documents.map((item, index) => {
            const done = reviewed.includes(item.id);
            return (
              <Link key={item.id} className="document-card" href={`/planning/${item.id}`}>
                <div className="document-card-top">
                  <span className={`doc-icon tone-${item.tone}`}><DocumentIcon id={item.id} /></span>
                  {done ? <span className="doc-reviewed" title={t("Reviewed", "রিভিউ হয়েছে")}><Check size={14} strokeWidth={2.4} aria-label={t("Reviewed", "রিভিউ হয়েছে")} /></span> : <span className="doc-number">{documentNumber(index)}</span>}
                </div>
                <div className="document-card-copy"><h3>{item.title[language]}</h3><p>{item.summary[language]}</p></div>
                <ArrowUpRight className="document-card-arrow" size={17} strokeWidth={1.7} aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>
      <ReviewGate />
    </div>
  );
}
