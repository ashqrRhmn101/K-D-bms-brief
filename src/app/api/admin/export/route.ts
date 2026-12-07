import { NextRequest, NextResponse } from "next/server";
import { listContacts, listInvestments, listProjects, listResellers, listTasks, listTransactions, listVisits } from "@/lib/admin-data";
import { audit } from "@/lib/audit";
import { getSession } from "@/lib/auth";
import { csvCell } from "@/lib/format";

export const dynamic = "force-dynamic";

const ALLOWED = new Set(["projects", "investments", "transactions", "contacts", "visits", "resellers", "tasks"]);

function buildCsv(headers: string[], rows: (string | number | boolean | null | undefined)[][]) {
  const lines = [headers.map(csvCell).join(","), ...rows.map((row) => row.map(csvCell).join(","))];
  // UTF-8 BOM ensures Excel opens Bengali text cleanly without mojibake.
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store, private" } });
  }
  const type = request.nextUrl.searchParams.get("type") ?? "";
  if (!ALLOWED.has(type)) {
    return NextResponse.json({ error: "invalid_export_type" }, { status: 400, headers: { "Cache-Control": "no-store, private" } });
  }

  let csv = "";
  if (type === "projects") {
    const rows = await listProjects();
    csv = buildCsv(
      ["Code", "Name (EN)", "Name (BN)", "Category", "Status", "Public", "Start Date", "Budget (BDT)", "Approved Capital (BDT)", "Income (BDT)", "Expense (BDT)", "Operating Result (BDT)", "Public Location", "Internal Location"],
      rows.map((r) => [r.code, r.name, r.nameBn, r.categoryEn, r.status, r.isPublic, r.startDate, r.budget, r.invested, r.income, r.expense, (Number(r.income) - Number(r.expense)).toFixed(2), r.publicLocation, r.location]),
    );
  } else if (type === "investments") {
    const rows = await listInvestments();
    csv = buildCsv(
      ["Date", "Partner", "Project Code", "Project", "Amount (BDT)", "Method", "Reference", "Status", "Notes"],
      rows.map((r) => [r.investedOn, r.partnerName, r.projectCode, r.projectName, r.amount, r.method, r.reference, r.status, r.notes]),
    );
  } else if (type === "transactions") {
    const rows = await listTransactions();
    csv = buildCsv(
      ["Date", "Type", "Project", "Category", "Description", "Amount (BDT)", "Status"],
      rows.map((r) => [r.occurredOn, r.kind, r.projectName, r.category, r.description, r.amount, r.status]),
    );
  } else if (type === "contacts") {
    const rows = await listContacts();
    csv = buildCsv(
      ["Name", "Business", "Phone", "WhatsApp", "Email", "District", "Category", "Address", "Maps URL", "Visiting Card URL", "Next Follow-up", "Visits", "Notes"],
      rows.map((r) => [r.name, r.businessName, r.phone, r.whatsapp, r.email, r.district, r.category, r.address, r.mapsUrl, r.visitingCardUrl, r.nextFollowUp, r.visitCount, r.notes]),
    );
  } else if (type === "visits") {
    const rows = await listVisits();
    csv = buildCsv(
      ["Date", "Title", "Status", "Location", "Maps URL", "Contact", "Project", "Purpose", "Decision", "Follow-up Date", "Notes"],
      rows.map((r) => [r.visitDate.toISOString(), r.title, r.status, r.location, r.mapsUrl, r.contactName, r.projectName, r.purpose, r.decision, r.followUpDate, r.notes]),
    );
  } else if (type === "resellers") {
    const rows = await listResellers();
    csv = buildCsv(
      ["Name", "Shop", "Phone", "District", "Address", "Status", "Joined", "Orders", "Total Sales (BDT)", "Total Paid (BDT)", "Due Balance (BDT)", "Notes"],
      rows.map((r) => [r.name, r.shopName, r.phone, r.district, r.address, r.status, r.joinedOn, r.orderCount, r.orderTotal, r.orderPaid, (Number(r.orderTotal) - Number(r.orderPaid)).toFixed(2), r.notes]),
    );
  } else if (type === "tasks") {
    const rows = await listTasks();
    csv = buildCsv(
      ["Title", "Priority", "Status", "Due Date", "Project", "Contact", "Description"],
      rows.map((r) => [r.title, r.priority, r.status, r.dueDate, r.projectName, r.contactName, r.description]),
    );
  }

  await audit(session.admin.id, "export.csv", type, null, `Exported ${type} CSV report`);
  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="kd-bms-${type}-${stamp}.csv"`,
      "Cache-Control": "no-store, private",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
