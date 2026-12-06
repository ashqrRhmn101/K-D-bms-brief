# Khalid’s Dreams — Project Portal & Private Admin System

A bilingual (বাংলা/English) project website for `projects.khalidsdreams.com`: an **approved public portfolio** plus a **private, admin-only workspace** for projects, visits, contacts, partner contributions, a management finance ledger, social pages and wholesale resellers.

> **Demo data is enabled locally.** Projects, partners and amounts prefixed “Demo” are fictional sample records for testing only. Replace them before production. The demo sign-in hint appears only when `DEMO_MODE=true`.

---

## 1. What is implemented

**Public website** (`/`)
- Premium responsive portfolio with approved projects, categories, project detail pages, published updates, social-page list, reseller aggregate count and contact details.
- Shows **only** fields the admin approves. Investment amounts, income/expense, partner identity, contacts, internal locations/notes, documents, sessions and audit logs are never included in public queries or HTML.
- If a module is switched off in **Admin → Public content**, its data stops being returned at all (not merely hidden with CSS).
- Bengali/English language switch, demo-content banner, SEO metadata, mobile navigation.

**Admin workspace** (`/admin`, one owner account)
- **Dashboard** — active projects, approved capital, income/expense/operating result, contacts, partners, upcoming visits, due follow-ups, six-month income-vs-expense chart, recent audited activity.
- **Projects** — create/edit, lifecycle status, internal vs public location, budget, public approval, per-project capital/income/expense/result, partnership terms (ownership, profit share and loss share kept separate), capital ledger with pending → approved → reversed states, income/expense entries.
- **Visits** — schedule with contact/project, purpose, notes, decision, follow-up date; complete/cancel; separate upcoming and history views.
- **Contacts** — private address directory, phone/WhatsApp/email/district, category, notes, visiting-card link (https only), next follow-up, visit count and overdue highlighting, search.
- **Partners & capital** — directory, edit, approved-contribution totals, partnership terms, full contribution ledger, approve/reverse, printable records.
- **Finance** — approved income/expense totals, operating result, capital kept separate, filter and reversal (posted entries are never edited or deleted).
- **Social & resellers** — pages with manual follower metrics and observation date, public/private flag; reseller directory, derived outstanding balance, order recording.
- **Public content** — module-level visibility, public contact details, bilingual update drafts, review-then-publish/unpublish, and per-project publication visibility.
- **Security & settings** — profile, password change (minimum 12 characters with mixed case, digit and symbol), active-session list with revocation, security posture, audit log.

**Planning brief** (`/planning`) — the original Sprint 0 architecture review remains available for reference.

---

## 2. Security model

| Risk | Control |
|---|---|
| Unauthenticated access | Middleware gate + server-side session verification in the protected layout. Every action and data page calls `requireAdmin()`; the UI is never the only barrier. |
| Credential theft | Passwords hashed with scrypt (N=16384) + a server-only `AUTH_SECRET` pepper; constant-length timing-safe comparison. |
| Session theft/fixation | 32-byte random token, only its SHA-256 hash stored; random per-session CSRF token; HttpOnly, SameSite=Lax, Secure cookie in production; expiry (`SESSION_HOURS`); revocation list. |
| CSRF | Same-origin request check *and* per-session token verified in every mutating server action. |
| Brute force | Database-login throttle: five failures per email+IP hash in 15 minutes; hashed identifiers; rate-limit at Cloudflare too. |
| Database exposure | No database driver, credentials, service role or secret is imported into a client component. All queries are server-only (`server-only` guard). The `kd` schema is not exposed through any Data API. |
| Cross-site scripting | React escaping, strict text cleaning, strict `https` URL validation, no `dangerouslySetInnerHTML` outside the static planning Mermaid view. CSP, `nosniff`, `frame-ancestors 'none'`, `object-src 'none'`. |
| Public data leakage | Dedicated allowlisted public projections, module switches checked server-side, per-record publication timestamps, public privacy statement. |
| Data tampering | Monetary values as `NUMERIC(14,2)`; positive-amount checks; posted finance reversed rather than deleted; append-only audit log for significant changes. |
| Enumeration/abuse | Uniform sign-in error, generic action failures, capped payload sizes, hashed IPs, no public sign-up. |

