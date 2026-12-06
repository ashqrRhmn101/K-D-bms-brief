"use client";

import { Code2, Copy, Download, LoaderCircle, Minus, Network, Plus, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { domainIds, domains, mermaidSource, type Domain } from "@/lib/database-plan";
import { downloadText } from "@/lib/review-export";
import { useReview } from "./review-shell";

let nextRenderId = 0;
function DiagramPreview({ source, label, zoom, showSource }: { source: string; label: string; zoom: number; showSource: () => void }) {
  const { t } = useReview();
  const [drawing, setDrawing] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function draw() {
      try {
        const { default: mermaid } = await import("mermaid");
        if (cancelled) return;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          suppressErrorRendering: true,
          theme: "base",
          themeVariables: { fontFamily: "Inter Variable, sans-serif", fontSize: "14px", primaryColor: "#eaf5ed", primaryTextColor: "#163f2d", primaryBorderColor: "#7eac91", lineColor: "#628775", tertiaryColor: "#f6faf7", edgeLabelBackground: "#f6faf7" },
          er: { useMaxWidth: false },
        });
        const result = await mermaid.render(`kd-erd-${nextRenderId++}`, source);
        if (!cancelled) setDrawing(result.svg);
      } catch {
        if (!cancelled) setFailed(true);
      }
    }
    void draw();
    return () => { cancelled = true; };
  }, [source]);

  if (failed) return <div className="diagram-state"><strong>{t("Diagram preview is unavailable", "ডায়াগ্রাম প্রিভিউ দেখা যাচ্ছে না")}</strong><button type="button" className="button button-outline" onClick={showSource}>{t("View Mermaid source", "Mermaid সোর্স দেখুন")}</button></div>;
  if (!drawing) return <div className="diagram-state" role="status"><LoaderCircle className="spinner" size={22} /><span>{t("Rendering diagram…", "ডায়াগ্রাম তৈরি হচ্ছে…")}</span></div>;

  // Source is generated from the static table dictionary, never from user input.
  return <div className="diagram-scroller" tabIndex={0} role="region" aria-label={label}>
    <div className="diagram-svg" role="img" aria-label={label} style={{ width: `${zoom}%` }} dangerouslySetInnerHTML={{ __html: drawing }} />
  </div>;
}

export function ReviewDiagram() {
  const { language, t, notify } = useReview();
  const [scope, setScope] = useState<Domain>("core");
  const [view, setView] = useState<"diagram" | "source">("diagram");
  const [zoom, setZoom] = useState(100);
  const source = mermaidSource(scope);

  async function copySource() {
    try {
      await navigator.clipboard.writeText(source);
      notify(t("Mermaid source copied.", "Mermaid সোর্স কপি হয়েছে।"));
    } catch {
      notify(t("Clipboard is unavailable. Download the source instead.", "ক্লিপবোর্ড পাওয়া যাচ্ছে না। সোর্স ডাউনলোড করুন।"), true);
    }
  }

  return (
    <div className="document-body-stack">
      <section className="detail-panel diagram-panel" aria-label={t("Entity relationship explorer", "এনটিটি সম্পর্ক এক্সপ্লোরার")}>
        <div className="diagram-toolbar">
          <label className="select-field"><span>{t("Domain", "ডোমেইন")}</span><select value={scope} onChange={(event) => { setScope(event.target.value as Domain); setZoom(100); }}>{domainIds.map((key) => <option key={key} value={key}>{domains[key][language]}</option>)}</select></label>
          <div className="segmented" aria-label={t("Diagram view", "ডায়াগ্রাম ভিউ")}>
            <button type="button" aria-pressed={view === "diagram"} onClick={() => setView("diagram")}><Network size={15} />{t("Diagram", "ডায়াগ্রাম")}</button>
            <button type="button" aria-pressed={view === "source"} onClick={() => setView("source")}><Code2 size={15} />{t("Mermaid source", "Mermaid সোর্স")}</button>
          </div>
        </div>
        {view === "diagram" ? <>
          <div className="diagram-stage"><DiagramPreview key={scope} source={source} label={`${t("Entity relationships", "এনটিটি সম্পর্ক")} · ${domains[scope][language]}`} zoom={zoom} showSource={() => setView("source")} /></div>
          <div className="diagram-bottom">
            <span className="diagram-hint"><span className="legend-key">PK</span> {t("Primary key", "প্রাইমারি কী")} <span className="legend-key">FK</span> {t("Foreign key", "ফরেন কী")}</span>
            <div className="zoom-controls" aria-label={t("Zoom controls", "জুম নিয়ন্ত্রণ")}>
              <button className="icon-button" type="button" onClick={() => setZoom((value) => Math.max(70, value - 15))} disabled={zoom <= 70} title={t("Zoom out", "ছোট করুন")} aria-label={t("Zoom out", "ছোট করুন")}><Minus size={16} /></button>
              <span>{zoom}%</span>
              <button className="icon-button" type="button" onClick={() => setZoom((value) => Math.min(175, value + 15))} disabled={zoom >= 175} title={t("Zoom in", "বড় করুন")} aria-label={t("Zoom in", "বড় করুন")}><Plus size={16} /></button>
              <button className="icon-button" type="button" onClick={() => setZoom(100)} title={t("Reset zoom", "জুম রিসেট")} aria-label={t("Reset zoom", "জুম রিসেট")}><RotateCcw size={15} /></button>
            </div>
          </div>
        </> : <div className="source-pane">
          <div className="source-toolbar"><span><Code2 size={15} /> {scope}.mmd</span><div>
            <button type="button" className="button button-outline" onClick={() => void copySource()}><Copy size={15} />{t("Copy source", "সোর্স কপি")}</button>
            <button type="button" className="button button-outline" onClick={() => downloadText(`kd-bms-${scope}.mmd`, source)}><Download size={15} />{t("Download .mmd", ".mmd ডাউনলোড")}</button>
          </div></div>
          <pre tabIndex={0} aria-label={t("Mermaid source code", "Mermaid সোর্স কোড")}><code>{source.split("\n").map((line, index) => <span key={index} className={line.trimStart().startsWith("%%") ? "code-comment" : index < 2 ? "code-keyword" : undefined}>{line}{"\n"}</span>)}</code></pre>
        </div>}
      </section>
      <div className="document-note"><Network size={18} aria-hidden="true" /><p>{t("These diagrams show the principal relationships. For the complete foreign key, nullability, and integrity rules, see Database specification.", "ডায়াগ্রামগুলো মূল সম্পর্ক দেখায়। পূর্ণ ফরেন কী, NULL ও অখণ্ডতা নিয়মের জন্য ডেটাবেস স্পেসিফিকেশন দেখুন।")}</p></div>
    </div>
  );
}
