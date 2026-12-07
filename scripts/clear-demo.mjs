import "dotenv/config";
import pg from "pg";

const { Client } = pg;
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");

const client = new Client({ connectionString: url });
await client.connect();
try {
  await client.query("BEGIN");
  await client.query("DELETE FROM kd.tasks WHERE title LIKE 'Demo %' OR description LIKE '%demo%'");
  await client.query("DELETE FROM kd.project_activities WHERE project_id IN (SELECT id FROM kd.projects WHERE code LIKE 'demo-%')");
  await client.query("DELETE FROM kd.public_updates WHERE title_en LIKE 'Demo %'");
  await client.query("DELETE FROM kd.reseller_orders WHERE reseller_id IN (SELECT id FROM kd.resellers WHERE name LIKE 'Demo %')");
  await client.query("DELETE FROM kd.resellers WHERE name LIKE 'Demo %'");
  await client.query("DELETE FROM kd.social_pages WHERE page_name LIKE 'Demo %'");
  await client.query("DELETE FROM kd.visits WHERE purpose = 'Demo visit record' OR title LIKE '%Demo%'");
  await client.query("DELETE FROM kd.contacts WHERE name LIKE 'Demo %'");
  await client.query("DELETE FROM kd.transactions WHERE description LIKE '%(demo)%' OR description LIKE 'Demo %'");
  await client.query("DELETE FROM kd.investments WHERE reference LIKE 'DEMO-%'");
  await client.query("DELETE FROM kd.project_partners WHERE notes LIKE 'Demo terms%'");
  await client.query("DELETE FROM kd.partners WHERE name LIKE 'Demo %'");
  await client.query("DELETE FROM kd.projects WHERE code LIKE 'demo-%'");
  await client.query("INSERT INTO kd.audit_logs (action, entity_type, summary) VALUES ('system.clear_demo', 'system', 'Cleared demo workspace records')");
  await client.query("COMMIT");
  console.log("Removed all demo records. Owner account and six project categories were kept.");
} catch (error) {
  await client.query("ROLLBACK");
  console.error("Failed to clear demo records:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await client.end();
}
