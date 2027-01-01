CREATE TYPE "public"."app_role" AS ENUM ('player', 'moderator', 'admin', 'super_admin');--> statement-breakpoint
CREATE TABLE "user_roles" (
  "user_id" text PRIMARY KEY NOT NULL,
  "role" "app_role" DEFAULT 'player' NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint
CREATE TABLE "player_profiles" (
  "user_id" text PRIMARY KEY NOT NULL,
  "display_name" text NOT NULL,
  "free_fire_ign" text,
  "free_fire_uid" text,
  "avatar_url" text,
  "bio" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint
CREATE UNIQUE INDEX "player_profiles_free_fire_uid_unique" ON "player_profiles" USING btree ("free_fire_uid");--> statement-breakpoint
CREATE UNIQUE INDEX "player_profiles_ign_lower_unique" ON "player_profiles" USING btree (lower("free_fire_ign"));--> statement-breakpoint
CREATE INDEX "player_profiles_display_name_idx" ON "player_profiles" USING btree ("display_name");--> statement-breakpoint
CREATE TABLE "admin_audit_logs" (
  "id" text PRIMARY KEY NOT NULL,
  "actor_user_id" text NOT NULL,
  "action" text NOT NULL,
  "resource_type" text NOT NULL,
  "resource_id" text,
  "before_data" text,
  "after_data" text,
  "reason" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint
CREATE INDEX "admin_audit_logs_actor_created_idx" ON "admin_audit_logs" USING btree ("actor_user_id","created_at");--> statement-breakpoint
CREATE INDEX "admin_audit_logs_resource_idx" ON "admin_audit_logs" USING btree ("resource_type","resource_id");