"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, CheckCircle2, ChevronDown, CircleAlert, ClipboardList, Database, FileLock2, GitBranch, Info, Layers3, ListTodo, LoaderCircle, Search, ShieldCheck, Sprout } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { databaseRules, domainIds, domains, phases, tables, type Domain } from "@/lib/database-plan";
import { accessRules, categories, decisions, documents, documentNumber, laterScope, matrix, officialSources, permissions, projectStates, requirements, roles, sprints, threats, type DocumentId } from "@/lib/review-plan";
import { ReviewDiagram } from "./review-diagram";
import { ReviewGate } from "./review-overview";
import { DocumentIcon, EnsureReviewShell, localNumber, useReview } from "./review-shell";

function Note({ children, warning = false }: { children: ReactNode; warning?: boolean }) {
  const Icon = warning ? CircleAlert : Info;
  return <aside className={`document-note${warning ? " note-warning" : ""}`}><Icon size={18} strokeWidth={1.9} aria-hidden="true" /><p>{children}</p></aside>;
}

function RequirementsView() {
  const { language, t } = useReview();
  const requirementIcons = [BookOpen, Layers3, ShieldCheck, ClipboardList];
  return <div className="document-body-stack">
    <div className="requirement-grid">
      {requirements.map((section, index) => {
        const Icon = requirementIcons[index];
        return <section className="detail-panel requirement-panel" key={section.title.en}><div className="detail-panel-title"><span className="doc-icon tone-mint"><Icon size={19} /></span><h2>{section.title[language]}</h2></div><ul className="point-list">{section.points.map((point) => <li key={point.en}>{point[language]}</li>)}</ul></section>;
      })}
    </div>
    <section className="detail-panel requirement-panel">
      <div className="detail-panel-title"><span className="doc-icon tone-teal"><Sprout size={20} /></span><h2>{t("Project categories & lifecycle", "প্রজেক্ট ক্যাটাগরি ও লাইফসাইকেল")}</h2></div>
      <div className="category-tags">{categories.map((item) => <span key={item.en}>{item[language]}</span>)}</div>
      <p className="detail-caption">{t("Project statuses:", "প্রজেক্টের অবস্থা:")} {projectStates.join(" · ")}</p>
    </section>
    <section className="detail-panel requirement-panel">
      <div className="detail-panel-title"><span className="doc-icon tone-blue"><ListTodo size={19} /></span><h2>{t("Sprint sequence", "স্প্রিন্টের ধারাবাহিকতা")}</h2></div>
      <ol className="sprint-roadmap">{sprints.map((item, index) => <li key={item.en}><span className={index === 0 ? "sprint-active" : undefined}>{localNumber(index, language)}</span><strong>{item[language]}</strong></li>)}</ol>
      <p className="detail-caption">{laterScope[language]}</p>
    </section>
  </div>;
}

function DatabaseView() {
  const { language, t } = useReview();
  const [domain, setDomain] = useState<Domain | "all">("all");
  const [query, setQuery] = useState("");
  const keyword = query.trim().toLowerCase();
  const shown = tables.filter((row) => (domain === "all" || row.domain === domain) && (!keyword || [row.name, row.purpose.en, row.purpose.bn, ...row.fields.map((field) => field.name)].some((entry) => entry.toLowerCase().includes(keyword))));
  return <div className="document-body-stack">
    <section className="detail-panel requirement-panel"><div className="detail-panel-title"><span className="doc-icon tone-blue"><Database size={19} /></span><h2>{t("Schema conventions", "স্কিমার নিয়ম")}</h2></div><ul className="point-list">{databaseRules.map((item) => <li key={item.en}>{item[language]}</li>)}</ul></section>
    <section className="detail-panel dictionary-panel" aria-labelledby="dictionary-title">
      <div className="dictionary-heading"><div><h2 id="dictionary-title">{t("Table dictionary", "টেবিল ডিকশনারি")}</h2><p aria-live="polite">{t(`${shown.length} of ${tables.length} table definitions`, `মোট ${localNumber(tables.length, language)}টির মধ্যে ${localNumber(shown.length, language)}টি টেবিল`)}</p></div>
        <div className="dictionary-filters">
          <label className="table-search"><Search size={17} aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Find a table or column…", "টেবিল বা কলাম খুঁজুন…")} aria-label={t("Find a table or column", "টেবিল বা কলাম খুঁজুন")} /></label>
          <label className="select-field"><span className="sr-only">{t("Filter by domain", "ডোমেইন দিয়ে ফিল্টার")}</span><select value={domain} onChange={(event) => setDomain(event.target.value as Domain | "all")}><option value="all">{t("All domains", "সব ডোমেইন")}</option>{domainIds.map((key) => <option key={key} value={key}>{domains[key][language]}</option>)}</select></label>
        </div>
      </div>
      {shown.length ? <div className="dictionary-list">{shown.map((item) => (
        <details className="dictionary-row" key={item.name}>
          <summary><div><code>{item.name}</code><span className="dictionary-description">{item.purpose[language]}</span></div><span className={`pill phase-${item.phase}`}>{phases[item.phase][language]}</span><ChevronDown size={16} aria-hidden="true" /></summary>
          <div className="dictionary-details">
            <div className="table-scroll" tabIndex={0} role="region" aria-label={`${item.name} ${t("columns", "কলাম")}`}><table className="spec-table"><thead><tr><th scope="col">{t("Column", "কলাম")}</th><th scope="col">{t("Type", "টাইপ")}</th><th scope="col">{t("Constraint", "কনস্ট্রেইন্ট")}</th></tr></thead><tbody>{item.fields.map((field) => <tr key={field.name}><th scope="row"><code>{field.name}</code></th><td><code>{field.type}</code></td><td>{field.constraint}</td></tr>)}</tbody></table></div>
            <p className="detail-caption">{item.rules[language]}</p>
          </div>
        </details>
      ))}</div> : <div className="filter-empty"><Search size={23} /><strong>{t("No matching tables", "কোনো মিলে যাওয়া টেবিল নেই")}</strong><p>{t("Change your search or select a different domain.", "সার্চ বদলান অথবা অন্য ডোমেইন বেছে নিন।")}</p><button type="button" className="button button-outline" onClick={() => { setQuery(""); setDomain("all"); }}>{t("Clear filters", "ফিল্টার মুছুন")}</button></div>}
    </section>
  </div>;
}

