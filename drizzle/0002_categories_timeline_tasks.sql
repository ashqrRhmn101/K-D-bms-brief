CREATE TABLE "kd"."project_activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"title" text NOT NULL,
	"activity_date" date NOT NULL,
	"kind" text DEFAULT 'update' NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_activities_kind" CHECK ("kd"."project_activities"."kind" in ('milestone','update','purchase','harvest','issue','meeting','inspection'))
);
--> statement-breakpoint
CREATE TABLE "kd"."tasks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"project_id" uuid,
	"contact_id" uuid,
	"priority" text DEFAULT 'medium' NOT NULL,
	"due_date" date,
	"status" text DEFAULT 'open' NOT NULL,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tasks_priority" CHECK ("kd"."tasks"."priority" in ('low','medium','high','urgent')),
	CONSTRAINT "tasks_status" CHECK ("kd"."tasks"."status" in ('open','in_progress','done','cancelled'))
);
--> statement-breakpoint
ALTER TABLE "kd"."transactions" DROP CONSTRAINT "transactions_kind";--> statement-breakpoint
ALTER TABLE "kd"."project_categories" ADD COLUMN "is_public" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "kd"."contacts" ADD COLUMN "maps_url" text;--> statement-breakpoint
ALTER TABLE "kd"."visits" ADD COLUMN "maps_url" text;--> statement-breakpoint
ALTER TABLE "kd"."project_activities" ADD CONSTRAINT "project_activities_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "kd"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kd"."tasks" ADD CONSTRAINT "tasks_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "kd"."projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kd"."tasks" ADD CONSTRAINT "tasks_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "kd"."contacts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "project_activities_project_idx" ON "kd"."project_activities" USING btree ("project_id","activity_date");--> statement-breakpoint
CREATE INDEX "tasks_status_due_idx" ON "kd"."tasks" USING btree ("status","due_date");--> statement-breakpoint
ALTER TABLE "kd"."transactions" ADD CONSTRAINT "transactions_kind" CHECK ("kd"."transactions"."kind" in ('income','expense','withdrawal','loan','loan_repayment','transfer'));