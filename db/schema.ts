import { sql } from "drizzle-orm";
import { pgEnum, pgTable, text, timestamp, uniqueIndex, index } from "drizzle-orm/pg-core";

export const appRole = pgEnum("app_role", ["player", "moderator", "admin", "super_admin"]);

export const userRoles = pgTable("user_roles", {
  userId: text("user_id").primaryKey(),
  role: appRole("role").notNull().default("player"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const playerProfiles = pgTable("player_profiles", {
  userId: text("user_id").primaryKey(),
  displayName: text("display_name").notNull(),
  freeFireIgn: text("free_fire_ign"),
  freeFireUid: text("free_fire_uid"),
  avatarUrl: text("avatar_url"),
  bio: text("bio"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("player_profiles_free_fire_uid_unique").on(table.freeFireUid),
  uniqueIndex("player_profiles_ign_lower_unique").on(sql`lower(${table.freeFireIgn})`),
  index("player_profiles_display_name_idx").on(table.displayName),
]);

export const adminAuditLogs = pgTable("admin_audit_logs", {
  id: text("id").primaryKey(),
  actorUserId: text("actor_user_id").notNull(),
  action: text("action").notNull(),
  resourceType: text("resource_type").notNull(),
  resourceId: text("resource_id"),
  beforeData: text("before_data"),
  afterData: text("after_data"),
  reason: text("reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("admin_audit_logs_actor_created_idx").on(table.actorUserId, table.createdAt),
  index("admin_audit_logs_resource_idx").on(table.resourceType, table.resourceId),
]);

export type AppRole = typeof appRole.enumValues[number];
