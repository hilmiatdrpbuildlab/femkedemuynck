CREATE TABLE "scrada_sync" (
	"sale_id" text PRIMARY KEY NOT NULL,
	"status" text NOT NULL,
	"receipt_id" text DEFAULT '' NOT NULL,
	"hash" text DEFAULT '' NOT NULL,
	"scrada_id" text DEFAULT '' NOT NULL,
	"sale_day" text NOT NULL,
	"amount_cents" integer DEFAULT 0 NOT NULL,
	"problems" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sent_at" timestamp with time zone,
	"notified_key" text DEFAULT '' NOT NULL,
	"notified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "scrada_sync_status_idx" ON "scrada_sync" USING btree ("status","sale_day");