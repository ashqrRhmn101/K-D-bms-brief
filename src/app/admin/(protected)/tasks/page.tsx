import { Check, Download, Plus, RotateCcw, Trash2 } from "lucide-react";
import { CsrfField } from "@/components/admin/csrf-field";
import { Badge, Card, Empty, Field, Flash, PageHeader, buttonClass, dangerButtonClass, inputClass, secondaryButtonClass } from "@/components/admin/ui";
import { deleteTask, saveTask, setTaskStatus } from "@/app/admin/actions/tasks";
import { listContacts, listProjects, listTasks } from "@/lib/admin-data";
import { date, dateInput } from "@/lib/format";
import { getLang, translator } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminTasksPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [params, lang, taskList, projects, contacts] = await Promise.all([searchParams, getLang(), listTasks(), listProjects(), listContacts()]);
  const t = translator(lang);
  const bn = lang === "bn";
  const today = dateInput(new Date());
  const active = taskList.filter((item) => item.status === "open" || item.status === "in_progress");
  const finished = taskList.filter((item) => item.status === "done" || item.status === "cancelled");
  return <>
    <PageHeader title={t("tasks")} description={bn ? "দৈনিক করণীয়, পেমেন্ট রিমাইন্ডার ও প্রকল্পভিত্তিক ফলো-আপ এক জায়গায় (শুধুমাত্র অ্যাডমিন)।" : "Daily tasks, payment reminders and project follow-ups (strictly admin-only)."}>
      <a href="/api/admin/export?type=tasks" className={secondaryButtonClass}><Download size={13} aria-hidden="true" />CSV</a>
    </PageHeader>
    <Flash ok={params.ok} err={params.err} />
    <div className="grid gap-4 xl:grid-cols-[.85fr_1.35fr]">
      <Card title={bn ? "নতুন টাস্ক / রিমাইন্ডার" : "New task / reminder"}>
        <form action={saveTask} className="grid gap-2.5">
          <CsrfField /><input type="hidden" name="returnTo" value="/admin/tasks" />
          <Field label={bn ? "শিরোনাম *" : "Title *"}><input name="title" required maxLength={180} className={inputClass} placeholder={bn ? "যেমন: মাছের খাদ্যের বিল যাচাই" : "e.g. Verify feed invoice"} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label={bn ? "গুরুত্ব" : "Priority"}><select name="priority" defaultValue="medium" className={inputClass}><option value="low">{bn ? "সাধারণ" : "Low"}</option><option value="medium">{bn ? "মাঝারি" : "Medium"}</option><option value="high">{bn ? "জরুরি" : "High"}</option><option value="urgent">{bn ? "অতি জরুরি" : "Urgent"}</option></select></Field>
            <Field label={bn ? "শেষ তারিখ" : "Due date"}><input type="date" name="dueDate" className={inputClass} /></Field>
          </div>
          <Field label={bn ? "সংশ্লিষ্ট প্রকল্প" : "Project"}><select name="projectId" className={inputClass}><option value="">{bn ? "— সাধারণ —" : "— general —"}</option>{projects.map((project) => <option key={project.id} value={project.id}>{bn ? project.nameBn || project.name : project.name}</option>)}</select></Field>
          <Field label={bn ? "সংশ্লিষ্ট কনটাক্ট" : "Contact"}><select name="contactId" className={inputClass}><option value="">{bn ? "— নেই —" : "— none —"}</option>{contacts.map((contact) => <option key={contact.id} value={contact.id}>{contact.name}</option>)}</select></Field>
          <Field label={bn ? "নোট" : "Notes"}><textarea name="description" rows={3} maxLength={1500} className={inputClass} /></Field>
          <button type="submit" className={buttonClass}><Plus size={14} aria-hidden="true" />{bn ? "টাস্ক যোগ করুন" : "Add task"}</button>
        </form>
      </Card>
      <div className="min-w-0 space-y-4">
        <Card title={bn ? "চলমান টাস্ক" : "Open tasks"} description={`${active.length} ${bn ? "টি অসমাপ্ত" : "pending"}`}>
          {active.length ? <ul className="space-y-2.5">{active.map((task) => {
            const overdue = task.dueDate && task.dueDate < today;
            return <li key={task.id} className={`rounded-lg border p-3 ${overdue ? "border-[#efcfcc] bg-[#fff9f8]" : "border-[#e4ece5] bg-white"}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-[#1e3728]">{task.title}</p>
                  {task.description && <p className="mt-1 text-[11.5px] leading-relaxed text-[#5c7163]">{task.description}</p>}
                  <p className="mt-1.5 flex flex-wrap gap-x-2 text-[10.5px] text-[#6d8072]">
                    {task.dueDate && <span className={overdue ? "font-bold text-[#973b39]" : ""}>{overdue ? (bn ? "মেয়াদোত্তীর্ণ: " : "Overdue: ") : ""}{date(task.dueDate, lang)}</span>}
                    {task.projectName && <span>· {bn ? task.projectNameBn || task.projectName : task.projectName}</span>}
                    {task.contactName && <span>· {task.contactName}</span>}
                  </p>
                </div>
                <div className="flex items-center gap-1.5"><Badge status={task.priority} /><Badge status={task.status} /></div>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <form action={setTaskStatus}><CsrfField /><input type="hidden" name="id" value={task.id} /><input type="hidden" name="status" value="done" /><input type="hidden" name="returnTo" value="/admin/tasks" /><button type="submit" className={secondaryButtonClass}><Check size={12} aria-hidden="true" />{bn ? "সম্পন্ন" : "Mark done"}</button></form>
                <form action={deleteTask}><CsrfField /><input type="hidden" name="id" value={task.id} /><input type="hidden" name="returnTo" value="/admin/tasks" /><button type="submit" className={dangerButtonClass} aria-label={bn ? "মুছুন" : "Delete"}><Trash2 size={12} aria-hidden="true" /></button></form>
              </div>
            </li>;
          })}</ul> : <Empty>{bn ? "সব কাজ সম্পন্ন! কোনো চলমান টাস্ক নেই।" : "All caught up — no pending tasks."}</Empty>}
        </Card>
        {finished.length > 0 && <Card title={bn ? "সম্পন্ন / বাতিল" : "Completed & cancelled"} description={`${finished.length} ${bn ? "টি" : "items"}`}>
          <ul className="divide-y divide-[#eef2ee]">{finished.map((task) => <li key={task.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
            <div className="min-w-0"><p className="truncate text-[12px] text-[#667a6c] line-through">{task.title}</p><p className="text-[10px] text-[#849589]">{task.completedAt ? date(task.completedAt, lang) : date(task.dueDate, lang)}</p></div>
            <div className="flex items-center gap-1.5"><form action={setTaskStatus}><CsrfField /><input type="hidden" name="id" value={task.id} /><input type="hidden" name="status" value="open" /><input type="hidden" name="returnTo" value="/admin/tasks" /><button type="submit" className={secondaryButtonClass}><RotateCcw size={11} aria-hidden="true" />{bn ? "পুনরায় খুলুন" : "Reopen"}</button></form><form action={deleteTask}><CsrfField /><input type="hidden" name="id" value={task.id} /><input type="hidden" name="returnTo" value="/admin/tasks" /><button type="submit" className={dangerButtonClass} aria-label={bn ? "মুছুন" : "Delete"}><Trash2 size={11} aria-hidden="true" /></button></form></div>
          </li>)}</ul>
        </Card>}
      </div>
    </div>
  </>;
}
