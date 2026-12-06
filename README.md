# Khalid’s Dreams — Sprint 0 architecture review

This is a planning and review workspace for KD-BMS (master brief v1.0, 6 December 2026). It is **not** a deployment of the Business Management System. Neither the canonical domain nor production credentials, accounting policy, publication, or partner access are approved here.

## Review deliverables

The home page links to the bilingual requirements, the Mermaid ERD explorer, the field-level PostgreSQL dictionary, the role matrix, the defensive security checklist, and the eight open decisions. **Download brief** exports all six (including all five Mermaid domain diagrams) in the current interface language. The domain in the brief is a proposal; the Open Decisions document records the conflict with `business.khalidsdreams.com`.

Review marks persist in the current browser via a random HTTP-only cookie and PostgreSQL. They track reading progress only. They cannot sign off a decision or unlock implementation. No real business or financial records are stored or included as examples.

## Local runtime

1. Install dependencies with `npm install`.
2. Provide a local PostgreSQL database and set `DATABASE_URL` in the ignored `.env` file.
3. Apply the versioned **review-only** migration with `npx drizzle-kit migrate`.
4. Run `npm run dev`. The health endpoint is `/api/health`.
5. Before sharing a preview, run `npx next typegen`, `npm exec tsc -- --noEmit --pretty false`, and `npm run build`.
6. Verify the applied review migration on a local/test database with `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f drizzle/tests/review_isolation.sql` (the connection must be able to create a temporary test role). The test rolls back all changes.

## Review data and privacy boundary

- `src/lib/review-plan.ts` contains the decision, requirements, permission and threat artifacts. `src/lib/database-plan.ts` contains the proposed dictionary and derived Mermaid sources. These are specifications, not product migrations.
- The `kd_planning.review_marks` table is the only application table migrated. It is not a browser-accessible Data API table. The API matches a hash of a random browser cookie and sets the transaction-scoped key for RLS; the cookie itself is not stored in the database. The local template uses the PostgreSQL bootstrap account, which bypasses RLS, so the route also applies the same explicit predicate to every read and write. For a hosted internal review, use a separate non-owner runtime database role without `BYPASSRLS`; grant access only to this schema/table. Do not expose the schema or use a privileged connection for normal product traffic.
- The preview does not provide organization authentication. Do not put private records, credentials, or legal/financial documents in it; use an access-controlled host if the planning document should be restricted. Plan a retention job for expired review marks before hosting long term.
- Product RLS, Supabase Auth and Storage, partner isolation, finance posting, public projections and release controls are design deliverables only. Their acceptance tests must run on staging when those modules exist.

## Gate after Sprint 0

Record owner sign-off on the requirements, entity and data constraints, permission boundaries, test plan and relevant open decisions before creating product migrations or starting Sprint 1. No domain DNS, production Supabase configuration, public publication, or partner sign-in is changed by this workspace.