**Honest limitations (important):**
- There is **no public sign-up and no recovery-by-email flow** in this release. The owner account is seeded from environment variables; add an audited invitation/reset flow before multiple administrators are needed.
- The preview runs against the local PostgreSQL bootstrap account. For production, create a **separate non-owner runtime role** limited to the `kd`/`kd_planning` schemas, and keep migrations on a separate credential. Database credentials must never be prefixed `NEXT_PUBLIC_`.
- `unsafe-inline` remains in `script-src`/`style-src` for Next.js hydration and Tailwind. The next hardening step is a nonce-based CSP via middleware; test with the browser before switching.
- Visiting cards are stored as validated https links, not uploaded binaries. Serverless disks are ephemeral; add private object storage with signed URLs when file uploads are required, and scan uploads.
- No double-entry accounting, inventory, employee, OCR/AI or partner login yet (roadmap below).

---

## 3. Local setup

```bash
npm install
cp .env.example .env          # then edit values
# generate a strong secret:
openssl rand -hex 48           # paste into AUTH_SECRET
npx drizzle-kit migrate        # versioned schema (kd + kd_planning)
node --env-file=.env scripts/seed.mjs
npm run dev
```

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | Server-only PostgreSQL connection string |
| `AUTH_SECRET` | yes | ≥32 random chars; pepper for passwords and token/session hashing |
| `ADMIN_EMAIL` | seed | First owner email |
| `ADMIN_PASSWORD` | seed | First owner password (≥12 chars). Change after first sign-in. Existing accounts are never overwritten by the seed. |
| `DEMO_MODE` | yes | `true` shows demo banner + sign-in hint. **Set `false` in production.** |
| `SESSION_HOURS` | yes | Session life, 1–72 (default 8) |
| `SITE_URL` | production | Canonical public URL used for metadata |

Apply future schema changes with `npx drizzle-kit generate --name=...` followed by `npx drizzle-kit migrate`. Keep the SQL in Git. Verify the review-table isolation with `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f drizzle/tests/review_isolation.sql`.

**Demo credential (local only):** `owner@khalidsdreams.com` / `Kd-Demo-Admin-2026!` — never keep this in production.

### Checks
```bash
npx next typegen
npm exec tsc -- --noEmit --pretty false
npm run lint
npm run build
curl -fsS http://localhost:3000/api/health
```

---

## 4. Deploying to Vercel + a subdomain + Cloudflare

1. Push the repository to GitHub (`.env` is ignored; only `.env.example` is committed).
2. In Vercel: **Add New → Project → import the repo**. Framework: Next.js. Add the environment variables above for Production/Preview (use a separate managed PostgreSQL database such as Supabase/Neon, not the local URL). Set `DEMO_MODE=false`, a unique `ADMIN_PASSWORD`, a new `AUTH_SECRET`, and `SITE_URL=https://projects.khalidsdreams.com`.
3. Run migrations and the first seed against the production database from a trusted machine (`DATABASE_URL=... npx drizzle-kit migrate`, then the seed command). Delete demo rows.
4. Vercel → **Settings → Domains → Add** `projects.khalidsdreams.com`; copy the required CNAME.
5. In **Cloudflare DNS** (khalidsdreams.com): add `CNAME projects → cname.vercel-dns.com`, **Proxy status: Proxied (orange cloud)**, SSL/TLS mode **Full (strict)**. Vercel issues the certificate after DNS verifies.
6. Cloudflare security: enable **WAF managed rules**, **Bot Fight Mode**, **Rate limiting** for `/admin/login` (e.g. 10 requests/minute per IP), **Always Use HTTPS**, HSTS, and a minimum TLS 1.2. Do not enable “Rocket Loader” or HTML minification that rewrites scripts.
7. Redeploy, sign in, change the password immediately, verify `/api/health`, and confirm the admin area returns `X-Robots-Tag: noindex`.
8. Backups: enable provider PITR/backups, schedule an encrypted `pg_dump`, store off-site, and rehearse a restore. Record retention rules.

