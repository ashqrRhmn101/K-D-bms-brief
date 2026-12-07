import "dotenv/config";
import { randomBytes, scryptSync } from "node:crypto";
import pg from "pg";

const { Client } = pg;
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");
const secret = process.env.AUTH_SECRET;
if (!secret || secret.length < 32) throw new Error("AUTH_SECRET (32+ chars) is required to seed the administrator");
const email = (process.env.ADMIN_EMAIL || "owner@khalidsdreams.com").toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!password || password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters");

function hashPassword(value) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(value + secret, salt, 64, { N: 16384, r: 8, p: 1 }).toString("hex");
  return `scrypt$16384$8$1$${salt}$${hash}`;
}

const demo = process.env.DEMO_MODE === "true";
const client = new Client({ connectionString: url });
await client.connect();
try {
  await client.query("BEGIN");
  const resetPassword = process.env.RESET_ADMIN_PASSWORD === "true";
  const admin = await client.query(
    resetPassword
      ? `INSERT INTO kd.admins (email, name, password_hash, role) VALUES ($1, $2, $3, 'owner')
         ON CONFLICT ((lower(email))) DO UPDATE SET password_hash = excluded.password_hash, password_changed_at = now(), is_active = true RETURNING id`
      : `INSERT INTO kd.admins (email, name, password_hash, role) VALUES ($1, $2, $3, 'owner')
         ON CONFLICT DO NOTHING RETURNING id`,
    [email, "Khalid’s Dreams Owner", hashPassword(password)],
  );
  if (resetPassword) {
    await client.query(`UPDATE kd.sessions SET revoked_at = now() WHERE revoked_at IS NULL`);
    console.log(`Owner account ${email} password updated and existing sessions revoked.`);
  } else {
    console.log(admin.rowCount ? `Created owner account ${email}` : `Owner account ${email} already exists (password unchanged)`);
  }

  const categories = [
    ["rice", "Rice cultivation", "ধান চাষ", "wheat", 1],
    ["cattle", "Cattle farm", "গরুর ফার্ম", "beef", 2],
    ["poultry", "Poultry farm", "মুরগির ফার্ম", "bird", 3],
    ["fish", "Fish farm", "মাছের ফার্ম", "fish", 4],
    ["honey", "Honey farming", "মধু চাষ", "hexagon", 5],
    ["other", "Other businesses", "অন্যান্য ব্যবসা", "sprout", 6],
  ];
  for (const [code, en, bn, icon, order] of categories) {
    await client.query(`INSERT INTO kd.project_categories (code, name_en, name_bn, icon, sort_order) VALUES ($1,$2,$3,$4,$5)
      ON CONFLICT (code) DO UPDATE SET name_en = excluded.name_en, name_bn = excluded.name_bn, icon = excluded.icon, sort_order = excluded.sort_order`, [code, en, bn, icon, order]);
  }

  await client.query(`INSERT INTO kd.site_settings (key, value) VALUES ('public_portal', $1)
    ON CONFLICT (key) DO UPDATE SET value = excluded.value || kd.site_settings.value, updated_at = now()`,
    [JSON.stringify({ publicProjects: true, publicUpdates: true, publicSocial: true, publicResellerStats: true, publicContact: true, publicApproach: true, publicPlanning: true, publicContactEmail: "hello@khalidsdreams.com", publicContactPhone: "+880 1700 000000" })]);

  if (demo) {
    const categoryIds = Object.fromEntries((await client.query("SELECT id, code FROM kd.project_categories")).rows.map((row) => [row.code, row.id]));
    const projects = [
      ["demo-rice", "Demo River-side Rice Project", "ডেমো নদীপাড় ধান প্রকল্প", "rice", "A demonstration record for the rice project workflow. Replace with your own farm before launch.", "ধান প্রকল্পের কার্যপ্রবাহ দেখানোর নমুনা রেকর্ড। চালুর আগে নিজের তথ্য দিন।", "Demo Upazila, Demo District", "active", true],
      ["demo-cattle", "Demo Cattle Fattening Unit", "ডেমো গরু মোটাতাজাকরণ ইউনিট", "cattle", "A demonstration cattle project used to test team workflows. Not real business data.", "কাজের প্রবাহ পরীক্ষার নমুনা গরুর প্রকল্প। বাস্তব ব্যবসায়িক তথ্য নয়।", "Demo Village, Demo District", "active", true],
      ["demo-fish", "Demo Seasonal Fish Pond", "ডেমো মৌসুমি মাছের পুকুর", "fish", "A sample pond record for demonstrating project and finance tracking. Not a real harvest.", "প্রকল্প ও হিসাব দেখানোর নমুনা পুকুর রেকর্ড। বাস্তব উৎপাদন নয়।", "Demo Union, Demo District", "active", false],
      ["demo-honey", "Demo Honey Apiary", "ডেমো মধু মৌবাক্স", "honey", "A sample apiary used for the public portfolio demonstration. Fictional figures only.", "পাবলিক পোর্টফোলিওর নমুনা মৌবাক্স। সব সংখ্যা কাল্পনিক।", "Demo Hill Tracts", "planned", false],
    ];
    for (const [code, en, bn, category, descEn, descBn, location, status, isPublic] of projects) {
      await client.query(`INSERT INTO kd.projects (code, name, name_bn, category_id, description, description_bn, location, public_location, status, start_date, is_public, public_published_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,current_date - interval '120 days',$10,$11)
        ON CONFLICT (code) DO NOTHING`,
        [code, en, bn, categoryIds[category], descEn, descBn, location, location, status, isPublic, isPublic ? new Date() : null]);
    }
    const projectRows = (await client.query("SELECT id, code FROM kd.projects WHERE code LIKE 'demo-%'")).rows;
    const projectId = Object.fromEntries(projectRows.map((row) => [row.code, row.id]));

    const partnerRows = [];
    for (const [name, phone] of [["Demo Partner A", "+8801700000001"], ["Demo Partner B", "+8801700000002"]]) {
      const existing = await client.query("SELECT id FROM kd.partners WHERE name = $1", [name]);
      partnerRows.push(existing.rows[0]?.id ?? (await client.query("INSERT INTO kd.partners (name, phone, notes) VALUES ($1, $2, 'Demo partner — replace before production') RETURNING id", [name, phone])).rows[0].id);
    }
    const pairs = [
      [projectId["demo-rice"], partnerRows[0], "50.00", "50.00", "50.00"],
      [projectId["demo-rice"], partnerRows[1], "30.00", "30.00", "30.00"],
      [projectId["demo-cattle"], partnerRows[0], "25.00", "25.00", "25.00"],
    ];
    for (const [project, partner, ownership, profit, loss] of pairs) {
      await client.query(`INSERT INTO kd.project_partners (project_id, partner_id, ownership_percent, profit_share, loss_share, notes)
        VALUES ($1,$2,$3,$4,$5,'Demo terms — not a real agreement') ON CONFLICT (project_id, partner_id) DO NOTHING`, [project, partner, ownership, profit, loss]);
    }
    const investments = [
      [projectId["demo-rice"], partnerRows[0], "50000.00", "2026-06-01", "bank", "DEMO-TRX-001"],
      [projectId["demo-rice"], partnerRows[1], "30000.00", "2026-06-05", "bkash", "DEMO-TRX-002"],
      [projectId["demo-rice"], partnerRows[0], "20000.00", "2026-07-10", "bank", "DEMO-TRX-003"],
      [projectId["demo-cattle"], partnerRows[0], "40000.00", "2026-06-15", "cash", "DEMO-TRX-004"],
    ];
    for (const [project, partner, amount, onDate, method, reference] of investments) {
      await client.query(`INSERT INTO kd.investments (project_id, partner_id, amount, invested_on, method, reference, status, approved_at, notes)
        SELECT $1,$2,$3,$4,$5,$6,'approved',now(),'Demo contribution — replace before production'
        WHERE NOT EXISTS (SELECT 1 FROM kd.investments WHERE reference = $6)`, [project, partner, amount, onDate, method, reference]);
    }
    const entries = [
      [projectId["demo-rice"], "expense", "12000.00", "2026-07-02", "Seed purchase (demo)", "Seed"],
      [projectId["demo-rice"], "expense", "8000.00", "2026-07-20", "Irrigation and labour (demo)", "Labour"],
      [projectId["demo-rice"], "income", "26000.00", "2026-11-05", "Demo paddy sale", "Sales"],
      [projectId["demo-cattle"], "expense", "15000.00", "2026-08-03", "Demo feed purchase", "Feed"],
      [projectId["demo-fish"], "income", "18000.00", "2026-10-18", "Demo pond harvest", "Sales"],
    ];
    for (const [project, kind, amount, onDate, description, category] of entries) {
      await client.query(`INSERT INTO kd.transactions (project_id, kind, amount, occurred_on, description, category, status)
        SELECT $1,$2,$3,$4,$5,$6,'approved' WHERE NOT EXISTS (SELECT 1 FROM kd.transactions WHERE description = $5 AND occurred_on = $4)`, [project, kind, amount, onDate, description, category]);
    }
    const contacts = [["Demo Supplier Karim", "Demo Agro Store", "+8801700000010", "Demo District"], ["Demo Buyer Rahima", "Demo Wholesale Shop", "+8801700000011", "Demo District"]];
    for (const [name, business, phone, district] of contacts) {
      await client.query(`INSERT INTO kd.contacts (name, business_name, phone, district, notes) SELECT $1,$2,$3,$4,'Demo contact — remove before production' WHERE NOT EXISTS (SELECT 1 FROM kd.contacts WHERE name=$1)`, [name, business, phone, district]);
    }
    const contactRows = (await client.query("SELECT id, name FROM kd.contacts WHERE name LIKE 'Demo %'")).rows;
    const contactId = contactRows[0]?.id;
    for (const [title, days, status] of [["Visit Demo Agro Store", 3, "planned"], ["Follow-up at Demo Wholesale", 10, "planned"], ["Initial soil inspection", -20, "completed"]]) {
      await client.query(`INSERT INTO kd.visits (title, visit_date, contact_id, project_id, location, purpose, notes, status)
        SELECT $1, now() + ($2 || ' days')::interval, $3, $4, 'Demo District', 'Demo visit record', 'Replace with real visit notes.', $5
        WHERE NOT EXISTS (SELECT 1 FROM kd.visits WHERE title = $1)`, [title, String(days), contactId, projectId["demo-rice"], status]);
    }
    for (const [platform, pageName, followers, isPublic] of [["Facebook", "Demo Khalid’s Dreams Page", 1450, true], ["YouTube", "Demo Farm Channel", 320, false]]) {
      await client.query(`INSERT INTO kd.social_pages (platform, page_name, url, followers, metrics_as_of, is_public, status)
        SELECT $1,$2,'https://example.com/demo',$3,current_date,$4,'active' WHERE NOT EXISTS (SELECT 1 FROM kd.social_pages WHERE page_name=$2)`, [platform, pageName, followers, isPublic]);
    }
    for (const [name, shop, district] of [["Demo Reseller Nabila", "Demo Shop Nabila", "Demo District"], ["Demo Reseller Shakil", "Demo Shop Shakil", "Demo District"]]) {
      await client.query(`INSERT INTO kd.resellers (name, shop_name, district, phone, joined_on, notes) SELECT $1,$2,$3,'+8801700000020',current_date - interval '60 days','Demo reseller — replace before production' WHERE NOT EXISTS (SELECT 1 FROM kd.resellers WHERE name=$1)`, [name, shop, district]);
    }
    const resellerRows = (await client.query("SELECT id FROM kd.resellers WHERE name LIKE 'Demo %'")).rows;
    for (const [index, reseller] of resellerRows.entries()) {
      await client.query(`INSERT INTO kd.reseller_orders (reseller_id, ordered_on, total, paid, status)
        SELECT $1, current_date - interval '20 days', $2, $3, $4 WHERE NOT EXISTS (SELECT 1 FROM kd.reseller_orders WHERE reseller_id=$1)`,
        [reseller.id, index === 0 ? "15000.00" : "9000.00", index === 0 ? "10000.00" : "9000.00", index === 0 ? "open" : "paid"]);
    }
    for (const [en, bn, contentEn, contentBn, project, isPublic] of [
      ["Demo paddy harvest update", "ডেমো ধান সংগ্রহের আপডেট", "A demonstration update describing a sample harvest. Replace with real approved activity before launch.", "নমুনা সংগ্রহের বিবরণ। চালুর আগে প্রকৃত অনুমোদিত তথ্য দিন।", "demo-rice", true],
      ["Demo pond preparation", "ডেমো পুকুর প্রস্তুতি", "Sample content showing how an approved update appears in the public portfolio. Not real business data.", "নমুনা কনটেন্ট—পাবলিক পোর্টফোলিওতে অনুমোদিত আপডেট কেমন দেখায়। বাস্তব তথ্য নয়।", "demo-fish", false],
    ]) {
      await client.query(`INSERT INTO kd.public_updates (project_id, title_en, title_bn, content_en, content_bn, is_public, published_at)
        SELECT $1,$2,$3,$4,$5,$6,$7 WHERE NOT EXISTS (SELECT 1 FROM kd.public_updates WHERE title_en=$2)`,
        [projectId[project], en, bn, contentEn, contentBn, isPublic, isPublic ? new Date() : null]);
    }
    for (const [project, title, daysAgo, kind, notes] of [
      ["demo-rice", "Land lease & soil prep (demo)", 115, "milestone", "Sample timeline entry — replace with real milestone."],
      ["demo-rice", "Seedling transplant complete (demo)", 85, "update", "Sample operational log for project life history."],
      ["demo-cattle", "Routine vet checkup (demo)", 40, "inspection", "Sample inspection entry — fictional record."],
    ]) {
      if (projectId[project]) {
        await client.query(
          `INSERT INTO kd.project_activities (project_id, title, activity_date, kind, notes)
           SELECT $1, $2, current_date - ($3 || ' days')::interval, $4, $5
           WHERE NOT EXISTS (SELECT 1 FROM kd.project_activities WHERE project_id = $1 AND title = $2)`,
          [projectId[project], title, String(daysAgo), kind, notes],
        );
      }
    }
    for (const [title, description, project, priority, daysAhead] of [
      ["Demo confirm seed vendor invoice", "Sample reminder for supplier follow-up (demo).", "demo-rice", "high", 2],
      ["Demo review partner contribution receipt", "Verify reference number before approving (demo).", "demo-cattle", "medium", 5],
      ["Demo update Facebook page followers count", "Record manual observation date (demo).", null, "low", 9],
    ]) {
      await client.query(
        `INSERT INTO kd.tasks (title, description, project_id, priority, due_date, status)
         SELECT $1, $2, $3, $4, current_date + ($5 || ' days')::interval, 'open'
         WHERE NOT EXISTS (SELECT 1 FROM kd.tasks WHERE title = $1)`,
        [title, description, project ? projectId[project] : null, priority, String(daysAhead)],
      );
    }
    await client.query(`INSERT INTO kd.audit_logs (action, entity_type, summary) SELECT 'system.demo_seed','system','Demo workspace data seeded' WHERE NOT EXISTS (SELECT 1 FROM kd.audit_logs WHERE action='system.demo_seed')`);
  }
  await client.query("COMMIT");
  console.log(demo ? "Demo categories, sample projects, finance, visits and updates seeded." : "Demo records skipped (DEMO_MODE=false).");
} catch (error) {
  await client.query("ROLLBACK");
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