function PermissionsView() {
  const { language, t } = useReview();
  return <div className="document-body-stack">
    <Note warning>{t("Partner access shown here is a future design. No partner sign-in or private public access is enabled in the first release.", "এখানে পার্টনার অ্যাক্সেস ভবিষ্যতের পরিকল্পনা। প্রথম রিলিজে পার্টনার লগইন বা প্রাইভেট তথ্যের পাবলিক অ্যাক্সেস চালু হবে না।")}</Note>
    <section className="detail-panel matrix-panel" aria-labelledby="matrix-title">
      <div className="dictionary-heading"><div><h2 id="matrix-title">{t("Access by module", "মডিউলভিত্তিক অ্যাক্সেস")}</h2><p>{t("Proposed defaults, subject to owner review.", "প্রস্তাবিত ডিফল্ট, মালিকের রিভিউ সাপেক্ষ।")}</p></div></div>
      <div className="table-scroll" tabIndex={0} role="region" aria-labelledby="matrix-title"><table className="spec-table matrix-table"><thead><tr><th scope="col">{t("Module / action", "মডিউল / অ্যাকশন")}</th>{roles.map((role) => <th key={role.en} scope="col">{role[language]}</th>)}</tr></thead><tbody>{matrix.map((row) => <tr key={row.area.en}><th scope="row">{row.area[language]}</th>{row.access.map((item, index) => <td key={index}><span className={`pill access-${item}`}>{permissions[item][language]}</span></td>)}</tr>)}</tbody></table></div>
    </section>
    <section className="detail-panel requirement-panel"><div className="detail-panel-title"><span className="doc-icon tone-violet"><ShieldCheck size={19} /></span><h2>{t("Record-level rules", "রেকর্ড-স্তরের নিয়ম")}</h2></div><ul className="point-list">{accessRules.map((rule) => <li key={rule.en}>{rule[language]}</li>)}</ul></section>
  </div>;
}

function SecurityView() {
  const { language, t } = useReview();
  const [filter, setFilter] = useState<"All" | "Critical" | "High">("All");
  const displayed = threats.map((item, index) => ({ item, index })).filter(({ item }) => filter === "All" || item.priority === filter);
  const label = (value: typeof filter) => value === "All" ? t("All", "সব") : value === "Critical" ? t("Critical", "অতি জরুরি") : t("High", "উচ্চ");
  return <div className="document-body-stack">
    <Note>{t("These are proposed controls and acceptance checks, not completed security test results. Run them against a staging environment before release.", "এগুলো প্রস্তাবিত নিয়ন্ত্রণ ও গ্রহণযোগ্যতার পরীক্ষা, সম্পন্ন পরীক্ষার ফল নয়। রিলিজের আগে স্টেজিংয়ে চালান।")}</Note>
    <div className="threat-heading"><div><h2>{t("Threats & verification", "ঝুঁকি ও যাচাই")}</h2><p aria-live="polite">{localNumber(displayed.length, language)} {t("checks", "টি যাচাই")}</p></div><div className="segmented" aria-label={t("Filter by severity", "গুরুত্ব দিয়ে ফিল্টার")}>{(["All", "Critical", "High"] as const).map((value) => <button type="button" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label(value)}</button>)}</div></div>
    <div className="threat-grid">{displayed.map(({ item, index }) => <article className="detail-panel threat-card" key={item.title.en}><div className="threat-card-top"><span className="doc-number">SEC-{documentNumber(index)}</span><span className={`pill severity-${item.priority.toLowerCase()}`}>{label(item.priority)}</span></div><h3>{item.title[language]}</h3><dl><dt>{t("Proposed control", "প্রস্তাবিত নিয়ন্ত্রণ")}</dt><dd>{item.control[language]}</dd><dt>{t("Verify", "যাচাই")}</dt><dd>{item.verify[language]}</dd></dl></article>)}</div>
    <section className="detail-panel requirement-panel"><div className="detail-panel-title"><span className="doc-icon tone-mint"><FileLock2 size={19} /></span><h2>{t("Official references", "অফিশিয়াল রেফারেন্স")}</h2></div><div className="reference-links">{officialSources.map((source) => <a key={source.href} href={source.href} target="_blank" rel="noreferrer">{source.name}<ArrowUpRight size={14} aria-hidden="true" /></a>)}</div></section>
  </div>;
}

