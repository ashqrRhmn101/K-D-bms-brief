CREATE SCHEMA "kd";
--> statement-breakpoint
CREATE TABLE "kd"."admins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" text DEFAULT 'owner' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"last_login_at" timestamp with time zone,
	"password_changed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admins_role" CHECK ("kd"."admins"."role" in ('owner'))
);
--> statement-breakpoint
CREATE TABLE "kd"."audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"admin_id" uuid,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text,
	"summary" text NOT NULL,
	"metadata" jsonb,
	"ip_hash" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kd"."project_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name_en" text NOT NULL,
	"name_bn" text NOT NULL,
	"icon" text DEFAULT 'sprout' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "project_categories_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "kd"."contacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"business_name" text,
	"phone" text,
	"whatsapp" text,
	"email" text,
	"address" text,
	"district" text,
	"category" text,
	"visiting_card_url" text,
	"notes" text,
	"last_contact_at" timestamp with time zone,
	"next_follow_up" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kd"."investments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"amount" numeric(14, 2) NOT NULL,
	"invested_on" date NOT NULL,
	"method" text DEFAULT 'bank' NOT NULL,
	"reference" text,
	"notes" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"approved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "investments_amount" CHECK ("kd"."investments"."amount" > 0),
	CONSTRAINT "investments_status" CHECK ("kd"."investments"."status" in ('pending','approved','reversed'))
);
--> statement-breakpoint
CREATE TABLE "kd"."login_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email_hash" text NOT NULL,
	"ip_hash" text NOT NULL,
	"succeeded" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kd"."partners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"phone" text,
	"email" text,
	"address" text,
	"notes" text,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kd"."project_partners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"ownership_percent" numeric(5, 2),
	"profit_share" numeric(5, 2),
	"loss_share" numeric(5, 2),
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_partner_shares" CHECK (coalesce("kd"."project_partners"."ownership_percent",0) between 0 and 100 and coalesce("kd"."project_partners"."profit_share",0) between 0 and 100 and coalesce("kd"."project_partners"."loss_share",0) between 0 and 100)
);
--> statement-breakpoint
CREATE TABLE "kd"."projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"name_bn" text,
	"category_id" uuid NOT NULL,
	"description" text,
	"description_bn" text,
	"location" text,
	"public_location" text,
	"status" text DEFAULT 'planned' NOT NULL,
	"start_date" date,
	"budget" numeric(14, 2),
	"currency" varchar(3) DEFAULT 'BDT' NOT NULL,
	"is_public" boolean DEFAULT false NOT NULL,
	"public_published_at" timestamp with time zone,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "projects_code_unique" UNIQUE("code"),
	CONSTRAINT "projects_status" CHECK ("kd"."projects"."status" in ('planned','active','on_hold','completed','archived')),
	CONSTRAINT "projects_budget" CHECK ("kd"."projects"."budget" is null or "kd"."projects"."budget" >= 0)
);
--> statement-breakpoint
CREATE TABLE "kd"."public_updates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"title_en" text NOT NULL,
	"title_bn" text,
	"content_en" text NOT NULL,
	"content_bn" text,
	"is_public" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kd"."reseller_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reseller_id" uuid NOT NULL,
	"ordered_on" date NOT NULL,
	"total" numeric(14, 2) NOT NULL,
	"paid" numeric(14, 2) DEFAULT '0' NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reseller_orders_amounts" CHECK ("kd"."reseller_orders"."total" > 0 and "kd"."reseller_orders"."paid" >= 0 and "kd"."reseller_orders"."paid" <= "kd"."reseller_orders"."total"),
	CONSTRAINT "reseller_orders_status" CHECK ("kd"."reseller_orders"."status" in ('open','paid','cancelled'))
);
--> statement-breakpoint
CREATE TABLE "kd"."resellers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"shop_name" text,
	"phone" text,
	"address" text,
	"district" text,
	"status" text DEFAULT 'active' NOT NULL,
	"joined_on" date,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kd"."sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"admin_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"csrf_token" text NOT NULL,
	"ip_hash" text NOT NULL,
	"user_agent" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "kd"."site_settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kd"."social_pages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"platform" text NOT NULL,
	"page_name" text NOT NULL,
	"url" text NOT NULL,
	"category" text,
	"followers" integer,
	"metrics_as_of" date,
	"is_public" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "social_followers" CHECK ("kd"."social_pages"."followers" is null or "kd"."social_pages"."followers" >= 0)
);
--> statement-breakpoint
CREATE TABLE "kd"."transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"kind" text NOT NULL,
	"amount" numeric(14, 2) NOT NULL,
	"occurred_on" date NOT NULL,
	"description" text NOT NULL,
	"category" text,
	"status" text DEFAULT 'approved' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "transactions_kind" CHECK ("kd"."transactions"."kind" in ('income','expense')),
	CONSTRAINT "transactions_amount" CHECK ("kd"."transactions"."amount" > 0),
	CONSTRAINT "transactions_status" CHECK ("kd"."transactions"."status" in ('pending','approved','reversed'))
);
--> statement-breakpoint
CREATE TABLE "kd"."visits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"visit_date" timestamp with time zone NOT NULL,
	"contact_id" uuid,
	"project_id" uuid,
	"location" text,
	"purpose" text,
	"notes" text,
	"decision" text,
	"follow_up_date" date,
	"status" text DEFAULT 'planned' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "visits_status" CHECK ("kd"."visits"."status" in ('planned','completed','cancelled'))
);
--> statement-breakpoint
ALTER TABLE "kd"."audit_logs" ADD CONSTRAINT "audit_logs_admin_id_admins_id_fk" FOREIGN KEY ("admin_id") REFERENCES "kd"."admins"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kd"."investments" ADD CONSTRAINT "investments_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "kd"."projects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kd"."investments" ADD CONSTRAINT "investments_partner_id_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "kd"."partners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kd"."project_partners" ADD CONSTRAINT "project_partners_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "kd"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kd"."project_partners" ADD CONSTRAINT "project_partners_partner_id_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "kd"."partners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kd"."projects" ADD CONSTRAINT "projects_category_id_project_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "kd"."project_categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kd"."public_updates" ADD CONSTRAINT "public_updates_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "kd"."projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kd"."reseller_orders" ADD CONSTRAINT "reseller_orders_reseller_id_resellers_id_fk" FOREIGN KEY ("reseller_id") REFERENCES "kd"."resellers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kd"."sessions" ADD CONSTRAINT "sessions_admin_id_admins_id_fk" FOREIGN KEY ("admin_id") REFERENCES "kd"."admins"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kd"."transactions" ADD CONSTRAINT "transactions_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "kd"."projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kd"."visits" ADD CONSTRAINT "visits_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "kd"."contacts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kd"."visits" ADD CONSTRAINT "visits_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "kd"."projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "admins_email_unique" ON "kd"."admins" USING btree (lower("email"));--> statement-breakpoint
CREATE INDEX "audit_logs_created_idx" ON "kd"."audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "contacts_name_idx" ON "kd"."contacts" USING btree ("name");--> statement-breakpoint
CREATE INDEX "investments_project_idx" ON "kd"."investments" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "investments_partner_idx" ON "kd"."investments" USING btree ("partner_id");--> statement-breakpoint
CREATE INDEX "login_attempts_lookup_idx" ON "kd"."login_attempts" USING btree ("email_hash","ip_hash","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "project_partner_unique" ON "kd"."project_partners" USING btree ("project_id","partner_id");--> statement-breakpoint
CREATE INDEX "projects_public_idx" ON "kd"."projects" USING btree ("is_public","status");--> statement-breakpoint
CREATE INDEX "public_updates_public_idx" ON "kd"."public_updates" USING btree ("is_public","published_at");--> statement-breakpoint
CREATE INDEX "resellers_status_idx" ON "kd"."resellers" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "sessions_token_unique" ON "kd"."sessions" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "sessions_admin_idx" ON "kd"."sessions" USING btree ("admin_id");--> statement-breakpoint
CREATE INDEX "transactions_date_idx" ON "kd"."transactions" USING btree ("occurred_on");--> statement-breakpoint
CREATE INDEX "visits_date_idx" ON "kd"."visits" USING btree ("visit_date");