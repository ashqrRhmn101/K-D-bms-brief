# Khalid’s Dreams — Business Management System (KD-BMS)

A bilingual (**বাংলা / English**) project website & private business workspace for `projects.khalidsdreams.com`: an **admin-controlled public portfolio** combined with a **strictly private, admin-only management dashboard** for farm projects, field visits, contacts, partnerships, investments, finance, social pages, resellers, timelines, tasks and global search.

> **Developer:** Md. Lavib Uddin Ashik · [LinkedIn](https://www.linkedin.com/in/lavib-uddin-ashik) · [GitHub](https://github.com/ashqrRhmn101) · [X](https://x.com/ashqrrmn)
>
> **Demo mode notice:** Locally when `DEMO_MODE=true`, sample records prefixed **Demo / ডেমো** are shown for evaluation. Set `DEMO_MODE=false`, run `scripts/clear-demo.mjs`, and replace the password before going live.

---

## 1. Implemented Features

### Public Website (`/`) — Read-Only, Admin-Controlled
- **Homepage (`/`)**: Hero showcase, approved live stats, approved active projects, *How we work*, approved **Social Media pages** (with dated manual follower counts), aggregate **Reseller network count** (never personal reseller info), approved **Updates**, and public **Contact** details.
- **Project Directory & Details (`/projects`, `/projects/[code]`)**: Category filtering, bilingual summary, coarse public location, project-specific approved updates, and a clear public privacy notice.
- **Updates Feed (`/updates`)**: Chronological administrator-approved announcements.
- **SEO & Crawlers**: `robots.txt` (`src/app/robots.ts`) explicitly blocks `/admin`, `/api`, and `/planning`; `sitemap.xml` (`src/app/sitemap.ts`) lists only enabled, published public URLs; valid `/favicon.ico` and `/icon.svg`.
- **Zero private leakage**: Dedicated allowlisted queries (`src/lib/public-data.ts`). Financial numbers, capital contributions, loans, partner profiles, contacts, visits, Google Maps links, internal locations/notes, timelines, tasks, sessions and audit logs are **never** queried or returned on public routes.

### Private Admin Workspace (`/admin`) — Single Owner Account
- **Dashboard (`/admin`)**: Active projects, approved capital, recognised income/expense, operating result, pending investment alert banner, quick-action buttons, 6-month income-vs-expense bar chart, upcoming visits (30 days), pending tasks, overdue follow-ups, and recent audit entries.
- **Projects (`/admin/projects`, `/admin/projects/[id]`)**:
  - Six seeded categories: **ধান চাষ (Rice)**, **গরুর ফার্ম (Cattle)**, **মুরগির ফার্ম (Poultry)**, **মাছের ফার্ম (Fish)**, **মধু চাষ (Honey)**, **অন্যান্য ব্যবসা (Other)**.
  - Separate **internal location** (never public) and **public location** (upazila/district).
  - Per-project **Capital, Income, Expense, Operating Result**, separate **Partnership terms** (ownership %, profit %, loss %), **Investment ledger** (`pending → approved → reversed`), transaction ledger, and **Project Timeline / Daily Activity Log** (milestone, daily log, purchase, harvest, inspection, meeting, issue).
  - CSV export.
- **Field Visits (`/admin/visits`)**: Schedule upcoming visits in Bangladesh time (`Asia/Dhaka`), record purpose, notes, decisions, follow-up date, private Google Maps `https://` link, quick complete/cancel, automatic contact `lastContactAt` / `nextFollowUp` sync, CSV export.
- **Contact Directory (`/admin/contacts`)**: Private business cards & supplier/buyer directory with search, direct mobile **Call**, **WhatsApp**, **Google Maps**, and **Visiting card link** (`https://`), overdue follow-up badges, visit count, delete & CSV export.
- **Partners & Capital (`/admin/partners`, `/admin/partners/[id]`)**:
  - Separate chronological contribution entries with payment method & TxID/reference.
  - **Pending → Approved → Reversed** lifecycle (only Approved entries count in totals).
  - **Printable Partner Statement & Investment Receipt (`/admin/partners/[id]`)** showing project-by-project capital share % *separately* from contractual ownership / profit / loss %, receipt reference IDs (`KD-INV-...`), signature line, and clean `@media print` PDF layout.
  - CSV export.
- **Finance Ledger (`/admin/finance`)**:
  - Strictly separated transaction types: `income`, `expense`, `withdrawal`, `loan`, `loan_repayment`, `transfer`.
  - **Operating Result = Approved Income − Approved Expense** (capital, loans, withdrawals & transfers are **never** counted as revenue/expense).
  - **Immutable posted entries**: no edit/delete button—use **Reversal** so original rows remain in the audit trail.
  - Kind & project filtering + CSV export.
- **Social Media & Resellers (`/admin/operations`)**:
  - Social page registry (Facebook, YouTube, Instagram, TikTok, LinkedIn, Other) with manual dated follower counts & one-click **Public / Private** toggle.
  - Wholesale reseller directory, derived due balances (`total − paid`), new order recording, and **partial / full payment collection** against open orders + CSV export.
- **Tasks & Smart Reminders (`/admin/tasks`)** *(Unique operational add-on)*: Priority badges (`low`, `medium`, `high`, `urgent`), overdue date highlighting, linked project/contact, mark done / reopen / delete + CSV export.
- **Global Search / Business Memory (`/admin/search` + Topbar search)** *(Unique operational add-on)*: Search across Projects, Contacts, Visits, Partners, Investments (including TxID), Transactions, Tasks and Resellers in one query.
- **Public Visibility Controls (`/admin/content`)**:
  1. **Section / Feature toggles**: Projects, Updates, Social pages, Reseller count, *How we work*, Contact section, Planning footer link.
  2. **Category-level toggles**: Hide any category (e.g. Fish or Honey) and all of its projects immediately disappear from all public routes & sitemap.
  3. **Per-project toggles**: Only *Active* projects can be published.
  4. **Per-social-page toggles** & **Bilingual Update drafts** (Draft → Review → Publish / Unpublish / Delete).
- **Security & Settings (`/admin/settings`)**: Display name, strong password change (12+ chars, upper, lower, digit, symbol — revokes all active sessions), active device/session revocation, live security posture panel, and 80-entry audit log.
- **Sprint 0 Architecture Brief (`/planning`)**: Preserved bilingual planning documents, Mermaid ER diagrams, schema dictionary, RBAC matrix, threat checklist, and open decisions.

---

## 2. Security Architecture

| Layer | Implementation |
|---|---|
| **Next.js 16 Proxy Gate** | `src/proxy.ts` (`export function proxy`) enforces session-cookie presence on `/admin/**` before rendering (no deprecated `middleware.ts`). |
| **Server-Side Auth** | Protected layout, every server action (`guardAction`), and `/api/admin/export` call `getSession()` / `requireAdmin()` against PostgreSQL on every request. |
| **Password Security** | `scrypt` (`N=16384, r=8, p=1, keylen=64`) + random 16-byte salt + server-only `AUTH_SECRET` pepper + `timingSafeEqual` dummy-hash check to avoid timing enumeration. |
| **Sessions** | 32-byte CSPRNG token stored only as SHA-256 hash; `HttpOnly`, `SameSite=Lax`, HTTPS-aware `Secure` cookie (`x-forwarded-proto` / `origin`); configurable lifetime (`SESSION_HOURS`); device revocation table. |
| **CSRF Protection** | Same-origin header verification (`sec-fetch-site` + `origin` vs `host`/`x-forwarded-host`) **plus** per-session constant-time `_csrf` token check on every mutating server action. |
| **Brute-Force Throttle** | Maximum 5 failed logins per hashed email + hashed IP (`cf-connecting-ip` / `x-forwarded-for`) in 15 minutes. Pair with Cloudflare WAF rate limiting. |
| **Zero Secret Exposure** | All DB queries & secrets use `import "server-only"`. No DB URL, key, or service role ever enters the client bundle. No `NEXT_PUBLIC_` secrets. |
| **Safe CSV Export** | `/api/admin/export` requires admin session, prepends UTF-8 BOM (proper Bengali text in Excel), neutralizes spreadsheet formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`), sets `no-store`, and writes an audit entry. |
| **Security Headers & CSP** | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, strict `Content-Security-Policy` (`unsafe-eval` enabled **only** in `NODE_ENV !== 'production'` for React 19 dev debugging; stripped in production; HSTS & `upgrade-insecure-requests` enabled automatically on HTTPS production). |
| **Data Integrity** | PostgreSQL `NUMERIC(14,2)` for BDT, `CHECK` constraints, UUID validation (404 on malformed IDs instead of 500), immutable posted transactions (reversal only), append-only audit trail. |

### Honest Current Limitations
- Single owner account (no public sign-up, no email-based password reset yet — reset via trusted CLI using `RESET_ADMIN_PASSWORD=true`).
- Visiting card images are stored as validated `https://` links rather than local binary uploads (Vercel/serverless disks are ephemeral; attach private object storage with signed URLs next).
- Production CSP retains `'unsafe-inline'` for Next.js hydration & Tailwind; nonce-based CSP is the next hardening step.
- Double-entry journals/trial balance, inventory, employee payroll, partner login, and OCR/AI remain planned future phases.

---

## 3. Local Setup (Windows / macOS / Linux)

```bash
npm install
cp .env.example .env    # PowerShell: Copy-Item .env.example .env
```

Generate a strong `AUTH_SECRET` (48 random bytes = 96 hex chars):
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
Paste it into `.env`, configure `DATABASE_URL`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (12+ chars), then run:

```bash
npx drizzle-kit migrate
node --env-file=.env scripts/seed.mjs
npm run dev
```

Open:
- Public site: `http://localhost:3000`
- Admin login: `http://localhost:3000/admin/login`
- Planning docs: `http://localhost:3000/planning`
- Healthcheck: `http://localhost:3000/api/health`

**Local demo credentials (only when seeded with `.env` defaults):**
`owner@khalidsdreams.com` / `Kd-Demo-Admin-2026!`

### Removing Demo Records Before Production
```bash
node --env-file=.env scripts/clear-demo.mjs
```
Then set `DEMO_MODE=false` in `.env` / Vercel Environment Variables.

### Resetting Owner Password via Trusted Terminal
If you ever lose the password or rotate `AUTH_SECRET`:
```bash
RESET_ADMIN_PASSWORD=true node --env-file=.env scripts/seed.mjs
```
*(PowerShell: `$env:RESET_ADMIN_PASSWORD="true"; node --env-file=.env scripts/seed.mjs`)*

### Validation Commands
```bash
npx next typegen
npm exec tsc -- --noEmit --pretty false
npm run lint
npm run build
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f drizzle/tests/review_isolation.sql
```

---

## 4. Troubleshooting (Important if Upgrading Over an Old Folder)

If you downloaded a new version on top of an older local folder and see:
- `Error: Review components require ReviewShell` on `GET /`
- `The "middleware" file convention is deprecated`
- `GET /favicon.ico 404` hitting `generate-params`

Delete these obsolete files/folders from the earlier Sprint 0 snapshot and restart:
```bash
# macOS / Linux / Git Bash
rm -rf src/app/page.tsx "src/app/[document]" src/middleware.ts .next
```
```powershell
# Windows PowerShell
Remove-Item -Force -ErrorAction SilentlyContinue src\app\page.tsx, src\middleware.ts
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue "src\app\[document]", .next
npm run dev
```
*(Note: `ReviewOverview` and `ReviewDocument` also self-wrap in `EnsureReviewShell` now so they cannot crash even if rendered standalone.)*

---

## 5. Deploying to GitHub + Vercel + Cloudflare Subdomain

1. **GitHub**: Push the repository (`git status` first to verify `.env` is ignored and NOT staged — only `.env.example` should be tracked).
2. **Managed PostgreSQL**: Create a dedicated PostgreSQL database separate from `khalidsdreams.com` e-commerce (e.g., separate Supabase or Neon project). Create a non-owner runtime DB role where supported.
3. **Vercel**: **Add New → Project → Import GitHub repo** (Framework: Next.js). Add Environment Variables for **Production**:
   - `DATABASE_URL` (pooled PostgreSQL TLS URL)
   - `AUTH_SECRET` (fresh 96-char hex string — keep stable!)
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD` (unique 16+ char password)
   - `DEMO_MODE=false`
   - `SESSION_HOURS=8`
   - `SITE_URL=https://projects.khalidsdreams.com`
4. **Migrate & Seed Production DB** (once from a trusted machine):
   ```bash
   DATABASE_URL="postgresql://..." npx drizzle-kit migrate
   DATABASE_URL="postgresql://..." AUTH_SECRET="..." ADMIN_EMAIL="..." ADMIN_PASSWORD="..." DEMO_MODE=false node scripts/seed.mjs
   ```
5. **Custom Subdomain**: In Vercel → **Settings → Domains → Add** `projects.khalidsdreams.com`.
6. **Cloudflare DNS (`khalidsdreams.com`)**:
   - Add `CNAME` record: Name `projects`, Target `cname.vercel-dns.com` (or Vercel's assigned target).
   - SSL/TLS mode: **Full (strict)**.
   - Enable **Always Use HTTPS**, **Minimum TLS 1.2**, **WAF Managed Rules**, **Bot Fight Mode**, and a **Rate Limiting rule** on `/admin/login` (e.g., 10 requests/min per IP).
   - Keep **Rocket Loader** OFF so Next.js hydration scripts stay intact.
7. **Post-Deploy Check**: Open `https://projects.khalidsdreams.com/api/health` (`{"ok":true}`), sign in at `/admin`, change password immediately, confirm public site has zero private records in an Incognito window, and enable automated daily DB backups + periodic restore drills.

---

## 6. Daily Admin Operating Guide

1. **Morning check (`/admin`)**: Review upcoming visits, overdue contact follow-ups, pending tasks, and pending partner investments.
2. **Before / after a field visit (`/admin/visits`)**: Schedule the visit with Google Maps link; after visiting, mark **Completed**, log the **Decision** and set a **Next follow-up** date (automatically syncs to the contact record).
3. **Saving a business card (`/admin/contacts`)**: Add phone, WhatsApp, district, category, Google Maps link & card link. Tap **Call**, **WhatsApp** or **Map** straight from mobile during travel.
4. **Partner capital (`/admin/partners`)**: Enter each installment with TxID/reference as **Pending** → verify money received → click **Approve**. Open **Statement & receipt** to print/save PDF for your partner.
5. **Daily income & expenses (`/admin/finance`)**: Pick the exact transaction type (`income`, `expense`, `withdrawal`, `loan`, `loan_repayment`, `transfer`). Never edit/delete mistakes — click **Reverse** and enter the corrected row.
6. **Project progress (`/admin/projects/[id]`)**: Log private farm milestones in the **Project timeline**; publish only approved bilingual summaries in **Public controls**.
7. **Controlling what visitors see (`/admin/content`)**: Toggle individual sections, categories, projects, social pages, and bilingual posts anytime.
8. **Weekly backup & security check (`/admin/settings`)**: Download CSV backups from each module, inspect the Audit Log, and revoke any unrecognised device session.

---

## 7. Future Roadmap

- **P1 (Next)**: Private object storage (Supabase Storage / Cloudflare R2) with signed URLs for visiting cards, agreements & payment receipts; double-entry Chart of Accounts, Journal Entries (Debit = Credit), Trial Balance & Balance Sheet; monthly Visit Calendar view; email-based password recovery & scoped Manager/Team roles.
- **P2 (Growth)**: Dedicated farm-specific sub-modules (`crop_cycles`, `farm_animals`, `poultry_batches`, `fish_ponds`, `apiary_boxes`); Supplier & Purchase Orders; Inventory Stock In/Out with reorder alerts; Asset Register; Employee attendance & salary log; Nonce-based CSP.
- **P3 (Advanced)**: Read-only Partner Portal with strict per-partner RLS isolation; OCR Visiting Card scanner (human-verified before save); Read-only AI Business Assistant; WhatsApp/Google Calendar integration; controlled read-only API sync with `khalidsdreams.com` e-commerce.