Never place secrets in `NEXT_PUBLIC_*`, never commit `.env`, and rotate the owner password/secret if a device is lost.

---

## 5. Admin operating guide

1. **Sign in** at `/admin` using the owner account. Sessions are listed under **Security & settings**; revoke any device you do not recognise.
2. **Create projects** under **Projects**: unique lowercase code, category, status, internal location (never public) and optional public location/description. A project appears publicly only when it is **Active** *and* you approve publication. Use **Unpublish** to remove it immediately.
3. **Record partner capital** under **Partners & capital** or inside the project. Every contribution starts *pending*; approve after checking the proof/reference. Reverse rather than editing if wrong. Ownership, profit and loss shares are entered separately and never inferred from capital.
4. **Record income/expenses** under **Finance** (or the project page). Operating result = approved income − approved expenses. Capital, withdrawals and transfers are not income.
5. **Visits and contacts**: schedule the visit first, then complete it and record the decision and next follow-up. Overdue follow-ups are highlighted on the dashboard.
6. **Publishing**: under **Public content**, choose which modules are public, then draft bilingual updates. Save as draft, review the bilingual text, tick “Publish after review”. Unpublishing is instant. Public finance is impossible by design; the public page copy states this.
7. **Daily rhythm**: dashboard → upcoming visits → due follow-ups → pending contributions. Review the audit log weekly.
8. **Before production**: set `DEMO_MODE=false`, remove “Demo” records, replace the password, add real public contact details, verify the public site with a private browser, and take a backup.

### Removing demo content
Delete records whose notes/name start with “Demo” (projects, partners, contributions, contacts, visits, social pages, resellers, updates). Keep the six project categories and your owner account. Never delete the category rows referenced by published projects.

---

## 6. Roadmap (prioritised)

**Next (P1)**
- Transaction-backed receipts/vouchers with a printable partner statement page and CSV export.
- Password reset/invite flow with audit; optional second administrator with a scoped role.
- Private object storage for visiting cards, agreements and receipts (signed URLs; malware scanning).
- Double-entry chart of accounts, journals, trial balance and P&L for the accounting sprint.
- Visit calendar month view and CSV import for existing contacts.
- Automated tests in CI (Playwright flows + policy SQL) and a staging environment.

**Then (P2)**
- Reseller portal (read-only), wholesale price tiers and delivery tracking.
- Inventory, assets and employee modules; Google Calendar and Maps links.
- Email/WhatsApp notification queue with per-user permissions.
- Nonce-based CSP, dependency scanning in CI, backup-restore drills, alerting.
- Bengali date formatting options and additional accessibility audits.

**Later (P3)** — OCR business-card capture, AI read-only business assistant (no financial write access), partner statements portal, e-commerce order ingestion through a controlled API.

---

## 7. Project structure

```
src/app/(site)/…            public home, projects, project detail, updates
src/app/admin/login/…       owner sign-in
src/app/admin/(protected)/… dashboard and all admin modules
src/app/admin/actions/…     CSRF-checked server actions
src/app/planning/…          preserved Sprint 0 architecture brief
src/lib/auth.ts             password/session/CSRF/throttle controls
src/lib/public-data.ts      allowlisted public projections
src/lib/admin-data.ts       private, server-only queries and summaries
src/lib/format.ts           BDT/date formatting and input cleaning
src/db/schema.ts            kd + kd_planning schemas (Drizzle)
drizzle/                    versioned SQL migrations + policy tests
scripts/seed.mjs            owner seed + clearly labelled demo records
```
