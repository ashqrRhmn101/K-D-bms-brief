CREATE SCHEMA "kd_planning";
--> statement-breakpoint
CREATE TABLE "kd_planning"."review_marks" (
	"reviewer_key" varchar(64) NOT NULL,
	"document_id" text NOT NULL,
	"reviewed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "review_marks_reviewer_key_document_id_pk" PRIMARY KEY("reviewer_key","document_id"),
	CONSTRAINT "review_key_digest" CHECK ("kd_planning"."review_marks"."reviewer_key" ~ '^[0-9a-f]{64}$'),
	CONSTRAINT "review_document_id" CHECK ("kd_planning"."review_marks"."document_id" in ('requirements', 'erd', 'database', 'permissions', 'security', 'decisions'))
);
--> statement-breakpoint
ALTER TABLE "kd_planning"."review_marks" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "review_session_scope" ON "kd_planning"."review_marks" AS PERMISSIVE FOR ALL TO public USING (reviewer_key = nullif(current_setting('kd.review_key', true), '')) WITH CHECK (reviewer_key = nullif(current_setting('kd.review_key', true), ''));