function DecisionsView() {
  const { language, t } = useReview();
  return <div className="document-body-stack">
    <Note warning>{t("Suggested defaults are for discussion only. The architecture and production settings remain unapproved.", "প্রস্তাবিত ডিফল্ট শুধু আলোচনার জন্য। আর্কিটেকচার এবং প্রোডাকশন সেটিংস এখনো অনুমোদিত নয়।")}</Note>
    <section className="decision-list" aria-label={t("Architecture decision records", "আর্কিটেকচার সিদ্ধান্ত রেকর্ড")}>
      {decisions.map((item, index) => <details className="detail-panel decision-card" key={item.title.en}>
        <summary><span className="doc-icon tone-amber"><GitBranch size={19} aria-hidden="true" /></span><span className="decision-name"><small>ADR-{documentNumber(index)} <i /> {item.area[language]}</small><strong>{item.title[language]}</strong></span><span className="pill severity-high">{t("Open", "অমীমাংসিত")}</span><ChevronDown size={16} aria-hidden="true" /></summary>
        <div className="decision-content"><div><h3>{t("Proposed default", "প্রস্তাবিত ডিফল্ট")}</h3><p>{item.suggestion[language]}</p></div><div><h3>{t("What to confirm", "যা নিশ্চিত করতে হবে")}</h3><p>{item.resolve[language]}</p></div></div>
      </details>)}
    </section>
    <Note>{t("OCR and AI are deferred to a future phase; neither is an open launch decision.", "OCR ও AI পরবর্তী ধাপে; এগুলো চালুর অমীমাংসিত সিদ্ধান্ত নয়।")}</Note>
  </div>;
}

const views = { requirements: RequirementsView, erd: ReviewDiagram, database: DatabaseView, permissions: PermissionsView, security: SecurityView, decisions: DecisionsView };

export function ReviewDocument({ id }: { id: DocumentId }) {
  return <EnsureReviewShell><ReviewDocumentInner id={id} /></EnsureReviewShell>;
}

function ReviewDocumentInner({ id }: { id: DocumentId }) {
  const { language, t, reviewed, loading, saving, progressError, updateReview } = useReview();
  const index = documents.findIndex((item) => item.id === id);
  const item = documents[index];
  const next = documents[index + 1];
  const View = views[id];
  const done = reviewed.includes(id);

  return <article className="document-page">
    <Link className="back-link" href="/planning"><ArrowLeft size={15} strokeWidth={1.85} />{t("Back to overview", "ওভারভিউতে ফিরুন")}</Link>
    <header className="document-heading">
      <div className="document-heading-main"><span className={`doc-icon heading-icon tone-${item.tone}`}><DocumentIcon id={id} size={23} /></span><div><div className="document-kicker">{t("SPRINT 0", "স্প্রিন্ট ০")} <i /> {t("DELIVERABLE", "নথি")} {documentNumber(index)}</div><h1>{item.title[language]}</h1><p>{item.summary[language]}</p></div></div>
      <button className={`button review-mark-button ${done ? "button-outline button-done" : "button-green"}`} type="button" disabled={loading || saving} aria-pressed={done} onClick={() => void updateReview(id, !done)}>
        {saving ? <LoaderCircle className="spinner" size={16} /> : done ? <CheckCircle2 size={17} /> : <Check size={17} />}
        {saving ? t("Saving…", "সংরক্ষণ হচ্ছে…") : done ? t("Reviewed", "রিভিউ হয়েছে") : t("Mark as reviewed", "রিভিউ হয়েছে চিহ্নিত করুন")}
      </button>
    </header>
    {progressError && <Note warning>{t("Review progress could not be loaded or saved. The document is still available; try the review button again.", "রিভিউ অগ্রগতি লোড বা সংরক্ষণ হয়নি। নথিটি দেখা যাবে; রিভিউ বোতামটি আবার চেষ্টা করুন।")}</Note>}
    <View />
    <div className="document-tail"><ReviewGate condensed />{next && <Link className="next-document" href={`/planning/${next.id}`}><div><small>{t("NEXT DOCUMENT", "পরবর্তী নথি")}</small><strong>{next.title[language]}</strong></div><ArrowRight size={17} aria-hidden="true" /></Link>}</div>
  </article>;
}
