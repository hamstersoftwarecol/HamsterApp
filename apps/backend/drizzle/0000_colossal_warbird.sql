CREATE TABLE "order_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"from_status" text,
	"to_status" text NOT NULL,
	"detail" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" text NOT NULL,
	"status" text NOT NULL,
	"provider_id" text NOT NULL,
	"offer_id" text NOT NULL,
	"offer_snapshot" jsonb NOT NULL,
	"offer_expires_at" timestamp with time zone NOT NULL,
	"passengers" jsonb NOT NULL,
	"contact" jsonb NOT NULL,
	"terms_version" text NOT NULL,
	"provider_total_minor" bigint NOT NULL,
	"provider_currency" text NOT NULL,
	"fx_rate" text NOT NULL,
	"fx_margin_percent" text NOT NULL,
	"airfare_cop_cents" bigint NOT NULL,
	"service_fee_cop_cents" bigint NOT NULL,
	"total_cop_cents" bigint NOT NULL,
	"payment_provider" text NOT NULL,
	"payment_transaction_id" text,
	"payment_method" text,
	"booking_reference" text,
	"provider_order_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_reference_unique" UNIQUE("reference")
);
--> statement-breakpoint
ALTER TABLE "order_events" ADD CONSTRAINT "order_events_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "order_events_order_idx" ON "order_events" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "orders_status_idx" ON "orders" USING btree ("status");