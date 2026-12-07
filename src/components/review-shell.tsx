"use client";

import { ArrowUpRight, Check, ChevronDown, ChevronRight, CircleHelp, Database, FileText, Flag, Globe2, LayoutDashboard, ListChecks, Menu, Network, PanelLeftClose, PanelLeftOpen, Search, ShieldCheck, Sprout, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { decisions, documents, isDocumentId, type DocumentId, type Language } from "@/lib/review-plan";

const icons = { requirements: FileText, erd: Network, database: Database, permissions: ShieldCheck, security: ListChecks, decisions: CircleHelp };
export function DocumentIcon({ id, size = 20 }: { id: DocumentId; size?: number }) {
  const Icon = icons[id];
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;
}

type Translator = (en: string, bn: string) => string;
type ReviewContextValue = {
  language: Language;
  t: Translator;
  reviewed: DocumentId[];
  loading: boolean;
  saving: boolean;
  progressError: boolean;
  updateReview: (id: DocumentId, reviewed: boolean) => Promise<void>;
  notify: (message: string, error?: boolean) => void;
};
const ReviewContext = createContext<ReviewContextValue | null>(null);
export function useReview() {
  const context = useContext(ReviewContext);
  if (!context) throw new Error("Review components require ReviewShell");
  return context;
}
export function EnsureReviewShell({ children }: { children: ReactNode }) {
  const context = useContext(ReviewContext);
  return context ? <>{children}</> : <ReviewShell>{children}</ReviewShell>;
}
export function localNumber(value: number, language: Language) {
  return new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en").format(value);
}

type ProgressPayload = { reviewed?: unknown };
function parseProgress(payload: ProgressPayload): DocumentId[] {
  if (!Array.isArray(payload.reviewed)) throw new Error("Invalid progress response");
  return [...new Set(payload.reviewed.filter(isDocumentId))];
}

export function ReviewShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const active = documents.find((item) => pathname === `/planning/${item.id}`);
  const [language, setLanguage] = useState<Language>("en");
  const t: Translator = (en, bn) => language === "en" ? en : bn;
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [reviewed, setReviewed] = useState<DocumentId[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [progressError, setProgressError] = useState(false);
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null);
  const [query, setQuery] = useState("");
  const [currentResult, setCurrentResult] = useState(0);
  const searchDialog = useRef<HTMLDialogElement>(null);
  const searchField = useRef<HTMLInputElement>(null);
  const langMenu = useRef<HTMLDetailsElement>(null);
  const profileMenu = useRef<HTMLDetailsElement>(null);
  const mobileMenuButton = useRef<HTMLButtonElement>(null);
  const mobileCloseButton = useRef<HTMLButtonElement>(null);
  const mobilePanel = useRef<HTMLElement>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const update = () => {
      setCompact(media.matches);
      if (!media.matches) setMobileOpen(false);
    };
    update();
    media.addEventListener("change", update);
    const frame = window.requestAnimationFrame(() => {
      try {
        if (localStorage.getItem("kd-review-language") === "bn") setLanguage("bn");
        if (localStorage.getItem("kd-review-sidebar") === "collapsed") setCollapsed(true);
      } catch { /* the workspace still works without preferences */ }
    });
    return () => {
      media.removeEventListener("change", update);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => { document.documentElement.lang = language; }, [language]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/review", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Progress unavailable");
        setReviewed(parseProgress(await response.json()));
      })
      .catch(() => { if (!controller.signal.aborted) setProgressError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 3900);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!mobileOpen) return;
    mobileCloseButton.current?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        mobileMenuButton.current?.focus();
      } else if (event.key === "Tab") {
        const focusables = [...(mobilePanel.current?.querySelectorAll<HTMLElement>("a[href],button:not([disabled])") ?? [])].filter((element) => element.getClientRects().length > 0);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", trap);
    return () => document.removeEventListener("keydown", trap);
  }, [mobileOpen]);

  function openSearch() {
    if (searchDialog.current?.open) return;
    setMobileOpen(false);
    setQuery("");
    setCurrentResult(0);
    if (langMenu.current) langMenu.current.open = false;
    if (profileMenu.current) profileMenu.current.open = false;
    searchDialog.current?.showModal();
    window.requestAnimationFrame(() => searchField.current?.focus());
  }

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      } else if (event.key === "Escape") {
        if (langMenu.current?.open) { langMenu.current.open = false; langMenu.current.querySelector("summary")?.focus(); }
        if (profileMenu.current?.open) { profileMenu.current.open = false; profileMenu.current.querySelector("summary")?.focus(); }
      }
    }
    function outside(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      for (const ref of [langMenu, profileMenu]) {
        if (ref.current && !ref.current.contains(event.target)) ref.current.open = false;
      }
    }
    window.addEventListener("keydown", keydown);
    window.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("pointerdown", outside);
    };
  }, []);

  const results = documents.filter((item) => {
    const haystack = [item.nav.en, item.nav.bn, item.title.en, item.title.bn, item.summary.en, item.summary.bn, item.keywords].join(" ").toLowerCase();
    return query.trim().toLowerCase().split(/\s+/).every((word) => haystack.includes(word));
  });

  function chooseLanguage(next: Language) {
    setLanguage(next);
    try { localStorage.setItem("kd-review-language", next); } catch { /* optional */ }
    if (langMenu.current) {
      langMenu.current.open = false;
      langMenu.current.querySelector("summary")?.focus();
    }
  }

  function toggleSidebar() {
    const next = !collapsed;
    setCollapsed(next);
    try { localStorage.setItem("kd-review-sidebar", next ? "collapsed" : "expanded"); } catch { /* optional */ }
  }

  function notify(message: string, error = false) { setNotice({ message, error }); }

  async function updateReview(id: DocumentId, value: boolean) {
    if (loading || saving) return;
    setSaving(true);
    try {
      const response = await fetch("/api/review", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: id, reviewed: value }),
      });
      if (!response.ok) throw new Error("Could not save progress");
      setReviewed(parseProgress(await response.json()));
      setProgressError(false);
      notify(value ? t("Document marked as reviewed.", "নথিটি রিভিউ হয়েছে হিসেবে চিহ্নিত।") : t("Review mark removed.", "রিভিউ মার্ক সরানো হয়েছে।"));
    } catch {
      setProgressError(true);
      notify(t("Could not save progress. Try again.", "অগ্রগতি সংরক্ষণ হয়নি। আবার চেষ্টা করুন।"), true);
    } finally { setSaving(false); }
  }

  function closeMobile(restoreFocus = false) {
    setMobileOpen(false);
    if (restoreFocus) mobileMenuButton.current?.focus();
  }

  return (
    <ReviewContext.Provider value={{ language, t, reviewed, loading, saving, progressError, updateReview, notify }}>
      <div className={`workspace-shell${collapsed ? " rail-collapsed" : ""}${mobileOpen ? " mobile-open" : ""}`}>
        <a className="skip-link" href="#main-content">{t("Skip to content", "মূল কনটেন্টে যান")}</a>
        {mobileOpen && <button className="mobile-shade" onClick={() => closeMobile(true)} tabIndex={-1} aria-label={t("Close navigation", "নেভিগেশন বন্ধ করুন")} />}
        <aside className="sidebar" id="workspace-navigation" ref={mobilePanel} inert={compact && !mobileOpen} aria-label={t("Workspace navigation", "ওয়ার্কস্পেস নেভিগেশন")}>
          <button ref={mobileCloseButton} className="icon-button mobile-close" aria-label={t("Close navigation", "নেভিগেশন বন্ধ করুন")} onClick={() => closeMobile(true)}><X size={20} /></button>
          <Link href="/planning" className="brand" aria-label="Khalid’s Dreams" onClick={() => closeMobile()}>
            <span className="brand-mark"><Sprout size={24} strokeWidth={1.8} aria-hidden="true" /></span>
            <span className="brand-copy"><strong>Khalid’s Dreams</strong><small>{t("BUSINESS MANAGEMENT", "ব্যবসা ব্যবস্থাপনা")}</small></span>
          </Link>

          <nav className="sidebar-nav">
            <p className="nav-label">{t("WORKSPACE", "ওয়ার্কস্পেস")}</p>
            <Link className={`nav-link${pathname === "/planning" ? " nav-active" : ""}`} href="/planning" aria-current={pathname === "/planning" ? "page" : undefined} title={t("Overview", "এক নজরে")} onClick={() => closeMobile()}>
              <LayoutDashboard size={18} strokeWidth={1.8} aria-hidden="true" /><span className="nav-text">{t("Overview", "এক নজরে")}</span>
            </Link>
            <Link className="nav-link" href="/" title={t("Public portal", "পাবলিক সাইট")} onClick={() => closeMobile()}>
              <Globe2 size={18} strokeWidth={1.8} aria-hidden="true" /><span className="nav-text">{t("Public portal", "পাবলিক সাইট")}</span>
            </Link>
            <Link className="nav-link" href="/admin" title={t("Admin dashboard", "অ্যাডমিন প্যানেল")} onClick={() => closeMobile()}>
              <ShieldCheck size={18} strokeWidth={1.8} aria-hidden="true" /><span className="nav-text">{t("Admin dashboard", "অ্যাডমিন প্যানেল")}</span>
            </Link>
            <p className="nav-label planning-label">{t("PLANNING", "পরিকল্পনা")}</p>
            {documents.map((item) => {
              const done = reviewed.includes(item.id);
              const description = [
                done ? t("Reviewed", "রিভিউ হয়েছে") : "",
                item.id === "decisions" ? t(`${decisions.length} decisions remain open`, `${localNumber(decisions.length, language)}টি সিদ্ধান্ত অমীমাংসিত`) : "",
              ].filter(Boolean).join(" · ");
              return (
                <Link key={item.id} href={`/planning/${item.id}`} className={`nav-link${active?.id === item.id ? " nav-active" : ""}`} aria-current={active?.id === item.id ? "page" : undefined} aria-label={item.nav[language]} aria-description={description || undefined} title={item.nav[language]} onClick={() => closeMobile()}>
                  <DocumentIcon id={item.id} size={18} /><span className="nav-text">{item.nav[language]}</span>
                  {item.id === "decisions" ? <span className="nav-count" aria-hidden="true">{localNumber(decisions.length, language)}</span> : done ? <Check className="nav-check" size={14} aria-hidden="true" /> : null}
                </Link>
              );
            })}
          </nav>

          <div className="sidebar-bottom">
            <div className="sidebar-sprint">
              <div className="sidebar-sprint-label"><Flag size={13} strokeWidth={2} aria-hidden="true" />{t("SPRINT 0", "স্প্রিন্ট ০")}</div>
              <strong>{t("Planning & setup", "পরিকল্পনা ও সেটআপ")}</strong>
              <div className="sidebar-sprint-status"><span className="status-dot" />{t("Awaiting review", "রিভিউয়ের অপেক্ষায়")}</div>
            </div>
            <button type="button" className="collapse-button" onClick={toggleSidebar} title={collapsed ? t("Expand sidebar", "সাইডবার প্রসারিত করুন") : t("Collapse sidebar", "সাইডবার সংকুচিত করুন")} aria-label={collapsed ? t("Expand sidebar", "সাইডবার প্রসারিত করুন") : t("Collapse sidebar", "সাইডবার সংকুচিত করুন")}>
              {collapsed ? <PanelLeftOpen size={17} strokeWidth={1.75} /> : <PanelLeftClose size={17} strokeWidth={1.75} />}<span>{t("Collapse sidebar", "সাইডবার সংকুচিত করুন")}</span>
            </button>
          </div>
        </aside>

        <div className="workspace-main" inert={mobileOpen}>
          <header className="topbar">
            <div className="topbar-inner">
              <div className="breadcrumb" aria-label={t("Location", "অবস্থান")}>
                <button ref={mobileMenuButton} type="button" className="icon-button mobile-menu-trigger" aria-label={t("Open navigation", "নেভিগেশন খুলুন")} aria-expanded={mobileOpen} aria-controls="workspace-navigation" onClick={() => setMobileOpen(true)}><Menu size={21} /></button>
                <Link href="/planning" className="breadcrumb-home">{t("Workspace", "ওয়ার্কস্পেস")}</Link>
                <ChevronRight className="breadcrumb-chevron" size={14} aria-hidden="true" />
                <span className="breadcrumb-current" aria-current="page">{active?.nav[language] ?? t("Overview", "এক নজরে")}</span>
              </div>
              <div className="header-actions">
                <button className="search-trigger" type="button" onClick={openSearch} aria-haspopup="dialog" aria-label={t("Search workspace", "ওয়ার্কস্পেসে সার্চ করুন")}>
                  <Search size={17} strokeWidth={1.9} aria-hidden="true" /><span>{t("Search workspace…", "ওয়ার্কস্পেসে সার্চ…")}</span><kbd>⌘ K</kbd>
                </button>
                <details className="header-menu language-menu" ref={langMenu}>
                  <summary className="language-trigger" aria-label={t("Change language", "ভাষা বদলান")}><Globe2 size={17} strokeWidth={1.75} aria-hidden="true" /><span>{language === "en" ? "EN" : "বাংলা"}</span><ChevronDown size={13} strokeWidth={1.8} aria-hidden="true" /></summary>
                  <div className="header-popover">
                    <button type="button" onClick={() => chooseLanguage("en")} lang="en">English{language === "en" && <Check size={15} />}</button>
                    <button type="button" onClick={() => chooseLanguage("bn")} lang="bn">বাংলা{language === "bn" && <Check size={15} />}</button>
                  </div>
                </details>
                <span className="header-divider" aria-hidden="true" />
                <details className="header-menu profile-menu" ref={profileMenu}>
                  <summary className="avatar-trigger" aria-label={t("Workspace information", "ওয়ার্কস্পেসের তথ্য")}>KD</summary>
                  <div className="header-popover profile-popover">
                    <strong>Khalid’s Dreams</strong>
                    <p>{t("Sprint 0 review workspace · v1.0", "Sprint 0 রিভিউ ওয়ার্কস্পেস · v1.0")}</p>
                    <p>{t("Developer", "ডেভেলপার")}: Md. Lavib Uddin Ashik</p>
                    <div className="profile-links">
                      <a href="https://www.linkedin.com/in/lavib-uddin-ashik" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={12} /></a>
                      <a href="https://github.com/ashqrRhmn101" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={12} /></a>
                      <a href="https://x.com/ashqrrmn" target="_blank" rel="noreferrer">X <ArrowUpRight size={12} /></a>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </header>
          <main id="main-content" tabIndex={-1} className="workspace-content">{children}</main>
          <footer className="workspace-footer">
            <span>© 2026 Khalid’s Dreams</span>
            <span>{t("Architecture brief", "আর্কিটেকচার নথি")} <i /> {t("6 December 2026", "৬ ডিসেম্বর ২০২৬")} <i /> v1.0</span>
          </footer>
        </div>
      </div>

      <dialog className="search-dialog" ref={searchDialog} aria-labelledby="search-title" onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className="search-dialog-body">
          <h2 className="sr-only" id="search-title">{t("Search workspace", "ওয়ার্কস্পেসে সার্চ করুন")}</h2>
          <div className="dialog-search-input">
            <Search size={21} strokeWidth={1.85} aria-hidden="true" />
            <input ref={searchField} value={query} placeholder={t("Find a planning document…", "পরিকল্পনার নথি খুঁজুন…")} aria-label={t("Find a planning document", "পরিকল্পনার নথি খুঁজুন")} onChange={(event) => { setQuery(event.target.value); setCurrentResult(0); }} onKeyDown={(event) => {
              if (!results.length) return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const next = (currentResult + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
                setCurrentResult(next);
                document.getElementById(`search-${results[next].id}`)?.scrollIntoView({ block: "nearest" });
              } else if (event.key === "Enter") {
                event.preventDefault();
                searchDialog.current?.close();
                router.push(`/planning/${results[currentResult]?.id ?? results[0].id}`);
              }
            }} />
            <button className="icon-button" type="button" onClick={() => searchDialog.current?.close()} aria-label={t("Close search", "সার্চ বন্ধ করুন")}><X size={18} /></button>
          </div>
          <div className="search-results">
            <p className="search-results-label">{t("PLANNING DOCUMENTS", "পরিকল্পনার নথি")}</p>
            {results.length ? results.map((item, index) => (
              <Link id={`search-${item.id}`} className={`search-hit${index === currentResult ? " search-hit-current" : ""}`} key={item.id} href={`/planning/${item.id}`} onMouseEnter={() => setCurrentResult(index)} onClick={() => searchDialog.current?.close()}>
                <span className={`doc-icon tone-${item.tone}`}><DocumentIcon id={item.id} size={17} /></span>
                <span><strong>{item.title[language]}</strong><small>{item.summary[language]}</small></span><ChevronRight size={16} aria-hidden="true" />
              </Link>
            )) : <div className="search-empty"><strong>{t("No matching documents", "কোনো নথি পাওয়া যায়নি")}</strong><p>{t("Try a title or a keyword such as finance, RLS, or Mermaid.", "শিরোনাম বা finance, RLS, Mermaid-এর মতো শব্দ দিয়ে চেষ্টা করুন।")}</p></div>}
          </div>
          <div className="search-help"><span><kbd>↑</kbd> <kbd>↓</kbd> {t("navigate", "নির্বাচন")}</span><span><kbd>↵</kbd> {t("open", "খুলুন")}</span><span><kbd>esc</kbd> {t("close", "বন্ধ")}</span></div>
        </div>
      </dialog>
      <div className="toast-region" role="status" aria-live="polite">
        {notice && <div className={`toast${notice.error ? " toast-error" : ""}`}>{notice.error ? <CircleHelp size={18} /> : <Check size={18} />}<span>{notice.message}</span></div>}
      </div>
    </ReviewContext.Provider>
  );
}
