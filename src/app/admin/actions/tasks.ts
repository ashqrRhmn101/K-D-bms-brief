"use server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { ActionError, requireText, runAdminAction, validDate, validUuid } from "@/lib/actions-util";
import { audit } from "@/lib/audit";
import { cleanText } from "@/lib/format";

const PRIORITIES = ["low", "medium", "high", "urgent"];
const STATUSES = ["open", "in_progress", "done", "cancelled"];

export async function saveTask(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const title = requireText(formData.get("title"), 180);
    const priority = String(formData.get("priority") ?? "medium");
    const status = String(formData.get("status") ?? "open");
    if (!PRIORITIES.includes(priority) || !STATUSES.includes(status)) throw new ActionError("invalid_input");
    const values = {
      title,
      description: cleanText(formData.get("description"), 1500) || null,
      projectId: validUuid(formData.get("projectId")),
      contactId: validUuid(formData.get("contactId")),
      priority,
      status,
      dueDate: validDate(formData.get("dueDate")),
      completedAt: status === "done" ? new Date() : null,
      updatedAt: new Date(),
    };
    if (id) await db.update(tasks).set(values).where(eq(tasks.id, id));
    else await db.insert(tasks).values(values);
    await audit(session.admin.id, id ? "task.update" : "task.create", "task", id, `Saved task: ${title}`, { priority, status });
  }, "/admin/tasks");
}

export async function setTaskStatus(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    const status = String(formData.get("status"));
    if (!id || !STATUSES.includes(status)) throw new ActionError("invalid_input");
    const [row] = await db.update(tasks)
      .set({ status, completedAt: status === "done" ? new Date() : null, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning({ title: tasks.title });
    if (!row) throw new ActionError("not_found");
    await audit(session.admin.id, `task.${status}`, "task", id, `Task ${status}: ${row.title}`);
  }, "/admin/tasks");
}

export async function deleteTask(formData: FormData) {
  await runAdminAction(formData, async (session) => {
    const id = validUuid(formData.get("id"));
    if (!id) throw new ActionError("invalid_input");
    const [row] = await db.delete(tasks).where(eq(tasks.id, id)).returning({ title: tasks.title });
    if (row) await audit(session.admin.id, "task.delete", "task", id, `Deleted task: ${row.title}`);
  }, "/admin/tasks");
}
