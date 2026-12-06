import { databaseRules, domains, domainIds, mermaidSource, phases, tables } from "./database-plan";
import { accessRules, categories, decisions, documents, laterScope, matrix, officialSources, permissions, projectStates, proposedDomain, requirements, roles, sprints, text, threats, type Language } from "./review-plan";

export function reviewBrief(language: Language) {
  const l = (en: string, bn: string) => text(en, bn)[language];
  const bullet = (value: string) => `- ${value}`;
  return [
    "# Khalid’s Dreams — Business Management System",
    l("Sprint 0 architecture review · Document v1.0 · 6 December 2026", "Sprint 0 আর্কিটেকচার রিভিউ · নথি v1.0 · ৬ ডিসেম্বর ২০২৬"),
    `${l("Proposed workspace", "প্রস্তাবিত ওয়ার্কস্পেস")}: ${proposedDomain}`,
    `> ${l("Review only. No implementation or production deployment has been approved.", "শুধু রিভিউয়ের জন্য। বাস্তবায়ন বা প্রোডাকশন ডিপ্লয়মেন্ট অনুমোদিত নয়।")}`,
    `## 1. ${documents[0].title[language]}`,
    ...requirements.flatMap(({ title, points }) => [`### ${title[language]}`, points.map((point) => bullet(point[language])).join("\n")]),
    `### ${l("Project categories", "প্রজেক্ট ক্যাটাগরি")}`,
    categories.map((item) => bullet(item[language])).join("\n"),
    `${l("Project statuses", "প্রজেক্টের অবস্থা")}: ${projectStates.join(", ")}`,
    `### ${l("Deferred scope", "পরবর্তী ধাপের পরিধি")}`,
    laterScope[language],
    `### ${l("Sprint sequence", "স্প্রিন্টের ধারাবাহিকতা")}`,
    sprints.map((item, index) => `- Sprint ${index} — ${item[language]}`).join("\n"),
    `## 2. ${documents[1].title[language]}`,
    ...domainIds.flatMap((domain) => [`### ${domains[domain][language]}`, `\`\`\`mermaid\n${mermaidSource(domain)}\n\`\`\``]),
    `## 3. ${documents[2].title[language]}`,
    databaseRules.map((item) => bullet(item[language])).join("\n"),
    ...tables.flatMap((item) => [
      `### \`${item.name}\` · ${phases[item.phase][language]}`,
      item.purpose[language],
      `| ${l("Column", "কলাম")} | ${l("Type", "টাইপ")} | ${l("Constraint", "কনস্ট্রেইন্ট")} |\n| --- | --- | --- |\n${item.fields.map((field) => `| \`${field.name}\` | \`${field.type}\` | ${field.constraint} |`).join("\n")}`,
      item.rules[language],
    ]),
    `## 4. ${documents[3].title[language]}`,
    `| ${l("Area", "ক্ষেত্র")} | ${roles.map((role) => role[language]).join(" | ")} |\n| --- | --- | --- | --- | --- | --- |\n${matrix.map(({ area, access }) => `| ${area[language]} | ${access.map((entry) => permissions[entry][language]).join(" | ")} |`).join("\n")}`,
    accessRules.map((item) => bullet(item[language])).join("\n"),
    `## 5. ${documents[4].title[language]}`,
    ...threats.flatMap((item, index) => [
      `### ${index + 1}. ${item.title[language]} · ${item.priority === "Critical" ? l("Critical", "অতি জরুরি") : l("High", "উচ্চ")}`,
      `**${l("Proposed control", "প্রস্তাবিত নিয়ন্ত্রণ")}:** ${item.control[language]}\n\n**${l("Verification", "যাচাই")}:** ${item.verify[language]}`,
    ]),
    `## 6. ${documents[5].title[language]}`,
    ...decisions.flatMap((item, index) => [
      `### ADR-${String(index + 1).padStart(2, "0")} · ${item.title[language]}`,
      `**${l("Proposed default", "প্রস্তাবিত ডিফল্ট")}:** ${item.suggestion[language]}\n\n**${l("Needs decision", "সিদ্ধান্ত প্রয়োজন")}:** ${item.resolve[language]}`,
    ]),
    l("OCR and AI are deferred, not open launch decisions.", "OCR ও AI ভবিষ্যতের কাজ; চালুর অমীমাংসিত সিদ্ধান্ত নয়।"),
    `## ${l("Official references", "অফিশিয়াল রেফারেন্স")}`,
    officialSources.map((source) => bullet(`[${source.name}](${source.href})`)).join("\n"),
  ].join("\n\n") + "\n";
}

export function downloadText(filename: string, source: string, type = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([source], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
